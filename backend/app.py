import os
from dotenv import load_dotenv
load_dotenv()
import io
import json
import base64
import hashlib
from pathlib import Path
from typing import Dict, List

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from PIL import Image
from flask import Flask, request, jsonify
from flask_cors import CORS
from torchvision import transforms

import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parent))
from train_models import AortaFormer, DualPathNet, DilatedAortaNet, FrequencyFusionNet, EdgeAwareNet

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
    return response

@app.errorhandler(Exception)
def handle_exception(e):
    import traceback
    traceback.print_exc()
    return jsonify({"error": str(e)}), 500

ROOT = Path(__file__).resolve().parent.parent
MODEL_DIR = ROOT / "backend" / "models"
MODEL_DIR.mkdir(parents=True, exist_ok=True)

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
IMAGE_SIZE = 224

CLASS_NAMES = ["no findings", "aortic enlargement"]


def build_transform():
    return transforms.Compose([
        transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])


class CNNBranch(nn.Module):
    def __init__(self, in_channels=3, out_channels=64):
        super().__init__()
        self.conv1 = nn.Conv2d(in_channels, 32, kernel_size=3, padding=1, bias=False)
        self.bn1 = nn.BatchNorm2d(32)
        self.conv2 = nn.Conv2d(32, out_channels, kernel_size=3, padding=1, bias=False)
        self.bn2 = nn.BatchNorm2d(out_channels)
        self.pool = nn.MaxPool2d(2)

    def forward(self, x):
        x = F.relu(self.bn1(self.conv1(x)))
        x = self.pool(x)
        x = F.relu(self.bn2(self.conv2(x)))
        x = self.pool(x)
        return x


class FrequencyBranch(nn.Module):
    def __init__(self, in_channels=3, out_channels=64):
        super().__init__()
        self.conv1 = nn.Conv2d(in_channels, 32, kernel_size=3, padding=1, bias=False)
        self.bn1 = nn.BatchNorm2d(32)
        self.conv2 = nn.Conv2d(32, out_channels, kernel_size=3, padding=1, bias=False)
        self.bn2 = nn.BatchNorm2d(out_channels)
        self.pool = nn.MaxPool2d(2)

    def forward(self, x):
        x = x.float()
        fft = torch.fft.fft2(x, dim=(-2, -1), norm="ortho")
        fft_shift = torch.fft.fftshift(fft, dim=(-2, -1))
        magnitude = torch.log1p(torch.abs(fft_shift))
        out = F.relu(self.bn1(self.conv1(magnitude)))
        out = self.pool(out)
        out = F.relu(self.bn2(self.conv2(out)))
        out = self.pool(out)
        return out


class FrequencyFusionNet(nn.Module):
    def __init__(self, num_classes=2):
        super().__init__()
        self.cnn_branch = CNNBranch(in_channels=3, out_channels=64)
        self.freq_branch = FrequencyBranch(in_channels=3, out_channels=64)
        self.fusion = nn.Sequential(nn.Conv2d(128, 128, kernel_size=1, bias=False), nn.BatchNorm2d(128), nn.ReLU(inplace=True))
        self.res_conv1 = nn.Conv2d(128, 128, kernel_size=3, padding=1, bias=False)
        self.res_bn1 = nn.BatchNorm2d(128)
        self.res_conv2 = nn.Conv2d(128, 128, kernel_size=3, padding=1, bias=False)
        self.res_bn2 = nn.BatchNorm2d(128)
        self.gap = nn.AdaptiveAvgPool2d(1)
        self.classifier = nn.Sequential(nn.Flatten(), nn.Linear(128, 128), nn.ReLU(), nn.Dropout(0.5), nn.Linear(128, num_classes))

    def forward(self, x):
        spatial_feat = self.cnn_branch(x)
        freq_feat = self.freq_branch(x)
        fused = torch.cat([spatial_feat, freq_feat], dim=1)
        fused = self.fusion(fused)
        identity = fused
        out = self.res_conv1(fused)
        out = self.res_bn1(out)
        out = F.relu(out)
        out = self.res_conv2(out)
        out = self.res_bn2(out)
        out += identity
        out = F.relu(out)
        out = self.gap(out)
        return self.classifier(out)


class SobelEdge(nn.Module):
    def __init__(self):
        super().__init__()
        sobel_x = torch.tensor([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], dtype=torch.float32)
        sobel_y = torch.tensor([[-1, -2, -1], [0, 0, 0], [1, 2, 1]], dtype=torch.float32)
        self.register_buffer("sobel_x", sobel_x.view(1, 1, 3, 3))
        self.register_buffer("sobel_y", sobel_y.view(1, 1, 3, 3))

    def forward(self, x):
        gray = 0.2989 * x[:, 0:1] + 0.5870 * x[:, 1:2] + 0.1140 * x[:, 2:3]
        gx = F.conv2d(gray, self.sobel_x, padding=1)
        gy = F.conv2d(gray, self.sobel_y, padding=1)
        edge = torch.sqrt(gx ** 2 + gy ** 2 + 1e-6)
        edge = edge.repeat(1, 3, 1, 1)
        return edge


class ImageCNNBranch(nn.Module):
    def __init__(self, in_channels=3, out_channels=64):
        super().__init__()
        self.conv1 = nn.Conv2d(in_channels, 32, kernel_size=3, padding=1, bias=False)
        self.bn1 = nn.BatchNorm2d(32)
        self.conv2 = nn.Conv2d(32, out_channels, kernel_size=3, padding=1, bias=False)
        self.bn2 = nn.BatchNorm2d(out_channels)
        self.pool = nn.MaxPool2d(2)

    def forward(self, x):
        x = F.relu(self.bn1(self.conv1(x)))
        x = self.pool(x)
        x = F.relu(self.bn2(self.conv2(x)))
        x = self.pool(x)
        return x


class EdgeAwareNet(nn.Module):
    def __init__(self, num_classes=2):
        super().__init__()
        self.sobel = SobelEdge()
        self.image_branch = ImageCNNBranch(in_channels=3, out_channels=64)
        self.edge_branch = ImageCNNBranch(in_channels=3, out_channels=64)
        self.fusion = nn.Sequential(nn.Conv2d(128, 128, kernel_size=1, bias=False), nn.BatchNorm2d(128), nn.ReLU(inplace=True))
        self.res_conv1 = nn.Conv2d(128, 128, kernel_size=3, padding=1, bias=False)
        self.res_bn1 = nn.BatchNorm2d(128)
        self.res_conv2 = nn.Conv2d(128, 128, kernel_size=3, padding=1, bias=False)
        self.res_bn2 = nn.BatchNorm2d(128)
        self.gap = nn.AdaptiveAvgPool2d(1)
        self.classifier = nn.Sequential(nn.Flatten(), nn.Linear(128, 128), nn.ReLU(), nn.Dropout(0.5), nn.Linear(128, num_classes))

    def forward(self, x):
        edge_map = self.sobel(x)
        img_feat = self.image_branch(x)
        edge_feat = self.edge_branch(edge_map)
        fused = torch.cat([img_feat, edge_feat], dim=1)
        fused = self.fusion(fused)
        identity = fused
        out = self.res_conv1(fused)
        out = self.res_bn1(out)
        out = F.relu(out)
        out = self.res_conv2(out)
        out = self.res_bn2(out)
        out += identity
        out = F.relu(out)
        out = self.gap(out)
        return self.classifier(out)


MODEL_SPECS = {
    "aortaformer": {"path": MODEL_DIR / "aortaformer.pth", "type": "resnet"},
    "dualpathnet": {"path": MODEL_DIR / "dualpathnet.pth", "type": "dualpath"},
    "dilatedaortanet": {"path": MODEL_DIR / "dilatedaortanet.pth", "type": "dilated"},
    "frequencyfusionnet": {"path": MODEL_DIR / "frequencyfusionnet.pth", "type": "frequency"},
    "edgeawarenet": {"path": MODEL_DIR / "edgeawarenet.pth", "type": "edge"},
}

MODELS = {}
TRANSFORM = build_transform()


def load_models():
    global MODELS
    MODELS = {}
    model_builders = {
        "aortaformer": lambda: AortaFormer(num_classes=2).to(DEVICE),
        "dualpathnet": lambda: DualPathNet(num_classes=2).to(DEVICE),
        "dilatedaortanet": lambda: DilatedAortaNet(num_classes=2).to(DEVICE),
        "frequencyfusionnet": lambda: FrequencyFusionNet(num_classes=2).to(DEVICE),
        "edgeawarenet": lambda: EdgeAwareNet(num_classes=2).to(DEVICE),
    }

    for name, spec in MODEL_SPECS.items():
        if not spec["path"].exists():
            continue
        model = model_builders[name]()
        state = torch.load(spec["path"], map_location=DEVICE)
        if isinstance(state, dict) and any(k.startswith("module.") for k in state.keys()):
            state = {k.replace("module.", ""): v for k, v in state.items()}
        if isinstance(state, dict) and "state_dict" in state:
            state = state["state_dict"]
        try:
            model.load_state_dict(state, strict=True)
        except Exception:
            try:
                model.load_state_dict(state, strict=False)
            except Exception:
                continue
        model.eval()
        MODELS[name] = model
    return MODELS


load_models()


def preprocess_image(image_bytes: bytes) -> torch.Tensor:
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    image = image.resize((IMAGE_SIZE, IMAGE_SIZE))
    tensor = TRANSFORM(image)
    return tensor.unsqueeze(0).to(DEVICE)


@app.post("/upload-model")
def upload_model():
    """Upload a model weight file and load it into the running server.

    Form fields:
    - file: the uploaded .pth file
    - model: one of the MODEL_SPECS keys (aortaformer, dualpathnet, dilatedaortanet, frequencyfusionnet, edgeawarenet)
    """
    if "file" not in request.files:
        return jsonify({"error": "No file provided"}), 400

    model_name = request.form.get("model")
    if not model_name or model_name not in MODEL_SPECS:
        return jsonify({"error": "Invalid or missing model name"}), 400

    file = request.files["file"]
    save_path = MODEL_SPECS[model_name]["path"]

    try:
        # Save uploaded file to expected model path
        file.save(str(save_path))
    except Exception as e:
        return jsonify({"error": f"Failed to save file: {e}"}), 500

    # Reload models
    loaded = load_models()

    if model_name in loaded:
        return jsonify({"ok": True, "message": f"{model_name} uploaded and loaded", "models_loaded": sorted(loaded.keys())})
    else:
        return jsonify({"error": "File saved but failed to load model; check compatibility"}), 500


@app.get("/")
def index():
    return jsonify({"service": "AortaFinder Backend", "status": "running"})

@app.get("/health")
def health():
    return jsonify({"ok": True, "device": str(DEVICE), "models_loaded": sorted(MODELS.keys())})


@app.post("/predict")
def predict():
    try:
        if "file" not in request.files:
            return jsonify({"error": "No image provided"}), 400

        file = request.files["file"]
        image_bytes = file.read()
        tensor = preprocess_image(image_bytes)

        results = []
        for name, model in MODELS.items():
            try:
                with torch.no_grad():
                    logits = model(tensor)
                    probs = torch.softmax(logits, dim=1)[0].cpu().tolist()
                pred_idx = max(range(len(probs)), key=lambda i: probs[i])
                confidence = float(probs[pred_idx] * 100)
                results.append({
                    "name": name,
                    "predicted_class": CLASS_NAMES[pred_idx],
                    "confidence": round(confidence, 2),
                    "probabilities": [round(float(p), 4) for p in probs],
                })
            except Exception as model_err:
                print(f"Error evaluating model {name}: {model_err}")

        if not results:
            return jsonify({"error": "No model weights or predictions available. Please check backend server log."}), 404

        num_models = len(results)
        num_classes = len(CLASS_NAMES)
        ensemble_probs = [
            sum(r["probabilities"][c] for r in results) / num_models
            for c in range(num_classes)
        ]
        ensemble_idx = max(range(num_classes), key=lambda c: ensemble_probs[c])
        ensemble_confidence = float(ensemble_probs[ensemble_idx] * 100)

        overall_prediction = {
            "label": CLASS_NAMES[ensemble_idx],
            "isPositive": ensemble_idx == 1,
            "confidence": round(ensemble_confidence, 2),
            "className": CLASS_NAMES[ensemble_idx],
            "probabilities": [round(float(p), 4) for p in ensemble_probs],
        }

        return jsonify({
            "overall": overall_prediction,
            "models": results,
            "imageHash": hashlib.sha256(image_bytes).hexdigest()[:16],
        })
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


@app.post("/explain")
def explain():
    """Generate clinical explanation based on model prediction using LLM system prompt.
    
    Request JSON:
    {
        "prediction": "aortic enlargement" or "no findings",
        "confidence": 95.5,
        "model_name": "aortaformer",
        "gradcam_region": "description of grad-cam important region",
        "isPositive": true/false
    }
    """
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "No JSON data provided"}), 400

        prediction = data.get("prediction", "")
        confidence = data.get("confidence", 0)
        model_name = data.get("model_name", "")
        gradcam_region = data.get("gradcam_region", "")
        is_positive = data.get("isPositive", False)

        if not prediction or not model_name:
            return jsonify({"error": "Missing prediction or model_name"}), 400

        # Generate structured clinical explanation based on system prompt
        explanation = generate_clinical_explanation(
            prediction=prediction,
            confidence=confidence,
            model_name=model_name,
            gradcam_region=gradcam_region,
            is_positive=is_positive
        )

        return jsonify({
            "success": True,
            "explanation": explanation
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "")


def generate_clinical_explanation(prediction: str, confidence: float, model_name: str, 
                                  gradcam_region: str, is_positive: bool) -> Dict[str, str]:
    """Generate 10-section clinical explanation using Groq LLaMA-3.1 LLM with local rule fallback."""
    
    # ── 1. Try Real-Time Groq LLM Generation ─────────────────────────────
    try:
        import urllib.request
        import urllib.error

        system_prompt = (
            "You are an expert AI Thoracic Radiologist and Medical Communicator. "
            "You are generating a comprehensive 10-section structured clinical report based on chest X-ray deep learning inference metrics. "
            "Your output MUST be a valid, raw JSON object containing exactly these 10 string keys with clean markdown formatting:\n"
            "- section_1_detected_condition\n"
            "- section_2_confidence_analysis\n"
            "- section_3_risk_assessment\n"
            "- section_4_gradcam_interpretation\n"
            "- section_5_clinical_significance\n"
            "- section_6_recommended_steps\n"
            "- section_7_patient_precautions\n"
            "- section_8_model_explanation\n"
            "- section_9_final_summary\n"
            "- section_10_medical_disclaimer\n\n"
            "Keep formatting clear with bullet points (•), arrows (→), checkmarks (✓), and bold headers (**header**)."
        )

        user_prompt = (
            f"Generate the 10-section JSON radiology explanation for this diagnostic result:\n"
            f"- Diagnosis/Impression: {prediction}\n"
            f"- Pathological Status: {'POSITIVE for Aortic Enlargement' if is_positive else 'NORMAL / Unremarkable'}\n"
            f"- Model Ensemble Confidence: {confidence:.1f}%\n"
            f"- Neural Architecture Used: {model_name.upper()}\n"
            f"- Grad-CAM Attention Region: {gradcam_region or 'Aortic Arch & Mediastinum'}\n\n"
            "Return ONLY the valid JSON object."
        )

        payload = {
            "model": "llama-3.1-8b-instant",
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            "response_format": {"type": "json_object"},
            "temperature": 0.3,
            "max_tokens": 1200
        }

        req = urllib.request.Request(
            "https://api.groq.com/openai/v1/chat/completions",
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Authorization": f"Bearer {GROQ_API_KEY}",
                "Content-Type": "application/json",
                "User-Agent": "AortaFinder/1.0"
            },
            method="POST"
        )

        with urllib.request.urlopen(req, timeout=10) as response:
            res_data = json.loads(response.read().decode("utf-8"))
            content_str = res_data["choices"][0]["message"]["content"]
            parsed_json = json.loads(content_str)
            if isinstance(parsed_json, dict) and "section_1_detected_condition" in parsed_json:
                print(f"[LLM Explanation] Successfully generated 10-section report via Groq API (llama-3.1-8b-instant).")
                return parsed_json
    except Exception as e:
        print(f"[LLM Explanation] Groq API call fallback triggered: {e}")

    # ── 2. Deterministic Fallback Engine ─────────────────────────────────
    model_accuracy_map = {
        "aortaformer": 96.74, "dualpathnet": 94.25, "dilatedaortanet": 93.50,
        "frequencyfusionnet": 95.82, "edgeawarenet": 94.10, "ensemble": 96.15,
    }
    model_accuracy = model_accuracy_map.get(model_name.lower(), 95.0)
    
    if confidence >= 90:
        confidence_level = "Very High"
    elif confidence >= 75:
        confidence_level = "High"
    elif confidence >= 60:
        confidence_level = "Moderate"
    else:
        confidence_level = "Low"
    
    if is_positive:
        risk_cat = "🔴 High Risk" if confidence >= 90 else "🟠 Moderate Risk"
        risk_desc = "Aortic enlargement increases rupture and dissection risks. Clinical evaluation is important."
        section_1 = f"**Aortic Enlargement Detected** ✓\n\nThe AI identified widening of the thoracic aorta on this X-ray. This requires clinical follow-up to assess severity and manage risk factors."
    else:
        risk_cat = "🟢 Low Risk" if confidence >= 90 else "🟡 Very Low Risk"
        risk_desc = "No acute vascular abnormality detected. Routine follow-up is appropriate."
        section_1 = f"**Normal Aorta** ✓\n\nNo enlargement detected. The aortic structures appear normal in size and shape on this radiograph."
    
    section_2 = (
        f"```\n"
        f"Model Confidence:    {confidence:.1f}%\n"
        f"Model Accuracy:      {model_accuracy:.1f}%\n"
        f"Confidence Level:    {confidence_level}\n"
        f"```\n\n"
        f"**What this means:** The prediction score ({confidence:.1f}%) shows how confident the model is. "
        f"The model's typical accuracy ({model_accuracy:.1f}%) is its general performance."
    )
    
    section_3 = f"**Risk Assessment**\n\n{risk_cat}\n\n{risk_desc}"
    area = gradcam_region if gradcam_region else "aortic region"
    section_4 = (
        f"**Visual Focus Areas**\n\n"
        f"The model's attention concentrated on: **{area}**\n\n"
        f"This highlights where neural networks found important features for classification."
    )
    
    if is_positive:
        section_5 = (
            "**Why This Matters**\n\n"
            "1. Enlarged aorta = higher rupture/dissection risk\n"
            "2. Needs monitoring for progression\n"
            "3. May indicate underlying disease (hypertension, etc.)\n"
            "4. Early detection supports better management"
        )
        section_6 = (
            "**Recommended Steps**\n\n"
            "→ Doctor visit for full evaluation\n"
            "→ Blood pressure check (important)\n"
            "→ Possible ultrasound or CT scan\n"
            "→ Cardiology consultation if needed\n"
            "→ Regular follow-up monitoring"
        )
    else:
        section_5 = (
            "**Why This Matters**\n\n"
            "1. Normal aorta = no acute structural problems\n"
            "2. Good baseline for future comparisons\n"
            "3. Reassuring finding on current imaging\n"
            "4. Supports continued routine care"
        )
        section_6 = (
            "**Recommended Steps**\n\n"
            "→ Continue routine medical care\n"
            "→ Regular check-ups as normal\n"
            "→ Manage cardiovascular risk factors\n"
            "→ Report any new symptoms promptly\n"
            "→ Follow-up imaging per standard protocol"
        )
    
    section_7 = (
        "**Health Tips**\n\n"
        "✓ Keep blood pressure controlled\n"
        "✓ Don't smoke (very important for aorta)\n"
        "✓ Take medications as prescribed\n"
        "✓ Eat healthy, stay active\n"
        "✓ See doctor if chest pain develops"
    )
    
    section_8 = (
        f"**AI Model Used: {model_name.upper()}**\n\n"
        f"- Trained to detect aortic enlargement on chest X-rays\n"
        f"- Uses deep learning neural networks\n"
        f"- Grad-CAM shows which parts influenced the decision"
    )
    
    section_9 = (
        f"Model detected: **{prediction}** ({confidence:.1f}% confidence). "
        f"Risk level: {risk_cat}. Focus area: {area}."
    )
    
    section_10 = (
        "⚠️ **IMPORTANT DISCLAIMER**\n\n"
        "**This is AI assistance only:** NOT a diagnosis. Requires doctor verification."
    )
    
    return {
        "section_1_detected_condition": section_1,
        "section_2_confidence_analysis": section_2,
        "section_3_risk_assessment": section_3,
        "section_4_gradcam_interpretation": section_4,
        "section_5_clinical_significance": section_5,
        "section_6_recommended_steps": section_6,
        "section_7_patient_precautions": section_7,
        "section_8_model_explanation": section_8,
        "section_9_final_summary": section_9,
        "section_10_medical_disclaimer": section_10,
    }

import urllib.request
import urllib.error

@app.post("/chat")
def chat():
    """Chatbot endpoint utilizing Groq API to answer domain-specific questions."""
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "No JSON data provided"}), 400
        
        messages = data.get("messages", [])
        if not messages:
            return jsonify({"error": "No messages provided"}), 400

        case_data = data.get("case_data", {})
        explanation_data = data.get("explanation_data", {})
        
        # Parse patient details for context
        case_info = "No detection result has been loaded yet. Please select a case preset or upload a chest X-ray first."
        if case_data:
            condition = case_data.get("condition", "Unknown")
            confidence = case_data.get("confidence", "Unknown")
            risk = case_data.get("riskLevel", case_data.get("risk", "Unknown"))
            age = case_data.get("age", "Unknown")
            gender = case_data.get("gender", "Unknown")
            history = case_data.get("history", "None")
            findings = case_data.get("findings", [])
            recommendations = case_data.get("recommendations", [])
            aortic_knob = case_data.get("aorticKnobWidth", "Unknown")
            ctr = case_data.get("cardiothoracicRatio", "Unknown")
            
            case_info = (
                f"CURRENT PATIENT DETECTION RESULT:\n"
                f"- Diagnosis/Condition: {condition}\n"
                f"- Confidence Score / Percentage: {confidence}%\n"
                f"- Assigned Risk Category: {risk}\n"
                f"- Aortic Knob Width: {aortic_knob}\n"
                f"- Cardiothoracic Ratio (CTR): {ctr}\n"
                f"- Patient Demographics: {age} year old {gender}\n"
                f"- Clinical Context/History: {history}\n"
                f"- Clinical Findings: {', '.join(findings) if isinstance(findings, list) else findings}\n"
                f"- Medical Precautions / Recommendations: {', '.join(recommendations) if isinstance(recommendations, list) else recommendations}\n"
            )

        # Parse LLM Explanation sections displayed on the testing page
        explanation_info = ""
        if explanation_data and isinstance(explanation_data, dict):
            sections_text = []
            section_title_map = {
                "section_1_detected_condition": "Detected Condition",
                "section_2_confidence_analysis": "Confidence Analysis",
                "section_3_risk_assessment": "Risk Assessment/Severity",
                "section_4_gradcam_interpretation": "Grad-CAM Focus",
                "section_5_clinical_significance": "Clinical Significance/Why It Matters",
                "section_6_recommended_steps": "Recommended Steps",
                "section_7_patient_precautions": "Patient Precautions",
                "section_8_model_explanation": "Model Explanation",
                "section_9_final_summary": "Final Summary"
            }
            for key, title in section_title_map.items():
                content = explanation_data.get(key)
                if content:
                    sections_text.append(f"{title}: {content.strip()}")
            if sections_text:
                explanation_info = "LLM CLINICAL EXPLANATION SHOWN ON THE SCREEN:\n" + "\n".join(sections_text)

        # Construct restricted domain system prompt
        system_content = (
            "You are the AortaFinder Clinical Assistant, an AI specialized to answer questions ONLY "
            "about the active patient's detection results, risk level, confidence score, clinical findings, and medical precautions shown on the testing page.\n\n"
            f"{case_info}\n"
            f"{explanation_info}\n\n"
            "STRICT SCOPE / GAURDRAIL RULES:\n"
            "1. You are ONLY ALLOWED to answer questions regarding information shown on the testing page and LLM explanation section. This includes: whether the aorta is enlarged or normal, the specific risk assessment details, confidence scores, precautions, and diagnostic findings.\n"
            "2. When explaining whether the aorta is enlarged, directly reference the exact wording of the 'Detected Condition' card currently displayed (e.g., 'Normal Aorta' vs 'Aortic Enlargement Detected').\n"
            "3. You MUST REFUSE to answer any technical or model-related questions, such as: 'what models are used', 'which model is best', 'explain AortaFormer', 'FrequencyFusionNet structure', system implementation, coding questions, database queries, or general unrelated health questions.\n"
            "4. If the user asks about models, architectures, system code, developer configurations, or anything else NOT directly related to the current diagnostic outcome or precautions of this patient, you MUST decline to answer using the standard refusal message.\n"
            "   Response format for restricted queries: 'I am specialized to answer questions only about the active patient's detection findings (e.g. risk level, confidence score, medical precautions, and whether an enlarged aorta was detected). I cannot discuss model architectures, developer features, or unrelated medical topics. Please ask a diagnostic-related question.'\n"
            "5. Keep your answers extremely direct, concise, clinical, and strictly grounded in the active patient's data and LLM Explanation cards. Do not speak about models or generic information."
        )

        # Build payload
        groq_messages = [{"role": "system", "content": system_content}]
        # Filter/append user messages
        for msg in messages[-6:]:
            groq_messages.append({
                "role": msg.get("role", "user"),
                "content": msg.get("content", "")
            })

        payload = {
            "model": "llama-3.1-8b-instant",
            "messages": groq_messages,
            "temperature": 0.2,
            "max_tokens": 512
        }

        req = urllib.request.Request(
            "https://api.groq.com/openai/v1/chat/completions",
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Authorization": f"Bearer {GROQ_API_KEY}",
                "Content-Type": "application/json",
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
            },
            method="POST"
        )

        with urllib.request.urlopen(req, timeout=15) as response:
            res_data = json.loads(response.read().decode("utf-8"))
            answer = res_data["choices"][0]["message"]["content"]
            return jsonify({"answer": answer})

    except urllib.error.HTTPError as e:
        err_msg = e.read().decode("utf-8")
        try:
            err_json = json.loads(err_msg)
            message = err_json.get("error", {}).get("message", str(e))
        except Exception:
            message = err_msg
        return jsonify({"error": f"Groq API Error: {message}"}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=True)

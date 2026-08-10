from pathlib import Path
import torch
import train_models as tm

# Config
MODELS_TO_TRAIN = ["dualpathnet", "dilatedaortanet", "frequencyfusionnet", "edgeawarenet"]
EPOCHS = tm.EPOCHS
BATCH_SIZE = tm.BATCH_SIZE
LR = tm.LEARNING_RATE
DATASET_ROOT = tm.DATASET_ROOT
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

print("Device:", DEVICE)
print("Training models:", MODELS_TO_TRAIN)

# Prepare data
train_loader, val_loader, classes = tm.build_dataloaders(DATASET_ROOT, BATCH_SIZE)
print("Classes:", classes)

model_builders = {
    "dualpathnet": tm.DualPathNet,
    "dilatedaortanet": tm.DilatedAortaNet,
    "frequencyfusionnet": tm.FrequencyFusionNet,
    "edgeawarenet": tm.EdgeAwareNet,
}

for name in MODELS_TO_TRAIN:
    print(f"\n=== Training {name} for {EPOCHS} epochs ===")
    ModelClass = model_builders[name]
    model = ModelClass(num_classes=tm.NUM_CLASSES).to(DEVICE)
    try:
        tm.train_model(model, train_loader, val_loader, DEVICE, EPOCHS, LR, name)
    except Exception as e:
        print(f"Training {name} failed: {e}")

print("\nTraining script finished.")

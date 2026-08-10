const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001';

export async function predictImage(file, signal) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/predict`, {
    method: 'POST',
    body: formData,
    signal,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || 'Prediction failed');
  }

  return response.json();
}

export async function generateClinicalExplanation(prediction, confidence, modelName, gradcamRegion, isPositive, signal) {
  const response = await fetch(`${API_BASE_URL}/explain`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prediction,
      confidence,
      model_name: modelName,
      gradcam_region: gradcamRegion,
      isPositive,
    }),
    signal,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || 'Explanation generation failed');
  }

  return response.json();
}

export async function sendChatMessage(messages, caseData, explanationData, signal) {
  const response = await fetch(`${API_BASE_URL}/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ messages, case_data: caseData, explanation_data: explanationData }),
    signal,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || 'Failed to get chatbot response');
  }

  return response.json();
}

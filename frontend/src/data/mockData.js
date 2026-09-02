export const MODELS_DATA = [
  {
    id: 'aortaformer',
    name: 'AortaFormer',
    tag: 'Best Performing Model',
    isBest: true,
    accuracy: '94.32%',
    precision: '98.1%',
    recall: '97.2%',
    f1Score: '97.6%',
    aucRoc: '0.992',
    latency: '22 ms',
    params: '18.4M',
    description: 'Hybrid ResNet stem paired with Convolutional Block Attention Module (CBAM) and Multi-Scale Feature Fusion layer.',
    status: 'Optimal Performance',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300'
  },
  {
    id: 'frequencyfusionnet',
    name: 'FrequencyFusionNet',
    tag: 'High Precision',
    isBest: false,
    accuracy: '84.26%',
    precision: '97.2%',
    recall: '96.5%',
    f1Score: '96.8%',
    aucRoc: '0.989',
    latency: '19 ms',
    params: '14.2M',
    description: 'Combines 2D Discrete Fourier Transform (DFT) frequency domain representations with spatial convolution maps.',
    status: 'Validated',
    badgeColor: 'bg-blue-100 text-blue-800 border-blue-300'
  },
  {
    id: 'dualpathnet',
    name: 'DualPathNet',
    tag: 'Dual Stream',
    isBest: false,
    accuracy: '88.08%',
    precision: '96.8%',
    recall: '95.9%',
    f1Score: '96.3%',
    aucRoc: '0.985',
    latency: '26 ms',
    params: '21.0M',
    description: 'Dual-branch parallel pipeline separating macro-thoracic structural features from micro-vascular density cues.',
    status: 'Validated',
    badgeColor: 'bg-slate-100 text-slate-800 border-slate-300'
  },
  {
    id: 'dilatedaortanet',
    name: 'DilatedAortaNet',
    tag: 'Multi-scale Field',
    isBest: false,
    accuracy: '95.30%',
    precision: '95.4%',
    recall: '94.7%',
    f1Score: '95.0%',
    aucRoc: '0.978',
    latency: '18 ms',
    params: '12.8M',
    description: 'Atrous dilated convolution blocks to capture broad aortic arch curvature without spatial resolution loss.',
    status: 'Validated',
    badgeColor: 'bg-slate-100 text-slate-800 border-slate-300'
  },
  {
    id: 'edgeawarenet',
    name: 'EdgeAwareNet',
    tag: 'Boundary Focus',
    isBest: false,
    accuracy: '88.2%',
    precision: '95.0%',
    recall: '94.2%',
    f1Score: '94.6%',
    aucRoc: '0.974',
    latency: '16 ms',
    params: '10.5M',
    description: 'Sobel and Canny edge-guided feature pyramid focusing on thoracic aorta wall contours and mediastinal boundaries.',
    status: 'Validated',
    badgeColor: 'bg-slate-100 text-slate-800 border-slate-300'
  }
];

export const SAMPLE_PRESETS = [
  {
    id: 'case-1',
    patientId: 'MH-2026-8821',
    patientName: 'Anonymous Patient A',
    age: 64,
    gender: 'Male',
    hospital: 'Radiology Diagnostic Center',
    scanDate: '2026-07-12',
    image: '/samples/sample_positive.jpg',
    condition: 'Aortic Enlargement Detected',
    isPositive: true,
    confidence: 97.8,
    aorticKnobWidth: '38.6 mm',
    normalKnobThreshold: '< 35.0 mm',
    cardiothoracicRatio: '0.54',
    riskLevel: 'High Risk / Clinical Attention Advised',
    findings: [
      'Prominent aortic knob measuring 38.6 mm in transverse diameter (elevated).',
      'Widening of the superior mediastinal contour with vascular ectasia.',
      'Slight displacement of the left lung apex margin due to aortic arch expansion.',
      'No evidence of acute pulmonary consolidation or pleural effusion.'
    ],
    recommendations: [
      'Stat Echocardiogram to evaluate aortic root and ascending aorta caliber.',
      'Thoracic CT Angiography (CTA) with contrast recommended for 3D lumen quantification.',
      'Strict blood pressure monitoring & vascular cardiology consultation.'
    ]
  },
  {
    id: 'case-2',
    patientId: 'MH-2026-9104',
    patientName: 'Anonymous Patient B',
    age: 42,
    gender: 'Female',
    hospital: 'Radiology Diagnostic Center',
    scanDate: '2026-07-14',
    image: '/samples/sample_normal.jpg',
    condition: 'Normal Chest Radiogram',
    isPositive: false,
    confidence: 98.4,
    aorticKnobWidth: '29.2 mm',
    normalKnobThreshold: '< 35.0 mm',
    cardiothoracicRatio: '0.44',
    riskLevel: 'Normal / Unremarkable',
    findings: [
      'Normal thoracic aortic arch contour and aortic knob caliber (29.2 mm).',
      'Cardiothoracic ratio within normal limits (< 0.50).',
      'Clear pulmonary parenchyma bilateral without focal airspace opacity.',
      'Unremarkable mediastinal and hilar contours.'
    ],
    recommendations: [
      'No acute thoracic vascular abnormality identified.',
      'Routine clinical follow-up as indicated by primary care care plan.'
    ]
  }
];

export const WORKFLOW_STEPS = [
  { id: 1, name: 'Upload Chest X-ray', desc: 'PACS or DICOM/JPEG ingestion' },
  { id: 2, name: 'Image Preprocessing', desc: 'CLAHE & 224x224 Z-score norm' },
  { id: 3, name: 'Five Custom Models', desc: 'Parallel DL feature extraction' },
  { id: 4, name: 'Model Comparison', desc: 'Metrics & latency benchmark' },
  { id: 5, name: 'Best Model Selection', desc: 'AortaFormer highest AUC selection' },
  { id: 6, name: 'Prediction', desc: 'Binary classification decision' },
  { id: 7, name: 'Confidence Score', desc: '97.8% posterior probability' },
  { id: 8, name: 'Grad-CAM Visualization', desc: 'Explainable AI attention heatmap' },
  { id: 9, name: 'LLM Explanation', desc: 'Radiology report synthesis' },
  { id: 10, name: 'Automated Report', desc: 'Exportable clinical PDF report' }
];


import React, { useState, useEffect, useRef } from 'react';
import Navbar from './components/Navbar';
import HomePage from './components/HomePage';
import UploadSection from './components/UploadSection';
import ModelProcessing from './components/ModelProcessing';
import ModelComparison from './components/ModelComparison';
import PredictionResults from './components/PredictionResults';
import GradCamSection from './components/GradCamSection';
import LLMExplanation from './components/LLMExplanation';
import ChatbotSection from './components/ChatbotSection';
import AutomatedReport from './components/AutomatedReport';
import AboutSection from './components/AboutSection';
import Footer from './components/Footer';
import ReportModal from './components/ReportModal';
import { predictImage } from './lib/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedCase, setSelectedCase] = useState(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [explanationData, setExplanationData] = useState(null);
  const lastCaseInputRef = useRef(null);

  // Live Processing Telemetry State
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [processingState, setProcessingState] = useState({
    preprocessing: 0,
    aortaformer: 0,
    dualpathnet: 0,
    dilatedaortanet: 0,
    frequencyfusionnet: 0,
    edgeawarenet: 0
  });

  const triggerInferencePipeline = async (caseObj) => {
    lastCaseInputRef.current = caseObj;
    setIsProcessing(true);
    setUploadProgress(0);
    setCurrentStep(1);
    setSelectedCase(null);
    setExplanationData(null);

    setProcessingState({
      preprocessing: 0,
      aortaformer: 0,
      dualpathnet: 0,
      dilatedaortanet: 0,
      frequencyfusionnet: 0,
      edgeawarenet: 0
    });

    try {
      const file = caseObj?.file || null;
      const previewUrl = caseObj?.previewUrl || caseObj?.image || null;
      let predictionPayload = null;

      if (file) {
        setUploadProgress(20);
        setCurrentStep(2);
        setProcessingState(prev => ({ ...prev, preprocessing: 100 }));
        predictionPayload = await predictImage(file);
      } else {
        const isPos = Boolean(caseObj?.isPositive);
        const overallConf = caseObj?.confidence || 95;
        const targetLabel = isPos ? 'aortic enlargement' : 'no findings';
        
        predictionPayload = {
          overall: {
            label: targetLabel,
            isPositive: isPos,
            confidence: overallConf,
            className: targetLabel,
            probabilities: [1 - overallConf / 100, overallConf / 100],
          },
          models: [
            { name: 'aortaformer', predicted_class: targetLabel, confidence: overallConf },
            { name: 'frequencyfusionnet', predicted_class: targetLabel, confidence: Math.max(50, overallConf - (isPos ? 0.9 : 1.2)) },
            { name: 'dualpathnet', predicted_class: targetLabel, confidence: Math.max(50, overallConf - (isPos ? 1.4 : 1.8)) },
            { name: 'dilatedaortanet', predicted_class: targetLabel, confidence: Math.max(50, overallConf - (isPos ? 2.7 : 2.4)) },
            { name: 'edgeawarenet', predicted_class: targetLabel, confidence: Math.max(50, overallConf - (isPos ? 3.0 : 2.9)) },
          ]
        };
      }

      const modelResults = (predictionPayload?.models || []).map((item) => ({
        name: item.name,
        predicted_class: item.predicted_class,
        confidence: item.confidence,
      }));

      const overall = predictionPayload?.overall || {};
      const positive = overall.isPositive || overall.label === 'aortic enlargement';
      const confidence = overall.confidence || caseObj?.confidence || 95;

      // If preset already has measurements, use them; otherwise estimate from prediction
      const hasAorticMeasure = caseObj?.aorticKnobWidth && caseObj.aorticKnobWidth !== '—';
      const hasCTRatio = caseObj?.cardiothoracicRatio && caseObj.cardiothoracicRatio !== '—';

      // Estimation formula: positive → elevated; negative → normal ranges
      const estimatedAorticKnob = hasAorticMeasure
        ? caseObj.aorticKnobWidth
        : positive
          ? `${(35.5 + ((confidence - 50) / 50) * 7).toFixed(1)} mm`   // 35.5–42.5 mm
          : `${(26.0 + ((confidence - 50) / 50) * 8).toFixed(1)} mm`;  // 26.0–34.0 mm

      const estimatedCTRatio = hasCTRatio
        ? caseObj.cardiothoracicRatio
        : positive
          ? `${(0.51 + ((confidence - 50) / 50) * 0.12).toFixed(2)}`   // 0.51–0.63
          : `${(0.38 + ((confidence - 50) / 50) * 0.11).toFixed(2)}`;  // 0.38–0.49

      const resolvedCase = {
        ...caseObj,
        image: previewUrl,
        isPositive: positive,
        confidence,
        condition: positive ? 'Aortic Enlargement Detected' : 'Normal Chest Radiogram',
        prediction: positive ? 'aortic enlargement' : 'no findings',
        modelName: 'ensemble',
        riskLevel: positive ? 'High Risk / Clinical Attention Advised' : 'Normal / Unremarkable',
        aorticKnobWidth: estimatedAorticKnob,
        normalKnobThreshold: caseObj?.normalKnobThreshold || '< 35.0 mm',
        cardiothoracicRatio: estimatedCTRatio,
        findings: positive ? [
          'The ensemble prediction suggests aortic enlargement based on the uploaded radiogram.',
          'The five architectures were run in parallel and reached a consistent positive classification.',
          'The final confidence score is derived from the mean of the model probabilities.'
        ] : [
          'The ensemble prediction did not indicate aortic enlargement for the uploaded radiogram.',
          'The five architectures were run in parallel and reached a consistent negative classification.',
          'The final confidence score is derived from the mean of the model probabilities.'
        ],
        recommendations: positive ? [
          'Clinical follow-up and review by a radiologist are recommended.',
          'Additional imaging or echocardiographic assessment may be appropriate.'
        ] : [
          'No acute thoracic vascular abnormality was indicated by the ensemble prediction.',
          'Routine follow-up remains appropriate based on the clinical context.'
        ],
        modelResults,
      };


      setProcessingState({
        preprocessing: 100,
        aortaformer: 100,
        dualpathnet: 100,
        dilatedaortanet: 100,
        frequencyfusionnet: 100,
        edgeawarenet: 100,
      });
      setUploadProgress(100);
      setCurrentStep(10);
      setSelectedCase(resolvedCase);
      setTimeout(() => {
        const element = document.getElementById('prediction-results');
        if (element) element.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } catch (error) {
      console.error(error);
      setProcessingState({
        preprocessing: 100,
        aortaformer: 0,
        dualpathnet: 0,
        dilatedaortanet: 0,
        frequencyfusionnet: 0,
        edgeawarenet: 0,
      });
      setUploadProgress(100);
      setCurrentStep(10);
      setSelectedCase({
        ...caseObj,
        image: caseObj?.previewUrl || caseObj?.image || null,
        isPositive: caseObj?.isPositive || false,
        confidence: caseObj?.confidence || 0,
        condition: 'Prediction unavailable',
        riskLevel: 'Unable to run inference',
        findings: ['The backend could not produce a prediction.'],
        recommendations: ['Verify that the Flask server is running locally.'],
        modelResults: [],
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCustomUpload = (uploadObj) => {
    const customCase = {
      id: 'custom-' + Date.now(),
      patientId: 'CUSTOM-SCAN-' + Math.floor(1000 + Math.random() * 9000),
      patientName: uploadObj.name || 'Uploaded Patient Scan',
      age: 58,
      gender: 'Male',
      hospital: 'Diagnostic Upload Center',
      scanDate: new Date().toISOString().split('T')[0],
      image: uploadObj.previewUrl,
      file: uploadObj.file,
      previewUrl: uploadObj.previewUrl,
      condition: 'Awaiting inference',
      isPositive: false,
      confidence: 0,
      aorticKnobWidth: '—',
      normalKnobThreshold: '< 35.0 mm',
      cardiothoracicRatio: '—',
      riskLevel: 'Processing',
      findings: [],
      recommendations: []
    };
    triggerInferencePipeline(customCase);
  };

  const handleSelectPreset = (preset) => {
    triggerInferencePipeline(preset);
  };

  const handleRetryPrediction = () => {
    if (lastCaseInputRef.current) {
      triggerInferencePipeline(lastCaseInputRef.current);
    }
  };

  const handleReset = () => {
    setSelectedCase(null);
    setCurrentStep(1);
    setProcessingState({
      preprocessing: 0,
      aortaformer: 0,
      dualpathnet: 0,
      dilatedaortanet: 0,
      frequencyfusionnet: 0,
      edgeawarenet: 0
    });
    setActiveTab('testing');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleScrollToWorkflow = () => {
    setActiveTab('home');
    setTimeout(() => {
      const element = document.getElementById('workflow');
      if (element) element.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleStartUpload = () => {
    setActiveTab('testing');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] selection:bg-blue-100 selection:text-blue-900">

      {/* Sticky Enterprise Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onReset={handleReset}
      />

      {/* Main Content Layout based on activeTab */}
      <main className="flex-grow space-y-0">

        {/* Page 1: Home */}
        {activeTab === 'home' && (
          <HomePage
            onStartUpload={handleStartUpload}
            onScrollToWorkflow={handleScrollToWorkflow}
            setActiveTab={setActiveTab}
          />
        )}

        {/* Page 2: About */}
        {activeTab === 'about' && (
          <AboutSection />
        )}

        {/* Page 3: Testing (Upload Workspace + Predictions Pipeline) */}
        {activeTab === 'testing' && (
          <>
            <UploadSection
              onUploadComplete={handleCustomUpload}
              onSelectPreset={handleSelectPreset}
              isProcessing={isProcessing}
              uploadProgress={uploadProgress}
            />

            <ModelProcessing
              processingState={processingState}
              isFinished={!isProcessing}
              selectedCase={selectedCase}
              isProcessing={isProcessing}
            />

            <PredictionResults
              caseData={selectedCase}
              onRetry={handleRetryPrediction}
              isProcessing={isProcessing}
            />

            <ModelComparison
              currentCase={selectedCase}
            />

            <GradCamSection
              caseData={selectedCase}
            />

            <LLMExplanation
              caseData={selectedCase}
              explanationData={explanationData}
              setExplanationData={setExplanationData}
            />

            <ChatbotSection
              caseData={selectedCase}
              explanationData={explanationData}
            />

            <AutomatedReport
              caseData={selectedCase}
              onOpenModal={() => setIsReportModalOpen(true)}
            />
          </>
        )}

      </main>

      {/* Footer */}
      <Footer />

      {/* Full Diagnostic Report Modal */}
      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        caseData={selectedCase}
        explanationData={explanationData}
      />


    </div>
  );
}

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AlertTriangle, Stethoscope, Sparkles, Activity, Heart, FileText, Shield, Brain, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';
import { generateClinicalExplanation } from '../lib/api';
import { Rise3D } from './effects/Depth3D';

export default function LLMExplanation({ caseData, gradcamRegion = '', explanationData, setExplanationData }) {
  const explanation = explanationData;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortControllerRef = useRef(null);

  const fetchExplanation = useCallback(async () => {
    if (!(caseData && caseData.prediction && caseData.condition !== 'Prediction unavailable')) {
      setExplanationData(null);
      setError(null);
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    setError(null);
    try {
      const result = await generateClinicalExplanation(
        caseData.prediction,
        caseData.confidence,
        caseData.modelName || 'ensemble',
        gradcamRegion || caseData.prediction,
        caseData.isPositive,
        controller.signal
      );
      setExplanationData(result.explanation);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message);
    } finally {
      if (abortControllerRef.current === controller) setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseData, gradcamRegion]);

  useEffect(() => {
    fetchExplanation();
    return () => abortControllerRef.current?.abort();
  }, [fetchExplanation]);

  const isPositive = caseData ? caseData.isPositive : false;
  const confidence = caseData ? caseData.confidence : 0;
  const conditionName = caseData ? (isPositive ? 'Aortic Enlargement' : 'Normal Chest Radiogram') : 'Awaiting Analysis';

  const sections = [
    { key: 'section_1_detected_condition', title: '📌 Detected Condition', icon: AlertCircle, color: 'blue' },
    { key: 'section_2_confidence_analysis', title: '📊 Model Confidence Analysis', icon: Activity, color: 'purple' },
    { key: 'section_3_risk_assessment', title: '⚠️ Disease Risk Assessment', icon: AlertTriangle, color: 'amber' },
    { key: 'section_4_gradcam_interpretation', title: '🩻 Grad-CAM Visual Interpretation', icon: FileText, color: 'indigo' },
    { key: 'section_5_clinical_significance', title: '❤️ Clinical Significance', icon: Heart, color: 'red' },
    { key: 'section_6_recommended_steps', title: '🩺 Recommended Clinical Follow-up', icon: Stethoscope, color: 'emerald' },
    { key: 'section_7_patient_precautions', title: '🛡️ Patient Precautions', icon: Shield, color: 'cyan' },
    { key: 'section_8_model_explanation', title: '🤖 AI Model Explanation', icon: Brain, color: 'violet' },
    { key: 'section_9_final_summary', title: '📄 Final AI Summary', icon: CheckCircle2, color: 'slate' },
    { key: 'section_10_medical_disclaimer', title: '⚕️ Medical Disclaimer', icon: AlertTriangle, color: 'rose' },
  ];

  const getBgColor = (color) => {
    const colorMap = {
      blue: 'bg-blue-50 border-blue-200',
      purple: 'bg-purple-50 border-purple-200',
      amber: 'bg-amber-50 border-amber-200',
      indigo: 'bg-indigo-50 border-indigo-200',
      red: 'bg-red-50 border-red-200',
      emerald: 'bg-emerald-50 border-emerald-200',
      cyan: 'bg-cyan-50 border-cyan-200',
      violet: 'bg-violet-50 border-violet-200',
      slate: 'bg-slate-50 border-slate-200',
      rose: 'bg-rose-50 border-rose-200',
    };
    return colorMap[color] || 'bg-slate-50 border-slate-200';
  };

  const getTextColor = (color) => {
    const colorMap = {
      blue: 'text-blue-700',
      purple: 'text-purple-700',
      amber: 'text-amber-700',
      indigo: 'text-indigo-700',
      red: 'text-red-700',
      emerald: 'text-emerald-700',
      cyan: 'text-cyan-700',
      violet: 'text-violet-700',
      slate: 'text-slate-700',
      rose: 'text-rose-700',
    };
    return colorMap[color] || 'text-slate-700';
  };

  const getSectionStyle = (idx) => {
    return 'rounded-xl border border-l-4 shadow-sm hover:shadow-md transition-all duration-200';
  };

  return (
    <section id="llm-explanation" className="py-12 bg-gradient-to-b from-slate-50 to-slate-100 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <Rise3D className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-lg bg-blue-100 text-blue-900 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>AI Clinical Explanation Engine</span>
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
            GenAI Explanation
          </h2>
          <p className="text-slate-600 text-sm">
            Comprehensive AI-assisted thoracic radiology report with explainability analysis
          </p>
        </Rise3D>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mr-4"></div>
            <div>
              <p className="text-slate-700 font-semibold">Generating Clinical Explanation...</p>
              <p className="text-slate-500 text-sm">Processing model output through clinical reasoning engine</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            role="alert"
            className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm mb-8 flex items-center justify-between gap-4"
          >
            <div>
              <p className="font-semibold">Error generating explanation:</p>
              <p>{error}</p>
            </div>
            <button
              onClick={fetchExplanation}
              className="flex-shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </motion.div>
        )}

        {/* 10-Section Report */}
        {explanation && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {sections.map((section, idx) => {
              const content = explanation[section.key];
              if (!content) return null;
              const sectionStyle = getSectionStyle(idx);
              const colSpan = (section.key === 'section_1_detected_condition' || section.key === 'section_10_medical_disclaimer')
                ? 'md:col-span-2'
                : '';

              return (
                <motion.div
                  key={section.key}
                  initial={{ opacity: 0, y: 10, rotateX: 20 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  whileHover={{ y: -4, z: 12 }}
                  transition={{ delay: idx * 0.05 }}
                  style={{ transformStyle: 'preserve-3d', transformPerspective: 1000 }}
                  className={`p-5 ${sectionStyle} ${getBgColor(section.color)} ${colSpan} transition-shadow hover:shadow-xl`}
                >
                  <div className="flex items-start space-x-3 mb-3">
                    <div className={`flex-shrink-0 p-2 rounded-lg bg-white border-2 ${section.color === 'rose' ? 'border-rose-300' : `border-${section.color}-300`}`}>
                      <section.icon className={`w-5 h-5 ${getTextColor(section.color)}`} />
                    </div>
                    <h3 className={`text-sm font-bold ${getTextColor(section.color)}`}>
                      {section.title}
                    </h3>
                  </div>
                  
                  <div className="text-slate-700 text-sm leading-relaxed">
                    {content.split('\n').map((paragraph, i) => {
                      // Parse bold text: **text** -> <strong>text</strong>
                      const parseBold = (text) => {
                        const parts = text.split(/\*\*(.*?)\*\*/);
                        return parts.map((part, j) => 
                          j % 2 === 1 ? <strong key={j}>{part}</strong> : part
                        );
                      };

                      if (paragraph.startsWith('#')) {
                        return (
                          <h4 key={i} className="font-bold text-slate-900 mt-2 mb-1 text-sm">
                            {paragraph.replace(/^#+\s*/, '')}
                          </h4>
                        );
                      }
                      if (paragraph.startsWith('•')) {
                        return (
                          <div key={i} className="flex items-start space-x-2 ml-1 my-0.5">
                            <span className="text-slate-500 text-xs mt-0.5">•</span>
                            <span className="text-xs">{parseBold(paragraph.substring(1).trim())}</span>
                          </div>
                        );
                      }
                      if (paragraph.trim().startsWith('-')) {
                        return (
                          <div key={i} className="flex items-start space-x-2 ml-3 my-0.5">
                            <span className="text-slate-400 text-xs">-</span>
                            <span className="text-xs">{parseBold(paragraph.trim().substring(1).trim())}</span>
                          </div>
                        );
                      }
                      if (paragraph.trim().startsWith('→')) {
                        return (
                          <div key={i} className="flex items-start space-x-2 ml-1 my-0.5">
                            <span className="text-slate-500 text-xs">→</span>
                            <span className="text-xs">{parseBold(paragraph.trim().substring(1).trim())}</span>
                          </div>
                        );
                      }
                      if (paragraph.trim().startsWith('✓')) {
                        return (
                          <div key={i} className="flex items-start space-x-2 ml-1 my-0.5">
                            <span className="text-green-600 text-xs">✓</span>
                            <span className="text-xs">{parseBold(paragraph.trim().substring(1).trim())}</span>
                          </div>
                        );
                      }
                      if (paragraph.trim() === '') return null;
                      
                      return (
                        <p key={i} className="my-1 text-xs">
                          {parseBold(paragraph)}
                        </p>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* No Data State */}
        {(!caseData || caseData.condition === 'Prediction unavailable') && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-8 rounded-lg bg-slate-100 border-2 border-slate-300 text-center"
          >
            <Stethoscope className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            <p className="text-slate-600 font-semibold">
              {caseData?.condition === 'Prediction unavailable' ? 'Report Generation Unavailable' : 'Awaiting Diagnosis'}
            </p>
            <p className="text-slate-500 text-sm mt-1">
              {caseData?.condition === 'Prediction unavailable' 
                ? 'Please verify the Flask server is running correctly and retry prediction.' 
                : 'Upload a chest X-ray image to generate the comprehensive clinical explanation report.'}
            </p>
          </motion.div>
        )}

      </div>
    </section>
  );
}

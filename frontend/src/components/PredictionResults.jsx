import React from 'react';
import { ShieldCheck, AlertTriangle, Activity, CheckCircle2, FileText, ArrowUpRight, Scale, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';
import { DepthCard, Rise3D } from './effects/Depth3D';

export default function PredictionResults({ caseData, onRetry, isProcessing }) {
  const isError = caseData && caseData.condition === 'Prediction unavailable';
  const isPositive = caseData ? caseData.isPositive : false;
  const confidence = caseData ? caseData.confidence : 0;
  const conditionName = caseData 
    ? (isError ? 'Prediction Unavailable' : isPositive ? 'Aortic Enlargement' : 'Normal Chest Radiogram') 
    : 'Awaiting Prediction';

  return (
    <section id="prediction-results" className="py-12 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <Rise3D className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-lg bg-blue-100 text-blue-900 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>AortaFormer Deep Neural Inference</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Diagnostic Prediction & Finding
          </h2>
          <p className="text-slate-600 text-sm sm:text-base mt-1">
            Ensemble output combining CBAM spatial attention map & feature fusion classification vector.
          </p>
        </Rise3D>

        {/* Large Medical Result Card */}
        <div className="max-w-4xl mx-auto [perspective:1600px]">
        <DepthCard tilt={5} lift={16} className="p-6 md:p-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            
            {/* Main Result Icon & Disease Name */}
            <div className="md:col-span-7 space-y-4">
              <div className="flex items-center space-x-3">
                <span className={`px-3 py-1 rounded text-xs font-bold font-mono uppercase tracking-wider ${
                  !caseData
                    ? 'bg-slate-100 text-slate-500 border border-slate-300'
                    : isError
                    ? 'bg-rose-100 text-rose-950 border border-rose-300'
                    : isPositive
                    ? 'bg-amber-100 text-amber-900 border border-amber-300'
                    : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                }`}>
                  {!caseData ? 'NO DATA / PENDING' : isError ? 'INFERENCE FAILED' : isPositive ? 'PATHOLOGY DETECTED' : 'NORMAL / UNREMARKABLE'}
                </span>
                <span className="text-xs font-mono text-slate-500">CLASS ID #01</span>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">CLASSIFIED DISEASE CONDITION</div>
                <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
                  {conditionName}
                </h3>
                {isError && onRetry && (
                  <button
                    onClick={onRetry}
                    disabled={isProcessing}
                    className="mt-3 inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm transition-colors disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isProcessing ? 'animate-spin' : ''}`} />
                    <span>{isProcessing ? 'Retrying...' : 'Retry Prediction'}</span>
                  </button>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-4">
                <div>
                  <span className="text-xs font-mono text-slate-500">Aortic Knob Caliber</span>
                  <div className="text-base font-bold text-slate-900 font-mono">
                    {caseData ? caseData.aorticKnobWidth : '—'}
                    <span className="text-xs font-normal text-slate-500 ml-1">(Normal &lt;35mm)</span>
                  </div>
                </div>

                <div>
                  <span className="text-xs font-mono text-slate-500">Cardiothoracic Ratio</span>
                  <div className="text-base font-bold text-slate-900 font-mono">
                    {caseData ? caseData.cardiothoracicRatio : '—'}
                    <span className="text-xs font-normal text-slate-500 ml-1">(Normal &lt;0.50)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Confidence Score Dial & Badge */}
            <div className="md:col-span-5 border-t md:border-t-0 md:border-l border-slate-200 pt-6 md:pt-0 md:pl-8 flex flex-col items-center justify-center text-center">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">MODEL CONFIDENCE SCORE</div>
              
              <div className="relative w-36 h-36 flex items-center justify-center mb-3">
                {/* Confidence Circle */}
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="#E2E8F0"
                    strokeWidth="8"
                    fill="transparent"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke={!caseData ? '#E2E8F0' : isError ? '#F43F5E' : isPositive ? '#EA580C' : '#16A34A'}
                    strokeWidth="8"
                    strokeDasharray={251.2}
                    strokeDashoffset={251.2 * (1 - confidence / 100)}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="text-2xl font-extrabold text-slate-900 font-mono">{confidence}%</span>
                  <span className="block text-[10px] text-slate-500 font-bold">CERTAINTY</span>
                </div>
              </div>

              {/* Prediction Badge */}
              <div className={`px-4 py-2 rounded-lg border text-xs font-bold flex items-center space-x-2 ${
                !caseData
                  ? 'bg-slate-50 text-slate-500 border-slate-200'
                  : isError
                  ? 'bg-rose-50 text-rose-900 border-rose-200'
                  : isPositive
                  ? 'bg-amber-50 text-amber-900 border-amber-300'
                  : 'bg-emerald-50 text-emerald-900 border-emerald-300'
              }`}>
                {!caseData ? (
                  <Activity className="w-4 h-4 text-slate-400" />
                ) : isError ? (
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                ) : isPositive ? (
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                )}
                <span>{caseData ? caseData.riskLevel : '0'}</span>
              </div>
            </div>

          </div>
        </DepthCard>
        </div>

      </div>
    </section>
  );
}

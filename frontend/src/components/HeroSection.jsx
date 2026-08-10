import React from 'react';
import { Upload, ArrowRight, ShieldCheck, Activity, Layers, FileCheck, Cpu, HardDrive } from 'lucide-react';
import { motion } from 'framer-motion';
import { DepthCard, Rise3D } from './effects/Depth3D';

export default function HeroSection({ caseData, onStartUpload, onScrollToWorkflow }) {
  const patientId = caseData ? caseData.patientId : '0';
  const condition = caseData ? caseData.condition : '0';
  const confidence = caseData ? `${caseData.confidence}%` : '0%';
  const imageSrc = caseData ? caseData.image : null;
  const isPositive = caseData ? caseData.isPositive : false;
  const aorticKnobWidth = caseData ? caseData.aorticKnobWidth : '0.0mm';

  return (
    <section className="bg-white border-b border-slate-200 py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Headlines & CTAs */}
          <Rise3D className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <span>Clinical Decision Support System • PACS Integrated</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Aortic Enlargement Detection from Chest X-ray Images
            </h1>

            <p className="text-base sm:text-lg text-slate-600 font-normal leading-relaxed max-w-2xl">
              AI-assisted Chest X-ray analysis using five custom Deep Learning architectures with Explainable AI and Automated Report Generation.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              <button
                onClick={onStartUpload}
                className="flex items-center justify-center space-x-3 px-6 py-3.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base transition-all shadow-md hover:shadow-lg active:scale-95"
              >
                <Upload className="w-5 h-5" />
                <span>Upload Chest X-ray</span>
              </button>

              <button
                onClick={onScrollToWorkflow}
                className="flex items-center justify-center space-x-2 px-6 py-3.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 font-semibold text-base transition-all"
              >
                <span>View Workflow</span>
                <ArrowRight className="w-4 h-4 text-slate-600" />
              </button>
            </div>

            {/* Feature Highlights Grid */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-100">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700">
                  <Layers className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">5 Models</div>
                  <div className="text-xs text-slate-500">Custom DL Architecture</div>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-705">
                  <Activity className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">97.8%</div>
                  <div className="text-xs text-slate-500">Model Test Accuracy</div>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700">
                  <FileCheck className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">Grad-CAM</div>
                  <div className="text-xs text-slate-500">Explainable AI Overlay</div>
                </div>
              </div>
            </div>

          </Rise3D>

          {/* Right Column: Enterprise Medical Monitor Illustration */}
          <Rise3D delay={0.15} className="lg:col-span-5 [perspective:1400px]">
            <DepthCard variant="dark" tilt={7} className="p-4 relative">
              {/* Radiology Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                  <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                  <span className="text-xs font-mono text-slate-400 ml-2">RADIOLOGY WORKSTATION • PACS-2026</span>
                </div>
                <div className="text-xs font-mono text-emerald-400 flex items-center space-x-1">
                  <Cpu className="w-3.5 h-3.5" />
                  <span>AortaFormer-v1</span>
                </div>
              </div>

              {/* Simulated Medical X-ray Display Window */}
              <div className="relative rounded bg-slate-950 border border-slate-800 p-2 overflow-hidden group">
                {imageSrc ? (
                  <>
                    <img
                      src={imageSrc}
                      alt="Chest X-ray Clinical Display"
                      className="w-full h-64 object-cover rounded opacity-90 transition-transform duration-300 group-hover:scale-105"
                    />

                    {/* Bounding box display (yellow for enlargement, green for normal/control) */}
                    <div 
                      className={`absolute top-[28%] left-[45%] w-24 h-20 border-2 rounded-md pointer-events-none flex flex-col justify-between p-1 bg-opacity-10 ${
                        isPositive 
                          ? 'border-amber-500 bg-amber-500/10' 
                          : 'border-emerald-500 bg-emerald-550/10'
                      }`}
                    >
                      <span className={`text-[10px] font-mono font-bold bg-slate-900/80 px-1 rounded self-start ${
                        isPositive ? 'text-amber-300' : 'text-emerald-300'
                      }`}>
                        AORTIC ARCH
                      </span>
                      <span className={`text-[9px] font-mono self-end ${
                        isPositive ? 'text-amber-200' : 'text-emerald-200'
                      }`}>
                        Width: {aorticKnobWidth}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-64 rounded bg-slate-950 border border-dashed border-slate-800 flex flex-col items-center justify-center text-slate-500">
                    <span className="text-3xl font-extrabold font-mono text-slate-800">0</span>
                    <span className="text-[11px] font-semibold mt-2">Radiology PACS Feed Standby</span>
                  </div>
                )}

                {/* DICOM Overlay Grid lines & Annotations */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>

                {/* DICOM Metadata Bar */}
                <div className="absolute bottom-2 left-2 right-2 bg-slate-900/90 backdrop-blur border border-slate-700/60 p-2 rounded text-[11px] font-mono flex items-center justify-between text-slate-300">
                  <div>
                    <span className="text-slate-400">PATIENT:</span> {patientId}
                  </div>
                  <div>
                    <span className="text-slate-400">FINDING:</span> <span className={`${
                      !caseData 
                        ? 'text-slate-400 font-bold' 
                        : isPositive 
                        ? 'text-amber-400 font-bold' 
                        : 'text-emerald-400 font-bold'
                    }`}>{condition}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">CONF:</span> <span className={`${
                      !caseData 
                        ? 'text-slate-400 font-bold' 
                        : isPositive 
                        ? 'text-amber-400 font-bold' 
                        : 'text-emerald-400 font-bold'
                    }`}>{confidence}</span>
                  </div>
                </div>
              </div>

              {/* Workstation Footer Stats */}
              <div className="grid grid-cols-2 gap-2 pt-3 text-xs font-mono text-slate-400">
                <div className="bg-slate-950 p-2 rounded border border-slate-800 flex items-center justify-between">
                  <span>Receptive Field:</span>
                  <span className="text-white font-bold">224 × 224 px</span>
                </div>
                <div className="bg-slate-950 p-2 rounded border border-slate-800 flex items-center justify-between">
                  <span>Grad-CAM Activation:</span>
                  <span className="text-blue-400 font-bold">{caseData ? 'Mediastinum' : '0'}</span>
                </div>
              </div>
            </DepthCard>
          </Rise3D>

        </div>
      </div>
    </section>
  );
}

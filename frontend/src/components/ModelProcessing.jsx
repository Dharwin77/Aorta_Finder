import React from 'react';
import { Cpu, CheckCircle2, RefreshCw, Layers, Sliders, Zap, Activity } from 'lucide-react';
import { motion } from 'framer-motion';
import { DepthCard, Rise3D, ParallaxBlob } from './effects/Depth3D';

export default function ModelProcessing({ processingState, isFinished, selectedCase, isProcessing }) {
  const modelTasks = [
    {
      id: 'preprocessing',
      name: 'Image Preprocessing',
      type: 'Histogram Equalization & Resizing',
      desc: 'CLAHE noise reduction & 224x224 Z-score matrix normalization',
      icon: Sliders,
      progress: processingState.preprocessing || 0,
    },
    {
      id: 'aortaformer',
      name: 'AortaFormer',
      type: 'ResNet Stem + CBAM Attention',
      desc: 'Channel & Spatial Attention with Feature Fusion (Primary Model)',
      icon: Layers,
      progress: processingState.aortaformer || 0,
    },
    {
      id: 'dualpathnet',
      name: 'DualPathNet',
      type: 'Dual Spatial & Frequency Stream',
      desc: 'Parallel macro-structure and micro-vascular feature extraction',
      icon: Cpu,
      progress: processingState.dualpathnet || 0,
    },
    {
      id: 'dilatedaortanet',
      name: 'DilatedAortaNet',
      type: 'Atrous Dilated Convolution Pyramid',
      desc: 'Multi-scale receptive field analysis for aortic arch curvature',
      icon: Zap,
      progress: processingState.dilatedaortanet || 0,
    },
    {
      id: 'frequencyfusionnet',
      name: 'FrequencyFusionNet',
      type: 'Fourier Domain & Spatial Fusion',
      desc: 'High-frequency spectral analysis for vascular wall boundaries',
      icon: Activity,
      progress: processingState.frequencyfusionnet || 0,
    },
    {
      id: 'edgeawarenet',
      name: 'EdgeAwareNet',
      type: 'Sobel Boundary Guided Network',
      desc: 'Gradient-aware feature pyramid for mediastinal contouring',
      icon: Cpu,
      progress: processingState.edgeawarenet || 0,
    },
  ];

  return (
    <section id="processing" className="relative py-12 bg-slate-900 text-white border-b border-slate-800 overflow-hidden">
      <ParallaxBlob speed={0.1} className="-top-16 left-1/3 w-[360px] h-[360px] bg-blue-500/10" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <Rise3D className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-4 border-b border-slate-800">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded bg-blue-900/50 border border-blue-700/50 text-blue-300 text-xs font-mono mb-2">
              <Cpu className="w-3.5 h-3.5 text-blue-400" />
              <span>GPU TENSOR PIPELINE • 5 CUSTOM ARCHITECTURES</span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Multi-Model Deep Learning Processing
            </h2>
          </div>

          <div className="mt-4 md:mt-0 flex items-center space-x-4">
            <div className="text-xs font-mono text-slate-400">
              STATUS: {isFinished && selectedCase ? (
                <span className="text-emerald-400 font-bold flex items-center inline-flex space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>INFERENCE COMPLETE</span>
                </span>
              ) : isProcessing ? (
                <span className="text-amber-400 font-bold flex items-center inline-flex space-x-1">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>PROCESSING TENSORS...</span>
                </span>
              ) : (
                <span className="text-slate-400 font-bold flex items-center inline-flex space-x-1">
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>AWAITING INGESTION</span>
                </span>
              )}
            </div>
          </div>
        </Rise3D>

        {/* 6 Processing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 [perspective:1400px]">
          {modelTasks.map((task, idx) => {
            const Icon = task.icon;
            const isDone = task.progress >= 100;

            return (
              <DepthCard
                key={task.id}
                variant="dark"
                tilt={7}
                className={`p-5 ${isDone ? 'ring-1 ring-emerald-500/40' : ''}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center border ${
                      isDone
                        ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                        : 'bg-blue-950 text-blue-400 border-blue-800'
                    }`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                        <span>{task.name}</span>
                      </h3>
                      <p className="text-[11px] font-mono text-slate-400">{task.type}</p>
                    </div>
                  </div>

                  {isDone ? (
                    <span className="flex items-center space-x-1 text-emerald-400 text-xs font-bold font-mono bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>100%</span>
                    </span>
                  ) : (
                    <span className="flex items-center space-x-1 text-blue-400 text-xs font-bold font-mono bg-blue-950/80 px-2 py-0.5 rounded border border-blue-800">
                      <RefreshCw className="w-3 h-3 animate-spin" />
                      <span>{task.progress}%</span>
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-400 mb-4 h-8 line-clamp-2 leading-relaxed">
                  {task.desc}
                </p>

                {/* Progress Bar */}
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full ${isDone ? 'bg-emerald-500' : 'bg-blue-500'}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${task.progress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </DepthCard>
            );
          })}
        </div>

      </div>
    </section>
  );
}

import React, { useState } from 'react';
import {
  Activity, ArrowRight, ShieldCheck, Eye, FileText,
  ChevronRight, Database, ExternalLink, AlertCircle, Info, Stethoscope,
  Focus, GitFork, Expand, Waves, ScanLine
} from 'lucide-react';
import { motion } from 'framer-motion';
import { DepthCard, Rise3D, FlipCard3D, Cube3DBadge, PerspectiveFloor, ParallaxBlob } from './effects/Depth3D';

const modelIcons = { AortaFormer: Focus, DualPathNet: GitFork, DilatedAortaNet: Expand, FrequencyFusionNet: Waves, EdgeAwareNet: ScanLine };

export default function HomePage({ onStartUpload, setActiveTab }) {
  const [activeWorkflowStep, setActiveWorkflowStep] = useState(1);

  const workflowSteps = [
    { 
      id: 1, 
      name: 'Dataset Collection & Ingestion', 
      desc: 'Ingestion of validated chest radiograms from clinical PACS archives.', 
      detail: 'Frontal chest projections partition under clinical radiologist validation.' 
    },
    { 
      id: 2, 
      name: 'CLAHE Contrast Preprocessing', 
      desc: 'CLAHE local contrast enhancement and size standardization to 224x224 px.', 
      detail: 'Optimizes bone-tissue interface and aortic boundaries.' 
    },
    { 
      id: 3, 
      name: 'Parallel Models Ensemble', 
      desc: 'Concurrent execution across five custom deep learning networks.', 
      detail: 'Aggregates diverse spatial and frequency representations.' 
    },
    { 
      id: 4, 
      name: 'Grad-CAM XAI Heatmaps', 
      desc: 'Pixel-level attention mapping of prediction triggers.', 
      detail: 'Projects visual overlays directly highlighting the aortic knob.' 
    },
    { 
      id: 5, 
      name: 'AI Diagnostic Reports', 
      desc: 'Generative clinical summary and exportable digital PDF report.', 
      detail: 'Summarizes diagnostic indicators for rapid clinical validation.' 
    }
  ];

  const customModelsSummary = [
    { name: 'AortaFormer', tech: 'CBAM Attention + Feature Fusion', desc: 'Registers subtle vascular boundaries via combined channel and spatial weighting.' },
    { name: 'DualPathNet', tech: 'Dual-Stream Spatial Inception', desc: 'Processes global chest shapes and local boundaries in separate parallel streams.' },
    { name: 'DilatedAortaNet', tech: 'Atrous Dilated Convolution', desc: 'Preserves spatial resolution to measure broad aortic curves without downsampling.' },
    { name: 'FrequencyFusionNet', tech: '2D Discrete Fourier Fuser', desc: 'Verifies tissue density shifts by fusing spatial pixel maps with frequency domains.' },
    { name: 'EdgeAwareNet', tech: 'Sobel-Gradient Boundary Fusion', desc: 'Uses boundary-detecting gradients to guide early filters on cardiovascular borders.' }
  ];

  const keyAdvantages = [
    { title: 'Domain-Specific Training', desc: 'Trained entirely from scratch on clinical scans (no transfer learning bias) to extract authentic radiogram anatomy.' },
    { title: 'Ensemble Voting System', desc: 'Aggregates predictions from 5 parallel CNN architectures to drastically reduce false positive outliers.' },
    { title: 'Clinician Explainability', desc: 'Generates real-time Grad-CAM heat signatures and automated diagnostic text to support clinical verification.' },
    { title: 'Lightweight & PACS-Ready', desc: 'Offers local inference speeds (< 100ms) with a design layout optimized for standard hospital diagnostic streams.' }
  ];

  return (
    <div className="bg-white space-y-0 text-slate-800">

      {/* SECTION 1: HERO (Standard Light Workstation Concept) */}
      <section className="relative bg-white border-b border-slate-200 py-16 lg:py-20 overflow-hidden [perspective:2000px]">
        <ParallaxBlob speed={0.12} className="-top-10 -left-16 w-[380px] h-[380px] bg-blue-400/10" />
        <ParallaxBlob speed={-0.08} className="top-40 -right-20 w-[320px] h-[320px] bg-indigo-400/10" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

            {/* Left Column */}
            <Rise3D className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded bg-slate-900 border border-slate-800 text-white text-xs font-semibold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4 text-blue-400" />
                <span>Enterprise Hospital Software</span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight uppercase font-['Montserrat',sans-serif]">
                Aortic Enlargement <span className="text-blue-600 block">Detection from Chest X-ray</span>
              </h1>

              <p className="text-base text-slate-650 leading-relaxed font-normal max-w-2xl">
                An AI-assisted diagnostic platform powered by an ensemble of five custom deep learning backbones. Features instant chest radiogram analysis, real-time pixel attention maps, and structured clinical summaries.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <motion.button
                  onClick={() => setActiveTab('testing')}
                  whileHover={{ y: -3, boxShadow: '0 16px 32px -12px rgba(37,99,235,0.5)' }}
                  whileTap={{ y: 0, scale: 0.97 }}
                  className="px-6 py-3 cursor-pointer bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-none border border-blue-600 flex items-center space-x-2 shadow-sm font-['Montserrat',sans-serif]"
                >
                  <span>Go to Testing</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>

                <motion.button
                  onClick={() => setActiveTab('about')}
                  whileHover={{ y: -3 }}
                  whileTap={{ y: 0, scale: 0.97 }}
                  className="px-6 py-3 cursor-pointer bg-white hover:bg-slate-50 text-slate-900 font-semibold text-sm rounded-none border border-slate-350 font-['Montserrat',sans-serif]"
                >
                  Read Technical Docs
                </motion.button>
              </div>
            </Rise3D>

            {/* Right Column - Workstation Preview */}
            <Rise3D delay={0.15} className="lg:col-span-5 [perspective:1400px]">
              <DepthCard variant="dark" tilt={7} className="p-4 relative">
                <PerspectiveFloor className="rounded-b-2xl" />
                <div className="absolute -top-4 -right-4 z-30">
                  <Cube3DBadge size={44} icon={Activity} duration={11} />
                </div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3 relative z-10">
                  <div className="flex items-center space-x-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-slate-700"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-slate-700"></div>
                    <span className="text-[10px] font-mono text-slate-400 ml-1">DIAGNOSTIC WORKSTATION</span>
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 flex items-center space-x-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
                    <span>STANDBY</span>
                  </div>
                </div>

                <div className="relative z-10 rounded-none bg-slate-950 border border-slate-850 p-2 overflow-hidden flex flex-col items-center justify-center h-56 text-slate-500">
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:16px_16px]"></div>
                  <div className="absolute top-3 left-3 w-3 h-3 border-t border-l border-slate-700"></div>
                  <div className="absolute top-3 right-3 w-3 h-3 border-t border-r border-slate-700"></div>
                  <div className="absolute bottom-3 left-3 w-3 h-3 border-b border-l border-slate-700"></div>
                  <div className="absolute bottom-3 right-3 w-3 h-3 border-b border-r border-slate-700"></div>

                  <Activity className="w-10 h-10 text-blue-500/40 mb-2 animate-pulse" />
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest text-center">Inference Engine Ready</span>
                  <span className="text-[9px] font-mono text-slate-500 mt-1">224 × 224 px | Target: Mediastinum</span>
                </div>

                <div className="mt-3 relative z-10 bg-slate-950 p-2 border border-slate-800 text-[10px] font-mono flex items-center justify-between text-slate-400">
                  <div>IMAGING: AP CHEST</div>
                  <div>CALIBRATED: READY</div>
                </div>
              </DepthCard>
            </Rise3D>

          </div>
        </div>
      </section>

      {/* SECTION 2: PATHOLOGY & CLINICAL DETECTION (Dark Slate Theme with Accents) */}
      <section className="py-16 bg-slate-900 text-white border-b border-slate-950 relative overflow-hidden [perspective:1600px]">
        {/* Subtle grid background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        <ParallaxBlob speed={0.1} className="top-10 right-1/4 w-[300px] h-[300px] bg-blue-500/10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            <div className="lg:col-span-6 space-y-5">
              <span className="text-xs font-bold text-blue-400 uppercase tracking-wider block font-mono">Clinical Details</span>
              <h2 className="text-3xl font-extrabold tracking-tight font-['Montserrat',sans-serif] uppercase text-white leading-tight">
                Aortic Enlargement Disease & Detection
              </h2>
              
              <div className="space-y-4 text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                <p>
                  <strong className="text-white">Aortic Enlargement</strong> refers to the abnormal widening or dilatation of the thoracic aorta. It is often an asymptomatic ("silent") pathology that develops over years, commonly caused by hypertension, atherosclerosis, or genetic conditions. Left untreated, it can expand further, predisposing patients to life-threatening emergencies like an <strong className="text-white">aortic dissection</strong> or thoracic aortic rupture.
                </p>
                <p>
                  In standard clinical practice, detecting this dilatation involves evaluating a posterio-anterior (PA) chest X-ray. Specifically, radiologists look for signs of mediastinal shadow widening, shifts in the tracheal margins, and shifts in the <strong className="text-white">aortic knob contour</strong> (a width threshold typically exceeding 35.0 mm).
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 lg:pt-0 [perspective:1200px]">

              {/* Metric Card 1 */}
              <DepthCard variant="dark" tilt={8} className="p-5 space-y-3">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="w-5 h-5 text-amber-500" />
                  <span className="text-xs font-bold uppercase font-['Montserrat',sans-serif] tracking-wider text-white">Diagnostic Standard</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Aortic knob width greater than <strong className="text-white">35.0 mm</strong> serves as the primary quantitative target. Enlargement flags alert clinicians to perform follow-up echocardiography or CT scans.
                </p>
              </DepthCard>

              {/* Metric Card 2 */}
              <DepthCard variant="dark" tilt={8} className="p-5 space-y-3">
                <div className="flex items-center space-x-2">
                  <Stethoscope className="w-5 h-5 text-blue-400" />
                  <span className="text-xs font-bold uppercase font-['Montserrat',sans-serif] tracking-wider text-white">X-ray Triggers</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  AI validation tracks subtle mediastinal contour changes, identifying early dilatation that might escape macro visual inspection under busy hospital shifts.
                </p>
              </DepthCard>

              {/* Stat Indicator 1 */}
              <DepthCard variant="dark" tilt={4} className="p-5 flex items-center justify-between col-span-1 sm:col-span-2">
                <div>
                  <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Ensemble Screening Accuracy</h4>
                  <p className="text-2xl font-extrabold text-blue-400 mt-1">97.8% Sensitivity Score</p>
                </div>
                <div className="text-right">
                  <span className="inline-block px-2.5 py-1 text-[10px] bg-slate-900 border border-slate-850 font-bold text-slate-400 rounded-none uppercase">Validated Target</span>
                </div>
              </DepthCard>

            </div>

          </div>
        </div>
      </section>

      {/* SECTION 3: CORE SYSTEM BENEFITS (Light Theme - Minimal Border Separators) */}
      <section className="relative py-16 bg-slate-50 border-b border-slate-200 overflow-hidden">
        <ParallaxBlob speed={0.1} className="top-0 left-1/2 w-[360px] h-[360px] bg-blue-300/10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Rise3D className="mb-10 text-center max-w-3xl mx-auto">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block mb-1">Key Advantages</span>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight font-['Montserrat',sans-serif] uppercase">
              System Benefits & Features
            </h2>
            <div className="w-12 h-1 bg-blue-600 mx-auto mt-3"></div>
          </Rise3D>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 [perspective:1200px]">
            {keyAdvantages.map((adv, idx) => (
              <DepthCard key={idx} tilt={8} className="p-6 border-t-4 border-t-blue-600 flex flex-col justify-between">
                <div>
                  <span className="text-2xl font-black font-mono text-slate-200 block mb-2">0{idx + 1}</span>
                  <h3 className="text-xs font-extrabold text-slate-950 uppercase tracking-wider font-['Montserrat',sans-serif] mb-2">{adv.title}</h3>
                  <p className="text-[11px] text-slate-650 leading-relaxed font-normal">{adv.desc}</p>
                </div>
              </DepthCard>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: FIVE CUSTOM ARCHITECTURES (Clean Grid with Hover Glows on Blue Gradient details) */}
      <section className="py-16 bg-white border-b border-slate-200 [perspective:1800px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <Rise3D className="flex flex-col md:flex-row md:items-end justify-between mb-10 border-l-4 border-blue-600 pl-4">
            <div>
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block mb-1">Deep Learning Backbones</span>
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight font-['Montserrat',sans-serif] uppercase">
                Five Custom Architectures
              </h2>
            </div>
            <motion.button
              onClick={() => setActiveTab('about')}
              whileHover={{ y: -2 }}
              className="mt-3 md:mt-0 inline-flex items-center space-x-1.5 text-xs font-bold text-blue-600 hover:text-blue-750 cursor-pointer self-start border border-blue-600/20 px-3 py-1.5 hover:bg-blue-50/50"
            >
              <span>Explore Formulas</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </motion.button>
          </Rise3D>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-5">
            {customModelsSummary.map((model, idx) => {
              const Icon = modelIcons[model.name] || Activity;
              return (
                <FlipCard3D
                  key={idx}
                  height="h-56"
                  front={
                    <div className="absolute inset-0 rounded-2xl border border-slate-200 bg-slate-50 p-5 flex flex-col justify-between shadow-[0_18px_36px_-20px_rgba(15,23,42,0.25)]">
                      <div>
                        <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/30 mb-3">
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-[9px] font-mono font-bold text-blue-600 bg-blue-50/70 border border-blue-100 px-1.5 py-0.5 uppercase block w-fit mb-2">
                          {model.tech.split(' ')[0]}
                        </span>
                        <h3 className="text-xs font-extrabold font-['Montserrat',sans-serif] text-slate-900 uppercase">{model.name}</h3>
                      </div>
                      <span className="text-[9px] text-slate-400 font-mono uppercase tracking-wider">Hover / tap to flip</span>
                    </div>
                  }
                  back={
                    <div className="absolute inset-0 rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950 p-5 flex items-center shadow-[0_18px_36px_-20px_rgba(2,6,23,0.5)]">
                      <p className="text-[11px] text-slate-300 leading-relaxed">{model.desc}</p>
                    </div>
                  }
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5: INFERENCE PIPELINE (Split Stepper Container with Dark Mode Terminal Box) */}
      <section className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <Rise3D className="mb-10">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block mb-1">Inference Pipeline</span>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight font-['Montserrat',sans-serif] uppercase">
              End-to-End Workflow
            </h2>
          </Rise3D>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch [perspective:1600px]">
            {/* Interactive Timeline Controls */}
            <div className="lg:col-span-2 space-y-2 flex flex-col justify-center">
              {workflowSteps.map((step) => {
                const isActive = step.id === activeWorkflowStep;
                return (
                  <motion.div
                    key={step.id}
                    onClick={() => setActiveWorkflowStep(step.id)}
                    whileHover={{ x: isActive ? 4 : 2 }}
                    className={`flex items-center justify-between p-3.5 cursor-pointer border transition-colors ${
                      isActive
                        ? 'bg-blue-605 bg-blue-600 text-white border-blue-600 shadow-md translate-x-1'
                        : 'bg-white text-slate-800 border-slate-205 hover:bg-slate-100/50 hover:border-slate-350'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className={`w-6 h-6 flex items-center justify-center font-mono text-[10px] font-bold ${
                        isActive ? 'bg-slate-900 text-white font-extrabold' : 'bg-slate-150 text-slate-650'
                      }`}>
                        0{step.id}
                      </span>
                      <span className="text-xs font-bold font-['Montserrat',sans-serif] uppercase tracking-wide">{step.name}</span>
                    </div>
                    <ChevronRight className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  </motion.div>
                );
              })}
            </div>

            {/* Spec Box Visual */}
            <DepthCard variant="dark" tilt={6} className="lg:col-span-1 p-6 flex flex-col justify-between">
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-600/5 rounded-full blur-2xl"></div>

              <div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                  <span className="text-[10px] font-mono text-blue-400 font-bold uppercase tracking-widest">Active Spec Details</span>
                  <span className="text-2xl font-mono font-bold text-slate-700">0{activeWorkflowStep}</span>
                </div>

                <h4 className="text-sm font-bold font-['Montserrat',sans-serif] text-white uppercase mb-2">
                  {workflowSteps[activeWorkflowStep - 1].name}
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed font-normal mb-4">
                  {workflowSteps[activeWorkflowStep - 1].desc}
                </p>

                <div className="p-3 bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-350 leading-relaxed border-l-2 border-l-blue-500">
                  <span className="text-blue-400 block mb-1 font-bold text-[9px] uppercase tracking-wider">TECHNICAL SPECIFICATION:</span>
                  {workflowSteps[activeWorkflowStep - 1].detail}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-850 mt-6 flex justify-between text-[9px] font-mono text-slate-600">
                <span>STAGE: ACTIVE</span>
                <span>PACS HOST DAEMON</span>
              </div>
            </DepthCard>
          </div>
        </div>
      </section>

      {/* SECTION 6: CTA (Deep Blue Graphic Footer Card) */}
      <section className="py-16 bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 text-white text-center border-b border-slate-950 relative overflow-hidden [perspective:1600px]">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:32px_32px]"></div>
        <PerspectiveFloor />

        <Rise3D className="max-w-4xl mx-auto px-4 relative z-10 space-y-5">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight uppercase font-['Montserrat',sans-serif] text-transparent bg-clip-text bg-gradient-to-r from-white to-blue-200">
            Ready to Analyze a Chest X-ray?
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm max-w-lg mx-auto leading-relaxed font-normal">
            Upload radiographs into the testing segment to trigger visual attention overlays and draft clinical reports on-the-fly.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
            <motion.button
              onClick={() => setActiveTab('testing')}
              whileHover={{ y: -3, boxShadow: '0 16px 32px -10px rgba(37,99,235,0.6)' }}
              whileTap={{ y: 0, scale: 0.97 }}
              className="w-full sm:w-auto cursor-pointer px-7 py-3 bg-blue-600 hover:bg-blue-700 text-xs font-bold uppercase tracking-wider rounded-none border border-blue-600 shadow-md font-['Montserrat',sans-serif]"
            >
              Start Testing Area
            </motion.button>
            <motion.button
              onClick={() => setActiveTab('about')}
              whileHover={{ y: -3 }}
              whileTap={{ y: 0, scale: 0.97 }}
              className="w-full sm:w-auto cursor-pointer px-7 py-3 bg-slate-800 hover:bg-slate-950 text-xs font-bold uppercase tracking-wider rounded-none border border-slate-700 font-['Montserrat',sans-serif]"
            >
              View Documentation
            </motion.button>
          </div>
        </Rise3D>
      </section>

    </div>
  );
}

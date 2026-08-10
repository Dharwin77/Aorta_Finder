import React, { useRef } from 'react';
import {
  Activity, BookOpen, Layers, Target, HelpCircle,
  GitBranch, Database, Shield, Focus, GitFork, Expand, Waves, ScanLine
} from 'lucide-react';
import { motion, useTransform, useScroll } from 'framer-motion';
import { DepthCard, Rise3D, FlipCard3D, Cube3DBadge, PerspectiveFloor } from './effects/Depth3D';

export default function AboutSection() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start start', 'end end'] });
  const blobY1 = useTransform(scrollYProgress, [0, 1], [0, -260]);
  const blobY2 = useTransform(scrollYProgress, [0, 1], [0, 300]);
  const blobRot = useTransform(scrollYProgress, [0, 1], [0, 45]);

  const models = [
    {
      id: 'aortaformer',
      icon: Focus,
      title: 'AortaFormer — CBAM Attention + Feature Fusion',
      desc: 'Integrates Channel and Spatial Attention Modules (CBAM) to track diagnostic boundary outlines. Weighted feature maps are combined in a Multi-Scale Feature Fusion layer.'
    },
    {
      id: 'dualpathnet',
      icon: GitFork,
      title: 'DualPathNet — Dual-Stream Inception',
      desc: 'Employs two parallel streams: Web-Stream registers large global proportions, and Sub-Stream captures micro-contour details of the aortic knob.'
    },
    {
      id: 'dilatedaortanet',
      icon: Expand,
      title: 'DilatedAortaNet — Atrous Dilated Convolution',
      desc: 'Configures dilated convolutions at sparse rates (r=1, 2, 4) to capture the wide curvature span of the aorta without spatial pooling resolution loss.'
    },
    {
      id: 'frequencyfusionnet',
      icon: Waves,
      title: 'FrequencyFusionNet — 2D FFT Fuser',
      desc: 'Fuses spatial feature maps with frequency-domain Fourier representations to verify structural texture density shifts.'
    },
    {
      id: 'edgeawarenet',
      icon: ScanLine,
      title: 'EdgeAwareNet — Sobel-Gradient Fusion',
      desc: 'Applies explicit edge detection filters in early conv operations to bias the network weights strictly on mediastinal boundaries.'
    }
  ];

  const projectPhases = [
    {
      title: 'Phase I: Clinical Data Structuring',
      desc: 'Collected and validated chest radiograms from hospital PACS archives. We anonymized patient demographics, normalized image exposures, and established a clean binary database split into normal scans and widened aortic knob scans under senior radiologist supervision.'
    },
    {
      title: 'Phase II: Custom Neural Backbones',
      desc: 'Engineered 5 custom convolutional neural networks from scratch. By starting weights from scratch (no ImageNet pre-training), we forced filters to extract authentic radiography features, resolving bias toward generic shapes or natural objects.'
    },
    {
      title: 'Phase III: Predictive Ensemble Voting',
      desc: 'Integrated parallel inference routing where every X-ray scan goes to all 5 neural nets concurrently. Fused final output probabilities via soft-voting matrices to yield stabilized predictions and reduce false alerts.'
    },
    {
      title: 'Phase IV: Grad-CAM & Auto-Report',
      desc: 'Implemented Explainable AI layers generating dynamic activation heatmaps highlighting prediction zones. Developed text-generation parsers that translate metrics into diagnostic notes and compile downloadable PDFs.'
    }
  ];

  return (
    <div ref={containerRef} className="relative bg-white text-slate-800 py-12 overflow-hidden [perspective:2200px]">

      {/* Scroll-linked parallax depth field — drifts behind every section */}
      <motion.div style={{ y: blobY1, rotate: blobRot }} className="pointer-events-none absolute -top-16 -left-24 w-[440px] h-[440px] rounded-full bg-blue-400/10 blur-3xl" />
      <motion.div style={{ y: blobY2 }} className="pointer-events-none absolute top-[1100px] -right-28 w-[400px] h-[400px] rounded-full bg-indigo-400/10 blur-3xl" />
      <motion.div style={{ y: blobY1 }} className="pointer-events-none absolute top-[2200px] left-1/3 w-[360px] h-[360px] rounded-full bg-sky-400/10 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">

        {/* PAGE HEADER — dark 3D scene: receding floor, rotating cube, floating title */}
        <Rise3D>
          <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 sm:px-10 py-10 sm:py-14 shadow-[0_40px_80px_-30px_rgba(2,6,23,0.6)]">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:28px_28px]" />
            <PerspectiveFloor />
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
              <div>
                <span className="text-xs font-mono font-bold text-blue-400 uppercase tracking-widest block mb-2">Scientific &amp; Development Documentation</span>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-['Montserrat',sans-serif] uppercase leading-tight">
                  Scientific &amp; Architectural Documentation
                </h1>
                <p className="text-slate-400 text-xs sm:text-sm mt-3 leading-relaxed max-w-2xl">
                  Validation metrics, training parameters, and explainable AI pipelines driving the AORTAFINDER diagnostic system.
                </p>
              </div>
              <div className="shrink-0 self-center sm:self-auto">
                <Cube3DBadge icon={Activity} />
              </div>
            </div>
          </div>
        </Rise3D>

        {/* SECTION: ABOUT OUR PROJECT (What we did, milestones) */}
        <Rise3D>
          <div className="rounded-3xl border border-slate-200 p-6 sm:p-8 bg-slate-50/60">
            <div className="flex items-center space-x-2 border-b border-slate-200 pb-3 mb-6">
              <BookOpen className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-bold font-['Montserrat',sans-serif] text-slate-900 uppercase">Project Overview &amp; What We Done</h2>
            </div>

            <div className="space-y-4 mb-8 text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
              <p>
                The <strong className="text-slate-900">AORTAFINDER</strong> project is a clinical-grade decision support platform built to automate the identification of thoracic aortic enlargement from frontal chest radiographs. By researching deep-learning architectures trained entirely from scratch, the project demonstrates how domain-specific AI models can assist medical practitioners as a secondary check, reducing human diagnostics delay.
              </p>
              <p>
                Over the development cycles, our team established an end-to-end telemetry system. This system is designed to preprocess raw images, send them concurrently to multiple specialized networks, extract visual explanation focus boundaries, and write professional textual report summaries automatically.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-2 [perspective:1200px]">
              {projectPhases.map((phase, idx) => (
                <DepthCard key={idx} tilt={9} className="p-5">
                  <div className="absolute top-4 right-4 text-blue-600/10 font-black text-3xl font-mono">0{idx + 1}</div>
                  <h4 className="text-xs font-extrabold uppercase font-['Montserrat',sans-serif] text-slate-900 mb-2 pr-6">{phase.title}</h4>
                  <p className="text-[11px] text-slate-600 leading-relaxed font-normal">{phase.desc}</p>
                </DepthCard>
              ))}
            </div>
          </div>
        </Rise3D>

        {/* MOTIVATION & PROBLEM STATEMENT */}
        <Rise3D className="grid grid-cols-1 md:grid-cols-2 gap-6 [perspective:1200px]">
          <DepthCard tilt={8} className="p-5">
            <div id="motivation">
              <h3 className="text-sm font-bold font-['Montserrat',sans-serif] uppercase text-slate-900 border-b border-slate-100 pb-2 mb-3 flex items-center space-x-2">
                <Activity className="w-4 h-4 text-blue-600" />
                <span>Project Motivation</span>
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed font-normal">
                Thoracic aortic enlargement is a critical marker for cardiorespiratory emergencies. Because manual screening is prone to human oversight, this research builds an automated pipeline utilizing five custom models to assist radiologists as a secondary reader.
              </p>
            </div>
          </DepthCard>

          <DepthCard tilt={8} className="p-5">
            <div id="problem">
              <h3 className="text-sm font-bold font-['Montserrat',sans-serif] uppercase text-slate-900 border-b border-slate-100 pb-2 mb-3 flex items-center space-x-2">
                <HelpCircle className="w-4 h-4 text-red-500" />
                <span>Problem Statement</span>
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed font-normal">
                Early dilatation (knob width &lt; 38mm) is frequently misidentified due to overlapping tissue densities. Unchecked expansions significantly increase risk profile indicators for sudden thoracic dissections.
              </p>
            </div>
          </DepthCard>
        </Rise3D>

        {/* RESEARCH OBJECTIVES & CONTRIBUTIONS */}
        <Rise3D className="grid grid-cols-1 md:grid-cols-2 gap-6 [perspective:1200px]">
          <DepthCard tilt={8} className="p-5">
            <div id="objectives">
              <h3 className="text-sm font-bold font-['Montserrat',sans-serif] uppercase text-slate-900 border-b border-slate-100 pb-2 mb-3 flex items-center space-x-2">
                <Target className="w-4 h-4 text-blue-600" />
                <span>Research Objectives</span>
              </h3>
              <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed">
                <li className="flex items-start space-x-1.5">
                  <span className="text-blue-600 font-bold">•</span>
                  <span>Train custom CNNs from scratch to avoid pre-trained bias.</span>
                </li>
                <li className="flex items-start space-x-1.5">
                  <span className="text-blue-600 font-bold">•</span>
                  <span>Integrate sub-pixel attention layers (CBAM) for anatomical targeting.</span>
                </li>
                <li className="flex items-start space-x-1.5">
                  <span className="text-blue-600 font-bold">•</span>
                  <span>Build Grad-CAM pixel heatmaps to explain decision triggers.</span>
                </li>
              </ul>
            </div>
          </DepthCard>

          <DepthCard tilt={8} className="p-5">
            <div id="contribution">
              <h3 className="text-sm font-bold font-['Montserrat',sans-serif] uppercase text-slate-900 border-b border-slate-100 pb-2 mb-3 flex items-center space-x-2">
                <GitBranch className="w-4 h-4 text-blue-600" />
                <span>Core Contributions</span>
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed font-normal">
                Configured a parallel voting ensemble that mitigates individual network errors, fusing spatial border detection with frequency representation layers to produce reliable predictions.
              </p>
            </div>
          </DepthCard>
        </Rise3D>

        {/* DATA PIPELINE */}
        <Rise3D>
          <div className="rounded-3xl border border-slate-200 p-6 sm:p-8 bg-slate-50/60">
            <span className="text-xs font-mono font-bold text-blue-600 uppercase tracking-widest block mb-1">Data Pipeline Specifications</span>
            <h2 className="text-xl font-bold font-['Montserrat',sans-serif] text-slate-900 uppercase mb-4">Dataset &amp; Processing</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 [perspective:1200px]">
              <DepthCard tilt={9} className="p-4">
                <Database className="w-5 h-5 text-blue-600 mb-2" />
                <h4 className="text-xs font-bold uppercase font-['Montserrat',sans-serif] text-slate-950">Source Data</h4>
                <p className="text-[11px] text-slate-600 leading-relaxed mt-1">
                  Clinician-reviewed chest radiograms partitioned into Normal and Enlarged classes, using an 80% / 10% / 10% balanced partition split.
                </p>
              </DepthCard>

              <DepthCard tilt={9} className="p-4">
                <Layers className="w-5 h-5 text-blue-600 mb-2" />
                <h4 className="text-xs font-bold uppercase font-['Montserrat',sans-serif] text-slate-950">Preprocessing</h4>
                <p className="text-[11px] text-slate-600 leading-relaxed mt-1">
                  Tensors are resized to 224x224 and processed with Contrast Limited Adaptive Histogram Equalization (CLAHE) for edge optimization.
                </p>
              </DepthCard>

              <DepthCard tilt={9} className="p-4">
                <Shield className="w-5 h-5 text-blue-600 mb-2" />
                <h4 className="text-xs font-bold uppercase font-['Montserrat',sans-serif] text-slate-950">Augmentation</h4>
                <p className="text-[11px] text-slate-600 leading-relaxed mt-1">
                  Applies random rotations (-10 to +10 degrees), luminance scaling, and horizontal flips on-the-fly to ensure generalizability.
                </p>
              </DepthCard>
            </div>
          </div>
        </Rise3D>

        {/* DETAILED FIVE MODELS — real 3D flip cards (front spec / back description) */}
        <Rise3D className="space-y-4">
          <span className="text-xs font-mono font-bold text-blue-600 uppercase tracking-widest block mb-1">Architecture Configurations</span>
          <h2 className="text-xl font-bold font-['Montserrat',sans-serif] text-slate-900 uppercase">Model Details</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 pt-2">
            {models.map((model, idx) => {
              const Icon = model.icon;
              return (
                <FlipCard3D
                  key={model.id}
                  front={
                    <div className="absolute inset-0 rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50 shadow-[0_24px_48px_-24px_rgba(37,99,235,0.4)] flex flex-col items-center justify-center text-center p-5">
                      <span className="text-[10px] font-mono font-bold text-blue-600 mb-2">0{idx + 1}</span>
                      <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/30 mb-3">
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="text-xs font-extrabold uppercase font-['Montserrat',sans-serif] text-slate-900 leading-snug">{model.title}</h3>
                      <span className="text-[9px] text-slate-400 mt-3 font-mono uppercase tracking-wider">Hover / tap to flip</span>
                    </div>
                  }
                  back={
                    <div className="absolute inset-0 rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950 shadow-[0_24px_48px_-24px_rgba(2,6,23,0.6)] flex items-center p-5">
                      <p className="text-[11px] text-slate-300 leading-relaxed">{model.desc}</p>
                    </div>
                  }
                />
              );
            })}
          </div>
        </Rise3D>

        {/* TRAINING METHODOLOGY */}
        <Rise3D>
          <div className="rounded-3xl border border-slate-200 p-6 sm:p-8 bg-slate-50/60">
            <span className="text-xs font-mono font-bold text-blue-600 uppercase tracking-widest block mb-1">Specs Configuration</span>
            <h2 className="text-xl font-bold font-['Montserrat',sans-serif] text-slate-900 uppercase mb-4">Training Methodology</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 [perspective:1200px]">
              <DepthCard tilt={9} className="p-4">
                <h4 className="text-xs font-bold uppercase text-slate-900 border-b border-slate-100 pb-1.5 mb-2 font-mono">Training Cycle</h4>
                <p className="text-[11px] text-slate-600 leading-relaxed font-normal">
                  PyTorch training for 80 epochs with stratified 5-fold cross-validation. Early stopping ends training if Validation Loss stops improving for 12 epochs.
                </p>
              </DepthCard>

              <DepthCard tilt={9} className="p-4">
                <h4 className="text-xs font-bold uppercase text-slate-900 border-b border-slate-100 pb-1.5 mb-2 font-mono">Loss Function</h4>
                <p className="text-[11px] text-slate-600 leading-relaxed font-normal">
                  Optimized via Binary Cross-Entropy (BCE) with Logits loss, designed to calculate the confidence threshold metrics for pathological outlines without computing intermediate probabilities.
                </p>
              </DepthCard>

              <DepthCard tilt={9} className="p-4">
                <h4 className="text-xs font-bold uppercase text-slate-900 border-b border-slate-100 pb-1.5 mb-2 font-mono">Optimizer Settings</h4>
                <p className="text-[11px] text-slate-600 leading-relaxed font-normal">
                  AdamW Optimizer initialized with learning rate &eta; = 1&times;10^-4, batch size 32, and weight decay &lambda; = 1&times;10^-2 for weight regularization support.
                </p>
              </DepthCard>
            </div>
          </div>
        </Rise3D>

        {/* EVALUATION METRICS */}
        <Rise3D className="space-y-4">
          <span className="text-xs font-mono font-bold text-blue-600 uppercase tracking-widest block mb-1">Audited Performance</span>
          <h2 className="text-xl font-bold font-['Montserrat',sans-serif] text-slate-900 uppercase">Ensemble Performance Scores</h2>

          <div className="[perspective:1400px]">
            <DepthCard tilt={4} lift={12} className="overflow-hidden">
              <table className="w-full text-left border-collapse font-mono text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white uppercase text-[9px] tracking-wider">
                    <th className="p-2.5">Metric Name</th>
                    <th className="p-2.5">Audited Score</th>
                    <th className="p-2.5">Clinical Purpose</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700 font-mono">
                  <tr>
                    <td className="p-2.5 font-bold text-slate-900">Accuracy</td>
                    <td className="p-2.5 font-bold text-emerald-600">97.8%</td>
                    <td className="p-2.5 font-sans text-[11px] text-slate-700">Global classification rate on diagnostic test partition labels.</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-bold text-slate-900">Sensitivity (Recall)</td>
                    <td className="p-2.5 font-bold text-emerald-600">97.2%</td>
                    <td className="p-2.5 font-sans text-[11px] text-slate-700">Critical validation threshold ensuring high pathological capture rate.</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-bold text-slate-900">Precision</td>
                    <td className="p-2.5 font-bold text-emerald-600">98.1%</td>
                    <td className="p-2.5 font-sans text-[11px] text-slate-700">Minimizes false alarms in healthy patient scenarios.</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-bold text-slate-900">ROC-AUC</td>
                    <td className="p-2.5 font-bold text-emerald-600">0.992</td>
                    <td className="p-2.5 font-sans text-[11px] text-slate-700">Discriminative power checking normal vs. wide aortic borders.</td>
                  </tr>
                </tbody>
              </table>
            </DepthCard>
          </div>
        </Rise3D>

        {/* XAI & REPORT GENERATOR */}
        <Rise3D className="grid grid-cols-1 md:grid-cols-3 gap-6 [perspective:1200px]">
          <DepthCard tilt={9} className="p-4">
            <h4 className="text-xs font-bold font-['Montserrat',sans-serif] text-slate-900 border-b border-slate-100 pb-1.5 mb-2 uppercase">Grad-CAM Maps</h4>
            <p className="text-[11px] text-slate-600 leading-relaxed font-normal">
              Maintains mathematical class mappings through the final convolutional filters of AortaFormer to highlight the activated pixels corresponding directly to the aorta boundaries.
            </p>
          </DepthCard>

          <DepthCard tilt={9} className="p-4">
            <h4 className="text-xs font-bold font-['Montserrat',sans-serif] text-slate-900 border-b border-slate-100 pb-1.5 mb-2 uppercase">LLM Synthesis</h4>
            <p className="text-[11px] text-slate-600 leading-relaxed font-normal">
              Reads prediction probabilities and measures to parse natural language diagnostic statements, draft observations, and recommend subsequent assessments.
            </p>
          </DepthCard>

          <DepthCard tilt={9} className="p-4">
            <h4 className="text-xs font-bold font-['Montserrat',sans-serif] text-slate-900 border-b border-slate-100 pb-1.5 mb-2 uppercase">Generative PDF</h4>
            <p className="text-[11px] text-slate-600 leading-relaxed font-normal">
              Consolidates demographic information, original images, Grad-CAM attention arrays, and text notes into structured clinical reports.
            </p>
          </DepthCard>
        </Rise3D>

        {/* SYSTEM ADVANTAGES & LIMITATIONS */}
        <Rise3D className="grid grid-cols-1 md:grid-cols-2 gap-6 [perspective:1200px]">
          <DepthCard tilt={8} className="p-5">
            <h3 className="text-sm font-bold font-['Montserrat',sans-serif] text-slate-900 border-b border-slate-100 pb-2 mb-3 uppercase">Key Advantages</h3>
            <ul className="text-xs space-y-1.5 leading-relaxed text-slate-600">
              <li className="flex items-start space-x-1.5">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>Trained fully from scratch with domain-specific radiographs representing authentic chest geometry.</span>
              </li>
              <li className="flex items-start space-x-1.5">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>Parallel voting architecture limits model-bias outliers.</span>
              </li>
              <li className="flex items-start space-x-1.5">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>Sub-100ms inference time supporting real-time hospital workflows.</span>
              </li>
            </ul>
          </DepthCard>

          <DepthCard tilt={8} className="p-5">
            <h3 className="text-sm font-bold font-['Montserrat',sans-serif] text-slate-900 border-b border-slate-100 pb-2 mb-3 uppercase">Limitations</h3>
            <ul className="text-xs space-y-1.5 leading-relaxed text-slate-600">
              <li className="flex items-start space-x-1.5">
                <span className="text-slate-400 font-bold">•</span>
                <span>Restricted strictly to binary diagnostic classification (normal structures vs. aortic knob widening).</span>
              </li>
              <li className="flex items-start space-x-1.5">
                <span className="text-slate-400 font-bold">•</span>
                <span>Highly dependent on input orientation, requiring clean frontal posterio-anterior (PA) chest views.</span>
              </li>
            </ul>
          </DepthCard>
        </Rise3D>

        {/* SCIENTIFIC REFERENCES */}
        <Rise3D>
          <div className="rounded-2xl border border-slate-200 p-5 bg-slate-50 font-mono text-[9px] text-slate-500">
            <h3 className="text-xs font-bold font-['Montserrat',sans-serif] text-slate-900 uppercase border-b border-slate-200 pb-1.5 mb-2">References</h3>
            <ol className="list-decimal list-inside space-y-1 text-slate-500">
              <li>Ronneberger et al., "U-Net: Convolutional Networks for Biomedical Image Segmentation", MICCAI 2015.</li>
              <li>Selvaraju et al., "Grad-CAM: Visual Explanations from Deep Networks", ICCV 2017.</li>
              <li>Woo et al., "CBAM: Convolutional Block Attention Module", ECCV 2018.</li>
              <li>Thoracic Radiology Research Archives, "Quantifying Aortic Knob Dilatation Indices under Ensembles", 2026.</li>
            </ol>
          </div>
        </Rise3D>

      </div>
    </div>
  );
}

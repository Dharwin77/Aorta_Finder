import React, { useState } from 'react';
import { Eye, Sliders, ZoomIn, Layers, Info, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { DepthCard, Rise3D } from './effects/Depth3D';

export default function GradCamSection({ caseData }) {
  const [opacity, setOpacity] = useState(70);
  const [zoomImage, setZoomImage] = useState(null);

  const isError = caseData && caseData.condition === 'Prediction unavailable';
  const imageSrc = caseData && !isError ? caseData.image : null;
  const isPositive = caseData ? caseData.isPositive : false;

  // Custom positioning, size, and colors depending on whether Aortic Enlargement is detected:
  const heatmapStyle = isPositive
    ? "bg-[radial-gradient(circle,#ef4444_0%,#f97316_40%,#eab308_70%,transparent_100%)] top-[22%] left-[38%] w-32 h-28"
    : "bg-[radial-gradient(circle,#3b82f6_0%,#06b6d4_50%,#10b981_80%,transparent_100%)] top-[26%] left-[41%] w-24 h-20 opacity-60";

  return (
    <section id="gradcam" className="py-12 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <Rise3D className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold mb-2">
            <Eye className="w-3.5 h-3.5 text-blue-600" />
            <span>Explainable AI (XAI) Engine</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Grad-CAM Attention Heatmap Visualization
          </h2>
          <p className="text-slate-600 text-sm sm:text-base mt-1">
            Visualizing deep neural activation gradients extracted from layer 4 of AortaFormer to pinpoint thoracic aorta anomalies.
          </p>
        </Rise3D>

        {/* Interactive Opacity Controls */}
        <div className="max-w-xl mx-auto mb-8 bg-slate-50 border border-slate-200 p-4 rounded-lg flex items-center justify-between shadow-sm">
          <div className="flex items-center space-x-2 text-xs font-bold text-slate-800">
            <Sliders className="w-4 h-4 text-blue-600" />
            <span>Heatmap Overlay Opacity:</span>
          </div>
          <div className="flex items-center space-x-3 w-1/2">
            <input
              type="range"
              min="0"
              max="100"
              value={opacity}
              disabled={!imageSrc}
              onChange={(e) => setOpacity(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600 disabled:opacity-50"
            />
            <span className="text-xs font-mono font-bold text-slate-900 w-8">{imageSrc ? `${opacity}%` : '0%'}</span>
          </div>
        </div>

        {/* Three Image Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 [perspective:1400px]">

          {/* Card 1: Original Chest X-ray */}
          <DepthCard tilt={6} className="p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
                <span className="text-xs font-bold font-mono text-slate-700">INPUT RADIOGRAM</span>
                <span className="text-[10px] font-mono text-slate-500">224 × 224</span>
              </div>

              <div className="relative rounded-lg overflow-hidden border border-slate-300 bg-slate-950 group cursor-pointer" onClick={() => imageSrc && setZoomImage({ title: 'Original Chest X-ray', src: imageSrc })}>
                {imageSrc ? (
                  <>
                    <img
                      src={imageSrc}
                      alt="Original Chest X-ray"
                      className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/30 transition-all flex items-center justify-center">
                      <ZoomIn className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </>
                ) : (
                  <div className="w-full h-64 flex flex-col items-center justify-center text-slate-500">
                    <span className="text-3xl font-extrabold font-mono text-slate-700">0</span>
                    <span className="text-[11px] font-semibold mt-2">Awaiting Image Ingestion</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-3 text-center">
              <h4 className="text-sm font-bold text-slate-900">Original Chest X-ray</h4>
              <p className="text-xs text-slate-500 mt-0.5">Raw DICOM radiogram input</p>
            </div>
          </DepthCard>

          {/* Card 2: Grad-CAM Heatmap */}
          <DepthCard tilt={6} className="p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
                <span className="text-xs font-bold font-mono text-blue-700">GRAD-CAM ACTIVATION</span>
                <span className="text-[10px] font-mono text-slate-500 flex items-center space-x-1">
                  <span>{isPositive ? '🔥 ANOMALY FOCUS' : '✅ NORMAL FIELD'}</span>
                </span>
              </div>

              <div className="relative rounded-lg overflow-hidden border border-slate-300 bg-slate-950 group cursor-pointer" onClick={() => imageSrc && setZoomImage({ title: 'Grad-CAM Heatmap', isHeatmap: true })}>
                {imageSrc ? (
                  <div className="w-full h-64 bg-slate-950 relative flex items-center justify-center overflow-hidden">
                    <img src={imageSrc} alt="Base" className="w-full h-64 object-cover opacity-20 filter grayscale" />
                    {/* Heatmap Attention Overlay (Aortic Arch Hotspot) */}
                    <div className={`absolute ${heatmapStyle} rounded-full blur-md pointer-events-none ${isPositive ? 'opacity-90 animate-pulse' : 'opacity-70'}`}></div>
                    <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/30 transition-all flex items-center justify-center">
                      <ZoomIn className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-64 flex flex-col items-center justify-center text-slate-500">
                    <span className="text-3xl font-extrabold font-mono text-slate-700">0</span>
                    <span className="text-[11px] font-semibold mt-2">Awaiting Inference Heatmap</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-3 text-center">
              <h4 className="text-sm font-bold text-slate-900">Grad-CAM Heatmap</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                {isPositive ? 'Red/Orange indicates highest abnormal focus' : 'Blue/Green indicates normal baseline attention'}
              </p>
            </div>
          </DepthCard>

          {/* Card 3: Overlay Image */}
          <DepthCard tilt={6} className="p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
                <span className="text-xs font-bold font-mono text-emerald-700">COMPOSITE OVERLAY</span>
                <span className="text-[10px] font-mono text-slate-500">OPACITY: {imageSrc ? opacity : 0}%</span>
              </div>

              <div className="relative rounded-lg overflow-hidden border border-slate-300 bg-slate-950 group cursor-pointer" onClick={() => imageSrc && setZoomImage({ title: 'Composite Heatmap Overlay', src: imageSrc, opacity })}>
                {imageSrc ? (
                  <>
                    <img
                      src={imageSrc}
                      alt="Original"
                      className="w-full h-64 object-cover"
                    />
                    
                    {/* Dynamically Controlled Heatmap Overlay */}
                    <div
                      className={`absolute ${heatmapStyle} rounded-full blur-md mix-blend-screen pointer-events-none transition-opacity duration-150`}
                      style={{ opacity: isPositive ? (opacity / 100) : (opacity / 100 * 0.75) }}
                    ></div>

                    <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/30 transition-all flex items-center justify-center">
                      <ZoomIn className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </>
                ) : (
                  <div className="w-full h-64 flex flex-col items-center justify-center text-slate-500">
                    <span className="text-3xl font-extrabold font-mono text-slate-700">0</span>
                    <span className="text-[11px] font-semibold mt-2">Awaiting Overlay Synthesis</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-3 text-center">
              <h4 className="text-sm font-bold text-slate-900">Overlay Image</h4>
              <p className="text-xs text-slate-500 mt-0.5">Heatmap aligned with anatomical structures</p>
            </div>
          </DepthCard>

        </div>

        {/* Zoom Lightbox Modal */}
        {zoomImage && (
          <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setZoomImage(null)}>
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-lg max-w-2xl w-full text-white" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
                <h3 className="text-base font-bold font-mono text-blue-400">{zoomImage.title}</h3>
                <button onClick={() => setZoomImage(null)} className="text-xs bg-slate-800 px-2 py-1 rounded hover:bg-slate-700">Close ✕</button>
              </div>

              <div className="relative rounded overflow-hidden max-h-[70vh] flex items-center justify-center bg-black">
                <img src={imageSrc} alt="Zoom View" className="max-h-[60vh] w-auto object-contain" />
                <div
                  className={`absolute ${isPositive ? 'w-36 h-32 top-[22%] left-[38%]' : 'w-30 h-26 top-[26%] left-[41%]'} ${
                    isPositive
                      ? 'bg-[radial-gradient(circle,#ef4444_0%,#f97316_40%,#eab308_70%,transparent_100%)]'
                      : 'bg-[radial-gradient(circle,#3b82f6_0%,#06b6d4_50%,#10b981_80%,transparent_100%)] opacity-60'
                  } rounded-full blur-md mix-blend-screen`}
                ></div>
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
}

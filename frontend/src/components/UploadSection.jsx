import React, { useState, useRef } from 'react';
import { SAMPLE_PRESETS } from '../data/mockData';
import { UploadCloud, FileImage, CheckCircle, ArrowRight, Activity, AlertCircle, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';
import { DepthCard, Rise3D, ParallaxBlob } from './effects/Depth3D';

export default function UploadSection({ onUploadComplete, onSelectPreset, isProcessing, uploadProgress }) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file) => {
    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    onUploadComplete({
      file,
      previewUrl: url,
      name: file.name,
      size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
      type: file.type || 'image/jpeg',
      preset: null
    });
  };

  return (
    <section id="upload-section" className="relative py-12 bg-white border-b border-slate-200 overflow-hidden">
      <ParallaxBlob speed={0.08} className="-top-10 right-0 w-[320px] h-[320px] bg-blue-300/10" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <Rise3D className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold mb-2">
            <UploadCloud className="w-3.5 h-3.5 text-blue-600" />
            <span>Image Ingestion Engine</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Upload Chest X-ray Image
          </h2>
          <p className="text-slate-600 text-sm sm:text-base mt-1">
            Drag & drop DICOM or high-resolution radiogram images, or select from clinical sample cases.
          </p>

        </Rise3D>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start [perspective:1400px]">

          {/* Main Drag and Drop Upload Card — no tilt rotation, keeps drag/drop & click precision intact */}
          <div className="lg:col-span-7">
            <DepthCard tilt={0} lift={10} className="p-6">
              <form
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className="relative"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png, image/jpeg, image/jpg"
                  onChange={handleChange}
                  className="hidden"
                />

                <div className={`border-2 border-dashed rounded-lg p-8 text-center transition-all ${
                  dragActive ? 'border-blue-600 bg-blue-50/50' : 'border-slate-300 hover:border-slate-400 bg-slate-50/50'
                }`}>
                  {previewUrl ? (
                    <div className="space-y-4">
                      <div className="relative max-w-xs mx-auto rounded overflow-hidden border border-slate-300 bg-slate-900 shadow-md">
                        <img src={previewUrl} alt="Uploaded X-ray" className="w-full h-48 object-cover" />
                        <div className="absolute top-2 right-2 bg-slate-900/80 text-white text-[10px] font-mono px-2 py-0.5 rounded">
                          {selectedFile ? selectedFile.name : 'Sample Loaded'}
                        </div>
                      </div>

                      <div className="flex items-center justify-center space-x-3">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-lg transition-all"
                        >
                          Change File
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mx-auto border border-blue-200">
                        <UploadCloud className="w-8 h-8" />
                      </div>

                      <div>
                        <p className="text-base font-bold text-slate-800">
                          Drag and drop your Chest X-ray here
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          Supported Formats: <span className="font-semibold text-slate-700">PNG, JPG, JPEG</span> (Max size 25MB)
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-all"
                      >
                        Browse Files
                      </button>
                    </div>
                  )}
                </div>
              </form>

              {/* Animated Upload Progress Bar */}
              {isProcessing && (
                <div className="mt-6 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                    <span className="flex items-center space-x-1.5">
                      <RefreshCw className="w-3.5 h-3.5 text-blue-600 animate-spin" />
                      <span>Preprocessing & Ingesting Telemetry...</span>
                    </span>
                    <span className="font-mono text-blue-600">{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                    <motion.div
                      className="h-full bg-blue-600"
                      initial={{ width: 0 }}
                      animate={{ width: `${uploadProgress}%` }}
                      transition={{ duration: 0.2 }}
                    />
                  </div>
                </div>
              )}
            </DepthCard>
          </div>

          {/* Clinical Presets Selection */}
          <div className="lg:col-span-5 space-y-4">
            <DepthCard tilt={0} lift={10} className="p-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                  <FileImage className="w-4 h-4 text-blue-600" />
                  <span>Clinical Case Presets</span>
                </h3>
                <span className="text-[11px] font-mono text-slate-500">Clinical Sample Dataset</span>
              </div>

              <div className="space-y-3">
                {SAMPLE_PRESETS.map((preset) => (
                  <div
                    key={preset.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Load sample case ${preset.patientId}, ${preset.condition}`}
                    onClick={() => {
                      setPreviewUrl(preset.image);
                      setSelectedFile(null);
                      onSelectPreset(preset);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setPreviewUrl(preset.image);
                        setSelectedFile(null);
                        onSelectPreset(preset);
                      }
                    }}
                    className="p-3 rounded-lg border border-slate-200 hover:border-blue-400 bg-slate-50 hover:bg-blue-50/40 cursor-pointer transition-all flex items-center justify-between group focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
                  >
                    <div className="flex items-center space-x-3">
                      <img
                        src={preset.image}
                        alt={preset.patientId}
                        className="w-12 h-12 rounded object-cover border border-slate-300 bg-slate-950"
                      />
                      <div>
                        <div className="text-xs font-bold text-slate-900 group-hover:text-blue-700">
                          {preset.patientId} • {preset.gender}, {preset.age}y
                        </div>
                        <div className="text-[11px] text-slate-500 font-medium">
                          {preset.condition}
                        </div>
                      </div>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-1 rounded border ${
                      preset.isPositive
                        ? 'bg-amber-100 text-amber-800 border-amber-300'
                        : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    }`}>
                      {preset.isPositive ? 'Enlargement Case' : 'Normal Control'}
                    </span>
                  </div>
                ))}
              </div>
            </DepthCard>

            {/* Ingestion Technical Specs Banner */}
            <DepthCard variant="dark" tilt={6} className="p-4 text-xs font-mono space-y-1">
              <div className="text-white font-bold mb-1 flex items-center space-x-1.5">
                <Activity className="w-3.5 h-3.5 text-blue-400" />
                <span>Pre-processing Specifications:</span>
              </div>
              <p className="text-slate-300">• Auto CLAHE Contrast Normalization (Clip Limit: 2.0)</p>
              <p className="text-slate-300">• Resampling Target: 224 × 224 RGB Tensor</p>
              <p className="text-slate-300">• Standard Deviation: ImageNet Standard Normalization</p>
            </DepthCard>
          </div>

        </div>

      </div>
    </section>
  );
}

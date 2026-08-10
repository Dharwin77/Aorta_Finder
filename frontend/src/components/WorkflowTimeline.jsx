import React from 'react';
import { WORKFLOW_STEPS } from '../data/mockData';
import { Upload, Sliders, Layers, BarChart2, Award, ShieldCheck, Percent, Eye, FileText, FileCheck, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { Rise3D } from './effects/Depth3D';

const stepIcons = [
  Upload,
  Sliders,
  Layers,
  BarChart2,
  Award,
  ShieldCheck,
  Percent,
  Eye,
  FileText,
  FileCheck
];

export default function WorkflowTimeline({ currentStep = 1, onSelectStep }) {
  return (
    <section id="workflow" className="py-12 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <Rise3D className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-lg bg-blue-100 text-blue-900 text-xs font-semibold mb-3">
            <span>Clinical Pipeline & Architecture</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            End-to-End Diagnostic Workflow
          </h2>
          <p className="text-slate-600 text-sm sm:text-base mt-2">
            10-stage automated pipeline from DICOM ingestion to explainable AI and PDF report generation.
          </p>
        </Rise3D>

        {/* Horizontal Scrollable Timeline Container */}
        <div className="relative overflow-x-auto pb-6 pt-2 scrollbar-thin">
          <div className="flex items-center justify-between min-w-[1000px] px-4 relative">
            
            {/* Animated Connecting Line behind steps */}
            <div className="absolute top-7 left-12 right-12 h-1 bg-slate-200 -z-0">
              <motion.div
                className="h-full bg-blue-600 rounded-full"
                initial={{ width: '0%' }}
                animate={{ width: `${((currentStep - 1) / (WORKFLOW_STEPS.length - 1)) * 100}%` }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
              />
            </div>

            {/* Workflow Step Nodes */}
            {WORKFLOW_STEPS.map((step, idx) => {
              const Icon = stepIcons[idx] || Upload;
              const isCompleted = step.id < currentStep;
              const isActive = step.id === currentStep;

              return (
                <div
                  key={step.id}
                  onClick={() => onSelectStep && onSelectStep(step.id)}
                  className="flex flex-col items-center cursor-pointer group z-10 w-24 text-center"
                >
                  {/* Circle Icon Container */}
                  <motion.div
                    whileHover={{ scale: 1.1, rotateY: 15 }}
                    whileTap={{ scale: 0.95 }}
                    style={{ transformStyle: 'preserve-3d' }}
                    className={`w-14 h-14 rounded-full flex items-center justify-center border-2 transition-all shadow-md ${
                      isActive
                        ? 'bg-blue-600 border-blue-600 text-white ring-4 ring-blue-100'
                        : isCompleted
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white border-slate-300 text-slate-500 group-hover:border-slate-400 group-hover:text-slate-800'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-6 h-6" />
                    ) : (
                      <Icon className="w-6 h-6" />
                    )}
                  </motion.div>

                  {/* Step Label */}
                  <div className="mt-3">
                    <span className={`block text-xs font-bold transition-colors ${
                      isActive ? 'text-blue-700 font-extrabold' : isCompleted ? 'text-emerald-700' : 'text-slate-700'
                    }`}>
                      {step.id}. {step.name}
                    </span>
                    <span className="block text-[10px] text-slate-500 mt-0.5 line-clamp-1">
                      {step.desc}
                    </span>
                  </div>
                </div>
              );
            })}

          </div>
        </div>

      </div>
    </section>
  );
}

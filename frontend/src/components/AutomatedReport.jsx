import React from 'react';
import { FileText, Download, Eye } from 'lucide-react';
import { motion } from 'framer-motion';
import { Cube3DBadge, Rise3D } from './effects/Depth3D';

export default function AutomatedReport({ caseData, onOpenModal }) {
  const isError = caseData && caseData.condition === 'Prediction unavailable';
  const isReady = caseData && !isError;

  return (
    <section id="report" className="py-12 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <Rise3D className="text-center max-w-3xl mx-auto mb-8">
          <div className="flex justify-center mb-3">
            <Cube3DBadge size={48} icon={FileText} duration={13} />
          </div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold mb-2">
            <FileText className="w-3.5 h-3.5 text-blue-600" />
            <span>Automated Document Synthesizer</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Automated Diagnostic Radiology Report
          </h2>
          <p className="text-slate-600 text-sm sm:text-base mt-1">
            Enterprise PACS-integrated radiological report generated instantaneously with verification checksum.
          </p>
        </Rise3D>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <motion.button
            onClick={onOpenModal}
            disabled={!isReady}
            whileHover={isReady ? { y: -3, boxShadow: '0 16px 28px -10px rgba(15,23,42,0.5)' } : {}}
            whileTap={isReady ? { y: 0, scale: 0.97 } : {}}
            className="flex items-center space-x-2 px-6 py-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold shadow-sm disabled:opacity-50"
          >
            <Eye className="w-4 h-4 text-blue-400" />
            <span>View Full Report</span>
          </motion.button>
        </div>

      </div>
    </section>
  );
}

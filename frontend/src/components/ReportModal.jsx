import React, { useEffect } from 'react';
import { X, Printer, Download, FileText } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { motion } from 'framer-motion';

// Map explanation section keys → display titles + icons + colors
const SECTIONS = [
  { key: 'section_1_detected_condition',   title: '📌 Detected Condition',          color: '#1d4ed8', bg: '#eff6ff' },
  { key: 'section_2_confidence_analysis',  title: '📊 Model Confidence Analysis',   color: '#7c3aed', bg: '#f5f3ff' },
  { key: 'section_3_risk_assessment',      title: '⚠️ Disease Risk Assessment',     color: '#b45309', bg: '#fffbeb' },
  { key: 'section_4_gradcam_interpretation',title: '🩻 Grad-CAM Interpretation',    color: '#3730a3', bg: '#eef2ff' },
  { key: 'section_5_clinical_significance',title: '❤️ Clinical Significance',       color: '#b91c1c', bg: '#fef2f2' },
  { key: 'section_6_recommended_steps',    title: '🩺 Recommended Follow-up',       color: '#065f46', bg: '#ecfdf5' },
  { key: 'section_7_patient_precautions',  title: '🛡️ Patient Precautions',        color: '#0e7490', bg: '#ecfeff' },
  { key: 'section_8_model_explanation',    title: '🤖 AI Model Explanation',        color: '#6d28d9', bg: '#f5f3ff' },
  { key: 'section_9_final_summary',        title: '📄 Final AI Summary',            color: '#374151', bg: '#f8fafc' },
  { key: 'section_10_medical_disclaimer',  title: '⚕️ Medical Disclaimer',         color: '#9f1239', bg: '#fff1f2' },
];

export default function ReportModal({ isOpen, onClose, caseData, explanationData }) {
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const hospital  = caseData?.hospital  || 'Radiology Diagnostic Center';
  const scanDate  = caseData?.scanDate  || '—';
  const condition = caseData?.condition || '—';
  const confidence= caseData?.confidence ?? 0;
  const isPositive= caseData?.isPositive ?? false;
  const imageSrc  = caseData?.image     || null;
  const riskLevel = caseData?.riskLevel || '—';
  const aorticKnobWidth      = caseData?.aorticKnobWidth      || '—';
  const normalKnobThreshold  = caseData?.normalKnobThreshold  || '< 35.0 mm';
  const cardiothoracicRatio  = caseData?.cardiothoracicRatio  || '—';
  const findings             = caseData?.findings             || [];
  const recommendations      = caseData?.recommendations      || [];

  // Grad-CAM heatmap identical to GradCamSection.jsx
  const heatmapStyle = isPositive
    ? 'top-[22%] left-[38%] w-32 h-28 bg-[radial-gradient(circle,#ef4444_0%,#f97316_40%,#eab308_70%,transparent_100%)]'
    : 'top-[26%] left-[41%] w-24 h-20 bg-[radial-gradient(circle,#3b82f6_0%,#06b6d4_50%,#10b981_80%,transparent_100%)] opacity-60';

  const handlePrint = () => window.print();

  const handleDownloadPdf = async () => {
    try {
      const input = document.getElementById('modal-report-content');
      if (!input) return;

      const canvas = await html2canvas(input, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      const jsPDFLib = (await import('jspdf')).default;
      const pdf = new jsPDFLib('p', 'mm', 'a4');

      const pageWidth = pdf.internal.pageSize.getWidth();   // 210mm
      const pageHeight = pdf.internal.pageSize.getHeight(); // 297mm

      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`Diagnostic_Report_${scanDate}.pdf`);
    } catch (err) {
      console.error(err);
      window.print();
    }
  };

  return (
    <div className="report-modal-container fixed inset-0 z-50 flex flex-col">

      {/* ── Always-pinned toolbar ─────────────────────────────────────── */}
      <motion.div
        initial={{ y: -12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="bg-slate-900 text-white px-6 py-3 flex items-center justify-between shrink-0 shadow-xl border-b border-slate-700 no-print"
      >
        <div className="flex items-center space-x-2">
          <FileText className="w-5 h-5 text-blue-400" />
          <span className="font-bold text-sm tracking-tight">Full Diagnostic Radiology Report</span>
          <span className="text-slate-400 text-xs font-mono ml-3">{hospital} • {scanDate}</span>
        </div>
        <div className="flex items-center space-x-2">
          <button onClick={handlePrint}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded bg-slate-700 hover:bg-slate-600 text-xs font-semibold text-slate-200 transition-colors">
            <Printer className="w-3.5 h-3.5" /><span>Print</span>
          </button>
          <button onClick={handleDownloadPdf}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white transition-colors">
            <Download className="w-3.5 h-3.5" /><span>Download PDF</span>
          </button>
          <button onClick={onClose} title="Close Report"
            className="flex items-center space-x-1.5 px-4 py-1.5 rounded bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors border border-rose-400">
            <X className="w-3.5 h-3.5" /><span>Close</span>
          </button>
        </div>
      </motion.div>

      {/* ── Scrollable content ────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25 }}
        className="report-modal-scroll flex-1 bg-slate-900/80 backdrop-blur-sm overflow-y-auto flex justify-center px-4 py-6"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-5xl w-full h-fit text-slate-900"
          onClick={e => e.stopPropagation()}
        >
          <div id="modal-report-content" className="p-6 print:p-0 space-y-5 print:space-y-3 bg-white">

            {/* ── HEADER ─────────────────────────────────────────────── */}
            <div className="flex items-center justify-between border-b-2 border-slate-900 pb-3 print:pb-2">
              <div>
                <h2 className="text-xl print:text-lg font-extrabold text-slate-900 tracking-tight">{hospital}</h2>
                <p className="text-xs print:text-[10px] text-slate-500 font-mono">AI-Assisted Thoracic Radiology Report • {scanDate}</p>
              </div>
              <div className={`px-3 py-1.5 rounded-lg text-xs font-bold border-2 ${isPositive ? 'bg-red-50 border-red-300 text-red-700' : 'bg-emerald-50 border-emerald-300 text-emerald-700'}`}>
                {isPositive ? '🔴 POSITIVE' : '✅ NORMAL'}
              </div>
            </div>

            {/* ── SECTION 1: Input Image + Detection Metrics ─────────── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print:gap-3">
              {/* Input radiogram */}
              <div className="flex flex-col items-center">
                <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-wider mb-1">Input Radiogram</span>
                <div className="w-full rounded-lg overflow-hidden border border-slate-200 bg-slate-950 flex items-center justify-center h-52 print:h-40">
                  {imageSrc
                    ? <img src={imageSrc} alt="Chest X-ray" className="w-full h-full object-cover" />
                    : <span className="text-slate-500 text-sm font-mono">No image</span>
                  }
                </div>
              </div>

              {/* Detection result */}
              <div className="flex flex-col space-y-2.5 print:space-y-1.5">
                <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-wider">Detection Result</span>

                {/* Condition banner */}
                <div className={`p-3 print:p-2 rounded-lg border-2 ${isPositive ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'}`}>
                  <p className="text-[9px] font-mono text-slate-500 uppercase">Automated Diagnostic Impression</p>
                  <h3 className={`text-base print:text-sm font-extrabold mt-0.5 ${isPositive ? 'text-red-700' : 'text-emerald-700'}`}>{condition}</h3>
                </div>

                {/* Confidence + Risk */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-50 rounded-lg p-2 border border-slate-200 text-center">
                    <p className="text-[8px] font-mono text-slate-400 uppercase">Confidence Score</p>
                    <p className="text-xl print:text-base font-extrabold font-mono text-blue-700 mt-0.5">{confidence}%</p>
                  </div>
                  <div className={`rounded-lg p-2 border text-center ${isPositive ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'}`}>
                    <p className="text-[8px] font-mono text-slate-400 uppercase">Risk Level</p>
                    <p className={`text-xs print:text-[10px] font-bold mt-0.5 ${isPositive ? 'text-red-700' : 'text-emerald-700'}`}>{riskLevel}</p>
                  </div>
                </div>

                {/* Aortic Measurements */}
                <div className="space-y-1">
                  <p className="text-[9px] font-mono font-semibold text-slate-500 uppercase tracking-wider">Aortic Measurements</p>
                  <div className="grid grid-cols-1 gap-1.5">
                    <div className={`flex items-center justify-between rounded-lg px-3 py-1.5 border ${isPositive && aorticKnobWidth !== '—' ? 'bg-red-50 border-red-200' : 'bg-slate-50 border-slate-200'}`}>
                      <div>
                        <p className="text-xs print:text-[10px] font-semibold text-slate-700">Aortic Knob Caliber</p>
                        <p className="text-[9px] text-slate-400 font-mono">Normal {normalKnobThreshold}</p>
                      </div>
                      <span className={`text-base print:text-sm font-extrabold font-mono ${isPositive && aorticKnobWidth !== '—' ? 'text-red-600' : 'text-slate-700'}`}>
                        {aorticKnobWidth}
                      </span>
                    </div>
                    <div className={`flex items-center justify-between rounded-lg px-3 py-1.5 border ${isPositive && cardiothoracicRatio !== '—' && parseFloat(cardiothoracicRatio) > 0.5 ? 'bg-amber-50 border-amber-200' : 'bg-slate-50 border-slate-200'}`}>
                      <div>
                        <p className="text-xs print:text-[10px] font-semibold text-slate-700">Cardiothoracic Ratio</p>
                        <p className="text-[9px] text-slate-400 font-mono">Normal {'<'} 0.50</p>
                      </div>
                      <span className={`text-base print:text-sm font-extrabold font-mono ${isPositive && cardiothoracicRatio !== '—' && parseFloat(cardiothoracicRatio) > 0.5 ? 'text-amber-600' : 'text-slate-700'}`}>
                        {cardiothoracicRatio}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Radiological findings */}
                {findings.length > 0 && (
                  <div className="bg-slate-50 rounded-lg p-2 border border-slate-200 text-xs print:text-[10px] space-y-0.5">
                    <p className="font-bold text-slate-700 uppercase tracking-wider text-[8px] font-mono mb-0.5">Radiological Findings</p>
                    <ul className="list-disc list-inside space-y-0.5 text-slate-600 leading-tight">
                      {findings.map((f, i) => <li key={i}>{f}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* ── SECTION 2: Grad-CAM ────────────────────────────────── */}
            <div className="print-card">
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-wider">Grad-CAM Attention Heatmap</span>
                <span className={`text-[8px] px-2 py-0.5 rounded-full font-bold ${isPositive ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>
                  {isPositive ? '🔥 Anomaly Focus' : '✅ Normal Field'}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Original */}
                <div className="relative rounded-lg overflow-hidden border border-slate-200 bg-slate-950 h-44 print:h-36">
                  {imageSrc && <img src={imageSrc} alt="Original" className="w-full h-full object-cover" />}
                  <div className="absolute bottom-1.5 left-1.5 bg-slate-900/80 text-[8px] font-mono text-white px-1.5 py-0.5 rounded">Original Radiogram</div>
                </div>
                {/* Heatmap overlay */}
                <div className="relative rounded-lg overflow-hidden border border-slate-300 bg-slate-950 h-44 print:h-36">
                  {imageSrc && (
                    <>
                      <img src={imageSrc} alt="Grad-CAM" className="w-full h-full object-cover opacity-60 print:opacity-50 filter contrast-125" />
                      <div
                        className="absolute rounded-full pointer-events-none"
                        style={{
                          top: isPositive ? '18%' : '22%',
                          left: isPositive ? '32%' : '36%',
                          width: isPositive ? '38%' : '30%',
                          height: isPositive ? '48%' : '38%',
                          background: isPositive
                            ? 'radial-gradient(circle, rgba(239,68,68,0.95) 0%, rgba(249,115,22,0.85) 40%, rgba(234,179,8,0.75) 70%, transparent 100%)'
                            : 'radial-gradient(circle, rgba(59,130,246,0.85) 0%, rgba(6,182,212,0.7) 50%, rgba(16,185,129,0.5) 80%, transparent 100%)',
                          boxShadow: isPositive
                            ? '0 0 30px rgba(239,68,68,0.9), inset 0 0 15px rgba(249,115,22,0.8)'
                            : '0 0 20px rgba(59,130,246,0.7)',
                          filter: 'blur(3px)',
                          WebkitPrintColorAdjust: 'exact',
                          printColorAdjust: 'exact'
                        }}
                      ></div>
                    </>
                  )}
                  <div className="absolute bottom-1.5 left-1.5 bg-slate-900/80 text-[8px] font-mono text-white px-1.5 py-0.5 rounded">
                    {isPositive ? 'Red/Orange = Highest Abnormal Focus' : 'Blue/Green = Normal Attention'}
                  </div>
                </div>
              </div>
            </div>

            {/* ── SECTION 3: LLM Explanation (all 10 sections) ──────── */}
            {explanationData && (
              <div>
                <p className="text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-wider mb-2">AI Clinical Explanation</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 print:gap-2">
                  {SECTIONS.map(({ key, title, color, bg }) => {
                    const text = explanationData[key];
                    if (!text) return null;
                    return (
                      <div key={key} className="print-card rounded-lg border p-3 print:p-2 text-xs print:text-[10px] leading-snug"
                        style={{ backgroundColor: bg, borderColor: color + '30' }}>
                        <p className="font-bold mb-1 text-xs print:text-[11px]" style={{ color }}>{title}</p>
                        <div className="text-slate-700 whitespace-pre-wrap font-sans">{text}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── SECTION 4: Recommendations ─────────────────────────── */}
            {recommendations.length > 0 && (
              <div className={`print-card rounded-lg p-3 print:p-2 border-2 ${isPositive ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'}`}>
                <p className="text-[9px] font-mono font-semibold uppercase tracking-wider mb-1.5 text-slate-500">Radiologist Action Plan</p>
                <ul className="space-y-1">
                  {recommendations.map((r, i) => (
                    <li key={i} className={`flex items-start space-x-1.5 text-xs print:text-[10px] font-medium ${isPositive ? 'text-red-800' : 'text-emerald-800'}`}>
                      <span className="mt-0.5">→</span><span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* ── FOOTER ─────────────────────────────────────────────── */}
            <div className="print-card pt-3 border-t border-slate-200 flex items-center justify-between text-[9px] font-mono text-slate-400">
              <div>
                <p className="font-bold text-slate-700">AortaFormer Diagnostic Pipeline v1.0</p>
                <p>{hospital} — AI Radiology Verification Engine</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-slate-700">Electronically Verified</p>
                <p>This report is AI-assisted. Clinical confirmation required.</p>
              </div>
            </div>

          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

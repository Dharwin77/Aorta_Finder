import React from 'react';
import { Activity, ShieldCheck, FileText, Mail, Building, BookOpen } from 'lucide-react';
import { Cube3DBadge, Rise3D } from './effects/Depth3D';

export default function Footer() {
  return (
    <footer className="relative bg-slate-900 text-slate-300 border-t border-slate-800 pt-12 pb-8 overflow-hidden [perspective:1600px]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <Rise3D className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-slate-800">

          {/* Col 1: Brand & Details */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center space-x-2">
              <Cube3DBadge size={32} icon={Activity} duration={12} />
              <span className="text-xl tracking-tight font-extrabold font-['Montserrat',sans-serif]"><span className="text-blue-500">AORTA</span><span className="text-white">FINDER</span></span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Aortic Enlargement Detection from Chest X-ray Images with Automated Report Generation.
            </p>
            <div className="text-[11px] font-mono text-slate-500">
              © 2026 Enterprise Healthcare AI System
            </div>
          </div>

          {/* Col 2: Academic Department */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center space-x-1.5">
              <Building className="w-3.5 h-3.5 text-blue-400" />
              <span>Department</span>
            </h4>
            <ul className="text-xs space-y-1 text-slate-400">
              <li>Department of Radiology</li>
              <li>Division of Cardiovascular Imaging</li>
              <li>AI Healthcare Engineering Lab</li>
              <li>Thoracic Imaging Research Unit</li>
            </ul>
          </div>

          {/* Col 3: Research & Guide */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center space-x-1.5">
              <BookOpen className="w-3.5 h-3.5 text-blue-400" />
              <span>Guide & Architecture</span>
            </h4>
            <ul className="text-xs space-y-1 text-slate-400">
              <li>AortaFormer Backbone</li>
              <li>Grad-CAM Attention Mapping</li>
              <li>CBAM Spatial & Channel Attention</li>
              <li>Automated PACS Report Synthesis</li>
            </ul>
          </div>

          {/* Col 4: Documentation & Contact */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center space-x-1.5">
              <Mail className="w-3.5 h-3.5 text-blue-400" />
              <span>Documentation & Support</span>
            </h4>
            <ul className="text-xs space-y-1 text-slate-400">
              <li className="hover:text-white cursor-pointer transition-colors">API & DICOM Specification</li>
              <li className="hover:text-white cursor-pointer transition-colors">PACS Integration Guide</li>
              <li className="hover:text-white cursor-pointer transition-colors">Validation Benchmarks</li>
              <li className="hover:text-white cursor-pointer transition-colors">Contact Radiologist Team</li>
            </ul>
          </div>

        </Rise3D>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 font-mono">
          <div>
            Built with React.js & Tailwind CSS • Inter Clinical Typography
          </div>
          <div className="mt-2 sm:mt-0 flex items-center space-x-4">
            <span className="hover:text-slate-300 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-300 cursor-pointer">HIPAA Compliance</span>
            <span className="hover:text-slate-300 cursor-pointer">Terms of Service</span>
          </div>
        </div>

      </div>
    </footer>
  );
}

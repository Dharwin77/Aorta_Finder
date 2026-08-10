import React from 'react';
import { Activity, ShieldCheck, Upload, BarChart2, Eye, FileText, Info, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';
import { Cube3DBadge } from './effects/Depth3D';

export default function Navbar({ activeTab, setActiveTab, onReset }) {
  const navItems = [
    { id: 'home', label: 'Home', icon: Activity },
    { id: 'about', label: 'About', icon: Info },
    { id: 'testing', label: 'Testing', icon: ShieldCheck },
  ];

  const handleNavClick = (id) => {
    setActiveTab(id);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Name */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => handleNavClick('home')}>
            <Cube3DBadge size={40} icon={Activity} duration={10} />
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl tracking-tight font-extrabold font-['Montserrat',sans-serif]"><span className="text-blue-600">AORTA</span><span className="text-black">FINDER</span></span>
              </div>
              <p className="text-xs text-slate-500 font-medium">Chest X-Ray Diagnostic Platform</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <motion.button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  whileHover={{ y: -2, z: 10 }}
                  whileTap={{ y: 0, scale: 0.97 }}
                  style={{ transformStyle: 'preserve-3d' }}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-md'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                </motion.button>
              );
            })}
          </nav>

          {/* System Telemetry & Quick Action */}
          <div className="flex items-center space-x-3">

            <motion.button
              onClick={onReset}
              whileHover={{ y: -2, boxShadow: '0 10px 24px -8px rgba(37,99,235,0.55)' }}
              whileTap={{ y: 0, scale: 0.96 }}
              className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm"
            >
              <RefreshCw className="w-4 h-4" />
              <span>New Analysis</span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile Nav Bar */}
      <div className="md:hidden border-t border-slate-200 bg-slate-50 px-2 py-2 flex items-center justify-around overflow-x-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`flex flex-col items-center px-4 py-1 rounded text-xs font-medium ${
                isActive ? 'text-blue-600 font-bold' : 'text-slate-600'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}

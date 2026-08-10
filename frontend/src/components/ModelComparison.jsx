import React from 'react';
import { MODELS_DATA } from '../data/mockData';
import { Award, CheckCircle2, BarChart2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { DepthCard, Rise3D } from './effects/Depth3D';

export default function ModelComparison({ currentCase }) {
  const modelResults = currentCase?.modelResults || [];
  const bestModel = modelResults.reduce((best, current) => (current.confidence > best.confidence ? current : best), modelResults[0] || { confidence: 0, name: 'AortaFormer' });

  return (
    <section id="model-comparison" className="py-12 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Rise3D className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold mb-2">
            <BarChart2 className="w-3.5 h-3.5 text-blue-600" />
            <span>Benchmark Evaluation</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Five Custom Deep Learning Models Comparison
          </h2>
          <p className="text-slate-600 text-sm sm:text-base mt-1">
            Comparative analysis of prediction consensus and confidence across all 5 architectures.
          </p>
        </Rise3D>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-900 text-white rounded-lg p-5 mb-8 border border-emerald-800 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
        >
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-lg bg-emerald-800 text-emerald-300 flex items-center justify-center border border-emerald-700">
              <Award className="w-7 h-7 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-emerald-800 text-emerald-200 border border-emerald-700 uppercase tracking-wider">
                  Ensemble Result
                </span>
                <span className="text-emerald-300 text-xs font-mono">• {bestModel?.name || 'AortaFormer'}</span>
              </div>
              <h3 className="text-xl font-bold text-white tracking-tight mt-1">
                {bestModel?.name || 'AortaFormer'} reached the strongest confidence for this scan.
              </h3>
              <p className="text-emerald-200 text-xs mt-0.5">
                The backend ensemble combines the five trained models into a single prediction for the uploaded image.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-6 bg-emerald-950/80 px-4 py-3 rounded-lg border border-emerald-800 self-stretch md:self-auto justify-around">
            <div className="text-center">
              <div className="text-[10px] text-emerald-400 font-mono uppercase tracking-wider">Overall</div>
              <div className="text-base font-bold text-white">{currentCase ? `${Math.round(currentCase.confidence)}%` : '—'}</div>
            </div>
            <div className="w-px h-8 bg-emerald-800"></div>
            <div className="text-center">
              <div className="text-[10px] text-emerald-400 font-mono uppercase tracking-wider">Label</div>
              <div className="text-base font-bold text-white">{currentCase ? (currentCase.isPositive ? 'Positive' : 'Negative') : '—'}</div>
            </div>
          </div>
        </motion.div>

        <div className="[perspective:1600px]">
        <DepthCard tilt={3} lift={10} className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white text-xs font-semibold uppercase tracking-wider">
                  <th className="py-3.5 px-4">Model Architecture</th>
                  <th className="py-3.5 px-4 font-mono">Model Accuracy</th>
                  <th className="py-3.5 px-4">Prediction Result</th>
                  <th className="py-3.5 px-4 font-mono">Scan Conf.</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {MODELS_DATA.map((model) => {
                  const result = modelResults.find((item) => item.name === model.id) || null;
                  const predictionLabel = result ? result.predicted_class : 'Pending';
                  const confidenceValue = result ? `${result.confidence.toFixed(1)}%` : '—';
                  const isBest = result && result.confidence >= (bestModel?.confidence || 0);

                  return (
                    <tr key={model.id} className={`hover:bg-slate-50 transition-colors ${isBest ? 'bg-emerald-50/40 font-medium' : ''}`}>
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-slate-900">{model.name}</span>
                          {isBest && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-600 text-white flex items-center space-x-1">
                              <Award className="w-3 h-3" />
                              <span>Top Confidence</span>
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{model.description}</p>
                      </td>

                      <td className="py-4 px-4 font-mono font-bold text-slate-800">{model.accuracy}</td>

                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded text-xs font-bold ${predictionLabel === 'aortic enlargement' ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-emerald-100 text-emerald-900 border border-emerald-300'}`}>
                          {predictionLabel}
                        </span>
                      </td>

                      <td className="py-4 px-4 font-mono font-bold text-slate-800">{confidenceValue}</td>

                      <td className="py-4 px-4 text-center">
                        {result ? (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white shadow-sm">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Completed</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                            Pending
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </DepthCard>
        </div>
      </div>
    </section>
  );
}

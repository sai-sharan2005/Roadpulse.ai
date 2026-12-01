import React from 'react';
import { AIAnalysisResult } from '../../types/incident';
import { SeverityBadge } from '../common/SeverityBadge';
import { Cpu, CheckCircle2, ShieldAlert, Sparkles, Clock } from 'lucide-react';

interface AiAnalysisCardProps {
  analysis: AIAnalysisResult;
  isDemo?: boolean;
}

export const AiAnalysisCard: React.FC<AiAnalysisCardProps> = ({
  analysis,
  isDemo = true
}) => {
  return (
    <div className="glass-panel rounded-xl p-5 border border-cyan-500/20 relative overflow-hidden">
      {/* Background radial accent */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-cyan-500/10 border border-cyan-500/30 rounded-lg text-cyan-400">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
              AWS Rekognition AI Analysis
              {isDemo && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
                  Demo Inference
                </span>
              )}
            </h4>
            <p className="text-xs text-slate-400 font-mono flex items-center gap-2 mt-0.5">
              <span>{analysis.modelUsed}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-cyan-400" />
                {analysis.processingTimeMs}ms
              </span>
            </p>
          </div>
        </div>

        <SeverityBadge severity={analysis.severity} size="lg" />
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-4">
        <div className="bg-slate-900/80 p-3 rounded-lg border border-white/5">
          <span className="text-[11px] font-mono uppercase text-slate-400">Detected Incident</span>
          <p className="text-base font-bold text-white tracking-wide mt-0.5 truncate">
            {analysis.detectedIncident}
          </p>
        </div>

        <div className="bg-slate-900/80 p-3 rounded-lg border border-white/5">
          <span className="text-[11px] font-mono uppercase text-slate-400">Model Confidence</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-xl font-mono font-extrabold text-cyan-300">
              {analysis.confidence}%
            </span>
            <span className="text-[10px] text-emerald-400 font-semibold">High precision</span>
          </div>
        </div>

        <div className="bg-slate-900/80 p-3 rounded-lg border border-white/5 col-span-2 sm:col-span-1">
          <span className="text-[11px] font-mono uppercase text-slate-400">Risk Score</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className={`text-xl font-mono font-extrabold ${analysis.riskScore > 80 ? 'text-red-400' : analysis.riskScore > 60 ? 'text-amber-400' : 'text-blue-400'}`}>
              {analysis.riskScore}
            </span>
            <span className="text-[11px] text-slate-400">/ 100</span>
          </div>
        </div>
      </div>

      {/* Detected Objects Pills */}
      <div className="mb-4">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 mb-2">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>Detected Labels & Objects:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {analysis.detectedObjects.map((obj, i) => (
            <div
              key={i}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-900/90 border border-white/10 rounded-md text-xs font-mono text-slate-200"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              <span>{obj.name}</span>
              <span className="text-[11px] text-cyan-400/80">({obj.confidence}%)</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recommended Actions */}
      {analysis.recommendations && analysis.recommendations.length > 0 && (
        <div className="p-3 bg-cyan-950/30 border border-cyan-500/20 rounded-lg">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-300 mb-2">
            <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" />
            <span>AI Automated Safety Protocol:</span>
          </div>
          <ul className="space-y-1.5">
            {analysis.recommendations.map((rec, i) => (
              <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

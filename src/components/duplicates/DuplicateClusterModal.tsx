import React from 'react';
import { Incident } from '../../types/incident';
import { Copy, Layers, MapPin, Clock, ArrowRight, X } from 'lucide-react';

interface DuplicateClusterModalProps {
  masterIncident: Incident;
  linkedIncidents: Incident[];
  isOpen: boolean;
  onClose: () => void;
  onSelectIncident: (id: string) => void;
}

export const DuplicateClusterModal: React.FC<DuplicateClusterModalProps> = ({
  masterIncident,
  linkedIncidents,
  isOpen,
  onClose,
  onSelectIncident
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="glass-panel max-w-lg w-full rounded-2xl border border-amber-500/40 p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400">
              Intelligent Incident Aggregation
            </span>
            <h3 className="text-lg font-bold text-white">
              Potential Duplicate Cluster Detected
            </h3>
          </div>
        </div>

        <div className="p-3 bg-amber-950/30 border border-amber-500/20 rounded-xl mb-4 text-xs text-amber-200/90 leading-relaxed">
          <span className="font-bold text-white">{masterIncident.duplicateCount || 3} reports</span> detected near the same spatial coordinates within a short time window. 
          AWS Lambda proximity clustering automatically merged them under Master Incident <span className="font-mono font-bold text-cyan-300">#{masterIncident.id}</span> to prevent dispatch duplication.
        </div>

        {/* Master Record Card */}
        <div className="mb-4">
          <p className="text-[11px] font-mono uppercase text-slate-400 mb-1.5">Master Incident Record</p>
          <div className="bg-slate-900 border border-cyan-500/30 rounded-xl p-3 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-cyan-300">#{masterIncident.id}</span>
                <span className="text-xs font-bold text-white">{masterIncident.title}</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-1">
                <MapPin className="w-3 h-3 text-cyan-400" />
                <span className="truncate">{masterIncident.location.address}</span>
              </div>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
              Master Record
            </span>
          </div>
        </div>

        {/* Linked Duplicate Reports List */}
        <div>
          <p className="text-[11px] font-mono uppercase text-slate-400 mb-1.5">Aggregated Citizen Reports ({linkedIncidents.length})</p>
          <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
            {linkedIncidents.map(inc => (
              <div
                key={inc.id}
                className="bg-slate-900/70 border border-white/5 hover:border-white/20 rounded-lg p-2.5 flex items-center justify-between transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-slate-300">#{inc.id}</span>
                    <span className="text-xs text-slate-200 truncate">{inc.reporter.name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5 font-mono">
                    <Clock className="w-3 h-3 text-slate-500" />
                    <span>{new Date(inc.timestamp).toLocaleTimeString()}</span>
                    <span>•</span>
                    <span className="text-amber-400">Within 28m delta</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    onSelectIncident(inc.id);
                    onClose();
                  }}
                  className="p-1.5 hover:bg-slate-800 text-slate-300 hover:text-white rounded transition-colors"
                  title="Inspect Report"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold transition-colors"
          >
            Close Cluster
          </button>
        </div>
      </div>
    </div>
  );
};

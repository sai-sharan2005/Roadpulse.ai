import React from 'react';
import { useIncidents } from '../../context/IncidentContext';
import { AlertTriangle, ArrowRight, X, Radio } from 'lucide-react';

interface AlertBannerProps {
  onViewIncident: (id: string) => void;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({ onViewIncident }) => {
  const { latestAlert, dismissAlert } = useIncidents();

  if (!latestAlert) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md w-full animate-bounce-short">
      <div className="bg-red-950/95 border-2 border-red-500 rounded-xl p-4 shadow-[0_0_40px_rgba(239,68,68,0.4)] backdrop-blur-xl text-white">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-red-600 rounded-lg shrink-0 animate-pulse-fast">
            <AlertTriangle className="w-6 h-6 text-white" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="flex items-center gap-1 text-[11px] font-bold tracking-wider uppercase px-2 py-0.5 bg-red-500/20 text-red-300 rounded border border-red-500/40">
                <Radio className="w-3 h-3 animate-ping" />
                AWS SNS CRITICAL ALERT
              </span>
              <span className="text-xs font-mono text-slate-300">{latestAlert.id}</span>
            </div>

            <h4 className="text-sm font-bold text-white truncate">{latestAlert.title}</h4>
            <p className="text-xs text-red-200/80 mt-0.5 truncate">{latestAlert.location.address}</p>

            <div className="flex items-center gap-3 mt-3">
              <button
                onClick={() => {
                  onViewIncident(latestAlert.id);
                  dismissAlert();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors shadow-sm"
              >
                <span>Dispatch / View Incident</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={dismissAlert}
                className="text-xs text-red-300 hover:text-white px-2 py-1.5 rounded transition-colors"
              >
                Acknowledge
              </button>
            </div>
          </div>

          <button
            onClick={dismissAlert}
            className="text-red-400 hover:text-white p-1 rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

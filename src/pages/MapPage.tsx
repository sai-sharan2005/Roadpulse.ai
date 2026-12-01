import React, { useState } from 'react';
import { useIncidents } from '../context/IncidentContext';
import { IncidentMap } from '../components/map/IncidentMap';
import { Radio, ArrowRight, ShieldAlert } from 'lucide-react';

interface MapPageProps {
  onSelectIncident: (id: string) => void;
  onNavigateToReport: () => void;
}

export const MapPage: React.FC<MapPageProps> = ({ onSelectIncident, onNavigateToReport }) => {
  const { incidents, simulateIncoming } = useIncidents();
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | undefined>(undefined);

  const criticals = incidents.filter(i => i.severity === 'CRITICAL');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Header */}
      <div className="glass-panel p-6 rounded-2xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
              Interactive GIS Road Safety & Hazard Map
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
            Real-Time Metropolitan Hazard Grid
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Geographic spatial clustering powered by Leaflet & AWS DynamoDB geospatial coordinates.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => simulateIncoming()}
            className="px-3.5 py-2 bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 rounded-xl text-xs font-mono font-bold transition-all shadow-md flex items-center gap-2"
          >
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            <span>Simulate Pin Drop</span>
          </button>

          <button
            onClick={onNavigateToReport}
            className="px-4 py-2 bg-aws-orange hover:bg-orange-600 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-lg shadow-aws-orange/20"
          >
            + Report at Location
          </button>
        </div>
      </div>

      {/* Main Interactive Map Component */}
      <IncidentMap
        incidents={incidents}
        onSelectIncident={id => onSelectIncident(id)}
        selectedId={selectedIncidentId}
        heightClass="h-[640px]"
      />

      {/* Bottom Emergency Quick-Bar */}
      {criticals.length > 0 && (
        <div className="glass-panel p-4 rounded-xl border border-red-500/30">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-red-400 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-red-500 animate-ping-slow" />
              Active Critical Blackspots ({criticals.length})
            </span>
            <span className="text-xs text-slate-400 font-mono">Click to zoom map pin</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {criticals.map(inc => (
              <div
                key={inc.id}
                onClick={() => setSelectedIncidentId(inc.id)}
                className="bg-slate-900/80 hover:bg-slate-850 p-3 rounded-lg border border-red-500/20 hover:border-red-500 cursor-pointer transition-all flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-red-400">#{inc.id}</span>
                    <span className="text-xs font-bold text-white truncate">{inc.title}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">{inc.location.address}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-red-400 shrink-0 ml-2" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Incident, IncidentCategory, SeverityLevel } from '../../types/incident';
import { Filter, Layers, Navigation, ZoomIn, ZoomOut, AlertTriangle, ShieldCheck } from 'lucide-react';

interface IncidentMapProps {
  incidents: Incident[];
  onSelectIncident: (id: string) => void;
  selectedId?: string;
  heightClass?: string;
}

export const IncidentMap: React.FC<IncidentMapProps> = ({
  incidents,
  onSelectIncident,
  selectedId,
  heightClass = 'h-[600px]'
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Record<string, L.Marker>>({});

  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [activeSeverity, setActiveSeverity] = useState<string>('ALL');
  const [showDensityRings, setShowDensityRings] = useState<boolean>(true);

  // Filtered incidents
  const filteredIncidents = incidents.filter(inc => {
    if (activeSeverity !== 'ALL' && inc.severity !== activeSeverity) return false;
    if (activeCategory === 'ALL') return true;
    if (activeCategory === 'ACCIDENTS') return inc.category === 'ROAD_ACCIDENT' || inc.category === 'VEHICLE_FIRE';
    if (activeCategory === 'VIOLATIONS') {
      return ['NO_HELMET', 'TRIPLE_RIDING', 'RED_LIGHT_VIOLATION', 'WRONG_WAY_DRIVING', 'MOBILE_PHONE_USAGE', 'ILLEGAL_PARKING'].includes(inc.category);
    }
    if (activeCategory === 'POTHOLES') return inc.category === 'POTHOLE' || inc.category === 'DAMAGED_ROAD';
    if (activeCategory === 'WATERLOGGING') return inc.category === 'WATERLOGGING';
    if (activeCategory === 'BLOCKAGES') return inc.category === 'ROAD_BLOCKAGE' || inc.category === 'VEHICLE_BREAKDOWN';
    return true;
  });

  // Create custom marker icon
  const createMarkerIcon = (severity: SeverityLevel, isSelected: boolean) => {
    const colors: Record<SeverityLevel, { hex: string; bg: string }> = {
      CRITICAL: { hex: '#EF4444', bg: 'rgba(239, 68, 68, 0.4)' },
      HIGH: { hex: '#F97316', bg: 'rgba(249, 115, 22, 0.4)' },
      MEDIUM: { hex: '#EAB308', bg: 'rgba(234, 179, 8, 0.4)' },
      LOW: { hex: '#3B82F6', bg: 'rgba(59, 130, 246, 0.4)' }
    };
    const c = colors[severity] || colors.LOW;

    const html = `
      <div class="relative flex items-center justify-center cursor-pointer" style="width: 32px; height: 32px;">
        ${severity === 'CRITICAL' ? `
          <div class="absolute w-8 h-8 rounded-full animate-ping opacity-75" style="background: ${c.hex}"></div>
        ` : ''}
        <div class="relative flex items-center justify-center rounded-full border-2 shadow-lg transition-transform ${isSelected ? 'scale-125' : ''}" 
             style="width: 22px; height: 22px; background: #0A0F1D; border-color: ${c.hex}; box-shadow: 0 0 12px ${c.hex}">
          <div class="w-2.5 h-2.5 rounded-full" style="background: ${c.hex}"></div>
        </div>
      </div>
    `;

    return L.divIcon({
      html,
      className: 'custom-traffic-pin',
      iconSize: [32, 32],
      iconAnchor: [16, 16],
      popupAnchor: [0, -18]
    });
  };

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        zoomControl: false,
        attributionControl: false
      }).setView([17.4150, 78.4350], 12);

      // CartoDB Dark Matter tile layer with API key
      const cartoKey = import.meta.env.VITE_CARTO_API_KEY || 'cb1_59dh_1_28aecbcd8c848755a01a97cc';
      const tileUrl = cartoKey
        ? `https://{s}.basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}.png?key=${cartoKey}`
        : 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';

      L.tileLayer(tileUrl, {
        maxZoom: 19,
        subdomains: 'abcd',
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    return () => {
      // Keep instance alive or cleanup
    };
  }, []);

  // Update Markers when filtered list changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear old markers
    Object.values(markersRef.current).forEach(m => m.remove());
    markersRef.current = {};

    filteredIncidents.forEach(inc => {
      const isSelected = inc.id === selectedId;
      const icon = createMarkerIcon(inc.severity, isSelected);

      const marker = L.marker([inc.location.latitude, inc.location.longitude], { icon })
        .addTo(map);

      // Create rich popup
      const popupContent = document.createElement('div');
      popupContent.className = 'w-64 text-slate-100 font-sans p-1';
      popupContent.innerHTML = `
        <div class="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-white/10">
          <span class="text-[11px] font-mono font-bold text-cyan-400">${inc.id}</span>
          <span class="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
            inc.severity === 'CRITICAL' ? 'bg-red-500/20 text-red-300 border border-red-500/40' :
            inc.severity === 'HIGH' ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40' :
            'bg-amber-500/20 text-amber-300 border border-amber-500/40'
          }">${inc.severity}</span>
        </div>

        <h4 class="text-xs font-bold text-white mb-1 leading-snug">${inc.title}</h4>
        <p class="text-[11px] text-slate-400 mb-2 truncate">${inc.location.address}</p>

        <div class="flex items-center justify-between text-[11px] font-mono text-slate-300 bg-slate-900/80 p-1.5 rounded mb-2.5">
          <span>AI Confidence:</span>
          <span class="text-cyan-300 font-bold">${inc.aiAnalysis.confidence}%</span>
        </div>

        <button id="view-inc-${inc.id}" class="w-full py-1.5 px-3 bg-aws-orange hover:bg-orange-600 text-slate-950 font-bold rounded text-xs transition-colors text-center block">
          View Incident Details →
        </button>
      `;

      marker.bindPopup(popupContent, { maxWidth: 280 });

      marker.on('popupopen', () => {
        const btn = document.getElementById(`view-inc-${inc.id}`);
        if (btn) {
          btn.onclick = () => onSelectIncident(inc.id);
        }
      });

      markersRef.current[inc.id] = marker;
    });

    // If selectedId provided, pan to it
    if (selectedId && markersRef.current[selectedId]) {
      const m = markersRef.current[selectedId];
      map.setView(m.getLatLng(), 14, { animate: true });
      m.openPopup();
    }
  }, [filteredIncidents, selectedId, onSelectIncident]);

  return (
    <div className="relative rounded-xl overflow-hidden border border-white/10 glass-panel">
      {/* Top Filter Bar */}
      <div className="absolute top-4 left-4 right-4 z-[400] flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        {/* Category Pills */}
        <div className="pointer-events-auto flex items-center gap-1.5 bg-slate-950/90 backdrop-blur-md p-1.5 rounded-lg border border-white/10 shadow-xl overflow-x-auto max-w-full">
          {[
            { id: 'ALL', label: 'All Hazards' },
            { id: 'ACCIDENTS', label: '🚨 Accidents' },
            { id: 'VIOLATIONS', label: '⚠️ Violations' },
            { id: 'POTHOLES', label: '🕳️ Potholes' },
            { id: 'WATERLOGGING', label: '🌊 Flooding' },
            { id: 'BLOCKAGES', label: '🚧 Blockages' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveCategory(tab.id)}
              className={`px-3 py-1 rounded text-xs font-semibold whitespace-nowrap transition-colors ${
                activeCategory === tab.id
                  ? 'bg-aws-orange text-slate-950 shadow'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Severity Filter & Toggles */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="bg-slate-950/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 shadow-xl flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-mono">Severity:</span>
            <select
              value={activeSeverity}
              onChange={e => setActiveSeverity(e.target.value)}
              className="bg-slate-900 text-slate-100 text-xs rounded border border-white/10 px-2 py-0.5 focus:outline-none"
            >
              <option value="ALL">All Levels</option>
              <option value="CRITICAL">🔴 Critical Only</option>
              <option value="HIGH">🟠 High</option>
              <option value="MEDIUM">🟡 Medium</option>
              <option value="LOW">🔵 Low</option>
            </select>
          </div>

          <button
            onClick={() => setShowDensityRings(!showDensityRings)}
            className={`p-2 rounded-lg border shadow-xl transition-colors ${
              showDensityRings
                ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300'
                : 'bg-slate-950/90 border-white/10 text-slate-400'
            }`}
            title="Toggle Blackspot Detection Zones"
          >
            <Layers className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Map Canvas */}
      <div ref={mapContainerRef} className={`w-full ${heightClass} bg-slate-950`} />

      {/* Floating HUD Map Controls */}
      <div className="absolute bottom-5 right-5 z-[400] flex flex-col gap-2">
        <button
          onClick={() => mapInstanceRef.current?.zoomIn()}
          className="p-2.5 bg-slate-950/90 hover:bg-slate-900 border border-white/15 rounded-lg text-slate-200 transition-colors shadow-lg"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={() => mapInstanceRef.current?.zoomOut()}
          className="p-2.5 bg-slate-950/90 hover:bg-slate-900 border border-white/15 rounded-lg text-slate-200 transition-colors shadow-lg"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={() => mapInstanceRef.current?.setView([17.4150, 78.4350], 12, { animate: true })}
          className="p-2.5 bg-slate-950/90 hover:bg-slate-900 border border-white/15 rounded-lg text-slate-200 transition-colors shadow-lg"
          title="Reset to City Center"
        >
          <Navigation className="w-4 h-4 text-cyan-400" />
        </button>
      </div>

      {/* Legend Card */}
      <div className="absolute bottom-5 left-5 z-[400] bg-slate-950/90 backdrop-blur-md px-3.5 py-2.5 rounded-lg border border-white/10 shadow-xl hidden sm:block">
        <p className="text-[10px] font-mono uppercase text-slate-400 mb-1.5">Live Legend</p>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5 text-red-400 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" /> Critical
          </span>
          <span className="flex items-center gap-1.5 text-orange-400 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500" /> High
          </span>
          <span className="flex items-center gap-1.5 text-amber-400 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Medium
          </span>
          <span className="flex items-center gap-1.5 text-blue-400 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Low
          </span>
        </div>
      </div>
    </div>
  );
};

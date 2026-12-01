import React, { useState } from 'react';
import { useIncidents } from '../context/IncidentContext';
import { useAuth } from '../context/AuthContext';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { StatCard } from '../components/common/StatCard';
import { Incident, SeverityLevel, IncidentStatus } from '../types/incident';
import { 
  ShieldAlert, 
  Flame, 
  Clock, 
  CheckCircle2, 
  Search, 
  MapPin, 
  Radio, 
  Layers, 
  ArrowRight
} from 'lucide-react';

interface DashboardPageProps {
  onSelectIncident: (id: string) => void;
  onNavigateToMap: () => void;
  onNavigateToReport: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onSelectIncident,
  onNavigateToMap,
  onNavigateToReport
}) => {
  const { incidents, verifyIncident, resolveIncident, simulateIncoming, isStreaming, toggleStreaming } = useIncidents();
  const { user } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedCategoryGroup, setSelectedCategoryGroup] = useState<string>('ALL');

  // Stats calculation
  const totalCount = incidents.length;
  const criticalCount = incidents.filter(i => i.severity === 'CRITICAL').length;
  const underReviewCount = incidents.filter(i => i.status === 'UNDER_REVIEW').length;
  const resolvedCount = incidents.filter(i => i.status === 'RESOLVED').length;

  // Filtered incidents
  const filteredIncidents = incidents.filter(inc => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match = 
        inc.id.toLowerCase().includes(q) ||
        inc.title.toLowerCase().includes(q) ||
        inc.location.address.toLowerCase().includes(q) ||
        inc.categoryName.toLowerCase().includes(q);
      if (!match) return false;
    }

    if (selectedSeverity !== 'ALL' && inc.severity !== selectedSeverity) return false;
    if (selectedStatus !== 'ALL' && inc.status !== selectedStatus) return false;

    if (selectedCategoryGroup === 'ACCIDENTS') {
      return inc.category === 'ROAD_ACCIDENT' || inc.category === 'VEHICLE_FIRE';
    }
    if (selectedCategoryGroup === 'VIOLATIONS') {
      return ['NO_HELMET', 'TRIPLE_RIDING', 'RED_LIGHT_VIOLATION', 'WRONG_WAY_DRIVING', 'MOBILE_PHONE_USAGE', 'ILLEGAL_PARKING'].includes(inc.category);
    }
    if (selectedCategoryGroup === 'CIVIL') {
      return ['POTHOLE', 'DAMAGED_ROAD', 'ROAD_BLOCKAGE', 'WATERLOGGING', 'DAMAGED_TRAFFIC_SIGNAL'].includes(inc.category);
    }

    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Command HUD Banner */}
      <div className="glass-panel p-6 rounded-2xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
              Smart City Incident Operations Center
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-aws-orange/20 text-aws-orange border border-aws-orange/30">
              AWS Serverless Feed
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
            Real-Time Traffic Safety Command Dashboard
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Active monitoring sector: Greater Hyderabad Metropolitan Area • Telemetry sync interval: &lt;500ms
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => simulateIncoming()}
            className="px-3.5 py-2 bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 rounded-xl text-xs font-mono font-bold transition-all shadow-md flex items-center gap-2"
          >
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            <span>Simulate Incoming Hazard</span>
          </button>

          <button
            onClick={onNavigateToReport}
            className="px-4 py-2 bg-aws-orange hover:bg-orange-600 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-lg shadow-aws-orange/20 flex items-center gap-1.5"
          >
            <span>+ Report Incident</span>
          </button>
        </div>
      </div>

      {/* Top Statistics Cards (As explicitly requested by user) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Incidents"
          value={totalCount}
          subtitle="DynamoDB Incident Ledger"
          icon={Layers}
          color="default"
        />

        <StatCard
          title="Critical Hazards"
          value={criticalCount}
          subtitle="Immediate Emergency Dispatch"
          icon={Flame}
          color="red"
          highlight={criticalCount > 0}
        />

        <StatCard
          title="Under Review"
          value={underReviewCount}
          subtitle="Pending Officer Verification"
          icon={Clock}
          color="orange"
        />

        <StatCard
          title="Resolved"
          value={resolvedCount}
          subtitle="SLA Resolution Time: 42m"
          icon={CheckCircle2}
          color="green"
        />
      </div>

      {/* Filter and Search Control Bar */}
      <div className="glass-panel p-4 rounded-xl border border-white/10 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by ID, keyword, or street address..."
              className="w-full bg-slate-900/90 border border-white/15 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          {/* Quick Category Group Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0">
            {[
              { id: 'ALL', label: 'All Feeds' },
              { id: 'ACCIDENTS', label: '🚨 Accidents & Fires' },
              { id: 'VIOLATIONS', label: '⚠️ Helmet & Violations' },
              { id: 'CIVIL', label: '🕳️ Potholes & Civil' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSelectedCategoryGroup(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedCategoryGroup === tab.id
                    ? 'bg-cyan-500 text-slate-950 font-bold'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Severity & Status Dropdown Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/5 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Severity:</span>
              <select
                value={selectedSeverity}
                onChange={e => setSelectedSeverity(e.target.value)}
                className="bg-slate-900 text-slate-200 rounded-lg border border-white/15 px-2.5 py-1 text-xs focus:outline-none"
              >
                <option value="ALL">All Severities</option>
                <option value="CRITICAL">CRITICAL (Red Alert)</option>
                <option value="HIGH">HIGH Priority</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="LOW">LOW</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-400">Status:</span>
              <select
                value={selectedStatus}
                onChange={e => setSelectedStatus(e.target.value)}
                className="bg-slate-900 text-slate-200 rounded-lg border border-white/15 px-2.5 py-1 text-xs focus:outline-none"
              >
                <option value="ALL">All Statuses</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="VERIFIED">Verified</option>
                <option value="RESOLVED">Resolved</option>
                <option value="AI_ANALYZED">AI Analyzed</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onNavigateToMap}
              className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-semibold"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Switch to GIS Map View →</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Incident Feed Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span>Live Incident Stream</span>
            <span className="text-xs font-mono text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded-full border border-cyan-500/30">
              {filteredIncidents.length} Active Records
            </span>
          </h2>

          <span className="text-xs font-mono text-slate-400">
            Real-time feed sorted by timestamp
          </span>
        </div>

        {filteredIncidents.length === 0 ? (
          <div className="glass-panel p-12 text-center rounded-2xl border border-white/10">
            <ShieldAlert className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <h3 className="text-base font-bold text-white">No Incidents Found</h3>
            <p className="text-xs text-slate-400 mt-1">No incidents matching the active filter criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredIncidents.map(incident => {
              const isCritical = incident.severity === 'CRITICAL';
              return (
                <div
                  key={incident.id}
                  className={`glass-panel rounded-2xl overflow-hidden border transition-all duration-300 hover:translate-y-[-2px] flex flex-col justify-between group ${
                    isCritical
                      ? 'border-red-500/40 hover:border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.15)]'
                      : 'border-white/10 hover:border-cyan-500/40'
                  }`}
                >
                  {/* Top Thumbnail with HUD Overlay */}
                  <div className="relative h-48 overflow-hidden bg-slate-950">
                    <img
                      src={incident.thumbnailUrl || incident.evidenceUrl}
                      alt={incident.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

                    {/* Top Badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      <span className="text-xs font-mono font-bold px-2.5 py-1 bg-slate-950/80 backdrop-blur-md rounded-md border border-white/10 text-cyan-300">
                        {incident.id}
                      </span>
                      <SeverityBadge severity={incident.severity} size="sm" />
                    </div>

                    {/* Duplicate Indicator Tag */}
                    {incident.duplicateCount && incident.duplicateCount > 1 && (
                      <div className="absolute bottom-3 left-3 flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 bg-amber-950/90 text-amber-300 rounded border border-amber-500/40 backdrop-blur-md">
                        <Layers className="w-3 h-3 text-amber-400" />
                        <span>{incident.duplicateCount} Reports Clustered</span>
                      </div>
                    )}

                    {/* AI Confidence gauge pill */}
                    <div className="absolute bottom-3 right-3 text-[10px] font-mono px-2 py-0.5 bg-slate-950/80 text-cyan-300 rounded border border-cyan-500/30 backdrop-blur-md">
                      AI Conf: {incident.aiAnalysis.confidence}%
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[11px] font-bold text-aws-orange uppercase tracking-wider">
                          {incident.categoryName}
                        </span>
                        <StatusBadge status={incident.status} size="sm" />
                      </div>

                      <h3 className="text-sm font-bold text-white line-clamp-1 group-hover:text-cyan-300 transition-colors">
                        {incident.title}
                      </h3>

                      <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {incident.description}
                      </p>

                      <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-3 font-mono">
                        <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        <span className="truncate">{incident.location.address}</span>
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between">
                      <span className="text-[11px] font-mono text-slate-500">
                        {new Date(incident.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>

                      <div className="flex items-center gap-2">
                        {user.role === 'AUTHORITY' && incident.status === 'UNDER_REVIEW' && (
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              verifyIncident(incident.id);
                            }}
                            className="px-2.5 py-1 rounded bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-500/40 text-[11px] text-emerald-300 font-semibold transition-colors"
                          >
                            Verify
                          </button>
                        )}

                        <button
                          onClick={() => onSelectIncident(incident.id)}
                          className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/15 text-xs font-semibold text-white transition-colors flex items-center gap-1.5"
                        >
                          <span>View</span>
                          <ArrowRight className="w-3 h-3 text-cyan-400" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { useIncidents } from '../context/IncidentContext';
import { useAuth } from '../context/AuthContext';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { Incident, IncidentStatus, SeverityLevel } from '../types/incident';
import { 
  Search, 
  Download, 
  RefreshCw, 
  Eye, 
  ShieldCheck,
  FileText
} from 'lucide-react';
import { EChallanModal } from '../components/detection/EChallanModal';

interface AdminPageProps {
  onSelectIncident: (id: string) => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({ onSelectIncident }) => {
  const { incidents, verifyIncident, resolveIncident, updateSeverity, updateStatus, resetData } = useIncidents();
  const { user } = useAuth();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [selectedIncidentForAction, setSelectedIncidentForAction] = useState<Incident | null>(null);
  const [selectedIncidentForChallan, setSelectedIncidentForChallan] = useState<Incident | null>(null);
  const [actionType, setActionType] = useState<'SEVERITY' | 'STATUS' | null>(null);

  const filtered = incidents.filter(inc => {
    if (statusFilter !== 'ALL' && inc.status !== statusFilter) return false;
    if (severityFilter !== 'ALL' && inc.severity !== severityFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      const match = 
        inc.id.toLowerCase().includes(q) ||
        inc.categoryName.toLowerCase().includes(q) ||
        inc.location.address.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const exportCSV = () => {
    const headers = ['ID', 'Category', 'Address', 'Latitude', 'Longitude', 'Severity', 'AI Confidence', 'Status', 'Timestamp'];
    const rows = filtered.map(i => [
      i.id,
      i.categoryName,
      `"${i.location.address}"`,
      i.location.latitude,
      i.location.longitude,
      i.severity,
      `${i.aiAnalysis.confidence}%`,
      i.status,
      i.timestamp
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `road_safety_incidents_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-aws-orange" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-aws-orange">
              Authority Operations Center
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
            Traffic Police Incident Verification & Management Ledger
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Logged in as: {user.name} ({user.department || 'Traffic Authority'}) • Amazon Cognito Role: {user.role}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={exportCSV}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-white/15 rounded-xl text-xs font-mono font-semibold transition-colors flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={resetData}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-white/15 rounded-xl text-xs font-mono transition-colors flex items-center gap-1.5"
            title="Reset DynamoDB local store to initial data"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-4 rounded-xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by ID, category, or location..."
            className="w-full bg-slate-900 border border-white/15 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-aws-orange font-mono"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Severity:</span>
            <select
              value={severityFilter}
              onChange={e => setSeverityFilter(e.target.value)}
              className="bg-slate-900 text-slate-200 rounded-lg border border-white/15 px-2.5 py-1 text-xs focus:outline-none"
            >
              <option value="ALL">All</option>
              <option value="CRITICAL">CRITICAL</option>
              <option value="HIGH">HIGH</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="LOW">LOW</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Status:</span>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="bg-slate-900 text-slate-200 rounded-lg border border-white/15 px-2.5 py-1 text-xs focus:outline-none"
            >
              <option value="ALL">All</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="VERIFIED">Verified</option>
              <option value="RESOLVED">Resolved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Table (ID | Type | Location | Severity | Confidence | Status | Time | Action) */}
      <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900/90 text-slate-400 uppercase tracking-wider border-b border-white/10 text-[11px]">
              <tr>
                <th className="py-3.5 px-4 font-bold">ID</th>
                <th className="py-3.5 px-4 font-bold">Incident Type</th>
                <th className="py-3.5 px-4 font-bold">Location</th>
                <th className="py-3.5 px-4 font-bold">Severity</th>
                <th className="py-3.5 px-4 font-bold">AI Conf</th>
                <th className="py-3.5 px-4 font-bold">Status</th>
                <th className="py-3.5 px-4 font-bold">Reported Time</th>
                <th className="py-3.5 px-4 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500 font-sans">
                    No incident records matching criteria.
                  </td>
                </tr>
              ) : (
                filtered.map(inc => (
                  <tr
                    key={inc.id}
                    className="hover:bg-slate-900/60 transition-colors cursor-pointer group"
                    onClick={() => onSelectIncident(inc.id)}
                  >
                    <td className="py-3 px-4 font-bold text-cyan-400 whitespace-nowrap">
                      {inc.id}
                    </td>

                    <td className="py-3 px-4 font-sans font-semibold text-white whitespace-nowrap">
                      {inc.categoryName}
                    </td>

                    <td className="py-3 px-4 font-sans text-slate-300 max-w-[200px] truncate">
                      {inc.location.address}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <SeverityBadge severity={inc.severity} size="sm" />
                    </td>

                    <td className="py-3 px-4 text-cyan-300 font-bold whitespace-nowrap">
                      {inc.aiAnalysis.confidence}%
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusBadge status={inc.status} size="sm" />
                    </td>

                    <td className="py-3 px-4 text-slate-400 whitespace-nowrap">
                      {new Date(inc.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>

                    <td className="py-3 px-4 text-right whitespace-nowrap" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        {inc.status === 'UNDER_REVIEW' && (
                          <button
                            onClick={() => verifyIncident(inc.id)}
                            className="px-2.5 py-1 bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 rounded text-[11px] font-semibold transition-colors"
                            title="Verify Incident"
                          >
                            Verify
                          </button>
                        )}

                        {inc.status !== 'RESOLVED' && (
                          <button
                            onClick={() => resolveIncident(inc.id, "Cleared by Authority")}
                            className="px-2.5 py-1 bg-cyan-950/70 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 rounded text-[11px] font-semibold transition-colors"
                            title="Resolve Incident"
                          >
                            Resolve
                          </button>
                        )}

                        <button
                          onClick={() => setSelectedIncidentForChallan(inc)}
                          className="px-2 py-1 bg-amber-950/60 hover:bg-amber-900/80 border border-amber-500/40 text-amber-300 rounded text-[11px] font-semibold transition-colors flex items-center gap-1"
                          title="Generate Official e-Challan Notice"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>e-Challan</span>
                        </button>

                        <button
                          onClick={() => onSelectIncident(inc.id)}
                          className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded transition-colors"
                          title="Open Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="px-4 py-3 bg-slate-900/80 border-t border-white/5 flex items-center justify-between text-xs text-slate-400 font-mono">
          <span>Showing {filtered.length} of {incidents.length} registered incident records</span>
          <span>Amazon DynamoDB Partition Key: id</span>
        </div>
      </div>

      {/* Official e-Challan Notice Modal */}
      {selectedIncidentForChallan && (
        <EChallanModal
          incident={selectedIncidentForChallan}
          isOpen={!!selectedIncidentForChallan}
          onClose={() => setSelectedIncidentForChallan(null)}
        />
      )}
    </div>
  );
};

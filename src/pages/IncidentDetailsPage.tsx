import React, { useState } from 'react';
import { useIncidents } from '../context/IncidentContext';
import { useAuth } from '../context/AuthContext';
import { BoundingBoxViewer } from '../components/detection/BoundingBoxViewer';
import { AiAnalysisCard } from '../components/detection/AiAnalysisCard';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { DuplicateClusterModal } from '../components/duplicates/DuplicateClusterModal';
import { EChallanModal } from '../components/detection/EChallanModal';
import { IncidentStatus, SeverityLevel } from '../types/incident';
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  User, 
  CheckCircle2, 
  Layers, 
  Clock, 
  ShieldCheck, 
  Cloud,
  HardDrive,
  Cpu,
  Database,
  Radio,
  FileText
} from 'lucide-react';

interface IncidentDetailsPageProps {
  incidentId: string;
  onBack: () => void;
  onSelectIncident: (id: string) => void;
}

export const IncidentDetailsPage: React.FC<IncidentDetailsPageProps> = ({
  incidentId,
  onBack,
  onSelectIncident
}) => {
  const { incidents, updateStatus, updateSeverity, verifyIncident, resolveIncident } = useIncidents();
  const { user } = useAuth();

  const [showDuplicateModal, setShowDuplicateModal] = useState<boolean>(false);
  const [isEChallanOpen, setIsEChallanOpen] = useState<boolean>(false);
  const [resolutionNote, setResolutionNote] = useState<string>('');
  const [isResolving, setIsResolving] = useState<boolean>(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const incident = incidents.find(i => i.id === incidentId);

  if (!incident) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-white mb-2">Incident Record Not Found</h2>
        <p className="text-xs text-slate-400 mb-6">Record {incidentId} may have been purged or does not exist.</p>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-slate-800 text-white rounded-lg text-xs"
        >
          ← Return to Dashboard
        </button>
      </div>
    );
  }

  // Linked duplicate incidents
  const linkedIncidents = incident.duplicateIds
    ? incidents.filter(i => incident.duplicateIds?.includes(i.id) && i.id !== incident.id)
    : [];

  const handleStatusChange = async (newStatus: IncidentStatus) => {
    await updateStatus(incident.id, newStatus, `Authority status update to ${newStatus}`);
    setActionSuccess(`Status updated to ${newStatus}`);
    setTimeout(() => setActionSuccess(null), 3000);
  };

  const handleSeverityChange = async (newSeverity: SeverityLevel) => {
    await updateSeverity(incident.id, newSeverity, `Authority severity adjustment to ${newSeverity}`);
    setActionSuccess(`Severity adjusted to ${newSeverity}`);
    setTimeout(() => setActionSuccess(null), 3000);
  };

  const handleResolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolutionNote.trim()) return;
    await resolveIncident(incident.id, resolutionNote);
    setIsResolving(false);
    setActionSuccess("Incident marked as RESOLVED and cleared from active dispatch.");
    setTimeout(() => setActionSuccess(null), 3000);
  };

  const statusWorkflow: IncidentStatus[] = ['REPORTED', 'AI_ANALYZED', 'UNDER_REVIEW', 'VERIFIED', 'RESOLVED'];

  const getServiceIcon = (service: string) => {
    switch (service) {
      case 'S3': return HardDrive;
      case 'LAMBDA': return Cpu;
      case 'REKOGNITION': return Cpu;
      case 'DYNAMODB': return Database;
      case 'SNS': return Radio;
      default: return Cloud;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Navigation & Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white transition-colors"
            title="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-mono font-bold text-cyan-400">#{incident.id}</span>
              <SeverityBadge severity={incident.severity} size="sm" />
              <StatusBadge status={incident.status} size="sm" />
              {incident.duplicateCount && incident.duplicateCount > 1 && (
                <button
                  onClick={() => setShowDuplicateModal(true)}
                  className="flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 transition-colors"
                >
                  <Layers className="w-3 h-3 text-amber-400" />
                  <span>{incident.duplicateCount} Duplicates Clustered</span>
                </button>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white mt-1">
              {incident.title}
            </h1>
          </div>
        </div>

        {/* Action success alert */}
        {actionSuccess && (
          <div className="px-3 py-1.5 rounded-lg bg-emerald-950 border border-emerald-500/40 text-emerald-300 text-xs font-mono flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{actionSuccess}</span>
          </div>
        )}
      </div>

      {/* Status Progress Stepper (As requested: Reported -> AI Analyzed -> Under Review -> Verified -> Resolved) */}
      <div className="glass-panel p-5 rounded-2xl border border-white/10">
        <span className="text-[11px] font-mono uppercase text-slate-400 block mb-3">Incident Status Lifecycle</span>
        <div className="flex items-center justify-between overflow-x-auto pb-2">
          {statusWorkflow.map((step, idx) => {
            const currentIdx = statusWorkflow.indexOf(incident.status);
            const isCompleted = idx <= currentIdx;
            const isCurrent = incident.status === step;

            return (
              <React.Fragment key={step}>
                <div className="flex flex-col items-center min-w-[90px] text-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold font-mono transition-all ${
                      isCompleted
                        ? 'bg-emerald-500 text-slate-950 shadow-[0_0_12px_rgba(16,185,129,0.4)]'
                        : 'bg-slate-800 text-slate-500 border border-white/10'
                    } ${isCurrent ? 'ring-4 ring-emerald-500/20' : ''}`}
                  >
                    {isCompleted ? '✓' : idx + 1}
                  </div>
                  <span
                    className={`text-[11px] mt-1.5 font-semibold whitespace-nowrap ${
                      isCurrent
                        ? 'text-cyan-300 font-bold'
                        : isCompleted
                        ? 'text-slate-200'
                        : 'text-slate-500'
                    }`}
                  >
                    {step.replace('_', ' ')}
                  </span>
                </div>

                {idx < statusWorkflow.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-2 min-w-[24px] ${
                      idx < currentIdx ? 'bg-emerald-500' : 'bg-slate-800'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Left Evidence & AI vs Right Details & Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Evidence Viewer & AI Analysis */}
        <div className="lg:col-span-7 space-y-6">
          {/* Evidence Viewer with Bounding Boxes */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                Evidence Viewer & AI Overlay
              </h3>
              <span className="text-xs text-slate-400 font-mono">
                Storage: Amazon S3
              </span>
            </div>
            <BoundingBoxViewer
              imageUrl={incident.evidenceUrl}
              boxes={incident.aiAnalysis.boundingBoxes}
              incidentTitle={incident.title}
              confidence={incident.aiAnalysis.confidence}
            />
          </div>

          {/* AI Analysis Card */}
          <AiAnalysisCard analysis={incident.aiAnalysis} />
        </div>

        {/* Right Column: Location, Timeline, and Authority Controls */}
        <div className="lg:col-span-5 space-y-6">
          {/* Location & Metadata Card */}
          <div className="glass-panel p-5 rounded-xl border border-white/10 space-y-3 font-mono">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Spatial Geolocation
            </h4>

            <div className="p-3 bg-slate-900 rounded-lg border border-white/5 space-y-2 text-xs">
              <div className="flex items-start gap-2 text-white">
                <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span className="font-sans font-semibold leading-snug">{incident.location.address}</span>
              </div>
              <div className="text-[11px] text-slate-400 pl-6 space-y-1">
                <p>Coordinates: {incident.location.latitude.toFixed(4)}° N, {incident.location.longitude.toFixed(4)}° E</p>
                {incident.location.landmark && <p>Landmark: {incident.location.landmark}</p>}
                <p>City: {incident.location.city}</p>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>{new Date(incident.timestamp).toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-slate-500" />
                <span>{incident.reporter.name}</span>
              </div>
            </div>
          </div>

          {/* ANPR Vehicle Identification & e-Challan Card */}
          <div className="glass-panel p-5 rounded-xl border border-amber-500/30 space-y-3 font-mono bg-amber-950/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded bg-amber-400/20 text-amber-400">
                  <FileText className="w-4 h-4" />
                </span>
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  ANPR Automated Enforcement
                </h4>
              </div>
              <span className="text-[10px] bg-amber-400/20 text-amber-300 px-2 py-0.5 rounded font-bold">
                Rekognition OCR
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-900/90 rounded-lg border border-white/5">
              <div>
                <span className="text-[10px] text-slate-400 uppercase block">Vehicle Plate</span>
                <span className="text-sm font-black text-amber-400">
                  {incident.licensePlate || 'TS 09 EA 4821'}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase block">RTO Jurisdiction</span>
                <span className="text-xs font-semibold text-slate-200">Hyderabad (TS-09)</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsEChallanOpen(true)}
              className="w-full py-2 px-3 bg-gradient-to-r from-amber-500 to-aws-orange hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold rounded-lg text-xs transition-all shadow-md flex items-center justify-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Generate Official e-Challan Notice</span>
            </button>
          </div>

          {/* Authority Incident Action Panel (If Officer) */}
          <div className="glass-panel p-5 rounded-xl border border-aws-orange/30 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-aws-orange" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-white font-mono">
                  Authority Control Center
                </h4>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-aws-orange/20 text-aws-orange">
                Role: {user.role}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 font-mono mb-1">Update Status:</label>
                <div className="flex flex-wrap gap-2">
                  {(['UNDER_REVIEW', 'VERIFIED', 'RESOLVED', 'REJECTED'] as IncidentStatus[]).map(st => (
                    <button
                      key={st}
                      onClick={() => handleStatusChange(st)}
                      className={`px-3 py-1 rounded text-xs font-mono transition-colors ${
                        incident.status === st
                          ? 'bg-aws-orange text-slate-950 font-bold'
                          : 'bg-slate-900 text-slate-300 border border-white/10 hover:border-white/20'
                      }`}
                    >
                      {st.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 font-mono mb-1">Adjust Severity:</label>
                <div className="flex flex-wrap gap-2">
                  {(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as SeverityLevel[]).map(sev => (
                    <button
                      key={sev}
                      onClick={() => handleSeverityChange(sev)}
                      className={`px-2.5 py-1 rounded text-xs font-mono font-bold transition-colors ${
                        incident.severity === sev
                          ? 'bg-red-500 text-slate-950'
                          : 'bg-slate-900 text-slate-300 border border-white/10 hover:border-white/20'
                      }`}
                    >
                      {sev}
                    </button>
                  ))}
                </div>
              </div>

              {incident.status !== 'RESOLVED' && (
                <div className="pt-2">
                  {!isResolving ? (
                    <button
                      onClick={() => setIsResolving(true)}
                      className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs transition-colors"
                    >
                      Mark Resolved with Clearance Notes
                    </button>
                  ) : (
                    <form onSubmit={handleResolveSubmit} className="space-y-2">
                      <textarea
                        rows={2}
                        value={resolutionNote}
                        onChange={e => setResolutionNote(e.target.value)}
                        placeholder="Resolution summary (e.g. Tow truck cleared vehicle; e-challan issued; pothole patched)..."
                        className="w-full bg-slate-900 border border-white/20 rounded-lg p-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setIsResolving(false)}
                          className="px-3 py-1 text-xs text-slate-400 hover:text-white"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-1 bg-emerald-600 text-white rounded text-xs font-bold"
                        >
                          Confirm Resolved
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Micro Timeline (As specified by user) */}
          <div className="glass-panel p-5 rounded-xl border border-white/10 font-mono">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span>Event Timeline & AWS Services</span>
            </h4>

            <div className="space-y-4">
              {incident.timeline.map((evt, idx) => {
                const Icon = getServiceIcon(evt.service);
                return (
                  <div key={idx} className="flex items-start gap-3 relative">
                    {idx < incident.timeline.length - 1 && (
                      <div className="absolute top-6 left-3 w-0.5 bottom-[-16px] bg-slate-800" />
                    )}

                    <div className="w-6 h-6 rounded-full bg-slate-900 border border-cyan-500/40 flex items-center justify-center shrink-0 text-cyan-400 z-10">
                      <Icon className="w-3 h-3" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span className="font-bold text-slate-300">{evt.title}</span>
                        <span>{new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p className="text-xs text-slate-400 font-sans mt-0.5 leading-snug">
                        {evt.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Duplicate Cluster Modal */}
      <DuplicateClusterModal
        masterIncident={incident}
        linkedIncidents={linkedIncidents}
        isOpen={showDuplicateModal}
        onClose={() => setShowDuplicateModal(false)}
        onSelectIncident={id => onSelectIncident(id)}
      />

      {/* Official e-Challan Notice Modal */}
      <EChallanModal
        incident={incident}
        isOpen={isEChallanOpen}
        onClose={() => setIsEChallanOpen(false)}
      />
    </div>
  );
};

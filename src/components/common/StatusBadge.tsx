import React from 'react';
import { IncidentStatus } from '../../types/incident';
import { CheckCircle2, Clock, AlertCircle, FileCheck, XCircle } from 'lucide-react';

interface StatusBadgeProps {
  status: IncidentStatus;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const getConfig = () => {
    switch (status) {
      case 'REPORTED':
        return {
          label: 'Reported',
          bg: 'bg-slate-800/80 border-slate-700 text-slate-300',
          icon: Clock
        };
      case 'AI_ANALYZED':
        return {
          label: 'AI Analyzed',
          bg: 'bg-cyan-950/70 border-cyan-500/40 text-cyan-300',
          icon: AlertCircle
        };
      case 'UNDER_REVIEW':
        return {
          label: 'Under Review',
          bg: 'bg-purple-950/70 border-purple-500/40 text-purple-300',
          icon: Clock
        };
      case 'VERIFIED':
        return {
          label: 'Verified',
          bg: 'bg-emerald-950/70 border-emerald-500/40 text-emerald-300',
          icon: FileCheck
        };
      case 'RESOLVED':
        return {
          label: 'Resolved',
          bg: 'bg-emerald-900/90 border-emerald-400 text-emerald-200',
          icon: CheckCircle2
        };
      case 'REJECTED':
        return {
          label: 'Rejected',
          bg: 'bg-rose-950/70 border-rose-500/40 text-rose-300',
          icon: XCircle
        };
    }
  };

  const config = getConfig();
  const Icon = config.icon;
  const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-2.5 py-1';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-md border ${config.bg} ${sizeClasses}`}
    >
      <Icon className="w-3.5 h-3.5" />
      <span>{config.label}</span>
    </span>
  );
};

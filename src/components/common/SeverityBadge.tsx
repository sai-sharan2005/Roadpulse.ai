import React from 'react';
import { SeverityLevel } from '../../types/incident';

interface SeverityBadgeProps {
  severity: SeverityLevel;
  size?: 'sm' | 'md' | 'lg';
  showPulse?: boolean;
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({
  severity,
  size = 'md',
  showPulse = true
}) => {
  const getStyles = () => {
    switch (severity) {
      case 'CRITICAL':
        return {
          bg: 'bg-red-950/80 border-red-500/50 text-red-300',
          dot: 'bg-red-500',
          pulse: 'animate-ping-slow'
        };
      case 'HIGH':
        return {
          bg: 'bg-orange-950/80 border-orange-500/50 text-orange-300',
          dot: 'bg-orange-500',
          pulse: ''
        };
      case 'MEDIUM':
        return {
          bg: 'bg-amber-950/80 border-amber-500/50 text-amber-300',
          dot: 'bg-amber-500',
          pulse: ''
        };
      case 'LOW':
        return {
          bg: 'bg-blue-950/80 border-blue-500/50 text-blue-300',
          dot: 'bg-blue-500',
          pulse: ''
        };
    }
  };

  const styles = getStyles();
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3.5 py-1.5'
  }[size];

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold tracking-wider uppercase border rounded-full ${styles.bg} ${sizeClasses}`}
    >
      <span className="relative flex h-2 w-2">
        {showPulse && severity === 'CRITICAL' && (
          <span
            className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${styles.dot} ${styles.pulse}`}
          />
        )}
        <span className={`relative inline-flex rounded-full h-2 w-2 ${styles.dot}`} />
      </span>
      {severity}
    </span>
  );
};

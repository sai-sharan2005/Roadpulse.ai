import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  color?: 'default' | 'red' | 'orange' | 'green' | 'blue' | 'purple';
  trend?: {
    value: string;
    isUp: boolean;
  };
  highlight?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  color = 'default',
  trend,
  highlight = false
}) => {
  const getColorStyles = () => {
    switch (color) {
      case 'red':
        return {
          iconBg: 'bg-red-500/10 text-red-400 border-red-500/20',
          glow: highlight ? 'border-red-500/40 shadow-[0_0_20px_rgba(239,68,68,0.15)]' : 'border-white/10'
        };
      case 'orange':
        return {
          iconBg: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
          glow: highlight ? 'border-amber-500/40 shadow-[0_0_20px_rgba(245,158,11,0.15)]' : 'border-white/10'
        };
      case 'green':
        return {
          iconBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
          glow: 'border-white/10'
        };
      case 'blue':
        return {
          iconBg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
          glow: 'border-white/10'
        };
      case 'purple':
        return {
          iconBg: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
          glow: 'border-white/10'
        };
      default:
        return {
          iconBg: 'bg-slate-800 text-slate-300 border-white/5',
          glow: 'border-white/10'
        };
    }
  };

  const styles = getColorStyles();

  return (
    <div className={`glass-panel p-5 rounded-xl border ${styles.glow} relative overflow-hidden transition-all duration-300 hover:border-aws-orange/40`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-1">{title}</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-extrabold text-white font-mono tracking-tight">{value}</h3>
            {trend && (
              <span className={`text-xs font-semibold ${trend.isUp ? 'text-red-400' : 'text-emerald-400'}`}>
                {trend.isUp ? '↑' : '↓'} {trend.value}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
          )}
        </div>
        <div className={`p-3 rounded-lg border ${styles.iconBg}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { useIncidents } from '../context/IncidentContext';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area,
  Legend
} from 'recharts';
import { BarChart3 } from 'lucide-react';

export const AnalyticsPage: React.FC = () => {
  const { incidents } = useIncidents();

  // Category breakdown
  const categoryCounts: Record<string, number> = {};
  incidents.forEach(inc => {
    categoryCounts[inc.categoryName] = (categoryCounts[inc.categoryName] || 0) + 1;
  });

  const categoryData = Object.entries(categoryCounts).map(([name, value]) => ({
    name,
    value
  })).sort((a, b) => b.value - a.value).slice(0, 6);

  // Severity breakdown
  const severityCounts = {
    CRITICAL: incidents.filter(i => i.severity === 'CRITICAL').length,
    HIGH: incidents.filter(i => i.severity === 'HIGH').length,
    MEDIUM: incidents.filter(i => i.severity === 'MEDIUM').length,
    LOW: incidents.filter(i => i.severity === 'LOW').length
  };

  const severityData = [
    { name: 'Critical', count: severityCounts.CRITICAL, fill: '#EF4444' },
    { name: 'High', count: severityCounts.HIGH, fill: '#F97316' },
    { name: 'Medium', count: severityCounts.MEDIUM, fill: '#EAB308' },
    { name: 'Low', count: severityCounts.LOW, fill: '#3B82F6' }
  ];

  // Weekly Trend Data
  const weeklyTrendData = [
    { day: 'Mon', reported: 28, resolved: 24, accidents: 4 },
    { day: 'Tue', reported: 35, resolved: 31, accidents: 6 },
    { day: 'Wed', reported: 22, resolved: 20, accidents: 3 },
    { day: 'Thu', reported: 40, resolved: 36, accidents: 7 },
    { day: 'Fri', reported: 48, resolved: 42, accidents: 9 },
    { day: 'Sat', reported: 52, resolved: 45, accidents: 11 },
    { day: 'Sun', reported: 38, resolved: 35, accidents: 5 }
  ];

  // Top Problematic Locations / Blackspots
  const locationHotspots = [
    { location: "NH-65 Expressway (Pillar 42)", count: 14, severity: "CRITICAL", riskScore: 94 },
    { location: "Jubilee Hills Road No. 36", count: 11, severity: "HIGH", riskScore: 82 },
    { location: "PVNR Elevated Flyover Ramp", count: 9, severity: "HIGH", riskScore: 79 },
    { location: "Secunderabad Underbridge", count: 8, severity: "HIGH", riskScore: 76 },
    { location: "Outer Ring Road (ORR) Interchange 9", count: 7, severity: "CRITICAL", riskScore: 89 }
  ];

  const PIE_COLORS = ['#FF9900', '#06B6D4', '#EF4444', '#10B981', '#8B5CF6', '#F59E0B'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-cyan-400" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
              City Safety Analytics & Intelligence
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
            Traffic Incident Trends & AI Precision Analytics
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Aggregated telemetry from Amazon DynamoDB • Automated AI model drift evaluation
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono">
          <div className="px-3 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-slate-300">
            AI Mean Confidence: <span className="text-cyan-400 font-bold">94.8%</span>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-slate-300">
            Avg Clearance: <span className="text-emerald-400 font-bold">38 mins</span>
          </div>
        </div>
      </div>

      {/* Row 1: Weekly Incident Flow & Severity Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Trend (Area Chart) */}
        <div className="lg:col-span-8 glass-panel p-6 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                Weekly Incident Velocity & Resolution (Daily Trends)
              </h3>
              <p className="text-xs text-slate-400">Comparison of reports logged vs resolved by patrol units</p>
            </div>
            <span className="text-xs font-mono text-cyan-400">Last 7 Days</span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorReported" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF9900" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#FF9900" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="day" stroke="#64748B" textAnchor="end" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <YAxis stroke="#64748B" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Area type="monotone" dataKey="reported" name="Logged Incidents" stroke="#FF9900" fillOpacity={1} fill="url(#colorReported)" strokeWidth={2} />
                <Area type="monotone" dataKey="resolved" name="Resolved Incidents" stroke="#10B981" fillOpacity={1} fill="url(#colorResolved)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Severity Distribution (Bar Chart) */}
        <div className="lg:col-span-4 glass-panel p-6 rounded-2xl border border-white/10 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider mb-1">
              Incidents By Severity
            </h3>
            <p className="text-xs text-slate-400 mb-4">Rule engine classification breakdown</p>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={severityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="name" stroke="#64748B" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                  <YAxis stroke="#64748B" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {severityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Category Distribution & Blackspot Ranking */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category Breakdown (Pie Chart) */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-2xl border border-white/10">
          <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider mb-1">
            Top Incident Categories
          </h3>
          <p className="text-xs text-slate-400 mb-4">Distribution by AI classified hazard category</p>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-white/5">
            {categoryData.map((cat, i) => (
              <div key={i} className="flex items-center gap-2 text-xs">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                <span className="text-slate-300 truncate">{cat.name}:</span>
                <span className="font-mono font-bold text-white ml-auto">{cat.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Blackspots Hotspot Ranking */}
        <div className="lg:col-span-7 glass-panel p-6 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                Most Problematic Locations (Accident Blackspots)
              </h3>
              <p className="text-xs text-slate-400">High-collision and recurring hazard corridors</p>
            </div>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/30">
              High Risk
            </span>
          </div>

          <div className="space-y-3">
            {locationHotspots.map((hotspot, idx) => (
              <div
                key={idx}
                className="bg-slate-900/80 p-3.5 rounded-xl border border-white/5 flex items-center justify-between gap-3 hover:border-white/15 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-slate-800 text-slate-400 font-mono text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-white truncate">{hotspot.location}</h4>
                    <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                      {hotspot.count} incidents reported • Risk Index: {hotspot.riskScore}/100
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="w-20 bg-slate-800 h-2 rounded-full overflow-hidden hidden sm:block">
                    <div
                      className="bg-red-500 h-full rounded-full"
                      style={{ width: `${hotspot.riskScore}%` }}
                    />
                  </div>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase ${
                    hotspot.severity === 'CRITICAL' ? 'bg-red-500/20 text-red-300' : 'bg-orange-500/20 text-orange-300'
                  }`}>
                    {hotspot.severity}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

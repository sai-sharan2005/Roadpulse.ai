import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useIncidents } from '../../context/IncidentContext';
import { awsConfig } from '../../services/aws/awsConfig';
import { 
  ShieldAlert, 
  Map, 
  LayoutDashboard, 
  PlusCircle, 
  BarChart3, 
  Cloud, 
  Table, 
  Volume2, 
  VolumeX, 
  Terminal, 
  Radio, 
  UserCheck, 
  User, 
  Menu, 
  X,
  Play,
  Square
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenCloudWatch: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenCloudWatch
}) => {
  const { user, setRole } = useAuth();
  const { soundEnabled, toggleSound, isStreaming, toggleStreaming, simulateIncoming } = useIncidents();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'landing', label: 'Home', icon: Cloud },
    { id: 'dashboard', label: 'Live Dashboard', icon: LayoutDashboard },
    { id: 'map', label: 'Hazard Map', icon: Map },
    { id: 'report', label: 'Report Incident', icon: PlusCircle, highlight: true },
    { id: 'admin', label: 'Authority Console', icon: Table },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'architecture', label: 'AWS Cloud', icon: Cloud }
  ];

  return (
    <header className="sticky top-0 z-40 glass-panel border-b border-white/10 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('landing')}>
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-aws-squid to-slate-900 border border-aws-orange/40 shadow-[0_0_15px_rgba(255,153,0,0.25)]">
              <ShieldAlert className="w-5 h-5 text-aws-orange" />
              <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base tracking-tight text-white font-sans">
                  RoadPulse<span className="text-cyan-400 font-mono">.AI</span>
                </span>
                <span className="px-1.5 py-0.2 bg-aws-orange/20 text-aws-orange text-[10px] font-mono font-bold rounded border border-aws-orange/30">
                  AWS
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono hidden sm:block">
                Smart City Safety & Incident Intelligence
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map(link => {
              const Icon = link.icon;
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => setActiveTab(link.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    link.highlight
                      ? 'bg-aws-orange text-slate-950 hover:bg-orange-600 shadow-[0_0_15px_rgba(255,153,0,0.3)]'
                      : isActive
                      ? 'bg-white/10 text-cyan-300 border border-cyan-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{link.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Action Center (Simulation, Role Switcher, CloudWatch, Sound) */}
          <div className="hidden md:flex items-center gap-2">
            {/* Live simulation stream toggle */}
            <button
              onClick={toggleStreaming}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-colors ${
                isStreaming
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse'
                  : 'bg-slate-900 text-slate-300 border-white/10 hover:border-white/20'
              }`}
              title="Toggle Live Stream Simulation (incoming incident every 35s)"
            >
              {isStreaming ? (
                <>
                  <Square className="w-3 h-3 text-rose-400 fill-current" />
                  <span>Streaming Active</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 text-emerald-400" />
                  <span>Auto Stream</span>
                </>
              )}
            </button>

            {/* Quick Simulate Button */}
            <button
              onClick={() => simulateIncoming()}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-cyan-950/50 hover:bg-cyan-900/60 text-cyan-300 border border-cyan-500/30 text-xs font-mono transition-colors"
              title="Simulate Instant Incoming Incident"
            >
              <Radio className="w-3 h-3 animate-pulse" />
              <span>Simulate</span>
            </button>

            {/* CloudWatch Logs Drawer Button */}
            <button
              onClick={onOpenCloudWatch}
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-white/10 transition-colors"
              title="Open Amazon CloudWatch Live Logs"
            >
              <Terminal className="w-4 h-4 text-cyan-400" />
            </button>

            {/* Sound Toggle */}
            <button
              onClick={toggleSound}
              className={`p-2 rounded-lg border transition-colors ${
                soundEnabled
                  ? 'bg-slate-900 text-slate-200 border-white/10 hover:border-white/20'
                  : 'bg-slate-900 text-slate-500 border-white/5'
              }`}
              title={soundEnabled ? "Mute alert sounds" : "Enable alert sounds"}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Cognito Role Switcher Pill */}
            <div className="flex items-center gap-1 bg-slate-900/90 border border-white/15 p-1 rounded-lg text-xs font-mono">
              <button
                onClick={() => setRole('CITIZEN')}
                className={`px-2 py-0.5 rounded transition-all ${
                  user.role === 'CITIZEN'
                    ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Citizen
              </button>
              <button
                onClick={() => setRole('AUTHORITY')}
                className={`px-2 py-0.5 rounded transition-all ${
                  user.role === 'AUTHORITY'
                    ? 'bg-aws-orange/20 text-aws-orange font-bold border border-aws-orange/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Authority
              </button>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-300 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden px-4 pt-2 pb-6 space-y-2 bg-slate-950/95 border-b border-white/10 backdrop-blur-2xl">
          {navLinks.map(link => {
            const Icon = link.icon;
            return (
              <button
                key={link.id}
                onClick={() => {
                  setActiveTab(link.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-left transition-colors ${
                  activeTab === link.id
                    ? 'bg-aws-orange text-slate-950'
                    : 'text-slate-300 hover:bg-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{link.label}</span>
              </button>
            );
          })}

          <div className="pt-4 border-t border-white/10 flex items-center justify-between">
            <span className="text-xs text-slate-400 font-mono">Role:</span>
            <div className="flex gap-2">
              <button
                onClick={() => setRole('CITIZEN')}
                className={`px-3 py-1 text-xs rounded font-mono ${
                  user.role === 'CITIZEN' ? 'bg-cyan-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-300'
                }`}
              >
                Citizen
              </button>
              <button
                onClick={() => setRole('AUTHORITY')}
                className={`px-3 py-1 text-xs rounded font-mono ${
                  user.role === 'AUTHORITY' ? 'bg-aws-orange text-slate-950 font-bold' : 'bg-slate-800 text-slate-300'
                }`}
              >
                Authority
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

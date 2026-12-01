import React from 'react';
import { ShieldAlert, Cloud, ExternalLink, Cpu, Database, Radio, HardDrive } from 'lucide-react';
import { awsConfig } from '../../services/aws/awsConfig';

export const Footer: React.FC<{ onNavigate: (tab: string) => void }> = ({ onNavigate }) => {
  return (
    <footer className="border-t border-white/10 bg-slate-950/90 text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-aws-orange" />
              <span className="font-extrabold text-base text-white tracking-tight font-sans">
                RoadPulse<span className="text-cyan-400 font-mono">.AI</span>
              </span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-aws-orange/20 text-aws-orange border border-aws-orange/30">
                AWS Serverless Cloud
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-md">
              AI-Powered Smart Road Safety and Real-Time Traffic Incident Detection & Reporting System.
              Orchestrating computer vision and serverless cloud services to protect citizens and optimize municipal response times.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2 text-[11px] font-mono">
              <span className="px-2 py-0.5 rounded bg-slate-900 border border-white/10 text-cyan-300">
                Region: {awsConfig.region}
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-900 border border-white/10 text-emerald-300">
                Mode: {awsConfig.isDemoMode ? 'Demo Simulator' : 'AWS Live Connected'}
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-900 border border-white/10 text-amber-300">
                Rekognition v3.2
              </span>
            </div>
          </div>

          {/* Platform Navigation */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3 font-mono">
              Intelligence Hub
            </h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => onNavigate('dashboard')} className="hover:text-white transition-colors">
                  Live Traffic Command Center
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('map')} className="hover:text-white transition-colors">
                  Interactive GIS Hazard Map
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('report')} className="hover:text-white transition-colors">
                  Citizen Incident Reporting
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin')} className="hover:text-white transition-colors">
                  Authority Management Console
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('analytics')} className="hover:text-white transition-colors">
                  Predictive Safety Analytics
                </button>
              </li>
            </ul>
          </div>

          {/* AWS Services Stack */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3 font-mono">
              AWS Infrastructure
            </h4>
            <ul className="space-y-1.5 font-mono text-[11px]">
              <li className="flex items-center gap-1.5 text-slate-300">
                <HardDrive className="w-3.5 h-3.5 text-blue-400" />
                <span>Amazon S3 (Evidence Vault)</span>
              </li>
              <li className="flex items-center gap-1.5 text-slate-300">
                <Cpu className="w-3.5 h-3.5 text-amber-400" />
                <span>AWS Lambda (Serverless)</span>
              </li>
              <li className="flex items-center gap-1.5 text-slate-300">
                <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                <span>Amazon Rekognition (AI Vision)</span>
              </li>
              <li className="flex items-center gap-1.5 text-slate-300">
                <Database className="w-3.5 h-3.5 text-emerald-400" />
                <span>Amazon DynamoDB (Incident Table)</span>
              </li>
              <li className="flex items-center gap-1.5 text-slate-300">
                <Radio className="w-3.5 h-3.5 text-rose-400" />
                <span>Amazon SNS (Emergency Push)</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500 font-mono">
          <p>© {new Date().getFullYear()} RoadPulse AI. Smart City Road Safety & Real-Time Incident Intelligence Platform.</p>
          <div className="flex items-center gap-4">
            <button onClick={() => onNavigate('architecture')} className="text-aws-orange hover:underline">
              Inspect AWS Architecture →
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

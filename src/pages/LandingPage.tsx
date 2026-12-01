import React, { useState } from 'react';
import { useIncidents } from '../context/IncidentContext';
import { BoundingBoxViewer } from '../components/detection/BoundingBoxViewer';
import { AiAnalysisCard } from '../components/detection/AiAnalysisCard';
import { CATEGORY_METADATA } from '../data/sampleIncidents';
import { 
  ArrowRight, 
  Sparkles, 
  Activity, 
  Cloud, 
  Cpu, 
  Database, 
  Radio, 
  Camera 
} from 'lucide-react';

interface LandingPageProps {
  onNavigate: (tab: string) => void;
  onSelectIncident: (id: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate, onSelectIncident }) => {
  const { incidents } = useIncidents();

  // Pick showcase incidents for interactive AI scrubber
  const showcaseList = [
    {
      id: 'INC-1025',
      title: 'No Helmet Violation Detection',
      tag: 'Traffic Violation',
      image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=80',
      boxes: [
        { left: 35, top: 12, width: 30, height: 28, label: 'Unprotected Head (94%)', confidence: 94 },
        { left: 24, top: 32, width: 52, height: 58, label: 'Moving Two-Wheeler (99%)', confidence: 99 }
      ],
      analysis: {
        detectedIncident: 'NO HELMET DETECTED',
        category: 'NO_HELMET' as const,
        confidence: 94.2,
        severity: 'HIGH' as const,
        detectedObjects: [
          { name: 'Motorcycle', confidence: 99.1, category: 'Vehicle' },
          { name: 'Rider Head', confidence: 98.4, category: 'Person' },
          { name: 'Missing Safety Helmet', confidence: 94.2, category: 'Violation' }
        ],
        boundingBoxes: [],
        riskScore: 78,
        recommendations: [
          'Automatic license plate recognition match',
          'Automated e-challan issued to violator',
          'Dispatched alert to next signal checkpoint'
        ],
        analyzedAt: new Date().toISOString(),
        modelUsed: 'Amazon Rekognition PPE & Vision v3.2',
        processingTimeMs: 380
      }
    },
    {
      id: 'INC-1024',
      title: 'High-Speed Collision Detection',
      tag: 'Critical Accident',
      image: 'https://images.unsplash.com/photo-1543465077-db45d34b88a5?auto=format&fit=crop&w=1200&q=80',
      boxes: [
        { left: 18, top: 28, width: 42, height: 48, label: 'Severe Vehicle Collision (98%)', confidence: 98 },
        { left: 58, top: 40, width: 34, height: 35, label: 'Debris Field (95%)', confidence: 95 }
      ],
      analysis: {
        detectedIncident: 'ROAD ACCIDENT',
        category: 'ROAD_ACCIDENT' as const,
        confidence: 96.4,
        severity: 'CRITICAL' as const,
        detectedObjects: [
          { name: 'Damaged Vehicle', confidence: 98.2, category: 'Vehicle' },
          { name: 'Debris & Glass', confidence: 94.6, category: 'Hazard' },
          { name: 'Carriageway Obstruction', confidence: 96.1, category: 'Traffic' }
        ],
        boundingBoxes: [],
        riskScore: 98,
        recommendations: [
          'Emergency SOS broadcast via Amazon SNS',
          'Traffic Police & Trauma Ambulance dispatched',
          'VMS highway diversion signs triggered'
        ],
        analyzedAt: new Date().toISOString(),
        modelUsed: 'AWS Rekognition Collision Classifier',
        processingTimeMs: 420
      }
    },
    {
      id: 'INC-1026',
      title: 'Deep Road Pothole Cavity',
      tag: 'Civil Infrastructure Hazard',
      image: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=1200&q=80',
      boxes: [
        { left: 26, top: 44, width: 48, height: 38, label: 'Major Pothole [Depth ~12cm] (92%)', confidence: 92 }
      ],
      analysis: {
        detectedIncident: 'ROAD HAZARD: POTHOLE',
        category: 'POTHOLE' as const,
        confidence: 91.8,
        severity: 'MEDIUM' as const,
        detectedObjects: [
          { name: 'Asphalt Depression', confidence: 92.5, category: 'Civil Hazard' },
          { name: 'Radial Cracking', confidence: 89.2, category: 'Civil Hazard' }
        ],
        boundingBoxes: [],
        riskScore: 65,
        recommendations: [
          'Municipal asphalt repair work-ticket created',
          'Warning cone placed on curve',
          'Logged to smart city road maintenance ledger'
        ],
        analyzedAt: new Date().toISOString(),
        modelUsed: 'AWS Rekognition Custom Labels Pothole Model',
        processingTimeMs: 410
      }
    },
    {
      id: 'INC-1027',
      title: 'Vehicle Engine Fire on Expressway',
      tag: 'Critical Fire Hazard',
      image: 'https://images.unsplash.com/photo-1527786356703-4b100091cd2c?auto=format&fit=crop&w=1200&q=80',
      boxes: [
        { left: 30, top: 20, width: 45, height: 60, label: 'Active Engine Fire (99%)', confidence: 99 },
        { left: 10, top: 5, width: 80, height: 40, label: 'Dense Toxic Smoke (98%)', confidence: 98 }
      ],
      analysis: {
        detectedIncident: 'ACTIVE VEHICLE FIRE',
        category: 'VEHICLE_FIRE' as const,
        confidence: 97.9,
        severity: 'CRITICAL' as const,
        detectedObjects: [
          { name: 'Active Flames', confidence: 99.4, category: 'Hazard' },
          { name: 'Dense Smoke Plume', confidence: 98.1, category: 'Hazard' },
          { name: 'Commercial Van', confidence: 96.5, category: 'Vehicle' }
        ],
        boundingBoxes: [],
        riskScore: 99,
        recommendations: [
          'Direct line alert to Fire & Rescue (Station 101)',
          'Close outer expressway lanes for 500m',
          'Issue SNS emergency blast to traffic marshals'
        ],
        analyzedAt: new Date().toISOString(),
        modelUsed: 'AWS Rekognition Fire & Emergency Vision',
        processingTimeMs: 395
      }
    }
  ];

  const [activeShowcaseIdx, setActiveShowcaseIdx] = useState(0);
  const currentShowcase = showcaseList[activeShowcaseIdx];

  const criticalCount = incidents.filter(i => i.severity === 'CRITICAL').length;
  const underReviewCount = incidents.filter(i => i.status === 'UNDER_REVIEW').length;
  const resolvedCount = incidents.filter(i => i.status === 'RESOLVED').length;

  return (
    <div className="space-y-16 pb-20">
      {/* HERO SECTION */}
      <section className="relative pt-12 lg:pt-20 overflow-hidden">
        {/* Ambient background glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-gradient-to-tr from-aws-orange/15 to-cyan-500/15 rounded-full blur-[140px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          {/* Top telemetry pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-white/10 shadow-lg text-xs font-mono text-slate-300 mb-6 backdrop-blur-md">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500" />
            </span>
            <span>AWS Serverless Traffic Intelligence Platform</span>
            <span className="text-slate-500">•</span>
            <span className="text-aws-orange font-bold">Amazon Rekognition Active</span>
          </div>

          {/* Main Hero Header */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-white tracking-tight leading-[1.1] max-w-4xl mx-auto">
            Smarter Roads. <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-aws-orange via-amber-300 to-cyan-400 bg-clip-text text-transparent">
              Faster Response.
            </span> <br className="hidden sm:block" />
            Safer Cities.
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto mt-6 leading-relaxed font-sans">
            AI-powered smart road safety and real-time traffic incident detection system powered by AWS cloud architecture. Citizens report road hazards, AWS Lambda and Rekognition analyze evidence in milliseconds, and authorities respond instantly.
          </p>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
            <button
              onClick={() => onNavigate('report')}
              className="px-8 py-3.5 bg-aws-orange hover:bg-orange-600 text-slate-950 font-bold rounded-xl text-sm sm:text-base transition-all shadow-[0_0_30px_rgba(255,153,0,0.35)] flex items-center gap-2 hover:scale-[1.02]"
            >
              <Camera className="w-5 h-5" />
              <span>Report an Incident</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>

            <button
              onClick={() => onNavigate('dashboard')}
              className="px-8 py-3.5 bg-slate-900/90 hover:bg-slate-800 text-white font-semibold rounded-xl text-sm sm:text-base border border-white/15 transition-all shadow-lg flex items-center gap-2 backdrop-blur-md"
            >
              <Activity className="w-5 h-5 text-cyan-400" />
              <span>View Live Dashboard</span>
            </button>
          </div>

          {/* Key Metrics Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mt-14 pt-8 border-t border-white/10 text-left">
            <div className="glass-panel p-4 rounded-xl">
              <span className="text-[11px] font-mono uppercase text-slate-400">Total Incidents</span>
              <p className="text-2xl font-mono font-extrabold text-white mt-0.5">{incidents.length}</p>
              <span className="text-[10px] text-cyan-400 font-mono">DynamoDB Index</span>
            </div>

            <div className="glass-panel p-4 rounded-xl border-red-500/20">
              <span className="text-[11px] font-mono uppercase text-red-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                Critical Hazards
              </span>
              <p className="text-2xl font-mono font-extrabold text-red-400 mt-0.5">{criticalCount}</p>
              <span className="text-[10px] text-red-300 font-mono">SNS Broadcasted</span>
            </div>

            <div className="glass-panel p-4 rounded-xl">
              <span className="text-[11px] font-mono uppercase text-slate-400">AI Computer Vision</span>
              <p className="text-2xl font-mono font-extrabold text-cyan-400 mt-0.5">94.8%</p>
              <span className="text-[10px] text-slate-400 font-mono">Rekognition Avg</span>
            </div>

            <div className="glass-panel p-4 rounded-xl">
              <span className="text-[11px] font-mono uppercase text-slate-400">Serverless Latency</span>
              <p className="text-2xl font-mono font-extrabold text-emerald-400 mt-0.5">380ms</p>
              <span className="text-[10px] text-slate-400 font-mono">End-to-End Pipeline</span>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE AI DETECTION SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-white/10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                Interactive AI Inference Scrubber
              </span>
              <h2 className="text-2xl font-extrabold text-white mt-1">
                Real-Time Computer Vision Detection Demonstration
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                Click across the scenarios below to see how Amazon Rekognition analyzes evidence, draws spatial bounding boxes, and calculates severity.
              </p>
            </div>

            <button
              onClick={() => onSelectIncident(currentShowcase.id)}
              className="self-start md:self-auto px-4 py-2 bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/30 rounded-lg text-xs font-mono transition-colors flex items-center gap-2"
            >
              <span>Inspect Full #{currentShowcase.id}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Scenario Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
            {showcaseList.map((item, idx) => (
              <button
                key={idx}
                onClick={() => setActiveShowcaseIdx(idx)}
                className={`p-3 rounded-xl text-left border transition-all ${
                  activeShowcaseIdx === idx
                    ? 'bg-cyan-500/10 border-cyan-500/60 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                    : 'bg-slate-900/60 border-white/5 hover:border-white/15'
                }`}
              >
                <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider block">
                  {item.tag}
                </span>
                <span className="text-xs font-bold text-white block mt-0.5 truncate">
                  {item.title}
                </span>
              </button>
            ))}
          </div>

          {/* Interactive Viewer & Analysis Split Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7">
              <BoundingBoxViewer
                imageUrl={currentShowcase.image}
                boxes={currentShowcase.boxes}
                incidentTitle={currentShowcase.title}
                confidence={currentShowcase.analysis.confidence}
              />
            </div>

            <div className="lg:col-span-5">
              <AiAnalysisCard analysis={currentShowcase.analysis} />
            </div>
          </div>
        </div>
      </section>

      {/* CLOUD WORKFLOW PIPELINE EXPLAINER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-aws-orange">
            AWS Cloud Architecture Flow
          </span>
          <h2 className="text-3xl font-extrabold text-white mt-1">
            How The Serverless Engine Operates
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2">
            Fully serverless architecture eliminating idle server cost while providing instantaneous scaling during rush-hour traffic emergencies.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            {
              step: "01",
              title: "Citizen Report",
              service: "Web App / PWA",
              icon: Camera,
              desc: "User captures photo/video with GPS location coordinates."
            },
            {
              step: "02",
              title: "Evidence Vault",
              service: "Amazon S3",
              icon: Cloud,
              desc: "Presigned URL authenticated direct upload with encryption."
            },
            {
              step: "03",
              title: "Compute Trigger",
              service: "AWS Lambda",
              icon: Cpu,
              desc: "Event-driven serverless orchestration in milliseconds."
            },
            {
              step: "04",
              title: "AI Vision",
              service: "Amazon Rekognition",
              icon: Sparkles,
              desc: "Detects missing helmet, collision severity, and objects."
            },
            {
              step: "05",
              title: "Incident Store",
              service: "Amazon DynamoDB",
              icon: Database,
              desc: "Records committed with GSI indexing for instant search."
            },
            {
              step: "06",
              title: "Dispatch Alert",
              service: "Amazon SNS",
              icon: Radio,
              desc: "Emergency fanout push to Police, Ambulance & Highway Patrol."
            }
          ].map((item, idx) => (
            <div
              key={idx}
              className="glass-panel p-4 rounded-xl border border-white/10 hover:border-aws-orange/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono font-bold text-aws-orange">{item.step}</span>
                  <div className="p-2 rounded-lg bg-slate-900 border border-white/10 text-cyan-400">
                    <item.icon className="w-4 h-4" />
                  </div>
                </div>
                <h4 className="text-sm font-bold text-white mb-0.5">{item.title}</h4>
                <span className="text-[10px] font-mono text-cyan-300 block mb-2">{item.service}</span>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SUPPORTED INCIDENT CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-2xl p-8 border border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                Coverage Catalog
              </span>
              <h3 className="text-xl font-bold text-white mt-0.5">
                Supported Road Hazards & Traffic Violations (15 Categories)
              </h3>
            </div>
            <button
              onClick={() => onNavigate('report')}
              className="self-start sm:self-auto px-4 py-2 bg-aws-orange hover:bg-orange-600 text-slate-950 font-bold rounded-lg text-xs transition-colors flex items-center gap-1.5"
            >
              <span>Submit a Report Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {Object.entries(CATEGORY_METADATA).map(([key, dataVal]) => {
              const data = dataVal as { label: string; defaultSeverity: string; description: string };
              return (
                <div
                  key={key}
                  className="bg-slate-900/70 border border-white/5 hover:border-white/20 rounded-xl p-3.5 transition-all group"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors">
                      {data.label}
                    </span>
                    <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded uppercase ${
                      data.defaultSeverity === 'CRITICAL' ? 'bg-red-500/20 text-red-300' :
                      data.defaultSeverity === 'HIGH' ? 'bg-orange-500/20 text-orange-300' :
                      'bg-amber-500/20 text-amber-300'
                    }`}>
                      {data.defaultSeverity}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug">
                    {data.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-2xl overflow-hidden p-8 sm:p-12 border border-aws-orange/40 bg-gradient-to-r from-slate-900 via-slate-850 to-slate-950 shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-aws-orange/10 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-2xl relative z-10">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-aws-orange">
              Join the Citizen Safety Network
            </span>
            <h3 className="text-2xl sm:text-4xl font-extrabold text-white mt-2 leading-tight">
              Notice a dangerous pothole or road accident? Report it in seconds.
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-3 leading-relaxed">
              Every submission helps municipal authorities deploy emergency services faster and repair critical infrastructure before fatalities occur.
            </p>

            <div className="flex flex-wrap items-center gap-4 mt-6">
              <button
                onClick={() => onNavigate('report')}
                className="px-6 py-3 bg-aws-orange hover:bg-orange-600 text-slate-950 font-bold rounded-xl text-xs sm:text-sm transition-all shadow-lg flex items-center gap-2"
              >
                <Camera className="w-4 h-4" />
                <span>Launch Incident Reporter</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onNavigate('architecture')}
                className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl text-xs sm:text-sm border border-white/10 transition-colors"
              >
                <span>View AWS Architecture Specs</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

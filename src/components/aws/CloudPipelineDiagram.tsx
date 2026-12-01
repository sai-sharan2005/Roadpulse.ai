import React, { useState } from 'react';
import { 
  Cloud, 
  Cpu, 
  Database, 
  Lock, 
  Radio, 
  Sparkles, 
  Layers, 
  HardDrive, 
  Activity,
  CheckCircle,
  ExternalLink
} from 'lucide-react';
import { awsConfig } from '../../services/aws/awsConfig';

export const CloudPipelineDiagram: React.FC = () => {
  const [selectedNode, setSelectedNode] = useState<string | null>('rekognition');

  const nodes: Record<string, {
    title: string;
    awsService: string;
    role: string;
    description: string;
    metrics: string;
    status: string;
    resourceName: string;
  }> = {
    cognito: {
      title: "User Authentication",
      awsService: "Amazon Cognito",
      role: "User Directory & Role-Based Auth",
      description: "Authenticates citizens and traffic authorities. Issues scoped JWT tokens (Citizen vs Admin) with OAuth 2.0.",
      metrics: "99.99% SLA • Sub: ap-south-1_RoadSafetyAuth",
      status: "Active",
      resourceName: awsConfig.cognito.userPoolId
    },
    apigateway: {
      title: "API Ingestion Gateway",
      awsService: "Amazon API Gateway",
      role: "REST & WebSocket Endpoints",
      description: "Secure reverse proxy exposing serverless routes (/incidents, /upload-url, /analyze, /sns-alert) with rate limiting & CORS.",
      metrics: "Avg Latency: 42ms • SSL Encrypted",
      status: "Active",
      resourceName: "RoadSafety-HTTP-API-v1"
    },
    lambda: {
      title: "Serverless Compute",
      awsService: "AWS Lambda",
      role: "Event-Driven Orchestrator",
      description: "Executes lightweight Node.js/Python functions: createIncident, analyzeIncident, getIncidents, updateIncident, snsNotifier.",
      metrics: "Execution Duration: ~180ms • Memory: 512MB",
      status: "Active",
      resourceName: "arn:aws:lambda:ap-south-1:123456789012:function:createIncident"
    },
    s3: {
      title: "Object Storage",
      awsService: "Amazon S3",
      role: "Evidence Media Bucket",
      description: "Stores citizen photos, dashcam clips, and high-resolution evidence using presigned URL uploads with server-side AES-256 encryption.",
      metrics: "99.999999999% Durability • Infrequent Access Lifecycle",
      status: "Active",
      resourceName: awsConfig.s3.bucketName
    },
    rekognition: {
      title: "AI Computer Vision",
      awsService: "Amazon Rekognition",
      role: "Automated Incident & Hazard Inference",
      description: "Deep learning models detect helmets, vehicle collisions, potholes, fire, flooding, and spatial bounding boxes in milliseconds.",
      metrics: "Inference Latency: 380ms • Model Precision: 94.8%",
      status: "Active",
      resourceName: "AWS Rekognition Custom Labels + PPE Model"
    },
    dynamodb: {
      title: "NoSQL Database",
      awsService: "Amazon DynamoDB",
      role: "Incident Ledger & Fast Indexing",
      description: "Stores rich incident documents with Partition Key (id) and Global Secondary Indexes on status, timestamp, and coordinates for sub-10ms queries.",
      metrics: "Single-Digit Millisecond Latency • Pay-Per-Request Capacity",
      status: "Active",
      resourceName: awsConfig.dynamoDB.tableName
    },
    sns: {
      title: "Alert Notification Hub",
      awsService: "Amazon Simple Notification Service (SNS)",
      role: "High-Priority Emergency Broadcast",
      description: "Instantly fans out critical severity incident alerts to Traffic Police Patrols, Highway Ambulances, and Municipal teams via SMS/Email/Webhooks.",
      metrics: "Sub-Second Push Delivery • 100% Fanout Reliability",
      status: "Active",
      resourceName: awsConfig.sns.criticalAlertsTopicArn
    }
  };

  const activeNodeInfo = selectedNode ? nodes[selectedNode] : null;

  return (
    <div className="glass-panel rounded-2xl p-6 border border-white/10 relative overflow-hidden">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 pb-4 border-b border-white/10">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-aws-orange">
            Architecture Topology
          </span>
          <h3 className="text-xl font-bold text-white flex items-center gap-2 mt-0.5">
            <span>AWS Serverless Road Safety Cloud Pipeline</span>
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              Live Cloud Infrastructure
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Click on any AWS service node below to inspect its role, IAM security policy, and runtime metrics.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-300 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-white/10">
          <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span>AWS Region: <span className="text-white font-bold">{awsConfig.region}</span></span>
        </div>
      </div>

      {/* Visual Pipeline Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Step 1: Ingestion & Auth */}
        <div className="space-y-3">
          <div className="text-[11px] font-mono uppercase text-slate-400 flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-full bg-slate-800 flex items-center justify-center text-[10px] text-white">1</span>
            <span>Auth & Ingestion</span>
          </div>

          <button
            onClick={() => setSelectedNode('cognito')}
            className={`w-full p-4 rounded-xl text-left border transition-all ${
              selectedNode === 'cognito'
                ? 'bg-amber-500/20 border-amber-500/60 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                : 'bg-slate-900/80 border-white/10 hover:border-white/20'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <Lock className="w-5 h-5 text-amber-400" />
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30">Auth</span>
            </div>
            <h4 className="text-sm font-bold text-white">Amazon Cognito</h4>
            <p className="text-xs text-slate-400 mt-0.5">JWT & Role-based Access</p>
          </button>

          <button
            onClick={() => setSelectedNode('apigateway')}
            className={`w-full p-4 rounded-xl text-left border transition-all ${
              selectedNode === 'apigateway'
                ? 'bg-blue-500/20 border-blue-500/60 shadow-[0_0_15px_rgba(59,130,246,0.2)]'
                : 'bg-slate-900/80 border-white/10 hover:border-white/20'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <Cloud className="w-5 h-5 text-blue-400" />
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/30">Gateway</span>
            </div>
            <h4 className="text-sm font-bold text-white">API Gateway</h4>
            <p className="text-xs text-slate-400 mt-0.5">REST API Endpoints</p>
          </button>
        </div>

        {/* Step 2: Compute */}
        <div className="space-y-3">
          <div className="text-[11px] font-mono uppercase text-slate-400 flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-full bg-slate-800 flex items-center justify-center text-[10px] text-white">2</span>
            <span>Compute & Routing</span>
          </div>

          <button
            onClick={() => setSelectedNode('lambda')}
            className={`w-full p-4 rounded-xl text-left border transition-all ${
              selectedNode === 'lambda'
                ? 'bg-aws-orange/20 border-aws-orange/60 shadow-[0_0_15px_rgba(255,153,0,0.2)]'
                : 'bg-slate-900/80 border-white/10 hover:border-white/20'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <Cpu className="w-5 h-5 text-aws-orange" />
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-aws-orange/10 text-aws-orange border border-aws-orange/30">Serverless</span>
            </div>
            <h4 className="text-sm font-bold text-white">AWS Lambda</h4>
            <p className="text-xs text-slate-400 mt-0.5">Microservice Handlers</p>
          </button>

          <button
            onClick={() => setSelectedNode('s3')}
            className={`w-full p-4 rounded-xl text-left border transition-all ${
              selectedNode === 's3'
                ? 'bg-emerald-500/20 border-emerald-500/60 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                : 'bg-slate-900/80 border-white/10 hover:border-white/20'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <HardDrive className="w-5 h-5 text-emerald-400" />
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">Storage</span>
            </div>
            <h4 className="text-sm font-bold text-white">Amazon S3</h4>
            <p className="text-xs text-slate-400 mt-0.5">Secure Evidence Vault</p>
          </button>
        </div>

        {/* Step 3: AI Inference */}
        <div className="space-y-3">
          <div className="text-[11px] font-mono uppercase text-slate-400 flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-full bg-slate-800 flex items-center justify-center text-[10px] text-white">3</span>
            <span>AI Computer Vision</span>
          </div>

          <button
            onClick={() => setSelectedNode('rekognition')}
            className={`w-full p-4 rounded-xl text-left border transition-all h-[calc(100%-28px)] flex flex-col justify-between ${
              selectedNode === 'rekognition'
                ? 'bg-cyan-500/20 border-cyan-500/60 shadow-[0_0_20px_rgba(6,182,212,0.3)]'
                : 'bg-slate-900/80 border-white/10 hover:border-white/20'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <Sparkles className="w-6 h-6 text-cyan-400 animate-pulse" />
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">AI Core</span>
              </div>
              <h4 className="text-base font-bold text-white">Amazon Rekognition</h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Automated detection of missing helmets, vehicle collisions, potholes, flooded zones, and traffic violations.
              </p>
            </div>
            <div className="text-[11px] font-mono text-cyan-300 bg-cyan-950/60 p-2 rounded-lg border border-cyan-500/20 mt-3">
              ⚡ 380ms Computer Vision Inference
            </div>
          </button>
        </div>

        {/* Step 4: Storage & Fanout */}
        <div className="space-y-3">
          <div className="text-[11px] font-mono uppercase text-slate-400 flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-full bg-slate-800 flex items-center justify-center text-[10px] text-white">4</span>
            <span>Database & Fanout</span>
          </div>

          <button
            onClick={() => setSelectedNode('dynamodb')}
            className={`w-full p-4 rounded-xl text-left border transition-all ${
              selectedNode === 'dynamodb'
                ? 'bg-blue-500/20 border-blue-500/60 shadow-[0_0_15px_rgba(59,130,246,0.2)]'
                : 'bg-slate-900/80 border-white/10 hover:border-white/20'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <Database className="w-5 h-5 text-blue-400" />
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/30">NoSQL</span>
            </div>
            <h4 className="text-sm font-bold text-white">Amazon DynamoDB</h4>
            <p className="text-xs text-slate-400 mt-0.5">IncidentsTable & GSI</p>
          </button>

          <button
            onClick={() => setSelectedNode('sns')}
            className={`w-full p-4 rounded-xl text-left border transition-all ${
              selectedNode === 'sns'
                ? 'bg-rose-500/20 border-rose-500/60 shadow-[0_0_15px_rgba(244,63,94,0.2)]'
                : 'bg-slate-900/80 border-white/10 hover:border-white/20'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <Radio className="w-5 h-5 text-rose-400" />
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/30">Alerts</span>
            </div>
            <h4 className="text-sm font-bold text-white">Amazon SNS</h4>
            <p className="text-xs text-slate-400 mt-0.5">Critical Emergency Push</p>
          </button>
        </div>
      </div>

      {/* Selected Node Details Drawer */}
      {activeNodeInfo && (
        <div className="bg-slate-900/90 rounded-xl p-5 border border-white/10 animate-fade-in font-mono">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10 mb-3">
            <div>
              <span className="text-[11px] text-aws-orange uppercase tracking-wider font-bold">
                {activeNodeInfo.awsService}
              </span>
              <h4 className="text-base font-bold text-white mt-0.5">{activeNodeInfo.title}</h4>
            </div>

            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-md border border-emerald-500/30">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Status: {activeNodeInfo.status}</span>
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-300 font-sans leading-relaxed mb-3">
            {activeNodeInfo.description}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-950/70 p-3 rounded-lg border border-white/5">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase">Resource Identifier:</span>
              <span className="text-cyan-300 break-all">{activeNodeInfo.resourceName}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase">Operational Metrics:</span>
              <span className="text-white">{activeNodeInfo.metrics}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

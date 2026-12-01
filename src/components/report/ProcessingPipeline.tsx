import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Incident } from '../../types/incident';
import { 
  CloudUpload, 
  Cpu, 
  Sparkles, 
  CheckCircle2, 
  Database, 
  Radio, 
  ArrowRight,
  ShieldAlert
} from 'lucide-react';

interface ProcessingPipelineProps {
  onComplete: (incident: Incident) => void;
  submitPromise: Promise<Incident>;
}

export const ProcessingPipeline: React.FC<ProcessingPipelineProps> = ({
  onComplete,
  submitPromise
}) => {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [completedIncident, setCompletedIncident] = useState<Incident | null>(null);

  const steps = [
    {
      title: "Uploading evidence to Amazon S3...",
      service: "Amazon S3",
      icon: CloudUpload,
      color: "text-blue-400",
      detail: "Presigned URL authenticated upload to s3://roadsafety-evidence-prod"
    },
    {
      title: "AWS Lambda serverless processing...",
      service: "AWS Lambda",
      icon: Cpu,
      color: "text-amber-400",
      detail: "Event payload validated and dispatched to Computer Vision engine"
    },
    {
      title: "Amazon Rekognition AI analyzing evidence...",
      service: "Rekognition AI",
      icon: Sparkles,
      color: "text-cyan-400",
      detail: "DetectLabels & bounding box spatial coordinate extraction"
    },
    {
      title: "Incident classified & severity scored...",
      service: "Rule Engine",
      icon: ShieldAlert,
      color: "text-orange-400",
      detail: "Duplicate proximity clustering & risk index computed"
    },
    {
      title: "Committed to DynamoDB & SNS alert dispatched ✓",
      service: "DynamoDB + SNS",
      icon: Database,
      color: "text-emerald-400",
      detail: "IncidentsTable updated. Status: UNDER_REVIEW"
    }
  ];

  useEffect(() => {
    let isMounted = true;

    // Advance steps sequentially
    const stepInterval = setInterval(() => {
      setCurrentStep(prev => {
        if (prev < steps.length - 1) return prev + 1;
        return prev;
      });
    }, 700);

    submitPromise.then(incident => {
      if (!isMounted) return;
      setTimeout(() => {
        setCurrentStep(steps.length - 1);
        setCompletedIncident(incident);
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      }, 2600);
    });

    return () => {
      isMounted = false;
      clearInterval(stepInterval);
    };
  }, [submitPromise, steps.length]);

  return (
    <div className="glass-panel p-8 rounded-2xl border border-aws-orange/30 max-w-xl mx-auto text-center shadow-2xl relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute -top-20 -left-20 w-48 h-48 bg-aws-orange/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {!completedIncident ? (
        <div className="space-y-6">
          <div className="inline-flex p-4 bg-slate-900 border border-white/10 rounded-2xl shadow-inner relative">
            {React.createElement(steps[currentStep].icon, {
              className: `w-12 h-12 ${steps[currentStep].color} animate-pulse`
            })}
            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-cyan-400 animate-ping" />
          </div>

          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-aws-orange font-bold">
              AWS Cloud Processing
            </span>
            <h3 className="text-xl font-bold text-white mt-1">
              {steps[currentStep].title}
            </h3>
            <p className="text-xs text-slate-400 font-mono mt-1">
              {steps[currentStep].detail}
            </p>
          </div>

          {/* Stepper timeline */}
          <div className="space-y-3 pt-4 text-left max-w-md mx-auto">
            {steps.map((s, idx) => {
              const isPast = idx < currentStep;
              const isCurrent = idx === currentStep;
              return (
                <div key={idx} className="flex items-center gap-3">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs font-bold transition-all ${
                      isPast
                        ? 'bg-emerald-500 text-slate-950'
                        : isCurrent
                        ? 'bg-aws-orange text-slate-950 ring-4 ring-aws-orange/20 animate-pulse'
                        : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    {isPast ? '✓' : idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-xs font-semibold truncate ${
                        isPast
                          ? 'text-slate-300'
                          : isCurrent
                          ? 'text-white'
                          : 'text-slate-500'
                      }`}
                    >
                      {s.service}: {s.title}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Report Successfully Submitted Screen */
        <div className="space-y-6 animate-fade-in">
          <div className="inline-flex p-4 bg-emerald-500/10 border-2 border-emerald-500/40 rounded-2xl text-emerald-400">
            <CheckCircle2 className="w-12 h-12" />
          </div>

          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
              AWS Ingestion Successful
            </span>
            <h3 className="text-2xl font-black text-white mt-1">
              Incident Report Submitted ✓
            </h3>
            <p className="text-xs text-slate-300 mt-1 max-w-md mx-auto">
              Your report has been verified by AWS Rekognition and committed to the Smart City Incident Ledger.
            </p>
          </div>

          {/* AI Result Summary Card */}
          <div className="bg-slate-900/90 border border-white/10 rounded-xl p-4 text-left font-mono space-y-2">
            <div className="flex justify-between items-center pb-2 border-b border-white/5 text-xs">
              <span className="text-slate-400">Incident ID:</span>
              <span className="text-cyan-300 font-bold text-sm">{completedIncident.id}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Classified Category:</span>
              <span className="text-white font-semibold">{completedIncident.categoryName}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">AI Confidence:</span>
              <span className="text-cyan-400 font-bold">{completedIncident.aiAnalysis.confidence}%</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Calculated Severity:</span>
              <span className={`font-bold ${
                completedIncident.severity === 'CRITICAL' ? 'text-red-400' :
                completedIncident.severity === 'HIGH' ? 'text-orange-400' : 'text-amber-400'
              }`}>
                {completedIncident.severity}
              </span>
            </div>
            {completedIncident.snsAlertDispatched && (
              <div className="mt-2 pt-2 border-t border-white/5 flex items-center gap-1.5 text-xs text-red-300">
                <Radio className="w-3.5 h-3.5 animate-pulse text-red-400" />
                <span>Emergency Broadcast sent via Amazon SNS</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-center gap-4 pt-2">
            <button
              onClick={() => onComplete(completedIncident)}
              className="px-6 py-2.5 bg-aws-orange hover:bg-orange-600 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-lg shadow-aws-orange/20 flex items-center gap-2"
            >
              <span>View Incident Details</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

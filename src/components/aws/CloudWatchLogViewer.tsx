import React, { useState, useEffect, useRef } from 'react';
import { CloudWatchLogEntry } from '../../types/incident';
import { cloudwatch } from '../../services/aws/cloudwatchService';
import { Terminal, Trash2, Copy, Filter, Check, Radio } from 'lucide-react';

export const CloudWatchLogViewer: React.FC = () => {
  const [logs, setLogs] = useState<CloudWatchLogEntry[]>([]);
  const [selectedService, setSelectedService] = useState<string>('ALL');
  const [selectedLevel, setSelectedLevel] = useState<string>('ALL');
  const [copied, setCopied] = useState<boolean>(false);
  const logContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLogs(cloudwatch.getLogs());

    const unsubscribe = cloudwatch.subscribe(newLog => {
      setLogs(prev => [newLog, ...prev]);
    });

    return unsubscribe;
  }, []);

  const filteredLogs = logs.filter(log => {
    if (selectedService !== 'ALL' && log.service !== selectedService) return false;
    if (selectedLevel !== 'ALL' && log.level !== selectedLevel) return false;
    return true;
  });

  const handleCopy = () => {
    const text = filteredLogs
      .map(l => `[${l.timestamp}] [${l.service}] [${l.level}] ${l.message}`)
      .join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getServiceColor = (service: CloudWatchLogEntry['service']) => {
    switch (service) {
      case 'LAMBDA': return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      case 'REKOGNITION': return 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30';
      case 'S3': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
      case 'DYNAMODB': return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
      case 'SNS': return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
      case 'API_GATEWAY': return 'text-purple-400 bg-purple-500/10 border-purple-500/30';
      case 'COGNITO': return 'text-orange-400 bg-orange-500/10 border-orange-500/30';
      default: return 'text-slate-400 bg-slate-800 border-white/10';
    }
  };

  const getLevelColor = (level: CloudWatchLogEntry['level']) => {
    switch (level) {
      case 'WARN': return 'text-amber-400';
      case 'ERROR': return 'text-rose-400 font-bold';
      default: return 'text-slate-300';
    }
  };

  return (
    <div className="rounded-xl border border-white/15 bg-slate-950 shadow-2xl overflow-hidden font-mono">
      {/* Header Bar */}
      <div className="px-4 py-3 bg-slate-900 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Terminal className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-bold text-white uppercase tracking-wider">
            Amazon CloudWatch Log Streams
          </span>
          <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <Radio className="w-2.5 h-2.5 animate-pulse" />
            Live Tail
          </span>
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-2 text-xs">
          <select
            value={selectedService}
            onChange={e => setSelectedService(e.target.value)}
            className="bg-slate-950 text-slate-200 text-xs rounded border border-white/15 px-2 py-1 focus:outline-none"
          >
            <option value="ALL">All Services</option>
            <option value="LAMBDA">AWS Lambda</option>
            <option value="REKOGNITION">Amazon Rekognition</option>
            <option value="S3">Amazon S3</option>
            <option value="DYNAMODB">Amazon DynamoDB</option>
            <option value="SNS">Amazon SNS</option>
            <option value="API_GATEWAY">API Gateway</option>
            <option value="COGNITO">Amazon Cognito</option>
          </select>

          <select
            value={selectedLevel}
            onChange={e => setSelectedLevel(e.target.value)}
            className="bg-slate-950 text-slate-200 text-xs rounded border border-white/15 px-2 py-1 focus:outline-none"
          >
            <option value="ALL">All Levels</option>
            <option value="INFO">INFO</option>
            <option value="WARN">WARN</option>
            <option value="ERROR">ERROR</option>
          </select>

          <button
            onClick={handleCopy}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-white/10 transition-colors"
            title="Copy logs to clipboard"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Log Feed */}
      <div
        ref={logContainerRef}
        className="p-4 max-h-80 overflow-y-auto space-y-2 text-xs leading-relaxed"
      >
        {filteredLogs.length === 0 ? (
          <p className="text-slate-500 text-center py-6">No log events recorded matching active filter.</p>
        ) : (
          filteredLogs.map(log => (
            <div
              key={log.id}
              className="flex items-start gap-2.5 p-1.5 rounded hover:bg-slate-900/60 transition-colors border-l-2 border-transparent hover:border-cyan-400"
            >
              <span className="text-slate-500 text-[10px] shrink-0 pt-0.5">
                {new Date(log.timestamp).toLocaleTimeString()}.{new Date(log.timestamp).getMilliseconds().toString().padStart(3, '0')}
              </span>

              <span className={`text-[10px] px-1.5 py-0.2 rounded border font-semibold shrink-0 ${getServiceColor(log.service)}`}>
                {log.service}
              </span>

              <span className={`text-[10px] font-bold shrink-0 ${getLevelColor(log.level)}`}>
                [{log.level}]
              </span>

              <span className="text-slate-300 break-all flex-1 min-w-0">
                {log.message}
              </span>

              {log.durationMs && (
                <span className="text-[10px] text-cyan-400 shrink-0 font-bold">
                  {log.durationMs}ms
                </span>
              )}
            </div>
          ))
        )}
      </div>

      {/* Terminal Footer */}
      <div className="px-4 py-2 bg-slate-900/90 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-500">
        <span>Log Group: /aws/lambda/RoadSafetyIncidentHandlers</span>
        <span>{filteredLogs.length} events loaded</span>
      </div>
    </div>
  );
};

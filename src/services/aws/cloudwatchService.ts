import { CloudWatchLogEntry } from '../../types/incident';

type LogListener = (entry: CloudWatchLogEntry) => void;

class CloudWatchService {
  private logs: CloudWatchLogEntry[] = [];
  private listeners: Set<LogListener> = new Set();
  private maxLogs = 200;

  constructor() {
    this.seedInitialLogs();
  }

  private seedInitialLogs() {
    const services: CloudWatchLogEntry['service'][] = ['LAMBDA', 'API_GATEWAY', 'S3', 'REKOGNITION', 'DYNAMODB', 'SNS'];
    const now = Date.now();

    this.logs = [
      {
        id: 'log-init-1',
        timestamp: new Date(now - 15 * 60 * 1000).toISOString(),
        service: 'COGNITO',
        level: 'INFO',
        message: 'Citizen authenticated via Cognito UserPool (ap-south-1_RoadSafetyAuth). Issued JWT bearer token.',
        requestId: 'req-cog-9284'
      },
      {
        id: 'log-init-2',
        timestamp: new Date(now - 14 * 60 * 1000).toISOString(),
        service: 'API_GATEWAY',
        level: 'INFO',
        message: 'POST /v1/incidents - 200 OK - Latency: 48ms - Client IP: 157.48.92.14',
        requestId: 'req-gw-1024'
      },
      {
        id: 'log-init-3',
        timestamp: new Date(now - 14 * 60 * 1000 + 40).toISOString(),
        service: 'LAMBDA',
        level: 'INFO',
        message: 'START RequestId: c894e772-78a3-481d-91b5-6fec0914a2b9 Version: $LATEST',
        requestId: 'c894e772-78a3-481d-91b5-6fec0914a2b9'
      },
      {
        id: 'log-init-4',
        timestamp: new Date(now - 14 * 60 * 1000 + 120).toISOString(),
        service: 'S3',
        level: 'INFO',
        message: 'PutObject s3://roadsafety-incident-evidence-prod-apse1/incidents/evidence/INC-1025-thumb.jpg (Size: 412 KB, ETag: "8fbc...b4")',
        requestId: 'req-s3-991'
      },
      {
        id: 'log-init-5',
        timestamp: new Date(now - 14 * 60 * 1000 + 380).toISOString(),
        service: 'REKOGNITION',
        level: 'INFO',
        message: 'DetectLabels API Invoked: 12 labels detected. Model Confidence: 94.2%. Missing Helmet violation verified.',
        durationMs: 380,
        requestId: 'rek-7721'
      },
      {
        id: 'log-init-6',
        timestamp: new Date(now - 14 * 60 * 1000 + 410).toISOString(),
        service: 'DYNAMODB',
        level: 'INFO',
        message: 'PutItem IncidentsTable - Key: { id: "INC-1025" } - Consumed Capacity: 1.0 WCU',
        durationMs: 14,
        requestId: 'ddb-331'
      },
      {
        id: 'log-init-7',
        timestamp: new Date(now - 3 * 60 * 1000).toISOString(),
        service: 'SNS',
        level: 'WARN',
        message: 'SNS Alert Dispatched: Incident #INC-1024 flagged CRITICAL (Road Accident). Broadcast to Traffic Police Command.',
        requestId: 'sns-8820'
      }
    ];
  }

  public log(entry: Omit<CloudWatchLogEntry, 'id' | 'timestamp'>) {
    const newLog: CloudWatchLogEntry = {
      ...entry,
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString()
    };

    this.logs.unshift(newLog);
    if (this.logs.length > this.maxLogs) {
      this.logs.pop();
    }

    this.notifyListeners(newLog);
    return newLog;
  }

  public getLogs(): CloudWatchLogEntry[] {
    return [...this.logs];
  }

  public subscribe(listener: LogListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners(entry: CloudWatchLogEntry) {
    this.listeners.forEach(fn => fn(entry));
  }
}

export const cloudwatch = new CloudWatchService();

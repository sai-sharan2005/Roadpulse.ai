import { Incident, IncidentCategory, AIAnalysisResult, BoundingBox, DetectedObject, SeverityLevel } from '../../types/incident';
import { INITIAL_INCIDENTS, CATEGORY_METADATA } from '../../data/sampleIncidents';
import { cloudwatch } from './cloudwatchService';
import { soundEffects } from '../../utils/soundEffects';

const STORAGE_KEY = 'roadsafety_incidents_db_v1';

// Calculate distance in meters between two lat/lng coordinates (Haversine Formula)
function getDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth radius in meters
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a = Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
            Math.cos(phi1) * Math.cos(phi2) *
            Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

class MockAWSBackend {
  private incidents: Incident[] = [];

  constructor() {
    this.loadIncidents();
  }

  private loadIncidents() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.incidents = JSON.parse(stored);
      } else {
        this.incidents = [...INITIAL_INCIDENTS];
        this.persist();
      }
    } catch {
      this.incidents = [...INITIAL_INCIDENTS];
    }
  }

  private persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.incidents));
    } catch (e) {
      console.warn("Could not save to localStorage", e);
    }
  }

  public getIncidents(): Incident[] {
    return [...this.incidents];
  }

  public getIncidentById(id: string): Incident | undefined {
    return this.incidents.find(inc => inc.id === id);
  }

  /**
   * Simulates Amazon S3 Presigned URL generation and direct file upload
   */
  public async uploadToS3(file: File | Blob, incidentId: string): Promise<{ s3Key: string; s3Url: string; previewUrl: string }> {
    cloudwatch.log({
      service: 'API_GATEWAY',
      level: 'INFO',
      message: `GET /v1/evidence/presigned-url?incidentId=${incidentId}&type=${file.type}`,
      requestId: `req-s3-pre-${Date.now()}`
    });

    await new Promise(resolve => setTimeout(resolve, 600));

    const s3Key = `incidents/evidence/${incidentId}-${file instanceof File ? file.name : 'evidence.jpg'}`;
    const s3Url = `s3://roadsafety-incident-evidence-prod-apse1/${s3Key}`;
    
    // Create local object URL for preview
    const previewUrl = URL.createObjectURL(file);

    cloudwatch.log({
      service: 'S3',
      level: 'INFO',
      message: `PutObject completed: ${s3Url} (${(file.size / 1024).toFixed(1)} KB) - ETag: "${Math.random().toString(16).substring(2, 10)}"`,
      requestId: `s3-upload-${Date.now()}`
    });

    return { s3Key, s3Url, previewUrl };
  }

  /**
   * Simulates Amazon Rekognition AI Computer Vision Inference
   */
  public async runRekognitionAI(
    category: IncidentCategory, 
    _imagePreviewUrl: string, 
    description: string
  ): Promise<AIAnalysisResult> {
    const startTime = Date.now();

    cloudwatch.log({
      service: 'LAMBDA',
      level: 'INFO',
      message: `Invoking Rekognition DetectLabels & DetectProtectiveEquipment for Category: ${category}`,
      requestId: `lambda-rek-${startTime}`
    });

    // Realistic processing latency (800ms)
    await new Promise(resolve => setTimeout(resolve, 850));

    const meta = CATEGORY_METADATA[category] || { label: category, defaultSeverity: 'MEDIUM' as SeverityLevel };
    const severity = meta.defaultSeverity;
    
    // Realistic confidence between 91.5% and 98.6%
    const confidence = parseFloat((91.5 + Math.random() * 6.5).toFixed(1));
    const riskScore = severity === 'CRITICAL' ? Math.floor(92 + Math.random() * 7) :
                      severity === 'HIGH' ? Math.floor(75 + Math.random() * 15) :
                      severity === 'MEDIUM' ? Math.floor(55 + Math.random() * 15) : 35;

    let detectedObjects: DetectedObject[] = [];
    let boundingBoxes: BoundingBox[] = [];
    let recommendations: string[] = [];

    switch (category) {
      case 'NO_HELMET':
        detectedObjects = [
          { name: "Motorcycle", confidence: 99.2, category: "Vehicle" },
          { name: "Rider", confidence: 98.4, category: "Person" },
          { name: "Uncovered Head / Missing Helmet", confidence, category: "Violation" }
        ];
        boundingBoxes = [
          { left: 34, top: 14, width: 32, height: 26, label: `No Helmet (${confidence}%)`, confidence },
          { left: 22, top: 35, width: 56, height: 55, label: "Two-Wheeler (99%)", confidence: 99 }
        ];
        recommendations = [
          "Issue automated e-challan to registered vehicle owner",
          "Log violation to Regional Transport Office (RTO) safety database",
          "Notify traffic post at next intersection for intercept"
        ];
        break;

      case 'ROAD_ACCIDENT':
        detectedObjects = [
          { name: "Severe Vehicle Collision", confidence, category: "Hazard" },
          { name: "Shattered Windshield & Debris", confidence: 94.8, category: "Debris" },
          { name: "Active Lane Obstruction", confidence: 96.2, category: "Traffic" }
        ];
        boundingBoxes = [
          { left: 16, top: 24, width: 44, height: 52, label: `Impact Zone (${confidence}%)`, confidence },
          { left: 55, top: 38, width: 36, height: 38, label: "Debris Field (95%)", confidence: 95 }
        ];
        recommendations = [
          "URGENT: Dispatch Police Patrol, Ambulance & Towing unit",
          "Automated Amazon SNS broadcast to Emergency Response Hub",
          "Trigger VMS highway signage for upstream traffic diversion"
        ];
        break;

      case 'POTHOLE':
        detectedObjects = [
          { name: "Road Surface Cavity", confidence, category: "Civil Hazard" },
          { name: "Asphalt Degradation", confidence: 92.1, category: "Infrastructure" }
        ];
        boundingBoxes = [
          { left: 28, top: 42, width: 46, height: 36, label: `Pothole (~15cm depth) (${confidence}%)`, confidence }
        ];
        recommendations = [
          "Forward repair work-order to Municipal Engineering Division",
          "Deploy cautionary road signage cone",
          "Schedule road roller patch work within 48h SLA"
        ];
        break;

      case 'VEHICLE_FIRE':
        detectedObjects = [
          { name: "Engine Fire / Open Flame", confidence: 98.8, category: "Hazard" },
          { name: "Smoke Plume", confidence: 97.5, category: "Hazard" },
          { name: "Immobilized Vehicle", confidence: 96.0, category: "Vehicle" }
        ];
        boundingBoxes = [
          { left: 26, top: 22, width: 48, height: 54, label: `Active Fire (${confidence}%)`, confidence },
          { left: 12, top: 5, width: 78, height: 35, label: "Smoke Cloud (98%)", confidence: 98 }
        ];
        recommendations = [
          "CRITICAL: Alert Fire Services (Station 101)",
          "Establish 100m cordon to prevent explosion risk",
          "Divert traffic to adjacent service bypass"
        ];
        break;

      case 'TRIPLE_RIDING':
        detectedObjects = [
          { name: "Multiple Occupants (3 Persons)", confidence, category: "Violation" },
          { name: "Motorcycle", confidence: 98.7, category: "Vehicle" }
        ];
        boundingBoxes = [
          { left: 25, top: 18, width: 50, height: 45, label: `3 Occupants Detected (${confidence}%)`, confidence }
        ];
        recommendations = [
          "Issue reckless riding violation citation",
          "Flag vehicle registration in traffic intelligence ledger"
        ];
        break;

      case 'WATERLOGGING':
        detectedObjects = [
          { name: "Submerged Roadway", confidence, category: "Civil Hazard" },
          { name: "Accumulated Water Pool", confidence: 95.2, category: "Hydrology" }
        ];
        boundingBoxes = [
          { left: 15, top: 45, width: 70, height: 45, label: `Flooded Zone >40cm (${confidence}%)`, confidence }
        ];
        recommendations = [
          "Deploy emergency submersible dewatering pumps",
          "Close subway / underpass to two-wheelers and compact vehicles"
        ];
        break;

      default:
        detectedObjects = [
          { name: meta.label, confidence, category: "Anomaly" },
          { name: "Road Environment", confidence: 96.1, category: "Infrastructure" }
        ];
        boundingBoxes = [
          { left: 25, top: 25, width: 50, height: 50, label: `${meta.label} (${confidence}%)`, confidence }
        ];
        recommendations = [
          `Assign field officer to verify ${meta.label}`,
          "Log incident to city traffic control ledger"
        ];
        break;
    }

    const duration = Date.now() - startTime;
    cloudwatch.log({
      service: 'REKOGNITION',
      level: 'INFO',
      message: `Rekognition finished in ${duration}ms: Identified "${meta.label}" (Confidence: ${confidence}%, Severity: ${severity})`,
      durationMs: duration,
      requestId: `rek-res-${Date.now()}`
    });

    return {
      detectedIncident: meta.label.toUpperCase(),
      category,
      confidence,
      severity,
      detectedObjects,
      boundingBoxes,
      riskScore,
      recommendations,
      analyzedAt: new Date().toISOString(),
      modelUsed: "Amazon Rekognition Custom Vision v3.2 + Bedrock AI",
      processingTimeMs: duration
    };
  }

  /**
   * Smart Duplicate Incident Detection Engine:
   * Checks if an incident of the same category occurred within 150 meters and 60 minutes.
   */
  public checkForDuplicates(
    category: IncidentCategory, 
    latitude: number, 
    longitude: number
  ): { isDuplicate: boolean; masterIncident?: Incident; distanceMeters?: number } {
    const oneHourAgo = Date.now() - 60 * 60 * 1000;

    for (const incident of this.incidents) {
      const incidentTime = new Date(incident.timestamp).getTime();
      if (incidentTime > oneHourAgo && incident.category === category) {
        const dist = getDistanceMeters(
          latitude, 
          longitude, 
          incident.location.latitude, 
          incident.location.longitude
        );

        if (dist <= 150) {
          // Found duplicate
          return {
            isDuplicate: true,
            masterIncident: incident.masterIncidentId 
              ? this.getIncidentById(incident.masterIncidentId) || incident 
              : incident,
            distanceMeters: Math.round(dist)
          };
        }
      }
    }

    return { isDuplicate: false };
  }

  /**
   * Complete Incident Submission Pipeline (S3 -> Lambda -> Rekognition -> DynamoDB -> SNS)
   */
  public async createIncident(data: {
    category: IncidentCategory;
    description: string;
    location: {
      latitude: number;
      longitude: number;
      address: string;
      city: string;
      landmark?: string;
    };
    evidenceFile?: File | Blob;
    evidenceUrl?: string;
    reporterName?: string;
    reporterType?: 'CITIZEN' | 'TRAFFIC_PATROL' | 'IOT_CAMERA' | 'ANONYMOUS';
  }): Promise<Incident> {
    const incidentId = `INC-${Math.floor(1000 + Math.random() * 9000)}`;

    cloudwatch.log({
      service: 'API_GATEWAY',
      level: 'INFO',
      message: `POST /v1/incidents initiated for ${data.category}`,
      requestId: `req-${incidentId}`
    });

    // 1. Evidence upload
    let evidenceUrl = data.evidenceUrl || "https://images.unsplash.com/photo-1543465077-db45d34b88a5?auto=format&fit=crop&w=1200&q=80";
    if (data.evidenceFile) {
      const uploadRes = await this.uploadToS3(data.evidenceFile, incidentId);
      evidenceUrl = uploadRes.previewUrl;
    }

    // 2. AI Inference
    const aiAnalysis = await this.runRekognitionAI(data.category, evidenceUrl, data.description);

    // 3. Duplicate check
    const dupCheck = this.checkForDuplicates(data.category, data.location.latitude, data.location.longitude);

    // 4. Build timeline
    const nowIso = new Date().toISOString();
    const meta = CATEGORY_METADATA[data.category] || { label: data.category };

    const newIncident: Incident = {
      id: incidentId,
      title: `${meta.label} at ${data.location.address.split(',')[0]}`,
      category: data.category,
      categoryName: meta.label,
      description: data.description,
      location: data.location,
      timestamp: nowIso,
      severity: aiAnalysis.severity,
      status: 'UNDER_REVIEW',
      evidenceUrl,
      evidenceType: 'image',
      thumbnailUrl: evidenceUrl,
      aiAnalysis,
      reporter: {
        type: data.reporterType || 'CITIZEN',
        name: data.reporterName || 'Citizen Reporter',
        id: `CIT-${Math.floor(1000 + Math.random() * 9000)}`
      },
      timeline: [
        {
          timestamp: nowIso,
          title: "Incident Reported via Web App",
          description: "Citizen submitted report with geo-tagged coordinates",
          service: "API_GATEWAY",
          status: "COMPLETED"
        },
        {
          timestamp: nowIso,
          title: "Evidence Uploaded to Amazon S3",
          description: `Stored securely in s3://roadsafety-incident-evidence-prod-apse1/incidents/${incidentId}`,
          service: "S3",
          status: "COMPLETED"
        },
        {
          timestamp: nowIso,
          title: "AI Analysis: Amazon Rekognition",
          description: `Classified as ${aiAnalysis.detectedIncident} with ${aiAnalysis.confidence}% confidence`,
          service: "REKOGNITION",
          status: "COMPLETED"
        },
        {
          timestamp: nowIso,
          title: "Committed to Amazon DynamoDB",
          description: `Saved to IncidentsTable. GSI status=UNDER_REVIEW, severity=${aiAnalysis.severity}`,
          service: "DYNAMODB",
          status: "COMPLETED"
        }
      ],
      masterIncidentId: dupCheck.isDuplicate && dupCheck.masterIncident ? dupCheck.masterIncident.id : undefined,
      snsAlertDispatched: aiAnalysis.severity === 'CRITICAL',
      licensePlate: `TS 0${Math.floor(7 + Math.random() * 3)} ${['EA', 'AB', 'BC', 'CD', 'EF'][Math.floor(Math.random() * 5)]} ${Math.floor(1000 + Math.random() * 8999)}`
    };

    if (dupCheck.isDuplicate && dupCheck.masterIncident) {
      cloudwatch.log({
        service: 'LAMBDA',
        level: 'WARN',
        message: `Intelligent Duplicate Aggregation: ${incidentId} clustered under master ${dupCheck.masterIncident.id} (Distance: ${dupCheck.distanceMeters}m)`,
        requestId: `dup-${incidentId}`
      });

      // Update master incident
      const masterIdx = this.incidents.findIndex(inc => inc.id === dupCheck.masterIncident!.id);
      if (masterIdx !== -1) {
        const master = this.incidents[masterIdx];
        const prevDupIds = master.duplicateIds || [master.id];
        this.incidents[masterIdx] = {
          ...master,
          duplicateCount: (master.duplicateCount || 1) + 1,
          duplicateIds: [...prevDupIds, incidentId]
        };
      }
    }

    // 5. SNS Alert for Critical Severity
    if (aiAnalysis.severity === 'CRITICAL') {
      cloudwatch.log({
        service: 'SNS',
        level: 'WARN',
        message: `CRITICAL ALERT PUBLISHED: Topic RoadSafety-Critical-Alerts for ${incidentId} (${newIncident.title})`,
        requestId: `sns-${Date.now()}`
      });
      soundEffects.playEmergencyAlert();
    } else {
      soundEffects.playSuccessChime();
    }

    // Store in DynamoDB
    this.incidents.unshift(newIncident);
    this.persist();

    return newIncident;
  }

  /**
   * Authority Updates (Status, Severity, Verification, Notes)
   */
  public updateIncident(
    id: string, 
    updates: Partial<Incident> & { authorityName?: string; comment?: string }
  ): Incident {
    const idx = this.incidents.findIndex(i => i.id === id);
    if (idx === -1) {
      throw new Error(`Incident ${id} not found`);
    }

    const current = this.incidents[idx];
    const nowIso = new Date().toISOString();

    const timelineUpdate = [...current.timeline];
    if (updates.status && updates.status !== current.status) {
      timelineUpdate.push({
        timestamp: nowIso,
        title: `Status Changed to ${updates.status.replace('_', ' ')}`,
        description: updates.comment || `Updated by Authority ${updates.authorityName || 'Officer'}`,
        service: 'AUTHORITY',
        status: 'COMPLETED'
      });
    }

    const updated: Incident = {
      ...current,
      ...updates,
      timeline: timelineUpdate
    };

    this.incidents[idx] = updated;
    this.persist();

    cloudwatch.log({
      service: 'DYNAMODB',
      level: 'INFO',
      message: `UpdateItem IncidentsTable - Key: { id: "${id}" } - Status: ${updated.status}, Severity: ${updated.severity}`,
      requestId: `ddb-upd-${Date.now()}`
    });

    return updated;
  }

  /**
   * Reset database back to default initial incidents
   */
  public resetData() {
    this.incidents = [...INITIAL_INCIDENTS];
    this.persist();
    cloudwatch.log({
      service: 'DYNAMODB',
      level: 'WARN',
      message: 'DynamoDB IncidentsTable reset to factory seed data',
      requestId: `reset-${Date.now()}`
    });
  }
}

export const mockAwsBackend = new MockAWSBackend();

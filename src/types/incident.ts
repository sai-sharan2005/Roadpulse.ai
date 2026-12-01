export type SeverityLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type IncidentStatus = 
  | 'REPORTED' 
  | 'AI_ANALYZED' 
  | 'UNDER_REVIEW' 
  | 'VERIFIED' 
  | 'RESOLVED' 
  | 'REJECTED';

export type IncidentCategory = 
  | 'NO_HELMET'
  | 'TRIPLE_RIDING'
  | 'RED_LIGHT_VIOLATION'
  | 'ILLEGAL_PARKING'
  | 'WRONG_WAY_DRIVING'
  | 'MOBILE_PHONE_USAGE'
  | 'ROAD_ACCIDENT'
  | 'POTHOLE'
  | 'DAMAGED_ROAD'
  | 'ROAD_BLOCKAGE'
  | 'WATERLOGGING'
  | 'VEHICLE_BREAKDOWN'
  | 'VEHICLE_FIRE'
  | 'DAMAGED_TRAFFIC_SIGNAL'
  | 'OTHER_HAZARD';

export interface BoundingBox {
  left: number;   // % of image width (0-100)
  top: number;    // % of image height (0-100)
  width: number;  // % of image width (0-100)
  height: number; // % of image height (0-100)
  label: string;
  confidence: number;
}

export interface DetectedObject {
  name: string;
  confidence: number;
  category: string;
}

export interface AIAnalysisResult {
  detectedIncident: string;
  category: IncidentCategory;
  confidence: number; // 0-100
  severity: SeverityLevel;
  detectedObjects: DetectedObject[];
  boundingBoxes: BoundingBox[];
  riskScore: number; // 0-100
  recommendations: string[];
  analyzedAt: string;
  modelUsed: string; // e.g. "Amazon Rekognition Custom Vision v3.2 + Bedrock Claude 3.5"
  processingTimeMs: number;
}

export interface IncidentLocation {
  latitude: number;
  longitude: number;
  address: string;
  city: string;
  landmark?: string;
}

export interface IncidentTimelineEvent {
  timestamp: string;
  title: string;
  description: string;
  service: 'API_GATEWAY' | 'S3' | 'LAMBDA' | 'REKOGNITION' | 'DYNAMODB' | 'SNS' | 'AUTHORITY';
  status: 'COMPLETED' | 'IN_PROGRESS' | 'FAILED';
}

export interface Incident {
  id: string; // e.g. "INC-1024"
  title: string;
  category: IncidentCategory;
  categoryName: string;
  description: string;
  location: IncidentLocation;
  timestamp: string; // ISO string
  severity: SeverityLevel;
  status: IncidentStatus;
  evidenceUrl: string;
  evidenceType: 'image' | 'video';
  thumbnailUrl?: string;
  aiAnalysis: AIAnalysisResult;
  reporter: {
    type: 'CITIZEN' | 'TRAFFIC_PATROL' | 'IOT_CAMERA' | 'ANONYMOUS';
    id?: string;
    name?: string;
  };
  timeline: IncidentTimelineEvent[];
  duplicateCount?: number;
  duplicateIds?: string[];
  masterIncidentId?: string; // If this is a duplicate of another
  assignedAuthority?: string;
  notes?: string;
  snsAlertDispatched?: boolean;
  licensePlate?: string;
  anprDetails?: {
    plateNumber: string;
    vehicleType: string;
    state: string;
    rto: string;
    confidence: number;
    challanAmount?: number;
  };
}

export interface IncidentFilterOptions {
  searchQuery: string;
  category: IncidentCategory | 'ALL';
  severity: SeverityLevel | 'ALL';
  status: IncidentStatus | 'ALL';
  city: string | 'ALL';
}

export interface CloudWatchLogEntry {
  id: string;
  timestamp: string;
  service: 'LAMBDA' | 'S3' | 'REKOGNITION' | 'DYNAMODB' | 'SNS' | 'API_GATEWAY' | 'COGNITO';
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
  message: string;
  requestId?: string;
  durationMs?: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'CITIZEN' | 'AUTHORITY' | 'ADMIN';
  department?: string;
  badgeNumber?: string;
}

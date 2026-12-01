import { Incident } from '../types/incident';

export const INITIAL_INCIDENTS: Incident[] = [
  {
    id: "INC-1024",
    title: "Multi-Vehicle Collision on Express Highway",
    category: "ROAD_ACCIDENT",
    categoryName: "Road Accident",
    description: "Two sedans and a transport truck involved in high-speed collision near Mile 42 exit. Debris blocking left and center lanes.",
    location: {
      latitude: 17.4435,
      longitude: 78.3772,
      address: "NH-65 Expressway, Near Hitec City Flyover Ramp",
      city: "Hyderabad",
      landmark: "Exit Pillar 42"
    },
    timestamp: new Date(Date.now() - 3 * 60 * 1000).toISOString(), // 3 mins ago
    severity: "CRITICAL",
    status: "UNDER_REVIEW",
    evidenceUrl: "https://images.unsplash.com/photo-1543465077-db45d34b88a5?auto=format&fit=crop&w=1200&q=80",
    evidenceType: "image",
    thumbnailUrl: "https://images.unsplash.com/photo-1543465077-db45d34b88a5?auto=format&fit=crop&w=400&q=80",
    aiAnalysis: {
      detectedIncident: "ROAD ACCIDENT",
      category: "ROAD_ACCIDENT",
      confidence: 96.4,
      severity: "CRITICAL",
      detectedObjects: [
        { name: "Damaged Vehicle", confidence: 98.2, category: "Vehicle" },
        { name: "Debris & Glass", confidence: 94.6, category: "Hazard" },
        { name: "Lane Obstruction", confidence: 96.1, category: "Traffic" }
      ],
      boundingBoxes: [
        { left: 18, top: 28, width: 42, height: 48, label: "Severe Vehicle Impact (98%)", confidence: 98 },
        { left: 58, top: 40, width: 34, height: 35, label: "Secondary Collision (95%)", confidence: 95 }
      ],
      riskScore: 98,
      recommendations: [
        "Immediate dispatch of Highway Patrol Unit & Ambulance",
        "Broadcast Amazon SNS priority notification to Emergency Operations Center",
        "Deploy digital variable message signs (VMS) 1km upstream to divert traffic"
      ],
      analyzedAt: new Date(Date.now() - 2.8 * 60 * 1000).toISOString(),
      modelUsed: "AWS Rekognition Vision v3.2 + Custom Road Safety Inference",
      processingTimeMs: 420
    },
    reporter: {
      type: "CITIZEN",
      name: "Rahul Verma",
      id: "CIT-8821"
    },
    timeline: [
      {
        timestamp: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
        title: "Incident Reported by Citizen",
        description: "Citizen uploaded evidence via Mobile Web App",
        service: "API_GATEWAY",
        status: "COMPLETED"
      },
      {
        timestamp: new Date(Date.now() - 2.9 * 60 * 1000).toISOString(),
        title: "Evidence Stored in Amazon S3",
        description: "Presigned URL authenticated upload to s3://roadsafety-evidence-prod-apse1",
        service: "S3",
        status: "COMPLETED"
      },
      {
        timestamp: new Date(Date.now() - 2.8 * 60 * 1000).toISOString(),
        title: "AWS Lambda Triggered AI Analysis",
        description: "Amazon Rekognition completed object & collision severity classification in 420ms",
        service: "REKOGNITION",
        status: "COMPLETED"
      },
      {
        timestamp: new Date(Date.now() - 2.7 * 60 * 1000).toISOString(),
        title: "Committed to Amazon DynamoDB",
        description: "Record written to IncidentsTable with GSI status=UNDER_REVIEW, severity=CRITICAL",
        service: "DYNAMODB",
        status: "COMPLETED"
      },
      {
        timestamp: new Date(Date.now() - 2.5 * 60 * 1000).toISOString(),
        title: "Amazon SNS Critical Alert Broadcasted",
        description: "Topic: arn:aws:sns:ap-south-1:123456789012:RoadSafety-Critical-Alerts",
        service: "SNS",
        status: "COMPLETED"
      }
    ],
    duplicateCount: 3,
    duplicateIds: ["INC-1024", "INC-1029", "INC-1033"],
    snsAlertDispatched: true,
    licensePlate: "TS 09 EA 4821"
  },
  {
    id: "INC-1025",
    title: "Motorcyclist Riding Without Helmet at High Speed",
    category: "NO_HELMET",
    categoryName: "No Helmet",
    description: "Two-wheeler rider spotted without mandatory safety helmet entering fast lane on flyover.",
    location: {
      latitude: 17.4324,
      longitude: 78.4071,
      address: "Jubilee Hills Road No. 36 Junction",
      city: "Hyderabad",
      landmark: "Metro Pillar 1402"
    },
    timestamp: new Date(Date.now() - 14 * 60 * 1000).toISOString(),
    severity: "HIGH",
    status: "VERIFIED",
    evidenceUrl: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=80",
    evidenceType: "image",
    thumbnailUrl: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=400&q=80",
    aiAnalysis: {
      detectedIncident: "NO HELMET VIOLATION",
      category: "NO_HELMET",
      confidence: 94.2,
      severity: "HIGH",
      detectedObjects: [
        { name: "Motorcycle", confidence: 99.1, category: "Vehicle" },
        { name: "Rider", confidence: 98.4, category: "Person" },
        { name: "Head / No Protective Gear", confidence: 94.2, category: "Violation" }
      ],
      boundingBoxes: [
        { left: 35, top: 12, width: 30, height: 28, label: "Unprotected Head (94%)", confidence: 94 },
        { left: 24, top: 32, width: 52, height: 58, label: "Motorcycle in Motion (99%)", confidence: 99 }
      ],
      riskScore: 78,
      recommendations: [
        "Issue automated e-challan to registered vehicle owner",
        "Update City Traffic Violation Database",
        "Log incident coordinates for targeted helmet enforcement drive"
      ],
      analyzedAt: new Date(Date.now() - 13.8 * 60 * 1000).toISOString(),
      modelUsed: "Amazon Rekognition PPE Detection & Custom Vision",
      processingTimeMs: 380
    },
    reporter: {
      type: "IOT_CAMERA",
      name: "Smart Pole Camera #SP-204"
    },
    timeline: [
      {
        timestamp: new Date(Date.now() - 14 * 60 * 1000).toISOString(),
        title: "Detected by AI Smart Pole",
        description: "Frame snapshot triggered by motion detector",
        service: "API_GATEWAY",
        status: "COMPLETED"
      },
      {
        timestamp: new Date(Date.now() - 13.8 * 60 * 1000).toISOString(),
        title: "AI Analysis: Missing Helmet Confirmed",
        description: "Confidence: 94.2%. Rule Engine flagged High Severity",
        service: "REKOGNITION",
        status: "COMPLETED"
      },
      {
        timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
        title: "Verified by Traffic Sub-Inspector",
        description: "Officer K. Rao approved automated e-challan issuance",
        service: "AUTHORITY",
        status: "COMPLETED"
      }
    ],
    snsAlertDispatched: false,
    licensePlate: "TS 08 AB 1092"
  },
  {
    id: "INC-1026",
    title: "Dangerous Deep Pothole on Curve",
    category: "POTHOLE",
    categoryName: "Pothole",
    description: "Deep 50cm pothole on outer curve of arterial road causing sudden braking and near-falls for two-wheelers.",
    location: {
      latitude: 17.4156,
      longitude: 78.4750,
      address: "Tank Bund Road, Near Hussain Sagar Lake",
      city: "Hyderabad",
      landmark: "Opposite Boat Club Gate"
    },
    timestamp: new Date(Date.now() - 32 * 60 * 1000).toISOString(),
    severity: "MEDIUM",
    status: "UNDER_REVIEW",
    evidenceUrl: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=1200&q=80",
    evidenceType: "image",
    thumbnailUrl: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=400&q=80",
    aiAnalysis: {
      detectedIncident: "ROAD HAZARD: POTHOLE",
      category: "POTHOLE",
      confidence: 91.8,
      severity: "MEDIUM",
      detectedObjects: [
        { name: "Pothole / Road Depression", confidence: 92.5, category: "Civil Hazard" },
        { name: "Asphalt Cracking", confidence: 89.2, category: "Civil Hazard" },
        { name: "Road Surface", confidence: 98.0, category: "Infrastructure" }
      ],
      boundingBoxes: [
        { left: 26, top: 44, width: 48, height: 38, label: "Major Pothole [Depth ~12cm] (92%)", confidence: 92 }
      ],
      riskScore: 65,
      recommendations: [
        "Deploy temporary cautionary cone marker",
        "Forward civil work ticket to Municipal Corporation Road Maintenance Wing",
        "Target patch repair within 24 hours"
      ],
      analyzedAt: new Date(Date.now() - 31.8 * 60 * 1000).toISOString(),
      modelUsed: "AWS Rekognition Custom Labels Pothole Model",
      processingTimeMs: 410
    },
    reporter: {
      type: "CITIZEN",
      name: "Sneha Reddy",
      id: "CIT-4190"
    },
    timeline: [
      {
        timestamp: new Date(Date.now() - 32 * 60 * 1000).toISOString(),
        title: "Reported with GPS Coordinates",
        description: "Accurate geolocation tagged via mobile browser",
        service: "API_GATEWAY",
        status: "COMPLETED"
      },
      {
        timestamp: new Date(Date.now() - 31.8 * 60 * 1000).toISOString(),
        title: "AI Analysis: Road Hazard Classified",
        description: "Severity evaluated as MEDIUM; civil repair ticket generated",
        service: "REKOGNITION",
        status: "COMPLETED"
      }
    ],
    snsAlertDispatched: false
  },
  {
    id: "INC-1027",
    title: "Commercial Vehicle Engine Fire on Ring Road",
    category: "VEHICLE_FIRE",
    categoryName: "Vehicle Fire",
    description: "Delivery van engulfed in flames on shoulder of Outer Ring Road. Thick black smoke reducing visibility.",
    location: {
      latitude: 17.3850,
      longitude: 78.4867,
      address: "Outer Ring Road (ORR) Interchange 9",
      city: "Hyderabad",
      landmark: "Toll Gate 3 Approach"
    },
    timestamp: new Date(Date.now() - 48 * 60 * 1000).toISOString(),
    severity: "CRITICAL",
    status: "UNDER_REVIEW",
    evidenceUrl: "https://images.unsplash.com/photo-1527786356703-4b100091cd2c?auto=format&fit=crop&w=1200&q=80",
    evidenceType: "image",
    thumbnailUrl: "https://images.unsplash.com/photo-1527786356703-4b100091cd2c?auto=format&fit=crop&w=400&q=80",
    aiAnalysis: {
      detectedIncident: "ACTIVE VEHICLE FIRE",
      category: "VEHICLE_FIRE",
      confidence: 97.9,
      severity: "CRITICAL",
      detectedObjects: [
        { name: "Active Fire / Flames", confidence: 99.4, category: "Hazard" },
        { name: "Dense Smoke Plume", confidence: 98.1, category: "Hazard" },
        { name: "Commercial Vehicle", confidence: 96.5, category: "Vehicle" }
      ],
      boundingBoxes: [
        { left: 30, top: 20, width: 45, height: 60, label: "Active Engine Fire (99%)", confidence: 99 },
        { left: 10, top: 5, width: 80, height: 40, label: "Dense Toxic Smoke (98%)", confidence: 98 }
      ],
      riskScore: 99,
      recommendations: [
        "Immediate alert to Fire & Rescue Services (Control Room 101)",
        "Close lanes 1 and 2 for 500 meters",
        "Deploy Police traffic diversion team at Junction 8"
      ],
      analyzedAt: new Date(Date.now() - 47.7 * 60 * 1000).toISOString(),
      modelUsed: "AWS Rekognition Fire & Safety Hazard Detector",
      processingTimeMs: 395
    },
    reporter: {
      type: "TRAFFIC_PATROL",
      name: "Patrol Unit #12 (Officer Sharma)",
      id: "POL-1082"
    },
    timeline: [
      {
        timestamp: new Date(Date.now() - 48 * 60 * 1000).toISOString(),
        title: "Patrol Officer High-Priority Dispatch",
        description: "Officer dispatched urgent incident ticket",
        service: "API_GATEWAY",
        status: "COMPLETED"
      },
      {
        timestamp: new Date(Date.now() - 47.7 * 60 * 1000).toISOString(),
        title: "AI Detected Fire & Smoke",
        description: "Rekognition flagged CRITICAL danger, automated SNS dispatched",
        service: "SNS",
        status: "COMPLETED"
      }
    ],
    snsAlertDispatched: true
  },
  {
    id: "INC-1028",
    title: "Severe Waterlogging Under Railway Subway",
    category: "WATERLOGGING",
    categoryName: "Waterlogging",
    description: "Flash rain resulted in 2.5 feet standing water in low-lying underpass. Several two-wheelers submerged and stranded.",
    location: {
      latitude: 17.4399,
      longitude: 78.4983,
      address: "Secunderabad Railway Underbridge (RUB)",
      city: "Secunderabad",
      landmark: "Clock Tower East Subway"
    },
    timestamp: new Date(Date.now() - 110 * 60 * 1000).toISOString(),
    severity: "HIGH",
    status: "UNDER_REVIEW",
    evidenceUrl: "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=1200&q=80",
    evidenceType: "image",
    thumbnailUrl: "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=400&q=80",
    aiAnalysis: {
      detectedIncident: "FLOODING / WATERLOGGING",
      category: "WATERLOGGING",
      confidence: 95.3,
      severity: "HIGH",
      detectedObjects: [
        { name: "Deep Standing Water", confidence: 96.8, category: "Civil Hazard" },
        { name: "Submerged Road", confidence: 95.1, category: "Infrastructure" },
        { name: "Stranded Two-Wheeler", confidence: 91.3, category: "Vehicle" }
      ],
      boundingBoxes: [
        { left: 15, top: 40, width: 70, height: 50, label: "Standing Water Level > 50cm (96%)", confidence: 96 }
      ],
      riskScore: 84,
      recommendations: [
        "Barricade subway entrance to avoid engine hydro-lock",
        "Deploy Municipal high-power dewatering sump pumps",
        "Update live digital navigation maps to mark route impassable"
      ],
      analyzedAt: new Date(Date.now() - 109.8 * 60 * 1000).toISOString(),
      modelUsed: "AWS Rekognition Environmental Hazard Model",
      processingTimeMs: 440
    },
    reporter: {
      type: "CITIZEN",
      name: "Vikram Chandra",
      id: "CIT-3301"
    },
    timeline: [
      {
        timestamp: new Date(Date.now() - 110 * 60 * 1000).toISOString(),
        title: "Reported with Photo Evidence",
        description: "Citizen reported via Smart Road Safety portal",
        service: "S3",
        status: "COMPLETED"
      }
    ],
    snsAlertDispatched: false
  },
  {
    id: "INC-1029",
    title: "Expressway Accident Duplicate Report",
    category: "ROAD_ACCIDENT",
    categoryName: "Road Accident",
    description: "Another motorist reporting the multi-car pileup on NH-65 at Pillar 42. Mentions heavy traffic backup.",
    location: {
      latitude: 17.4438,
      longitude: 78.3775,
      address: "NH-65 Expressway, Pillar 42",
      city: "Hyderabad",
      landmark: "Near Hitec City Flyover"
    },
    timestamp: new Date(Date.now() - 2.2 * 60 * 1000).toISOString(),
    severity: "CRITICAL",
    status: "UNDER_REVIEW",
    evidenceUrl: "https://images.unsplash.com/photo-1543465077-db45d34b88a5?auto=format&fit=crop&w=1200&q=80",
    evidenceType: "image",
    aiAnalysis: {
      detectedIncident: "ROAD ACCIDENT",
      category: "ROAD_ACCIDENT",
      confidence: 95.8,
      severity: "CRITICAL",
      detectedObjects: [
        { name: "Damaged Car", confidence: 97.5, category: "Vehicle" }
      ],
      boundingBoxes: [
        { left: 20, top: 30, width: 40, height: 45, label: "Vehicle Collision (96%)", confidence: 96 }
      ],
      riskScore: 97,
      recommendations: ["Merged with Master Incident #INC-1024"],
      analyzedAt: new Date(Date.now() - 2.1 * 60 * 1000).toISOString(),
      modelUsed: "Amazon Rekognition + Smart Duplicate Detector",
      processingTimeMs: 310
    },
    reporter: {
      type: "CITIZEN",
      name: "Pooja Mehta",
      id: "CIT-9014"
    },
    masterIncidentId: "INC-1024",
    timeline: [
      {
        timestamp: new Date(Date.now() - 2.2 * 60 * 1000).toISOString(),
        title: "Automated Duplicate Recognition",
        description: "Proximity clustering detected 28m delta and 1min timestamp from INC-1024. Merged into master record.",
        service: "LAMBDA",
        status: "COMPLETED"
      }
    ],
    snsAlertDispatched: false
  },
  {
    id: "INC-1030",
    title: "Triple Riding on Motorcycle Without Helmets",
    category: "TRIPLE_RIDING",
    categoryName: "Triple Riding",
    description: "Three college students riding single moped at high speed with no safety equipment.",
    location: {
      latitude: 17.4012,
      longitude: 78.4435,
      address: "Road No. 1, Banjara Hills",
      city: "Hyderabad",
      landmark: "Near City Center Mall"
    },
    timestamp: new Date(Date.now() - 140 * 60 * 1000).toISOString(),
    severity: "HIGH",
    status: "VERIFIED",
    evidenceUrl: "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80",
    evidenceType: "image",
    thumbnailUrl: "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=400&q=80",
    aiAnalysis: {
      detectedIncident: "TRIPLE RIDING & NO HELMET",
      category: "TRIPLE_RIDING",
      confidence: 92.7,
      severity: "HIGH",
      detectedObjects: [
        { name: "3 Occupants on 2-Wheeler", confidence: 93.4, category: "Violation" },
        { name: "Motorcycle", confidence: 98.9, category: "Vehicle" },
        { name: "Zero Protective Helmets", confidence: 91.2, category: "Violation" }
      ],
      boundingBoxes: [
        { left: 30, top: 15, width: 40, height: 40, label: "3 Persons Detected (93%)", confidence: 93 }
      ],
      riskScore: 76,
      recommendations: [
        "Flag license plate for dangerous driving violation",
        "Issue compound fine notification"
      ],
      analyzedAt: new Date(Date.now() - 139.8 * 60 * 1000).toISOString(),
      modelUsed: "AWS Rekognition Multi-Person Passenger Counting",
      processingTimeMs: 405
    },
    reporter: {
      type: "CITIZEN",
      name: "Anonymous Citizen"
    },
    timeline: [
      {
        timestamp: new Date(Date.now() - 140 * 60 * 1000).toISOString(),
        title: "Report Submitted",
        description: "Uploaded securely to Amazon S3",
        service: "S3",
        status: "COMPLETED"
      },
      {
        timestamp: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
        title: "Verified by Traffic Monitoring Team",
        description: "Violation confirmed and recorded",
        service: "AUTHORITY",
        status: "COMPLETED"
      }
    ],
    snsAlertDispatched: false,
    licensePlate: "TS 08 AB 1092"
  },
  {
    id: "INC-1031",
    title: "Traffic Signal Failure with Conflicting Green Lights",
    category: "DAMAGED_TRAFFIC_SIGNAL",
    categoryName: "Damaged Traffic Signal",
    description: "North and West bound signals displaying simultaneous green phase, nearly causing T-bone collision.",
    location: {
      latitude: 17.4260,
      longitude: 78.4520,
      address: "Punjagutta Main Junction",
      city: "Hyderabad",
      landmark: "Metro Station Gate 2 Cross"
    },
    timestamp: new Date(Date.now() - 180 * 60 * 1000).toISOString(),
    severity: "HIGH",
    status: "RESOLVED",
    evidenceUrl: "https://images.unsplash.com/photo-1508873696983-2df5293cb395?auto=format&fit=crop&w=1200&q=80",
    evidenceType: "image",
    thumbnailUrl: "https://images.unsplash.com/photo-1508873696983-2df5293cb395?auto=format&fit=crop&w=400&q=80",
    aiAnalysis: {
      detectedIncident: "MALFUNCTIONING TRAFFIC SIGNAL",
      category: "DAMAGED_TRAFFIC_SIGNAL",
      confidence: 94.6,
      severity: "HIGH",
      detectedObjects: [
        { name: "Traffic Light Head", confidence: 97.8, category: "Signal" },
        { name: "Signal State Anomaly", confidence: 93.2, category: "Electrical Fault" }
      ],
      boundingBoxes: [
        { left: 40, top: 10, width: 22, height: 42, label: "Conflicted Signal Phase (94%)", confidence: 94 }
      ],
      riskScore: 82,
      recommendations: [
        "Deploy on-ground manual traffic cop immediately",
        "Reset signal controller box remotely via SCADA",
        "Replace damaged relay switch module"
      ],
      analyzedAt: new Date(Date.now() - 179.8 * 60 * 1000).toISOString(),
      modelUsed: "AWS Rekognition Infrastructure Vision",
      processingTimeMs: 370
    },
    reporter: {
      type: "TRAFFIC_PATROL",
      name: "Traffic Constable M. Srinivas"
    },
    timeline: [
      {
        timestamp: new Date(Date.now() - 180 * 60 * 1000).toISOString(),
        title: "Report Received",
        description: "High priority signal anomaly logged",
        service: "API_GATEWAY",
        status: "COMPLETED"
      },
      {
        timestamp: new Date(Date.now() - 150 * 60 * 1000).toISOString(),
        title: "Signal Technician Dispatched",
        description: "Field electrical crew reached site",
        service: "AUTHORITY",
        status: "COMPLETED"
      },
      {
        timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
        title: "Signal Controller Repaired & Calibrated",
        description: "Normal 4-phase cycle restored. Incident marked RESOLVED.",
        service: "AUTHORITY",
        status: "COMPLETED"
      }
    ],
    snsAlertDispatched: false,
    licensePlate: "TS 08 AB 1092"
  },
  {
    id: "INC-1032",
    title: "Wrong-Way Driving on Elevated Expressway",
    category: "WRONG_WAY_DRIVING",
    categoryName: "Wrong-Way Driving",
    description: "Silver hatchback driving in opposite direction of one-way traffic on PVNR Elevated Expressway.",
    location: {
      latitude: 17.3616,
      longitude: 78.4312,
      address: "PVNR Elevated Expressway, Pillar 104",
      city: "Hyderabad",
      landmark: "Near Mehdipatnam Descent"
    },
    timestamp: new Date(Date.now() - 210 * 60 * 1000).toISOString(),
    severity: "HIGH",
    status: "RESOLVED",
    evidenceUrl: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
    evidenceType: "image",
    thumbnailUrl: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=400&q=80",
    aiAnalysis: {
      detectedIncident: "WRONG-WAY DRIVER",
      category: "WRONG_WAY_DRIVING",
      confidence: 96.1,
      severity: "HIGH",
      detectedObjects: [
        { name: "Opposing Flow Vehicle", confidence: 96.8, category: "Vehicle" },
        { name: "Lane Direction Arrow", confidence: 94.5, category: "Road Sign" }
      ],
      boundingBoxes: [
        { left: 32, top: 40, width: 35, height: 35, label: "Counterflow Vehicle (96%)", confidence: 96 }
      ],
      riskScore: 89,
      recommendations: [
        "Intercept vehicle at toll exit ramp",
        "Issue suspension of driving license for dangerous counterflow operation"
      ],
      analyzedAt: new Date(Date.now() - 209.8 * 60 * 1000).toISOString(),
      modelUsed: "AWS Rekognition Flow & Velocity Inference",
      processingTimeMs: 415
    },
    reporter: {
      type: "IOT_CAMERA",
      name: "Expressway ANPR Camera #9"
    },
    timeline: [
      {
        timestamp: new Date(Date.now() - 210 * 60 * 1000).toISOString(),
        title: "Automated Camera Alert",
        description: "Trajectory vector opposite to corridor flow",
        service: "REKOGNITION",
        status: "COMPLETED"
      },
      {
        timestamp: new Date(Date.now() - 170 * 60 * 1000).toISOString(),
        title: "Vehicle Intercepted at Toll Gate",
        description: "Vehicle stopped safely by Expressway Marshals",
        service: "AUTHORITY",
        status: "COMPLETED"
      }
    ],
    snsAlertDispatched: false,
    licensePlate: "TS 08 AB 1092"
  },
  {
    id: "INC-1033",
    title: "Expressway Accident 3rd Duplicate Report",
    category: "ROAD_ACCIDENT",
    categoryName: "Road Accident",
    description: "Third citizen report for the multi-car pileup near Pillar 42. Reports that ambulance has just arrived.",
    location: {
      latitude: 17.4436,
      longitude: 78.3773,
      address: "NH-65 Expressway, Near Pillar 42",
      city: "Hyderabad"
    },
    timestamp: new Date(Date.now() - 1.5 * 60 * 1000).toISOString(),
    severity: "CRITICAL",
    status: "UNDER_REVIEW",
    evidenceUrl: "https://images.unsplash.com/photo-1543465077-db45d34b88a5?auto=format&fit=crop&w=1200&q=80",
    evidenceType: "image",
    aiAnalysis: {
      detectedIncident: "ROAD ACCIDENT",
      category: "ROAD_ACCIDENT",
      confidence: 96.0,
      severity: "CRITICAL",
      detectedObjects: [{ name: "Damaged Car", confidence: 97.0, category: "Vehicle" }],
      boundingBoxes: [{ left: 18, top: 28, width: 42, height: 48, label: "Accident (96%)", confidence: 96 }],
      riskScore: 98,
      recommendations: ["Aggregated with Master Incident #INC-1024"],
      analyzedAt: new Date(Date.now() - 1.4 * 60 * 1000).toISOString(),
      modelUsed: "AWS Rekognition",
      processingTimeMs: 330
    },
    reporter: { type: "CITIZEN", name: "Anand Kumar" },
    masterIncidentId: "INC-1024",
    timeline: [
      {
        timestamp: new Date(Date.now() - 1.5 * 60 * 1000).toISOString(),
        title: "Duplicate Identified",
        description: "Clustered into Master Incident INC-1024 (Cluster count: 3)",
        service: "LAMBDA",
        status: "COMPLETED"
      }
    ]
  },
  {
    id: "INC-1034",
    title: "Illegal Parking in Active Bus Transit Lane",
    category: "ILLEGAL_PARKING",
    categoryName: "Illegal Parking",
    description: "SUV parked inside dedicated BRTS lane with hazard lights on, forcing city buses into mixed traffic.",
    location: {
      latitude: 17.4485,
      longitude: 78.3908,
      address: "Madhapur Main Road, Near Metro Station",
      city: "Hyderabad",
      landmark: "Bus Bay 3"
    },
    timestamp: new Date(Date.now() - 260 * 60 * 1000).toISOString(),
    severity: "MEDIUM",
    status: "RESOLVED",
    evidenceUrl: "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1200&q=80",
    evidenceType: "image",
    thumbnailUrl: "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=400&q=80",
    aiAnalysis: {
      detectedIncident: "ILLEGAL PARKING IN BUS CORRIDOR",
      category: "ILLEGAL_PARKING",
      confidence: 91.2,
      severity: "MEDIUM",
      detectedObjects: [
        { name: "Stationary Vehicle", confidence: 96.2, category: "Vehicle" },
        { name: "Yellow Bus Lane Markings", confidence: 91.5, category: "Road Marking" }
      ],
      boundingBoxes: [
        { left: 25, top: 35, width: 45, height: 45, label: "Unauthorized Parked Vehicle (91%)", confidence: 91 }
      ],
      riskScore: 58,
      recommendations: [
        "Dispatch towing crane",
        "Issue automated obstruction fine"
      ],
      analyzedAt: new Date(Date.now() - 259.8 * 60 * 1000).toISOString(),
      modelUsed: "AWS Rekognition Lane Enforcement Model",
      processingTimeMs: 380
    },
    reporter: { type: "CITIZEN", name: "Suresh Pillai" },
    timeline: [
      {
        timestamp: new Date(Date.now() - 260 * 60 * 1000).toISOString(),
        title: "Reported",
        description: "Citizen reported via portal",
        service: "API_GATEWAY",
        status: "COMPLETED"
      },
      {
        timestamp: new Date(Date.now() - 190 * 60 * 1000).toISOString(),
        title: "Towed & Cleared",
        description: "Traffic crane towed vehicle. Lane reopened.",
        service: "AUTHORITY",
        status: "COMPLETED"
      }
    ]
  },
  {
    id: "INC-1035",
    title: "Uprooted Tree Blocking Dual Carriageway",
    category: "ROAD_BLOCKAGE",
    categoryName: "Road Blockage",
    description: "Large banyan tree fallen across both lanes following heavy afternoon thunderstorm winds.",
    location: {
      latitude: 17.4208,
      longitude: 78.4350,
      address: "Road No. 10, Banjara Hills",
      city: "Hyderabad",
      landmark: "Near Cancer Hospital Gate"
    },
    timestamp: new Date(Date.now() - 320 * 60 * 1000).toISOString(),
    severity: "HIGH",
    status: "RESOLVED",
    evidenceUrl: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=1200&q=80",
    evidenceType: "image",
    thumbnailUrl: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=400&q=80",
    aiAnalysis: {
      detectedIncident: "ROAD BLOCKAGE: FALLEN TREE",
      category: "ROAD_BLOCKAGE",
      confidence: 95.4,
      severity: "HIGH",
      detectedObjects: [
        { name: "Fallen Tree Trunk", confidence: 97.2, category: "Obstruction" },
        { name: "Complete Lane Occlusion", confidence: 95.8, category: "Traffic" }
      ],
      boundingBoxes: [
        { left: 10, top: 30, width: 80, height: 50, label: "Total Road Blockage (95%)", confidence: 95 }
      ],
      riskScore: 88,
      recommendations: [
        "Alert Disaster Response Force (DRF) tree-cutting crew",
        "Set up police perimeter and detour routes"
      ],
      analyzedAt: new Date(Date.now() - 319.8 * 60 * 1000).toISOString(),
      modelUsed: "AWS Rekognition Obstruction Classifier",
      processingTimeMs: 420
    },
    reporter: { type: "TRAFFIC_PATROL", name: "Patrol Van 04" },
    timeline: [
      {
        timestamp: new Date(Date.now() - 320 * 60 * 1000).toISOString(),
        title: "Blockage Logged",
        description: "Disaster Response alerted via AWS SNS",
        service: "SNS",
        status: "COMPLETED"
      },
      {
        timestamp: new Date(Date.now() - 140 * 60 * 1000).toISOString(),
        title: "Tree Cleared by DRF",
        description: "Chainsaw teams cut and removed tree branches. Road cleared.",
        service: "AUTHORITY",
        status: "COMPLETED"
      }
    ]
  }
];

export const CATEGORY_METADATA: Record<string, { label: string; defaultSeverity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'; icon: string; description: string }> = {
  NO_HELMET: { label: "No Helmet", defaultSeverity: "HIGH", icon: "HardHat", description: "Rider or passenger without mandatory protective headgear" },
  TRIPLE_RIDING: { label: "Triple Riding", defaultSeverity: "HIGH", icon: "Users", description: "Three or more persons on two-wheeled motorized vehicle" },
  RED_LIGHT_VIOLATION: { label: "Red-Light Violation", defaultSeverity: "HIGH", icon: "AlertTriangle", description: "Passing stop line or intersection during red signal phase" },
  ILLEGAL_PARKING: { label: "Illegal Parking", defaultSeverity: "MEDIUM", icon: "SquareParking", description: "Vehicle parked in no-parking zone, bus lane, or fire lane" },
  WRONG_WAY_DRIVING: { label: "Wrong-Way Driving", defaultSeverity: "HIGH", icon: "ArrowLeftRight", description: "Vehicle traveling contrary to designated one-way flow" },
  MOBILE_PHONE_USAGE: { label: "Mobile Phone While Driving", defaultSeverity: "MEDIUM", icon: "Smartphone", description: "Distracted driving via handheld phone usage" },
  ROAD_ACCIDENT: { label: "Road Accident", defaultSeverity: "CRITICAL", icon: "Flame", description: "Collision involving motor vehicles, pedestrians, or structures" },
  POTHOLE: { label: "Pothole", defaultSeverity: "MEDIUM", icon: "CircleDot", description: "Crater or structural depression in road asphalt surface" },
  DAMAGED_ROAD: { label: "Damaged Road", defaultSeverity: "LOW", icon: "Construction", description: "Erosion, surface cracks, or gravel disintegration" },
  ROAD_BLOCKAGE: { label: "Road Blockage", defaultSeverity: "HIGH", icon: "ShieldAlert", description: "Fallen tree, boulder, construction barrier occluding lanes" },
  WATERLOGGING: { label: "Waterlogging", defaultSeverity: "HIGH", icon: "Droplets", description: "Severe rainwater flooding making road impassable" },
  VEHICLE_BREAKDOWN: { label: "Vehicle Breakdown", defaultSeverity: "MEDIUM", icon: "Wrench", description: "Stalled or immobilized car/bus blocking active carriage" },
  VEHICLE_FIRE: { label: "Vehicle Fire", defaultSeverity: "CRITICAL", icon: "Flame", description: "Active vehicle engine fire or thermal runaway hazard" },
  DAMAGED_TRAFFIC_SIGNAL: { label: "Damaged Traffic Signal", defaultSeverity: "MEDIUM", icon: "TrafficCone", description: "Flickering, blank, damaged or conflicted signal head" },
  OTHER_HAZARD: { label: "Other Hazard", defaultSeverity: "LOW", icon: "AlertCircle", description: "Miscellaneous dangerous road condition" }
};

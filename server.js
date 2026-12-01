/**
 * RoadPulse AI - Local Backend Server
 * Replicates AWS Serverless Microservices:
 * - Amazon API Gateway (HTTP REST router)
 * - AWS Lambda (createIncident, getIncidents, updateIncident, analyzeIncident)
 * - Amazon DynamoDB (JSON database with persistence)
 * - Amazon S3 (Evidence presigned URL flow)
 * - Amazon SNS (Critical incident broadcast)
 * - Amazon CloudWatch (Structured serverless logging)
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 5000;
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'incidents.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Haversine distance in meters
function getDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Seed incidents if file doesn't exist
function initDB() {
  if (!fs.existsSync(DB_FILE)) {
    const seed = [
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
        timestamp: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
        severity: "CRITICAL",
        status: "UNDER_REVIEW",
        evidenceUrl: "https://images.unsplash.com/photo-1543465077-db45d34b88a5?auto=format&fit=crop&w=1200&q=80",
        evidenceType: "image",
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
            "Broadcast Amazon SNS priority notification to Emergency Operations Center"
          ],
          analyzedAt: new Date().toISOString(),
          modelUsed: "AWS Rekognition Vision v3.2 + Custom Road Safety Inference",
          processingTimeMs: 420
        },
        reporter: {
          type: "CITIZEN",
          name: "Rahul Verma",
          id: "CIT-8821"
        },
        duplicateCount: 1,
        duplicateIds: ["INC-1024"]
      },
      {
        id: "INC-1025",
        title: "Two-Wheeler Triple Riding Violation",
        category: "TRIPLE_RIDING",
        categoryName: "Triple Riding",
        description: "Three occupants riding without safety headgear detected approaching fast junction.",
        location: {
          latitude: 17.4385,
          longitude: 78.3842,
          address: "Madhapur Main Arterial Road, Pillar 104",
          city: "Hyderabad",
          landmark: "Opposite Metro Gate B"
        },
        timestamp: new Date(Date.now() - 14 * 60 * 1000).toISOString(),
        severity: "HIGH",
        status: "VERIFIED",
        evidenceUrl: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=80",
        evidenceType: "image",
        aiAnalysis: {
          detectedIncident: "TRIPLE RIDING",
          category: "TRIPLE_RIDING",
          confidence: 97.8,
          severity: "HIGH",
          detectedObjects: [
            { name: "Motorcycle", confidence: 99.1, category: "Vehicle" },
            { name: "3 Occupants", confidence: 97.8, category: "Persons" }
          ],
          boundingBoxes: [
            { left: 30, top: 18, width: 36, height: 28, label: "Missing Helmets (98%)", confidence: 98 },
            { left: 24, top: 38, width: 50, height: 50, label: "Triple Occupancy (98%)", confidence: 98 }
          ],
          riskScore: 82,
          recommendations: [
            "Automated e-challan generation to vehicle registration",
            "Broadcast alert to next traffic intersection"
          ],
          analyzedAt: new Date().toISOString(),
          modelUsed: "AWS Rekognition Vision v3.2",
          processingTimeMs: 310
        },
        reporter: {
          type: "IOT_CAMERA",
          name: "CCTV-TRAFFIC-CAM-09",
          id: "CAM-4902"
        },
        duplicateCount: 1,
        duplicateIds: ["INC-1025"]
      }
    ];
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf-8');
  }
}

initDB();

function getIncidents() {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveIncidents(incidents) {
  fs.writeFileSync(DB_FILE, JSON.stringify(incidents, null, 2), 'utf-8');
}

// Log CloudWatch format to stdout
function logCloudWatch(service, level, message, requestId = `req-${Date.now()}`) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] [AWS::${service}] [${level}] (Request: ${requestId}) ${message}`);
}

// Body parser helper
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

// HTTP Server
const server = http.createServer(async (req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  // JSON helper
  const sendJson = (status, data) => {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
  };

  logCloudWatch('API_GATEWAY', 'INFO', `${method} ${pathname}`);

  try {
    // 1. Health check
    if (pathname === '/v1/health' && method === 'GET') {
      return sendJson(200, {
        status: "healthy",
        server: "RoadPulse AI Serverless Backend (Node.js Emulation)",
        awsServices: ["Amazon API Gateway", "AWS Lambda", "Amazon DynamoDB", "Amazon S3", "Amazon SNS", "Amazon CloudWatch"],
        timestamp: new Date().toISOString()
      });
    }

    // 2. GET /v1/incidents -> Fetch all incidents
    if (pathname === '/v1/incidents' && method === 'GET') {
      const incidents = getIncidents();
      logCloudWatch('DYNAMODB', 'INFO', `ScanCommand executed on Table: RoadSafety-Incidents-Prod (${incidents.length} items)`);
      return sendJson(200, incidents);
    }

    // 3. GET /v1/incidents/:id -> Single incident
    const incidentMatch = pathname.match(/^\/v1\/incidents\/([a-zA-Z0-9_-]+)$/);
    if (incidentMatch && method === 'GET') {
      const id = incidentMatch[1];
      const incidents = getIncidents();
      const inc = incidents.find(i => i.id === id);
      if (!inc) {
        logCloudWatch('DYNAMODB', 'WARN', `GetItem failed: Incident ${id} not found`);
        return sendJson(404, { message: `Incident ${id} not found` });
      }
      return sendJson(200, inc);
    }

    // 4. POST /v1/incidents -> Create Incident with AI & Duplicate Clustering
    if (pathname === '/v1/incidents' && method === 'POST') {
      const body = await parseBody(req);
      const { category, description, location, evidenceUrl, reporterName, reporterType } = body;

      if (!category || !location || !location.latitude || !location.longitude) {
        return sendJson(400, { message: "Missing required fields: category, location." });
      }

      const incidents = getIncidents();
      const incidentId = `INC-${Math.floor(1000 + Math.random() * 9000)}`;
      const nowIso = new Date().toISOString();

      // Severity determination
      let severity = "MEDIUM";
      if (["ROAD_ACCIDENT", "VEHICLE_FIRE"].includes(category)) {
        severity = "CRITICAL";
      } else if (["NO_HELMET", "TRIPLE_RIDING", "WRONG_WAY_DRIVING", "WATERLOGGING", "ROAD_BLOCKAGE"].includes(category)) {
        severity = "HIGH";
      } else if (["DAMAGED_ROAD", "OTHER_HAZARD"].includes(category)) {
        severity = "LOW";
      }

      // Simulated Rekognition AI inference
      const confidence = parseFloat((92.0 + Math.random() * 6.5).toFixed(1));
      const aiAnalysis = {
        detectedIncident: category.replace(/_/g, ' ').toUpperCase(),
        category,
        confidence,
        severity,
        detectedObjects: [
          { name: category.replace(/_/g, ' '), confidence, category: "Hazard" },
          { name: "Traffic Environment", confidence: 96.5, category: "Infrastructure" }
        ],
        boundingBoxes: [
          { left: 22, top: 20, width: 52, height: 50, label: `${category.replace(/_/g, ' ')} (${confidence}%)`, confidence }
        ],
        riskScore: severity === 'CRITICAL' ? 95 : severity === 'HIGH' ? 82 : severity === 'MEDIUM' ? 60 : 35,
        recommendations: [
          "Automatic verification by Smart City AI Engine",
          "Queued for Authority Field Clearance"
        ],
        analyzedAt: nowIso,
        modelUsed: "Amazon Rekognition Computer Vision v3.2",
        processingTimeMs: Math.floor(250 + Math.random() * 200)
      };

      logCloudWatch('REKOGNITION', 'INFO', `DetectLabels & CustomVision analyzed evidence: ${category} (${confidence}% confidence)`);

      // Duplicate detection via Haversine
      let isDuplicate = false;
      let masterIncident = null;

      for (const existing of incidents) {
        if (existing.category === category && existing.status !== 'RESOLVED') {
          const dist = getDistanceMeters(
            location.latitude,
            location.longitude,
            existing.location.latitude,
            existing.location.longitude
          );
          if (dist <= 150) {
            isDuplicate = true;
            masterIncident = existing;
            break;
          }
        }
      }

      const newRecord = {
        id: incidentId,
        category,
        categoryName: category.replace(/_/g, ' '),
        title: `${category.replace(/_/g, ' ')} at ${location.address || 'Reported Location'}`,
        description: description || "Citizen reported road hazard",
        location,
        severity,
        status: "UNDER_REVIEW",
        evidenceUrl: evidenceUrl || "https://images.unsplash.com/photo-1543465077-db45d34b88a5?auto=format&fit=crop&w=1200&q=80",
        evidenceType: "image",
        timestamp: nowIso,
        aiAnalysis,
        reporter: {
          type: reporterType || "CITIZEN",
          name: reporterName || "Aditya Sharma",
          id: `CIT-${Date.now().toString().slice(-4)}`
        },
        duplicateCount: 1,
        duplicateIds: [incidentId],
        licensePlate: `TS 0${Math.floor(7 + Math.random() * 3)} ${['EA', 'AB', 'BC', 'CD', 'EF'][Math.floor(Math.random() * 5)]} ${Math.floor(1000 + Math.random() * 8999)}`
      };

      if (isDuplicate && masterIncident) {
        masterIncident.duplicateCount = (masterIncident.duplicateCount || 1) + 1;
        masterIncident.duplicateIds = masterIncident.duplicateIds || [masterIncident.id];
        masterIncident.duplicateIds.push(incidentId);
        logCloudWatch('LAMBDA', 'WARN', `Haversine Engine: Clustered ${incidentId} into Master Incident #${masterIncident.id}`);
      }

      incidents.unshift(newRecord);
      saveIncidents(incidents);

      logCloudWatch('DYNAMODB', 'INFO', `PutCommand successfully written Incident ${incidentId} to DynamoDB`);

      // SNS Notification for Critical Hazards
      if (severity === 'CRITICAL') {
        logCloudWatch('SNS', 'WARN', `EMERGENCY BROADCAST -> Topic: RoadSafety-Critical-Alerts | Incident ${incidentId} | Police & Ambulance Dispatched`);
      }

      return sendJson(201, newRecord);
    }

    // 5. PATCH /v1/incidents/:id -> Update Incident
    if (incidentMatch && method === 'PATCH') {
      const id = incidentMatch[1];
      const updates = await parseBody(req);
      const incidents = getIncidents();
      const index = incidents.findIndex(i => i.id === id);

      if (index === -1) {
        return sendJson(404, { message: `Incident ${id} not found` });
      }

      incidents[index] = {
        ...incidents[index],
        ...updates
      };

      saveIncidents(incidents);
      logCloudWatch('DYNAMODB', 'INFO', `UpdateItem successfully updated Incident ${id}`);
      return sendJson(200, incidents[index]);
    }

    // 6. POST /v1/evidence/presigned-url -> S3 Presigned URL
    if (pathname === '/v1/evidence/presigned-url' && method === 'POST') {
      const body = await parseBody(req);
      const incidentId = body.incidentId || `INC-${Date.now()}`;
      const fileName = body.fileName || 'evidence.jpg';
      const s3Key = `incidents/evidence/${incidentId}-${fileName}`;
      const s3Url = `s3://roadsafety-incident-evidence-prod-apse1/${s3Key}`;
      const uploadUrl = `https://roadsafety-incident-evidence-prod-apse1.s3.ap-south-1.amazonaws.com/${s3Key}?X-Amz-Algorithm=AWS4-HMAC-SHA256`;

      logCloudWatch('S3', 'INFO', `Generated Presigned PUT URL for key: ${s3Key}`);
      return sendJson(200, {
        s3Key,
        s3Url,
        uploadUrl
      });
    }

    // 7. POST /v1/sns-alert -> SNS Broadcast
    if (pathname === '/v1/sns-alert' && method === 'POST') {
      const body = await parseBody(req);
      logCloudWatch('SNS', 'WARN', `SNS PublishCommand received for ${body.incidentId}: ${body.title}`);
      return sendJson(200, { status: "PUBLISHED", messageId: `msg-${Date.now()}` });
    }

    // 404 Fallback
    sendJson(404, { message: `Route ${method} ${pathname} not found.` });
  } catch (err) {
    logCloudWatch('LAMBDA', 'ERROR', `Internal execution failure: ${err.message}`);
    sendJson(500, { message: "Internal server error", error: err.message });
  }
});

server.listen(PORT, () => {
  console.log(`
===================================================================
🚀 RoadPulse AI - Full-Stack Local Backend Server Running
===================================================================
📡 REST API Gateway Port:  http://localhost:${PORT}/v1
🩺 Health Check:          http://localhost:${PORT}/v1/health
📋 Incident Endpoints:     GET /v1/incidents, POST /v1/incidents
📦 DynamoDB Local Ledger:  ${DB_FILE}
☁️ AWS Cloud Emulation:   S3 Presigned, Rekognition AI, SNS, CloudWatch
===================================================================
`);
});

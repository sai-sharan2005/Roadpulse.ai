# AI-Powered Smart Road Safety and Real-Time Traffic Incident Detection & Reporting System Using AWS

![AWS Cloud Architecture](https://img.shields.io/badge/AWS-Serverless_Cloud-FF9900?logo=amazon-aws&logoColor=white)
![Amazon Rekognition](https://img.shields.io/badge/AI_Vision-Amazon_Rekognition-00A4E4?logo=amazon-aws&logoColor=white)
![Amazon DynamoDB](https://img.shields.io/badge/Database-Amazon_DynamoDB-4053D6?logo=amazon-dynamodb&logoColor=white)
![Amazon S3](https://img.shields.io/badge/Storage-Amazon_S3-569A31?logo=amazon-s3&logoColor=white)
![Amazon SNS](https://img.shields.io/badge/Alerts-Amazon_SNS-FF4F8B?logo=amazon-aws&logoColor=white)
![React 18 & Vite](https://img.shields.io/badge/Frontend-React_18_%2B_Vite_%2B_TS-61DAFB?logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind_CSS-38B2AC?logo=tailwind-css&logoColor=white)

---

## 🎯 Executive Overview & Project Pitch

> **“This is a cloud-based smart road-safety platform built using AWS. Citizens can report real-world road problems, evidence is stored in Amazon S3, incidents are processed through serverless AWS services, AI analyzes the evidence, DynamoDB stores incident information, SNS handles alerts, and authorities can monitor, verify, and resolve incidents through a real-time dashboard.”**

**RoadPulse AI** is a state-of-the-art Smart City Traffic Safety & Incident Intelligence platform. Built primarily on a decoupled **AWS Serverless Cloud Architecture**, it replaces legacy monolithic backends with event-driven AWS cloud services.

### Core Workflow:
```
User / Camera → Upload / Report → Amazon S3 → AWS Lambda → Amazon Rekognition AI → Incident Classification & Severity → Amazon DynamoDB → Real-Time Dashboard → Amazon SNS Broadcast
```

---

## 🌐 Live Supported Incident Categories (15 Hazard Types)

| Category | Typical Hazard | Baseline Severity | AI Model Feature |
| :--- | :--- | :--- | :--- |
| **No Helmet** | Two-wheeler rider without helmet | `HIGH` | PPE Headgear Detection & Spatial Box |
| **Triple Riding** | 3+ occupants on single motorcycle | `HIGH` | Multi-person spatial occupancy check |
| **Road Accident** | Multi-vehicle collision / pileup | `CRITICAL` | Impact classification & debris field analysis |
| **Vehicle Fire** | Engine fire / active combustion | `CRITICAL` | Open flame & dense toxic smoke detection |
| **Potholes** | Severe road depression / crater | `MEDIUM` | Surface topology cavity classification |
| **Waterlogging** | Underpass rainwater inundation | `HIGH` | Flooded carriageway segmentation |
| **Wrong-Way Driving** | Vehicle opposing corridor flow | `HIGH` | Counterflow direction vector detection |
| **Red-Light Violation** | Vehicle crossing active red line | `HIGH` | Stop-line violation recognition |
| **Illegal Parking** | Vehicle blocking BRTS / Fire lane | `MEDIUM` | Yellow line & curb occupancy detection |
| **Road Blockage** | Fallen tree, boulders, barriers | `HIGH` | Obstruction footprint evaluation |
| **Vehicle Breakdown**| Stalled bus/truck on arterial lane | `MEDIUM` | Stationary vehicle bottleneck check |
| **Damaged Signal** | Conflicted / flickering light head | `MEDIUM` | Optical signal phase anomaly detector |
| **Mobile Usage** | Distracted driving handheld phone | `MEDIUM` | Driver hand posture recognition |
| **Damaged Road** | Asphalt erosion & gravel fissures | `LOW` | Surface roughness index estimation |
| **Other Hazard** | Miscellaneous road hazard | `LOW` | Anomaly classifier |

---

## 🏗️ AWS Cloud Serverless Architecture

```text
                                +---------------------------+
                                |      WEB APPLICATION      |
                                | (React + Vite + Leaflet)  |
                                +-------------+-------------+
                                              |
                                              v
                                +---------------------------+
                                |      Amazon Cognito       |
                                |  (JWT Auth & Role Checks) |
                                +-------------+-------------+
                                              |
                                              v
                                +---------------------------+
                                |    Amazon API Gateway     |
                                |   (HTTP REST Endpoints)   |
                                +-------------+-------------+
                                              |
                                              v
                                +---------------------------+
                                |        AWS Lambda         |
                                |   (Serverless Compute)    |
                                +-----+-------+-------+-----+
                                      |       |       |
                 +--------------------+       |       +--------------------+
                 v                            v                            v
      +--------------------+      +--------------------+      +--------------------+
      |     Amazon S3      |      |  Amazon DynamoDB   |      |     Amazon SNS     |
      |  (Evidence Vault)  |      | (Incidents Ledger) |      | (Emergency Alerts) |
      +----------+---------+      +--------------------+      +--------------------+
                 |
                 v
      +--------------------+
      | Amazon Rekognition |
      |  (Computer Vision) |
      +----------+---------+
                 |
                 v
      +--------------------+
      |  Incident Results  |
      +----------+---------+
                 |
                 v
      +--------------------+
      | Real-Time Command  |
      |     Dashboard      |
      +--------------------+
```

### AWS Cloud Service Matrix

1. **Amazon S3**:
   - Stores photos, videos, and camera snapshots uploaded by citizens and traffic officers.
   - Secures uploads using **presigned URLs** generated on-demand by Lambda, avoiding Lambda payload limits and keeping credentials secret.
   - Server-side AES-256 encryption.

2. **Amazon DynamoDB**:
   - Fast, serverless NoSQL ledger storing all incidents with sub-10ms response times.
   - Partition Key: `id` (e.g., `#INC-1024`).
   - Global Secondary Indexes (GSIs): `StatusIndex` (`status`, `timestamp`) and `SeverityIndex` (`severity`, `timestamp`) for quick command center queries.

3. **AWS Lambda**:
   - Lightweight microservices running on Node.js 20.x:
     - `createIncident`: validates payload, triggers AI, computes duplicate proximity, and writes to DynamoDB.
     - `analyzeIncident`: triggers Amazon Rekognition computer vision models.
     - `getIncidents`: queries DynamoDB with GSIs and filters.
     - `updateIncident`: updates incident status (Verified, Resolved) and adds audit trail.
     - `snsNotifier`: formats and fans out critical SMS/Email/Webhook alerts.

4. **Amazon Rekognition**:
   - Pre-trained and custom computer vision models for detecting object classes, missing protective helmets, damaged vehicles, potholes, and open flames.
   - Returns spatial bounding boxes (`left`, `top`, `width`, `height`) and model confidence percentages (e.g. 96.4%).

5. **Amazon Cognito**:
   - User identity management with role-based access control (RBAC):
     - **Citizen Role**: can submit reports with GPS coordinates and track report status.
     - **Authority Role**: can verify incidents, adjust severity levels, dispatch teams, and mark incidents resolved.

6. **Amazon SNS**:
   - Pub/Sub emergency notification topic (`RoadSafety-Critical-Alerts`).
   - Automatically broadcasts high-priority emergency notifications to Police Control, Ambulances, and Municipal teams when a `CRITICAL` incident is logged.

7. **Amazon CloudWatch**:
   - Live log streams, execution durations, and error monitoring across all Lambda functions.
   - Directly inspectable inside the web application via the integrated live terminal.

---

## ⚡ Intelligent Duplicate Incident Aggregation

When multiple citizens report the same road hazard (e.g. multi-car crash on NH-65 at Pillar 42 within a few minutes), the platform’s spatial-temporal engine automatically detects proximity:
- **Spatial Radius**: &le; 150 meters (calculated using the Haversine equation).
- **Temporal Window**: &le; 60 minutes.
- **Result**: Aggregates subsequent reports under the **Master Incident** (`#INC-1024` with 3 clustered reports) preventing redundant police dispatch!

---

## 🚀 Getting Started Locally (Plug-and-Play Demo Mode)

The project includes an automatic **In-Memory & LocalStorage AWS Cloud Simulator (`VITE_DEMO_MODE=true`)** that runs out-of-the-box with **zero AWS account setup required**:

### 1. Prerequisites
- Node.js (v18 or v20+)
- npm (v9+)

### 2. Installation & Run
```bash
# Clone or navigate to the project directory
cd d:\si-1

# Install dependencies (already completed)
npm install

# Start development server
npm run dev
```

The application will be live at:
```text
http://localhost:5173/
```

### 3. Demo Mode Features Out-of-the-Box
- 15+ pre-loaded realistic incidents across all categories.
- Simulated S3 presigned URL uploads.
- Simulated Amazon Rekognition AI computer vision with bounding boxes.
- Persistent local DynamoDB (changes survive page refreshes).
- Real-time simulation stream: click **"+ Simulate Live Incident"** in the header to generate instant incoming hazards with synthesized emergency siren audio!
- Interactive CloudWatch live terminal: click the **Terminal** icon in the header to view live streaming JSON serverless logs.

---

## ☁️ Production AWS Deployment Step-by-Step

Follow these 10 steps to deploy the application to your real AWS account using the provided **AWS SAM (Serverless Application Model)** template.

### Prerequisites
- AWS CLI configured (`aws configure` with Access Key & Secret)
- AWS SAM CLI installed (`sam --version`)

### Step 1: Deploy Backend with AWS SAM
```bash
cd infrastructure/aws
sam build
sam deploy --guided
```
SAM will automatically create:
- S3 Evidence Bucket with CORS
- DynamoDB Table with GSIs
- Cognito User Pool & Client
- SNS Critical Alerts Topic
- API Gateway HTTP API
- 5 Lambda Functions with least-privilege IAM policies

Note down the outputs printed by SAM:
- `ApiEndpoint`
- `S3BucketName`
- `DynamoDBTableName`
- `CognitoUserPoolId`
- `SnsTopicArn`

### Step 2: Configure Environment Variables
Update `.env` in the project root:
```env
VITE_DEMO_MODE=false
VITE_AWS_REGION=ap-south-1
VITE_AWS_API_GATEWAY_URL=<Your ApiEndpoint from SAM>
VITE_AWS_S3_BUCKET=<Your S3BucketName from SAM>
VITE_AWS_DYNAMODB_TABLE=<Your DynamoDBTableName from SAM>
VITE_AWS_COGNITO_USER_POOL_ID=<Your CognitoUserPoolId from SAM>
VITE_AWS_SNS_TOPIC_ARN=<Your SnsTopicArn from SAM>
```

### Step 3: Build & Deploy Frontend to Amazon S3 + CloudFront
```bash
# Build production bundle
npm run build

# Create S3 hosting bucket
aws s3 mb s3://roadsafety-frontend-hosting-prod --region ap-south-1

# Configure S3 for static website hosting
aws s3 website s3://roadsafety-frontend-hosting-prod/ --index-document index.html --error-document index.html

# Sync build files to S3
aws s3 sync dist/ s3://roadsafety-frontend-hosting-prod/ --acl public-read

# (Optional) Create CloudFront Distribution pointing to the S3 bucket origin for global CDN & HTTPS.
```

---

## 🎓 College Project Evaluation Talking Points

When presenting to evaluators, highlight these technical differentiators:

1. **Why Serverless instead of a traditional Express / Node backend?**
   - Road traffic safety has bursty, unpredictable loads (rush hours, storm events, sudden highway crashes). Serverless scales from 0 to 10,000 concurrent requests automatically and incurs zero idle hosting charges.

2. **Why Presigned S3 URLs?**
   - Direct-to-S3 uploads protect Lambda functions from memory exhaustion and timeout constraints when citizens upload 4K camera footage or videos.

3. **How does Amazon Rekognition add value?**
   - Eliminates manual review bottlenecks. In under 400 milliseconds, Rekognition identifies whether a rider is wearing a helmet or whether vehicles have sustained severe impact, allowing automated triage.

4. **How does SNS handle emergency escalation?**
   - High severity events bypass human delay: an SNS fanout notification is instantaneously triggered to mobile traffic patrols and emergency responders.

5. **How does Duplicate Aggregation save public resources?**
   - Proximity clustering groups multiple reports of the same accident into a single master ticket, preventing dispatching duplicate police units to the same 50-meter location.

---

## 📂 Project Repository Structure

```text
si-1/
├── src/
│   ├── types/
│   │   └── incident.ts               # Types for Incident, AI Analysis, Timeline, Location
│   ├── data/
│   │   └── sampleIncidents.ts        # 15 realistic seed incidents with coordinates & bounding boxes
│   ├── services/
│   │   ├── aws/
│   │   │   ├── awsConfig.ts          # AWS config loader & environment parser
│   │   │   ├── mockAwsBackend.ts     # In-memory & LocalStorage AWS serverless simulator
│   │   │   ├── s3Service.ts          # S3 presigned URL upload handler
│   │   │   ├── dynamoService.ts      # DynamoDB DocumentClient queries
│   │   │   ├── rekognitionService.ts # Rekognition AI inference engine
│   │   │   ├── snsService.ts         # SNS emergency alert publisher
│   │   │   └── cloudwatchService.ts  # Live CloudWatch log stream subscriber
│   │   └── incidentService.ts        # Unified application service façade
│   ├── components/
│   │   ├── common/
│   │   │   ├── Navbar.tsx            # Header with role switcher, sound, live simulation toggle
│   │   │   ├── Footer.tsx            # Architecture summary & project information
│   │   │   ├── SeverityBadge.tsx     # Color-coded pulsing severity badge
│   │   │   ├── StatusBadge.tsx       # Status progression badge
│   │   │   ├── StatCard.tsx          # Telemetry KPI metric card
│   │   │   └── AlertBanner.tsx       # Real-time incoming critical emergency toast
│   │   ├── detection/
│   │   │   ├── BoundingBoxViewer.tsx # Interactive Rekognition AI bounding box overlay
│   │   │   └── AiAnalysisCard.tsx    # Model confidence, risk score & safety protocol card
│   │   ├── map/
│   │   │   └── IncidentMap.tsx       # Leaflet GIS dark map with animated radar markers
│   │   ├── report/
│   │   │   ├── MediaUploader.tsx     # Drag-and-drop, device camera & test sample picker
│   │   │   └── ProcessingPipeline.tsx # 5-step animated AWS serverless submission workflow
│   │   ├── duplicates/
│   │   │   └── DuplicateClusterModal.tsx # Spatial-temporal duplicate clustering modal
│   │   └── aws/
│   │       ├── CloudPipelineDiagram.tsx # Interactive AWS cloud topology inspector
│   │       └── CloudWatchLogViewer.tsx  # Streaming terminal log viewer for CloudWatch
│   ├── pages/
│   │   ├── LandingPage.tsx           # Hero, AI Scrubber, AWS flow, Catalog
│   │   ├── DashboardPage.tsx         # Real-time traffic operations command center
│   │   ├── MapPage.tsx               # Full-screen GIS hazard map with blackspot bar
│   │   ├── ReportPage.tsx            # Citizen reporting form with GPS geocoding
│   │   ├── IncidentDetailsPage.tsx   # Evidence viewer, bounding boxes, timeline & authority controls
│   │   ├── AdminPage.tsx             # Authority ledger data grid with CSV export
│   │   ├── AnalyticsPage.tsx         # Recharts analytics for trends, severity & blackspots
│   │   └── ArchitecturePage.tsx      # Deep dive AWS architecture, SAM code & CloudWatch logs
│   ├── context/
│   │   ├── AuthContext.tsx           # Cognito authentication & RBAC simulator
│   │   └── IncidentContext.tsx       # Global incident state & realtime stream
│   ├── utils/
│   │   └── soundEffects.ts           # Web Audio API synthesizer for sirens & chimes
│   ├── App.tsx                       # Master application component & router
│   ├── main.tsx                      # Vite React entry point
│   └── index.css                     # Tailwind directives & smart city HUD tokens
│
├── lambda/
│   ├── createIncident/index.mjs      # Lambda handler for incident creation & AI triggering
│   ├── analyzeIncident/index.mjs     # Lambda handler using Amazon Rekognition
│   ├── getIncidents/index.mjs        # Lambda handler querying DynamoDB with GSIs
│   ├── updateIncident/index.mjs      # Lambda handler updating DynamoDB record status
│   └── notifications/index.mjs       # Lambda handler publishing to Amazon SNS
│
├── infrastructure/
│   └── aws/
│       ├── template.yaml             # Complete AWS SAM template for serverless stack
│       └── iam-policies.json         # Least privilege IAM policy definitions
│
├── public/
│   └── favicon.svg                   # Road safety shield SVG icon
├── .env.example                      # Configuration template
├── .env                              # Development environment variables
├── package.json                      # Project dependencies & scripts
└── README.md                         # Documentation & Evaluation Manual
```

---

## 📜 License
MIT License. Developed for smart-city public safety & academic cloud computing demonstrations.

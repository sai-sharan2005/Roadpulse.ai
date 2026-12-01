import React, { useState } from 'react';
import { CloudPipelineDiagram } from '../components/aws/CloudPipelineDiagram';
import { CloudWatchLogViewer } from '../components/aws/CloudWatchLogViewer';
import { awsConfig } from '../services/aws/awsConfig';
import { 
  Cloud, 
  CheckCircle2, 
  ShieldCheck
} from 'lucide-react';

export const ArchitecturePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'TOPOLOGY' | 'LOGS' | 'SAM_CODE' | 'METRICS'>('TOPOLOGY');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Cloud className="w-5 h-5 text-aws-orange" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-aws-orange">
              AWS Cloud Infrastructure & Serverless Blueprint
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
            Serverless Cloud Architecture & Infrastructure
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Decoupled event-driven system leveraging Amazon S3, Lambda, Rekognition, DynamoDB, SNS, and Cognito.
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-white/10 text-xs font-mono">
          <button
            onClick={() => setActiveTab('TOPOLOGY')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              activeTab === 'TOPOLOGY' ? 'bg-aws-orange text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Topology Map
          </button>
          <button
            onClick={() => setActiveTab('LOGS')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              activeTab === 'LOGS' ? 'bg-aws-orange text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            CloudWatch Logs
          </button>
          <button
            onClick={() => setActiveTab('SAM_CODE')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              activeTab === 'SAM_CODE' ? 'bg-aws-orange text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            SAM Template (IaC)
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {activeTab === 'TOPOLOGY' && (
        <div className="space-y-8">
          <CloudPipelineDiagram />

          {/* Service Registry Table */}
          <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4 font-mono">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              AWS Resource Registry & Configurations
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div className="bg-slate-900/80 p-4 rounded-xl border border-white/5 space-y-1">
                <span className="text-slate-400 text-[10px] uppercase">Amazon S3 Bucket</span>
                <p className="text-cyan-300 font-bold break-all">{awsConfig.s3.bucketName}</p>
                <p className="text-slate-400 text-[11px] font-sans">AES-256 Server-Side Encryption, Presigned URLs</p>
              </div>

              <div className="bg-slate-900/80 p-4 rounded-xl border border-white/5 space-y-1">
                <span className="text-slate-400 text-[10px] uppercase">Amazon DynamoDB Table</span>
                <p className="text-cyan-300 font-bold break-all">{awsConfig.dynamoDB.tableName}</p>
                <p className="text-slate-400 text-[11px] font-sans">PK: id (String), GSI: StatusIndex, SeverityIndex</p>
              </div>

              <div className="bg-slate-900/80 p-4 rounded-xl border border-white/5 space-y-1">
                <span className="text-slate-400 text-[10px] uppercase">Amazon Cognito User Pool</span>
                <p className="text-cyan-300 font-bold break-all">{awsConfig.cognito.userPoolId}</p>
                <p className="text-slate-400 text-[11px] font-sans">Roles: Citizen (submit), Authority (verify/resolve)</p>
              </div>

              <div className="bg-slate-900/80 p-4 rounded-xl border border-white/5 space-y-1">
                <span className="text-slate-400 text-[10px] uppercase">Amazon Rekognition</span>
                <p className="text-cyan-300 font-bold break-all">DetectLabels & PPE Vision</p>
                <p className="text-slate-400 text-[11px] font-sans">Confidence Threshold: 75.0%, Bounding Boxes</p>
              </div>

              <div className="bg-slate-900/80 p-4 rounded-xl border border-white/5 space-y-1">
                <span className="text-slate-400 text-[10px] uppercase">Amazon SNS Topic</span>
                <p className="text-cyan-300 font-bold break-all">RoadSafety-Critical-Alerts</p>
                <p className="text-slate-400 text-[11px] font-sans">Subscribers: Police Command, Ambulance dispatch</p>
              </div>

              <div className="bg-slate-900/80 p-4 rounded-xl border border-white/5 space-y-1">
                <span className="text-slate-400 text-[10px] uppercase">API Gateway</span>
                <p className="text-cyan-300 font-bold break-all">RoadSafety-HTTP-API-v1</p>
                <p className="text-slate-400 text-[11px] font-sans">CORS Enabled, Cognito JWT Authorizer</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'LOGS' && (
        <div className="space-y-4">
          <div className="text-xs text-slate-400 font-mono flex items-center justify-between">
            <span>Streaming Live CloudWatch Log Group: /aws/lambda/RoadSafetyIncidentHandlers</span>
            <span className="text-emerald-400">● Live Connection Active</span>
          </div>
          <CloudWatchLogViewer />
        </div>
      )}

      {activeTab === 'SAM_CODE' && (
        <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4 font-mono">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                AWS SAM (Serverless Application Model) Template
              </h3>
              <p className="text-xs text-slate-400 font-sans mt-0.5">
                Declarative Infrastructure as Code file in <code>infrastructure/aws/template.yaml</code>
              </p>
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-white/10 overflow-x-auto max-h-[500px] text-xs text-slate-300 leading-relaxed">
            <pre>
{`AWSTemplateFormatVersion: '2010-09-09'
Transform: AWS::Serverless-2016-10-31
Description: AI-Powered Smart Road Safety Incident System (AWS Serverless Stack)

Globals:
  Function:
    Timeout: 30
    MemorySize: 512
    Runtime: nodejs20.x
    Environment:
      Variables:
        TABLE_NAME: !Ref IncidentsTable
        BUCKET_NAME: !Ref EvidenceBucket
        SNS_TOPIC_ARN: !Ref CriticalAlertsTopic
        AWS_NODEJS_CONNECTION_REUSE_ENABLED: '1'

Resources:
  # 1. DynamoDB Table for Incidents
  IncidentsTable:
    Type: AWS::DynamoDB::Table
    Properties:
      TableName: RoadSafety-Incidents-Prod
      BillingMode: PAY_PER_REQUEST
      AttributeDefinitions:
        - AttributeName: id
          AttributeType: S
        - AttributeName: status
          AttributeType: S
        - AttributeName: timestamp
          AttributeType: S
      KeySchema:
        - AttributeName: id
          KeyType: HASH
      GlobalSecondaryIndexes:
        - IndexName: StatusIndex
          KeySchema:
            - AttributeName: status
              KeyType: HASH
            - AttributeName: timestamp
              KeyType: RANGE
          Projection:
            ProjectionType: ALL

  # 2. S3 Bucket for Media Evidence
  EvidenceBucket:
    Type: AWS::S3::Bucket
    Properties:
      BucketName: !Sub "roadsafety-evidence-\${AWS::AccountId}-\${AWS::Region}"
      CorsConfiguration:
        CorsRules:
          - AllowedHeaders: ['*']
            AllowedMethods: [GET, PUT, POST]
            AllowedOrigins: ['*']
            MaxAge: 3600

  # 3. Amazon SNS Topic for Emergency Alerts
  CriticalAlertsTopic:
    Type: AWS::SNS::Topic
    Properties:
      TopicName: RoadSafety-Critical-Alerts
      DisplayName: Smart Road Safety Emergency Hub

  # 4. Lambda: Create Incident & AI Analysis
  CreateIncidentFunction:
    Type: AWS::Serverless::Function
    Properties:
      CodeUri: lambda/createIncident/
      Handler: index.handler
      Policies:
        - DynamoDBCrudPolicy:
            TableName: !Ref IncidentsTable
        - S3CrudPolicy:
            BucketName: !Ref EvidenceBucket
        - SNSPublishMessagePolicy:
            TopicName: !GetAtt CriticalAlertsTopic.TopicName
        - Statement:
            - Effect: Allow
              Action:
                - rekognition:DetectLabels
                - rekognition:DetectProtectiveEquipment
              Resource: "*"`}
            </pre>
          </div>
        </div>
      )}

      {/* College Project Talking Points Card */}
      <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20 bg-slate-900/60 relative overflow-hidden">
        <div className="flex items-center gap-2 mb-2">
          <ShieldCheck className="w-5 h-5 text-cyan-400" />
          <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
            Key Architecture Points for College Project Evaluation
          </h3>
        </div>

        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300 font-sans leading-relaxed pt-2">
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <span><strong>True Serverless Backend:</strong> No Express/Flask monolith. API Gateway routes requests directly to Lambda microservices.</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <span><strong>Secure S3 Presigned Uploads:</strong> Large media files bypass Lambda compute limits, uploading directly to S3 with temporal signatures.</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <span><strong>AI-Driven Incident Triage:</strong> Amazon Rekognition analyzes safety gear (no helmet, PPE) and collision objects with spatial bounding boxes.</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <span><strong>Instant Emergency Fanout:</strong> High-priority incidents trigger Amazon SNS broadcasts to traffic police and trauma ambulances.</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <span><strong>Intelligent Duplicate Aggregation:</strong> Spatial clustering engine links duplicate reports within 150m and merges under a single Master Incident.</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <span><strong>Dual Demo & AWS Mode:</strong> Fully runnable without active AWS billing credentials via in-memory serverless simulation.</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

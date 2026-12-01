import { Incident, IncidentCategory, IncidentStatus, SeverityLevel } from '../types/incident';
import { dynamoService } from './aws/dynamoService';
import { mockAwsBackend } from './aws/mockAwsBackend';
import { awsConfig } from './aws/awsConfig';
import { s3Service } from './aws/s3Service';
import { CATEGORY_METADATA } from '../data/sampleIncidents';

export const incidentService = {
  async getAllIncidents(): Promise<Incident[]> {
    return dynamoService.getIncidents();
  },

  async getIncident(id: string): Promise<Incident | undefined> {
    return dynamoService.getIncidentById(id);
  },

  async reportIncident(data: {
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
    if (!awsConfig.isDemoMode) {
      try {
        let finalEvidenceUrl = data.evidenceUrl || '';
        if (data.evidenceFile) {
          const s3Res = await s3Service.uploadEvidence(data.evidenceFile, `INC-${Date.now()}`);
          finalEvidenceUrl = s3Res.previewUrl || s3Res.s3Url;
        }

        const res = await fetch(`${awsConfig.apiGateway.endpointUrl}/incidents`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            category: data.category,
            description: data.description,
            location: data.location,
            evidenceUrl: finalEvidenceUrl,
            reporterName: data.reporterName,
            reporterType: data.reporterType
          })
        });

        if (res.ok) {
          return await res.json();
        }
      } catch (err) {
        console.warn("Live API reportIncident failed, falling back to simulated engine", err);
      }
    }
    return mockAwsBackend.createIncident(data);
  },

  async updateStatus(id: string, status: IncidentStatus, comment?: string, authorityName?: string): Promise<Incident> {
    return dynamoService.updateIncident(id, { status, comment, authorityName });
  },

  async updateSeverity(id: string, severity: SeverityLevel, comment?: string): Promise<Incident> {
    return dynamoService.updateIncident(id, { severity, comment });
  },

  async verifyIncident(id: string, authorityName: string): Promise<Incident> {
    return dynamoService.updateIncident(id, {
      status: 'VERIFIED',
      comment: `Verified by Authority Officer ${authorityName}`,
      authorityName
    });
  },

  async resolveIncident(id: string, resolutionNotes: string, authorityName: string): Promise<Incident> {
    return dynamoService.updateIncident(id, {
      status: 'RESOLVED',
      notes: resolutionNotes,
      comment: `Incident resolved: ${resolutionNotes}`,
      authorityName
    });
  },

  resetDemoData() {
    mockAwsBackend.resetData();
  },

  /**
   * Generates a realistic incoming incident for live demo presentation
   */
  async simulateIncomingIncident(): Promise<Incident> {
    const categories: IncidentCategory[] = [
      'ROAD_ACCIDENT',
      'NO_HELMET',
      'POTHOLE',
      'WATERLOGGING',
      'VEHICLE_FIRE',
      'WRONG_WAY_DRIVING',
      'ILLEGAL_PARKING',
      'TRIPLE_RIDING'
    ];
    const cat = categories[Math.floor(Math.random() * categories.length)];
    const meta = CATEGORY_METADATA[cat];

    const hydSpots = [
      { address: "Outer Ring Road (ORR) Mile 38", lat: 17.3980, lng: 78.3410 },
      { address: "Kondapur Botanical Garden Road", lat: 17.4600, lng: 78.3620 },
      { address: "Banjara Hills Rd No. 12", lat: 17.4120, lng: 78.4380 },
      { address: "Secunderabad Station Flyover", lat: 17.4330, lng: 78.5020 },
      { address: "Charminar Heritage Traffic Zone", lat: 17.3616, lng: 78.4747 },
      { address: "Gachibowli Stadium Junction", lat: 17.4470, lng: 78.3580 }
    ];
    const spot = hydSpots[Math.floor(Math.random() * hydSpots.length)];

    const imageSamples: Record<IncidentCategory, string> = {
      ROAD_ACCIDENT: "https://images.unsplash.com/photo-1543465077-db45d34b88a5?auto=format&fit=crop&w=1200&q=80",
      NO_HELMET: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=80",
      TRIPLE_RIDING: "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80",
      POTHOLE: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=1200&q=80",
      WATERLOGGING: "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=1200&q=80",
      VEHICLE_FIRE: "https://images.unsplash.com/photo-1527786356703-4b100091cd2c?auto=format&fit=crop&w=1200&q=80",
      WRONG_WAY_DRIVING: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
      ILLEGAL_PARKING: "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1200&q=80",
      RED_LIGHT_VIOLATION: "https://images.unsplash.com/photo-1508873696983-2df5293cb395?auto=format&fit=crop&w=1200&q=80",
      DAMAGED_ROAD: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=1200&q=80",
      ROAD_BLOCKAGE: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=1200&q=80",
      VEHICLE_BREAKDOWN: "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1200&q=80",
      DAMAGED_TRAFFIC_SIGNAL: "https://images.unsplash.com/photo-1508873696983-2df5293cb395?auto=format&fit=crop&w=1200&q=80",
      MOBILE_PHONE_USAGE: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=80",
      OTHER_HAZARD: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=1200&q=80"
    };

    return this.reportIncident({
      category: cat,
      description: `Live simulated hazard detection: ${meta.label} observed near ${spot.address}.`,
      location: {
        latitude: spot.lat + (Math.random() - 0.5) * 0.005,
        longitude: spot.lng + (Math.random() - 0.5) * 0.005,
        address: spot.address,
        city: "Hyderabad"
      },
      evidenceUrl: imageSamples[cat],
      reporterType: 'IOT_CAMERA',
      reporterName: `AI Traffic Sensor #TS-${Math.floor(100 + Math.random() * 900)}`
    });
  }
};

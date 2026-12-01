import { awsConfig } from './awsConfig';
import { mockAwsBackend } from './mockAwsBackend';
import { Incident } from '../../types/incident';

export const dynamoService = {
  /**
   * Fetch all incidents from DynamoDB table
   */
  async getIncidents(): Promise<Incident[]> {
    if (awsConfig.isDemoMode) {
      return mockAwsBackend.getIncidents();
    }

    try {
      const res = await fetch(`${awsConfig.apiGateway.endpointUrl}/incidents`);
      if (!res.ok) throw new Error("DynamoDB fetch failed");
      return await res.json();
    } catch (err) {
      console.warn("Live DynamoDB fetch failed; falling back to demo database", err);
      return mockAwsBackend.getIncidents();
    }
  },

  /**
   * Get single incident by ID
   */
  async getIncidentById(id: string): Promise<Incident | undefined> {
    if (awsConfig.isDemoMode) {
      return mockAwsBackend.getIncidentById(id);
    }

    try {
      const res = await fetch(`${awsConfig.apiGateway.endpointUrl}/incidents/${id}`);
      if (!res.ok) throw new Error(`DynamoDB fetch for ${id} failed`);
      return await res.json();
    } catch {
      return mockAwsBackend.getIncidentById(id);
    }
  },

  /**
   * Update incident status / severity in DynamoDB
   */
  async updateIncident(
    id: string,
    updates: Partial<Incident> & { authorityName?: string; comment?: string }
  ): Promise<Incident> {
    if (awsConfig.isDemoMode) {
      return mockAwsBackend.updateIncident(id, updates);
    }

    try {
      const res = await fetch(`${awsConfig.apiGateway.endpointUrl}/incidents/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (!res.ok) throw new Error("Failed to update incident in DynamoDB");
      return await res.json();
    } catch {
      return mockAwsBackend.updateIncident(id, updates);
    }
  }
};

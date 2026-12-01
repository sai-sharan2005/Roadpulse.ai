import { awsConfig } from './awsConfig';
import { mockAwsBackend } from './mockAwsBackend';
import { IncidentCategory, AIAnalysisResult } from '../../types/incident';

export const rekognitionService = {
  /**
   * Run Computer Vision Inference via AWS Rekognition
   */
  async analyzeEvidence(
    category: IncidentCategory,
    evidenceUrl: string,
    description: string
  ): Promise<AIAnalysisResult> {
    if (awsConfig.isDemoMode) {
      return mockAwsBackend.runRekognitionAI(category, evidenceUrl, description);
    }

    try {
      // In live mode, invoke API Gateway -> Lambda analyzeIncident
      const res = await fetch(`${awsConfig.apiGateway.endpointUrl}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, evidenceUrl, description })
      });

      if (!res.ok) {
        throw new Error(`Rekognition AI API returned error ${res.status}`);
      }

      return await res.json();
    } catch (err) {
      console.warn("Live Rekognition call failed, falling back to simulated inference", err);
      return mockAwsBackend.runRekognitionAI(category, evidenceUrl, description);
    }
  }
};

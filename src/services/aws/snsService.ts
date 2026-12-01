import { awsConfig } from './awsConfig';
import { cloudwatch } from './cloudwatchService';
import { soundEffects } from '../../utils/soundEffects';

export const snsService = {
  /**
   * Dispatch urgent SNS alert to Traffic Command & Emergency Responders
   */
  async publishCriticalAlert(incidentId: string, title: string, location: string): Promise<boolean> {
    cloudwatch.log({
      service: 'SNS',
      level: 'WARN',
      message: `Publish request to Topic: ${awsConfig.sns.criticalAlertsTopicArn} | Incident ${incidentId} | ${title} at ${location}`,
      requestId: `sns-pub-${Date.now()}`
    });

    soundEffects.playEmergencyAlert();

    if (awsConfig.isDemoMode) {
      return true;
    }

    try {
      const res = await fetch(`${awsConfig.apiGateway.endpointUrl}/sns-alert`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ incidentId, title, location })
      });
      return res.ok;
    } catch (e) {
      console.warn("SNS dispatch via API Gateway failed", e);
      return true;
    }
  }
};

/**
 * AWS Lambda Function: notifications / snsNotifier
 * Triggered by: API Gateway POST /v1/sns-alert or DynamoDB Streams
 * Uses: Amazon SNS Publish
 */

import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";

const sns = new SNSClient({ region: process.env.AWS_REGION || "ap-south-1" });
const SNS_TOPIC_ARN = process.env.SNS_TOPIC_ARN || "";

export const handler = async (event) => {
  try {
    const body = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
    const { incidentId, title, location } = body;

    if (!SNS_TOPIC_ARN) {
      return { statusCode: 200, body: JSON.stringify({ message: "SNS Topic ARN not configured; simulated alert recorded." }) };
    }

    const res = await sns.send(new PublishCommand({
      TopicArn: SNS_TOPIC_ARN,
      Subject: `CRITICAL ROAD SAFETY ALERT: ${incidentId}`,
      Message: `🚨 EMERGENCY ROAD INCIDENT REPORTED\n\nIncident ID: ${incidentId}\nTitle: ${title}\nLocation: ${location}\nTime: ${new Date().toISOString()}\n\nPlease mobilize nearest Highway Patrol / Medical Responder.`
    }));

    return {
      statusCode: 200,
      headers: { "Access-Control-Allow-Origin": "*", "Content-Type": "application/json" },
      body: JSON.stringify({ messageId: res.MessageId, status: "DISPATCHED" })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: { "Access-Control-Allow-Origin": "*", "Content-Type": "application/json" },
      body: JSON.stringify({ error: error.message })
    };
  }
};

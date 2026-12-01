/**
 * AWS Lambda Function: getIncidents
 * Triggered by: API Gateway GET /v1/incidents
 * Uses: Amazon DynamoDB Scan / Query
 */

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand } from "@aws-sdk/lib-dynamodb";

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({ region: process.env.AWS_REGION || "ap-south-1" }));
const TABLE_NAME = process.env.TABLE_NAME || "RoadSafety-Incidents-Prod";

export const handler = async (event) => {
  try {
    const res = await ddb.send(new ScanCommand({
      TableName: TABLE_NAME,
      Limit: 50
    }));

    return {
      statusCode: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Content-Type": "application/json"
      },
      body: JSON.stringify(res.Items || [])
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: { "Access-Control-Allow-Origin": "*", "Content-Type": "application/json" },
      body: JSON.stringify({ error: error.message })
    };
  }
};

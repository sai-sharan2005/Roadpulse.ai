/**
 * AWS Lambda Function: updateIncident
 * Triggered by: API Gateway PATCH /v1/incidents/{id}
 * Uses: Amazon DynamoDB UpdateCommand
 */

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, UpdateCommand, GetCommand } from "@aws-sdk/lib-dynamodb";

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({ region: process.env.AWS_REGION || "ap-south-1" }));
const TABLE_NAME = process.env.TABLE_NAME || "RoadSafety-Incidents-Prod";

export const handler = async (event) => {
  try {
    const id = event.pathParameters?.id;
    const body = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;

    if (!id) {
      return { statusCode: 400, body: JSON.stringify({ message: "Missing incident ID in path." }) };
    }

    const { status, severity, notes } = body;
    let updateExpression = "SET";
    const expressionAttributeValues = {};

    if (status) {
      updateExpression += " #st = :status,";
      expressionAttributeValues[":status"] = status;
    }
    if (severity) {
      updateExpression += " severity = :severity,";
      expressionAttributeValues[":severity"] = severity;
    }
    if (notes) {
      updateExpression += " notes = :notes,";
      expressionAttributeValues[":notes"] = notes;
    }

    updateExpression = updateExpression.replace(/,$/, "");

    const res = await ddb.send(new UpdateCommand({
      TableName: TABLE_NAME,
      Key: { id },
      UpdateExpression: updateExpression,
      ExpressionAttributeNames: status ? { "#st": "status" } : undefined,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: "ALL_NEW"
    }));

    return {
      statusCode: 200,
      headers: { "Access-Control-Allow-Origin": "*", "Content-Type": "application/json" },
      body: JSON.stringify(res.Attributes)
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: { "Access-Control-Allow-Origin": "*", "Content-Type": "application/json" },
      body: JSON.stringify({ error: error.message })
    };
  }
};

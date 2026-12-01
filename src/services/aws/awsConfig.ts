export interface AWSConfiguration {
  region: string;
  isDemoMode: boolean;
  s3: {
    bucketName: string;
    region: string;
    evidencePrefix: string;
  };
  dynamoDB: {
    tableName: string;
    region: string;
  };
  apiGateway: {
    endpointUrl: string;
  };
  cognito: {
    userPoolId: string;
    clientId: string;
    identityPoolId: string;
    region: string;
  };
  sns: {
    criticalAlertsTopicArn: string;
  };
  rekognition: {
    region: string;
    minConfidence: number;
  };
}

export const getAWSConfig = (): AWSConfiguration => {
  const env = import.meta.env;

  // Defaults to Demo Mode unless explicitly set to false and AWS keys provided
  const isDemo = env.VITE_DEMO_MODE !== 'false';

  return {
    region: env.VITE_AWS_REGION || 'ap-south-1',
    isDemoMode: isDemo,
    s3: {
      bucketName: env.VITE_AWS_S3_BUCKET || 'roadsafety-incident-evidence-prod-apse1',
      region: env.VITE_AWS_REGION || 'ap-south-1',
      evidencePrefix: 'incidents/evidence/'
    },
    dynamoDB: {
      tableName: env.VITE_AWS_DYNAMODB_TABLE || 'RoadSafety-Incidents-Prod',
      region: env.VITE_AWS_REGION || 'ap-south-1'
    },
    apiGateway: {
      endpointUrl: env.VITE_AWS_API_GATEWAY_URL || 'https://api.roadsafety-aws.smartcity.internal/v1'
    },
    cognito: {
      userPoolId: env.VITE_AWS_COGNITO_USER_POOL_ID || 'ap-south-1_RoadSafetyAuth',
      clientId: env.VITE_AWS_COGNITO_CLIENT_ID || '7k92m8a301kd92kfl029472',
      identityPoolId: env.VITE_AWS_COGNITO_IDENTITY_POOL_ID || 'ap-south-1:832948-2839-4829-9284-abcdef123456',
      region: env.VITE_AWS_REGION || 'ap-south-1'
    },
    sns: {
      criticalAlertsTopicArn: env.VITE_AWS_SNS_TOPIC_ARN || 'arn:aws:sns:ap-south-1:123456789012:RoadSafety-Critical-Alerts'
    },
    rekognition: {
      region: env.VITE_AWS_REGION || 'ap-south-1',
      minConfidence: 75.0
    }
  };
};

export const awsConfig = getAWSConfig();

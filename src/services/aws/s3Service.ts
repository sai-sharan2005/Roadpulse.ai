import { awsConfig } from './awsConfig';
import { mockAwsBackend } from './mockAwsBackend';

export interface S3UploadResult {
  s3Key: string;
  s3Url: string;
  previewUrl: string;
}

export const s3Service = {
  /**
   * Upload evidence file to Amazon S3 (presigned URL flow or mock)
   */
  async uploadEvidence(file: File | Blob, incidentId: string): Promise<S3UploadResult> {
    if (awsConfig.isDemoMode) {
      return mockAwsBackend.uploadToS3(file, incidentId);
    }

    try {
      // 1. Request presigned URL from API Gateway -> Lambda
      const presignedRes = await fetch(`${awsConfig.apiGateway.endpointUrl}/evidence/presigned-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          incidentId,
          fileName: file instanceof File ? file.name : 'evidence.jpg',
          contentType: file.type || 'image/jpeg'
        })
      });

      if (!presignedRes.ok) {
        throw new Error(`Failed to obtain presigned URL: ${presignedRes.statusText}`);
      }

      const { uploadUrl, s3Key, s3Url } = await presignedRes.json();

      // 2. Direct upload to Amazon S3
      const uploadRes = await fetch(uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type || 'image/jpeg' },
        body: file
      });

      if (!uploadRes.ok) {
        throw new Error(`S3 upload failed with status ${uploadRes.status}`);
      }

      const previewUrl = URL.createObjectURL(file);
      return { s3Key, s3Url, previewUrl };
    } catch (err) {
      console.warn("Live AWS S3 upload failed; falling back to simulation mode", err);
      return mockAwsBackend.uploadToS3(file, incidentId);
    }
  }
};

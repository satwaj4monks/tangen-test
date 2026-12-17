import type { CustomRoute } from '@tangen/cms'
import { S3Client } from '@aws-sdk/client-s3'

// GET /api/v1/custom/stats → proves the S3 client loads (no request is made, no credentials needed).
const s3 = new S3Client({ region: 'ap-south-1' })

export const statsRoute: CustomRoute = {
  method: 'GET',
  path: '/stats',
  auth: 'key',
  async handler() {
    return { s3Region: await s3.config.region(), uptimeSeconds: Math.round(process.uptime()) }
  },
}

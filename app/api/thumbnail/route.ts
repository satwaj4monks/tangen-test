import type { CustomRoute } from '@tangen/cms'
import sharp from 'sharp'

// GET /api/v1/custom/thumbnail?size=64 → a generated PNG (uses the native sharp module).
export const thumbnailRoute: CustomRoute = {
  method: 'GET',
  path: '/thumbnail',
  auth: 'key',
  async handler(ctx) {
    const size = Math.min(Math.max(Number((ctx as any).query?.size ?? 64) || 64, 16), 512)
    const png = await sharp({ create: { width: size, height: size, channels: 3, background: '#0dc784' } }).png().toBuffer()
    return { size, bytes: png.length }
  },
}

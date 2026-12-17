import type { CustomRoute } from '@tangen/cms'
import { marked } from 'marked'
import { format } from 'date-fns'

// GET /api/v1/custom/render → markdown rendered to HTML with today's date.
export const renderRoute: CustomRoute = {
  method: 'GET',
  path: '/render',
  auth: 'key',
  async handler() {
    return { html: await marked.parse(`# Report\n\nGenerated on **${format(new Date(), 'd MMM yyyy')}**.`) }
  },
}

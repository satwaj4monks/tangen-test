import { defineIntegrations } from '@tangen/cms'

/**
 * Third-party services this site talks to, declared once. Settings are
 * values by layer (workspace, deployment); credentials are REFERENCES the
 * deployment supplies - production binds its own (fallback 'forbidden' by
 * default), never a test key inherited from a config file. Routes and jobs
 * read `ctx.integration('stripe')`: values, secrets, ready.
 */
export default defineIntegrations({
  // stripe: {
  //   config: { mode: { type: 'string', default: 'test', clientSafe: true } },
  //   secrets: { apiKey: { secretRef: 'STRIPE_API_KEY' }, webhookSecret: { secretRef: 'STRIPE_WEBHOOK_SECRET', required: false } },
  // },
})

import { defineSiteConfig } from '@tangen/cms'

/**
 * The site's own configuration keys, declared once. Each key says where it
 * may be set (the workspace in tangen.config.ts, the deployment's
 * variables), whether it is a
 * secret REFERENCE (the name of a variable; never the value), and whether a
 * browser may see it. Routes and jobs read `ctx.config.site.<key>` and
 * `ctx.secrets.get('<key>')`; `tangen doctor` explains where each came from.
 */
export default defineSiteConfig({
  // supportEmail: { type: 'string', scopes: ['workspace', 'deployment'], required: true, clientSafe: true },
  // checkoutMode: { type: 'string', scopes: ['workspace', 'deployment'], default: 'test' },
  // stripeApiKey: { type: 'secretRef', secret: true, scopes: ['deployment'], secretRef: 'STRIPE_API_KEY', required: 'production' },
})

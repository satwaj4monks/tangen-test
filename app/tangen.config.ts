import type { TangenConfig } from '@tangen/cms'

/**
 * Thin project config. The canonical setup lives in
 * app/workspaces/index.ts (the registry the API loads) and
 * app/workspaces/tangen-test/workspace.config.ts. The CLI reads
 * workspaceId from here for setup URLs — no need to duplicate the workspace or
 * environment lists that app/workspaces/ already owns.
 */
const config: TangenConfig = {
  project: 'tangen-test',
  name: 'Tangen Test',
  workspaceId: 'wsp_tangen_test',
  schema: './content-objects/index.ts',
}

export default config

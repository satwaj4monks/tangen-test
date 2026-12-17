import { defineExtensions } from '@tangen/cms'

// Extensions this project declares. SEO, Flows and Notes ARRIVE WITH @tangen/cms -
// they are not dependencies of this project and you never install them.
//
// Declaring one makes it available. Installing and enabling it lives in
// the database, per workspace:
//   tangen extension install seo                      # this workspace
//   tangen extension install seo --workspace shop     # one named in app/workspaces/index.ts
//   tangen extension list
//
// Add your own with a package specifier, e.g. { resolve: '@acme/analytics' } -
// or just `bun add` the package and `tangen extension install <id>`: install
// declares a package the project has. `tangen extension create` appends here.
export default defineExtensions([
  { resolve: '@tangen/ext-seo' },
  { resolve: '@tangen/ext-flows' },
  { resolve: '@tangen/ext-notes' },
  { resolve: '@tangen/ext-forms' },
  { resolve: '@tangen/ext-auth' },
])

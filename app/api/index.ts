import { helloRoute } from './hello/route'
import { renderRoute } from './render/route'
import { statsRoute } from './stats/route'
import { thumbnailRoute } from './thumbnail/route'

// Register all custom routes here.
// Routes are served under /api/v1/custom/<path> (workspace + env resolved from the key).
export default [
  helloRoute,
  thumbnailRoute,
  renderRoute,
  statsRoute,
]

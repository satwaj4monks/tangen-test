import { helloRoute } from './hello/route'
import { cloudDeploy, cloudDeployment, cloudPage, cloudStatus } from './cloud/route'

// Register all custom routes here.
// Routes are served under /api/v1/custom/<path>.
export default [
  helloRoute,
  cloudPage,
  cloudStatus,
  cloudDeploy,
  cloudDeployment,
]

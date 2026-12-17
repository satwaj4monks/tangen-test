import { defineMembers } from '@tangen/cms'

/**
 * Desired membership, reconciled into every deployment at boot: who is a
 * member, with which workspace role. A member created from here has NO
 * password until invited or reset - credentials never live in code.
 * Members not listed are left alone.
 */
export default defineMembers([
  // { email: 'alice@example.com', role: 'admin' },
  // { email: 'bob@example.com', role: 'editor' },
])

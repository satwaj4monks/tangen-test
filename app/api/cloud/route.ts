import type { CustomRoute, RouteContext } from '@tangen/cms'

// LOCAL TEST ONLY: a "Tangen Cloud" panel inside this Tangen project.
// The browser never sees the project token: the server calls Tangen Cloud with it.
//   GET  /api/v1/custom/cloud          → page with a Deploy button
//   GET  /api/v1/custom/cloud/status   → project status from Tangen Cloud
//   POST /api/v1/custom/cloud/deploy   → start a deploy on Tangen Cloud
//   GET  /api/v1/custom/cloud/deployment?id=…
// Server env: TANGEN_CLOUD_URL (e.g. http://host.docker.internal:4000), TANGEN_CLOUD_TOKEN (tc_proj_…).
// A real version should use auth: 'member' (Admin login). This guard only lets localhost in.

const localOnly = (ctx: RouteContext) => {
  const host = (ctx.headers.host ?? ctx.headers.Host ?? '').split(':')[0]
  if (host !== 'localhost' && host !== '127.0.0.1') throw new Error('Local test only')
}

async function cloud(path: string, init?: RequestInit) {
  const base = process.env.TANGEN_CLOUD_URL
  const token = process.env.TANGEN_CLOUD_TOKEN
  if (!base || !token) return { ok: false, status: 0, body: { error: 'TANGEN_CLOUD_URL or TANGEN_CLOUD_TOKEN is not set' } }
  const res = await fetch(`${base.replace(/\/$/, '')}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, 'content-type': 'application/json' },
  })
  return { ok: res.ok, status: res.status, body: await res.json().catch(() => ({})) }
}

const PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tangen Cloud</title>
<style>
body{margin:0;background:#000;color:#e5e5e5;font:15px/1.5 system-ui,sans-serif;display:grid;place-items:center;min-height:100vh}
.card{width:min(460px,92vw);border:1px solid #2a2a2a;padding:28px}
h1{margin:0 0 4px;font-size:20px;color:#fff}.muted{color:#8a8a8a;font-size:13px;margin:0 0 20px}
.row{display:flex;justify-content:space-between;border-top:1px solid #1d1d1d;padding:10px 0;font-size:14px}
.row span:first-child{color:#8a8a8a}
button{margin-top:20px;width:100%;height:42px;border:0;background:#0DC784;color:#000;font-weight:600;font-size:15px;cursor:pointer}
button:disabled{opacity:.5;cursor:wait}button:focus-visible{outline:2px solid #fff;outline-offset:2px}
#msg{margin-top:14px;font-size:14px;min-height:21px}
.err{color:#F27A6E}.ok{color:#0DC784}.busy{color:#F0B44C}
</style></head><body><main class="card">
<h1>Tangen Cloud</h1><p class="muted">Deploy this project from inside Tangen.</p>
<div class="row"><span>Project</span><span id="project">…</span></div>
<div class="row"><span>Status</span><span id="status">…</span></div>
<div class="row"><span>Address</span><span id="url">…</span></div>
<div class="row"><span>Last deploy</span><span id="last">…</span></div>
<button id="deploy" disabled>Deploy</button>
<div id="msg" role="status" aria-live="polite"></div>
</main><script>
const base = location.pathname.replace(/\\/$/, '');
const $ = (id) => document.getElementById(id);
const say = (text, cls) => { $('msg').textContent = text; $('msg').className = cls || ''; };
async function load() {
  const r = await fetch(base + '/status'); const d = await r.json();
  if (!r.ok || d.error) { say('Not connected to Tangen Cloud: ' + (d.error?.message || d.error || r.status), 'err'); return; }
  $('project').textContent = d.project.name; $('status').textContent = d.status;
  $('url').textContent = d.url || '-';
  $('last').textContent = d.last ? d.last.state + ' · ' + new Date(d.last.createdAt).toLocaleString() : 'none';
  $('deploy').disabled = false;
}
async function follow(id) {
  for (let i = 0; i < 60; i++) {
    const r = await fetch(base + '/deployment?id=' + encodeURIComponent(id)); const d = await r.json();
    if (d.state === 'live') { say('Live on Tangen Cloud.', 'ok'); break; }
    if (d.state === 'failed' || d.state === 'cancelled') { say('Deploy ' + d.state + (d.errorMessage ? ': ' + d.errorMessage : '') + '. The previous version is still live.', 'err'); break; }
    say('Deploying… (' + (d.state || 'queued') + ')', 'busy');
    await new Promise((res) => setTimeout(res, 2000));
  }
  $('deploy').disabled = false; load();
}
$('deploy').onclick = async () => {
  $('deploy').disabled = true; say('Starting deploy…', 'busy');
  const r = await fetch(base + '/deploy', { method: 'POST' }); const d = await r.json();
  if (!r.ok || !d.id) { say('Could not start: ' + (d.error?.message || d.error || r.status), 'err'); $('deploy').disabled = false; return; }
  follow(d.id);
};
load();
</script></body></html>`

export const cloudPage: CustomRoute = {
  method: 'GET', path: '/cloud', auth: localOnly,
  handler: () => new Response(PAGE, { headers: { 'content-type': 'text/html; charset=utf-8' } }),
}

export const cloudStatus: CustomRoute = {
  method: 'GET', path: '/cloud/status', auth: localOnly,
  async handler() {
    const r = await cloud('/cms/status')
    if (!r.ok) return { error: r.body?.error ?? r.body ?? r.status }
    const b = r.body as any
    return { project: b.project, status: b.status, url: b.environment?.defaultUrl ?? null, last: b.lastDeployment ? { state: b.lastDeployment.state, createdAt: b.lastDeployment.createdAt } : null }
  },
}

export const cloudDeploy: CustomRoute = {
  method: 'POST', path: '/cloud/deploy', auth: localOnly,
  async handler() {
    const r = await cloud('/cms/deployments', { method: 'POST', body: '{}' })
    const b = r.body as any
    return r.ok ? { id: b.id ?? b.deployment?.id, state: b.state ?? b.deployment?.state } : { error: b?.error ?? r.status }
  },
}

export const cloudDeployment: CustomRoute = {
  method: 'GET', path: '/cloud/deployment', auth: localOnly,
  async handler(ctx) {
    const id = ctx.query.id ?? ''
    if (!/^[0-9a-f-]{36}$/i.test(id)) return { error: 'Bad deployment id' }
    const r = await cloud(`/cms/deployments/${id}`)
    const b = r.body as any
    const d = b.deployment ?? b
    return r.ok ? { state: d.state, errorMessage: d.errorMessage ?? null } : { error: b?.error ?? r.status }
  },
}

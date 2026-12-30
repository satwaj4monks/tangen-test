// Serves the Tangen Admin that `tangen build` makes, and passes /api on to the backend,
// so the browser sees one address (no CORS, no cross-site cookies).
// Settings come from the environment: API_URL (the backend's address), PORT.
import { resolve, sep } from "node:path";

const root = resolve("dist/admin");
const api = process.env.API_URL?.replace(/\/+$/, "");
if (!api) console.error("API_URL is not set: the Admin opens, but sign-in will not work.");

async function toApi(request: Request, url: URL): Promise<Response> {
  if (!api) return Response.json({ error: "API_URL is not set" }, { status: 503 });
  const headers = new Headers(request.headers);
  for (const name of ["host", "connection", "accept-encoding"]) headers.delete(name);
  headers.set("x-forwarded-host", url.host);
  try {
    const answer = await fetch(api + url.pathname + url.search, { method: request.method, headers, body: request.body, redirect: "manual" });
    // fetch has already unpacked a compressed answer, so the browser must not be told to do it again.
    const out = new Headers(answer.headers);
    if (out.has("content-encoding")) for (const name of ["content-encoding", "content-length"]) out.delete(name);
    return new Response(answer.body, { status: answer.status, headers: out });
  } catch {
    return Response.json({ error: "The backend did not answer" }, { status: 502 });
  }
}

const server = Bun.serve({
  port: Number(process.env.PORT ?? 3000),
  idleTimeout: 120,
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) return toApi(request, url);
    let path: string;
    try {
      path = resolve(root, "." + decodeURIComponent(url.pathname));
    } catch {
      return new Response("Bad request", { status: 400 });
    }
    if (path.startsWith(root + sep)) {
      const file = Bun.file(path);
      // Built files have a hash in their name, so a browser may keep them.
      if (await file.exists()) return new Response(file, { headers: url.pathname.startsWith("/assets/") ? { "cache-control": "public, max-age=31536000, immutable" } : {} });
    }
    // The Admin's own pages (/login, /content/…) are drawn by index.html.
    return new Response(Bun.file(resolve(root, "index.html")), { headers: { "cache-control": "no-cache" } });
  },
});
console.log(`Tangen Admin on port ${server.port}`);

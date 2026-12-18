// A tiny Tangen frontend: one page that reads posts from a Tangen CMS API with @tangen/sdk.
// Settings come from the environment (never committed): TANGEN_API_URL, TANGEN_API_KEY, PORT.
import { createClient, TangenError } from "@tangen/sdk";

const port = Number(process.env.PORT ?? 3000);
const apiUrl = process.env.TANGEN_API_URL;
const apiKey = process.env.TANGEN_API_KEY;
const client = apiUrl && apiKey ? createClient({ apiUrl, apiKey, timeoutMs: 5_000, retries: 1 }) : null;

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const page = (body: string) =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Tangen test site</title></head><body><h1>Tangen test site</h1>${body}</body></html>`;

async function home(): Promise<string> {
  if (!client) return page("<p>Not connected to a Tangen CMS yet. Set TANGEN_API_URL and TANGEN_API_KEY.</p>");
  try {
    const result = await client.objects("post").limit(10).get();
    const items = result.data.map((p) => `<li>${escape(String(p.title ?? p.slug ?? ""))}</li>`).join("");
    return page(items ? `<ul>${items}</ul>` : "<p>No posts yet.</p>");
  } catch (error) {
    const status = error instanceof TangenError ? error.status : "network";
    return page(`<p>Could not load posts from the CMS (${status}).</p>`);
  }
}

Bun.serve({
  port,
  async fetch(request) {
    const { pathname } = new URL(request.url);
    if (pathname === "/health") return new Response("ok");
    if (pathname === "/") return new Response(await home(), { headers: { "content-type": "text/html; charset=utf-8" } });
    return new Response("Not found", { status: 404 });
  },
});

console.log(`Tangen test site on port ${port}`);

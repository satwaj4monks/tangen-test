// A tiny Tangen frontend: one page that reads posts from a Tangen CMS API with @tangen/sdk.
// Settings come from the environment (never committed): TANGEN_API_URL, TANGEN_API_KEY, PORT.
import { createClient, TangenError } from "@tangen/sdk";

const port = Number(process.env.PORT ?? 3000);
const apiUrl = process.env.TANGEN_API_URL;
const apiKey = process.env.TANGEN_API_KEY;
const client = apiUrl && apiKey ? createClient({ apiUrl, apiKey, timeoutMs: 5_000, retries: 0 }) : null;

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const page = (body: string) =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Tangen test site</title></head><body><h1>Tangen test site</h1>${body}</body></html>`;

// Tangen allows 600 requests a minute for one API key, so we don't ask it for every visitor: everyone within
// 2 seconds shares one answer, and if the CMS is slow or down, visitors keep seeing the last posts.
const FRESH_MS = 2_000;
let posts: string[] | null = null;
let askedAt = 0;
let asking: Promise<void> | null = null;
let problem = "";

async function ask(): Promise<void> {
  try {
    const result = await client!.objects("post").limit(10).get();
    posts = result.data.map((p) => String(p.title ?? p.slug ?? ""));
    problem = "";
  } catch (error) {
    problem = error instanceof TangenError ? String(error.status) : "network";
    console.error(`posts not loaded from the CMS (${problem})`);
  }
}

async function home(): Promise<string> {
  if (!client) return page("<p>Not connected to a Tangen CMS yet. Set TANGEN_API_URL and TANGEN_API_KEY.</p>");
  if (!asking && Date.now() - askedAt >= FRESH_MS) {
    askedAt = Date.now();
    asking = ask().finally(() => (asking = null));
  }
  // Wait for fresh posts, but not longer than a second when we have some to show.
  if (asking) await (posts ? Promise.race([asking, Bun.sleep(1_000)]) : asking);
  if (!posts) return page(`<p>Could not load posts from the CMS (${problem}).</p>`);
  return page(posts.length ? `<ul>${posts.map((title) => `<li>${escape(title)}</li>`).join("")}</ul>` : "<p>No posts yet.</p>");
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

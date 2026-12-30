// A small Tangen website: it reads posts from a Tangen CMS and shows a new one by itself, without a deploy.
// Settings come from the environment (never committed): TANGEN_API_URL, TANGEN_API_KEY, PORT.
import { createPosts, type Post } from "./posts";
import { home, notice, page, single } from "./render";

const posts = createPosts(process.env.TANGEN_API_URL, process.env.TANGEN_API_KEY);

const ASSETS: Record<string, string> = { "site.css": "text/css", "live.js": "text/javascript", "mark.svg": "image/svg+xml", "bricolage-grotesque.woff2": "font/woff2" };
const files = new Map<string, ArrayBuffer>();
for (const name of Object.keys(ASSETS)) files.set(name, await Bun.file(new URL(`../assets/${name}`, import.meta.url)).arrayBuffer());
const assets = Bun.hash([...files.values()].map((file) => Bun.hash(file)).join()).toString(36);

const SAFETY = {
  "content-security-policy": "default-src 'none'; img-src 'self' https:; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
};
const html = (body: string, status = 200) => new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache", ...SAFETY } });
const versionOf = (list: Post[]) => Bun.hash(JSON.stringify(list)).toString(36);

const server = Bun.serve({
  port: Number(process.env.PORT ?? 3000),
  async fetch(request) {
    const { pathname } = new URL(request.url);
    if (pathname === "/health") return new Response("ok");
    if (pathname.startsWith("/assets/")) {
      const name = pathname.slice("/assets/".length);
      const file = files.get(name);
      return file
        ? new Response(file, { headers: { "content-type": ASSETS[name]!, "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" } })
        : new Response("Not found", { status: 404 });
    }

    const list = await posts.get();
    if (pathname === "/version") return new Response(list ? versionOf(list) : "", { headers: { "cache-control": "no-store" } });
    if (!list) {
      const [title, text] = posts.connected
        ? ["The posts can't be loaded right now", "The CMS did not answer. This page tries again when you reload it."]
        : ["Not connected to a Tangen CMS yet", "Set TANGEN_API_URL and TANGEN_API_KEY for this site, then restart it."];
      // 200 on purpose: the hosting checks this page, and must not restart or roll back a site whose CMS is still starting.
      return html(page({ title, main: notice(title, text), assets }));
    }
    if (pathname === "/") {
      const description = list[0]?.description;
      return html(page({ title: "Tangen demo site", ...(description ? { description } : {}), main: home(list), assets, version: versionOf(list) }));
    }
    const id = pathname.match(/^\/posts\/([^/]+)$/)?.[1];
    const post = id && list.find((p) => p.id === id);
    if (post) return html(page({ title: `${post.title} | Tangen demo site`, ...(post.description ? { description: post.description } : {}), main: single(post), assets, version: versionOf(list) }));
    return html(page({ title: "Page not found", main: notice("This page isn't here", "The post may have been unpublished, or the address has a typing mistake.", true), assets }), 404);
  },
});
console.log(`Tangen demo site on port ${server.port}`);

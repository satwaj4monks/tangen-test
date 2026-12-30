import type { Post } from "./posts";

const escape = (value: string) => value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// Only addresses a reader may safely follow; anything else is dropped.
function safeUrl(value: unknown, protocols: string[]): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value, "https://site.invalid");
    return protocols.includes(url.protocol) ? value : null;
  } catch {
    return null;
  }
}

// ---- Each post gets its own drawing: a circle and a line that touches it at one point, placed by the post's id.

const PALETTES = [
  { ground: "mint", circle: "teal", line: "ink", point: "sun" },
  { ground: "sun", circle: "ink", line: "paper", point: "teal" },
  { ground: "teal", circle: "paper", line: "ink", point: "sun" },
  { ground: "ink", circle: "sun", line: "mint", point: "teal" },
];

export function drawing(id: string, size: "tile" | "band" | "hero"): string {
  const seed = Bun.hash.crc32(id);
  const part = (shift: number) => ((seed >>> shift) & 0xff) / 255;
  const [w, h] = size === "tile" ? [240, 180] : size === "band" ? [1200, 300] : [640, 640];
  const r = Math.min(w, h) * (size === "hero" ? 0.36 : 0.3 + part(0) * 0.14);
  const cx = size === "hero" ? w * 0.54 : w * (0.35 + part(8) * 0.3);
  const cy = size === "hero" ? h * 0.52 : h * (0.4 + part(16) * 0.2);
  // Never nearly level or upright: those look like a mistake. In the hero the line touches the circle's lower right, so
  // it leaves on that side and never runs through the title.
  const turn = (size === "hero" ? 0.14 + part(24) * 0.16 : 0.12 + part(24) * 0.26 + (seed % 4) * 0.5) * Math.PI;
  const [px, py] = [cx + r * Math.cos(turn), cy + r * Math.sin(turn)];
  const [dx, dy] = [-Math.sin(turn) * 2000, Math.cos(turn) * 2000];
  const p = size === "hero" ? { ground: "none", circle: "teal", line: "paper", point: "sun" } : PALETTES[(seed >>> 4) % PALETTES.length]!;
  const n = (value: number) => value.toFixed(1);
  return `<svg class="drawing drawing-${size}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<rect class="f-${p.ground}" width="${w}" height="${h}"/><circle class="f-${p.circle}" cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}"/>
<line class="s-${p.line}" x1="${n(px - dx)}" y1="${n(py - dy)}" x2="${n(px + dx)}" y2="${n(py + dy)}" stroke-width="${size === "tile" ? 3 : 5}"/><circle class="f-${p.point}" cx="${n(px)}" cy="${n(py)}" r="${size === "tile" ? 7 : 13}"/></svg>`;
}

// ---- The body, from Tangen's rich text document.

type Node = { type?: string; text?: string; attrs?: Record<string, unknown>; content?: Node[]; marks?: { type: string; attrs?: Record<string, unknown> }[] };
const MARKS: Record<string, string> = { bold: "strong", italic: "em", underline: "u", strike: "s", code: "code" };
const BLOCKS: Record<string, string> = { paragraph: "p", blockquote: "blockquote", bulletList: "ul", orderedList: "ol", listItem: "li" };

function node(n: Node): string {
  const inside = () => (n.content ?? []).map(node).join("");
  if (n.type === "text") {
    return (n.marks ?? []).reduce((html, mark) => {
      const href = mark.type === "link" ? safeUrl(mark.attrs?.href, ["http:", "https:", "mailto:"]) : null;
      if (href) return `<a href="${escape(href)}" rel="noopener">${html}</a>`;
      const tag = MARKS[mark.type];
      return tag ? `<${tag}>${html}</${tag}>` : html;
    }, escape(n.text ?? ""));
  }
  if (n.type === "hardBreak") return "<br>";
  if (n.type === "horizontalRule") return "<hr>";
  if (n.type === "codeBlock") return `<pre><code>${inside()}</code></pre>`;
  if (n.type === "image") {
    const src = safeUrl(n.attrs?.src, ["https:"]);
    return src ? `<img src="${escape(src)}" alt="${escape(String(n.attrs?.alt ?? ""))}" loading="lazy">` : "";
  }
  // The post's title is the page's h1.
  if (n.type === "heading") {
    const level = Math.min(Math.max(Number(n.attrs?.level) || 2, 2), 4);
    return `<h${level}>${inside()}</h${level}>`;
  }
  const tag = BLOCKS[n.type ?? ""];
  return tag ? `<${tag}>${inside()}</${tag}>` : inside();
}

export function richText(body: unknown): string {
  if (typeof body === "string") return body.trim() ? body.trim().split(/\n{2,}/).map((p) => `<p>${escape(p)}</p>`).join("") : "";
  return body && typeof body === "object" ? node(body as Node) : "";
}

// ---- Pages.

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
const clock = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
function published(post: Post): string {
  if (!post.publishedAt) return "";
  const at = new Date(post.publishedAt);
  return `<time datetime="${escape(post.publishedAt)}">${day.format(at)}, ${clock.format(at)}</time>`;
}
const link = (post: Post) => `/posts/${encodeURIComponent(post.id)}`;

export interface PageOptions {
  title: string;
  description?: string;
  main: string;
  // Changes whenever an asset does, so browsers never keep an old one.
  assets: string;
  // What the page shows; the script asks for this and updates the page when it changes.
  version?: string;
}

export function page({ title, description, main, assets, version }: PageOptions): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>${description ? `\n<meta name="description" content="${escape(description)}">` : ""}
<meta name="theme-color" content="#0b3d35">
<link rel="icon" href="/assets/mark.svg?${assets}" type="image/svg+xml">
<link rel="preload" href="/assets/bricolage-grotesque.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?${assets}">${version ? `\n<script src="/assets/live.js?${assets}" defer></script>` : ""}
</head>
<body${version ? ` data-version="${version}"` : ""}>
<a class="skip" href="#main">Skip to the posts</a>
<header class="top"><a class="name" href="/"><img src="/assets/mark.svg?${assets}" alt="" width="34" height="34">Tangen demo site</a></header>
<main id="main">
${main}
</main>
<footer class="end"><p>Written in Tangen Admin and hosted on Tangen Cloud.</p></footer>
<p class="heard" role="status"></p>
</body>
</html>`;
}

export function home(posts: Post[]): string {
  const [latest, ...older] = posts;
  if (!latest) return notice("No posts yet", "Publish a post in Tangen Admin and it shows up here by itself.");
  const rows = older.map(
    (post) => `<li class="row"><a class="row-link" href="${link(post)}">${drawing(post.id, "tile")}<span class="row-text"><span class="row-title">${escape(post.title)}</span>
${post.description ? `<span class="row-about">${escape(post.description)}</span>` : ""}<span class="when">${published(post)}</span></span></a></li>`,
  );
  return `<article class="hero"><div class="hero-text"><h1><a href="${link(latest)}">${escape(latest.title)}</a></h1>
${latest.description ? `<p class="hero-about">${escape(latest.description)}</p>` : ""}<p class="when">${published(latest)}</p>
<a class="button" href="${link(latest)}">Read this post</a></div>${drawing(latest.id, "hero")}</article>
${rows.length ? `<section class="older"><h2>Earlier posts</h2><ul class="rows">${rows.join("\n")}</ul></section>` : ""}`;
}

export function single(post: Post): string {
  const body = richText(post.body);
  return `<article class="post">${drawing(post.id, "band")}<div class="post-text"><h1>${escape(post.title)}</h1><p class="when">${published(post)}</p>
${post.description ? `<p class="lead">${escape(post.description)}</p>` : ""}${body ? `<div class="body">${body}</div>` : ""}<p><a class="back" href="/">All posts</a></p></div></article>`;
}

export const notice = (title: string, text: string, back = false) =>
  `<section class="notice"><h1>${escape(title)}</h1><p>${escape(text)}</p>${back ? '<p><a class="back" href="/">All posts</a></p>' : ""}</section>`;

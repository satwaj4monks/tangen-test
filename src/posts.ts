import { createClient, TangenError } from "@tangen/sdk";

export interface Post {
  id: string;
  title: string;
  description: string;
  publishedAt: string | null;
  body: unknown;
}

// Tangen allows 600 requests a minute for one API key, so we don't ask it for every visitor: everyone within
// 2 seconds shares one answer, and if the CMS is slow or down, visitors keep seeing the last posts.
const FRESH_MS = 2_000;
const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

export function createPosts(apiUrl: string | undefined, apiKey: string | undefined) {
  const client = apiUrl && apiKey ? createClient({ apiUrl, apiKey, timeoutMs: 5_000, retries: 0 }) : null;
  let posts: Post[] | null = null;
  let askedAt = 0;
  let asking: Promise<void> | null = null;

  async function ask(): Promise<void> {
    try {
      const { data } = await client!.objects("post").limit(50).get();
      posts = data
        .map((p: Record<string, unknown>) => ({
          id: String(p.id),
          title: text(p.title) || "Untitled",
          description: text(p.excerpt),
          publishedAt: typeof p.publishedAt === "string" ? p.publishedAt : null,
          body: p.body ?? null,
        }))
        .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
    } catch (error) {
      console.error(`posts not loaded from the CMS (${error instanceof TangenError ? error.status : "network"})`);
    }
  }

  // null: not a single answer from the CMS yet.
  return {
    connected: client !== null,
    async get(): Promise<Post[] | null> {
      if (!client) return null;
      if (!asking && Date.now() - askedAt >= FRESH_MS) {
        askedAt = Date.now();
        asking = ask().finally(() => (asking = null));
      }
      // Wait for fresh posts, but not longer than a second when we have some to show.
      if (asking) await (posts ? Promise.race([asking, Bun.sleep(1_000)]) : asking);
      return posts;
    },
  };
}

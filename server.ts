Bun.serve({ port: 3000, fetch: (req) => new URL(req.url).pathname === "/env" ? new Response(process.env.SPIKE_ONE ?? "unset") : new Response("ok") });

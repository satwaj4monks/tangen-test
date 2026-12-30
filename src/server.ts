// Test only: a site that can hang the way a real one did on 29 Dec 2026. Open /hang once: from then on visitors get no
// answer, while the check inside the container (localhost) still passes. A restart makes it healthy again.
let hanging = false;
const started = new Date().toISOString();
// The check inside the container fails for the first 150 seconds, so there is time to cancel while this one is already up.
const readyAt = Date.now() + 150_000;

Bun.serve({
  port: Number(process.env.PORT ?? 3000),
  idleTimeout: 0,
  fetch(request) {
    const { hostname, pathname } = new URL(request.url);
    if (hanging && hostname !== "localhost" && hostname !== "127.0.0.1") return new Promise<Response>(() => {});
    if (Date.now() < readyAt && (hostname === "localhost" || hostname === "127.0.0.1")) return new Response("not ready", { status: 503 });
    if (pathname === "/hang") {
      hanging = true;
      return new Response("This site hangs from now on, until it is restarted.");
    }
    return new Response(`Hang test site, VERSION 5 (to be cancelled late). Started ${started}.`);
  },
});

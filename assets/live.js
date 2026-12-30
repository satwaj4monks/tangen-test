// Asks every 3 seconds whether a post was published or changed, and updates the page without a reload.
let version = document.body.dataset.version;

async function look() {
  if (document.hidden) return;
  try {
    const next = await (await fetch("/version")).text();
    if (!next || next === version) return;
    const answer = await fetch(location.href);
    const fresh = new DOMParser().parseFromString(await answer.text(), "text/html");
    const before = document.querySelector("h1")?.textContent;
    const show = () => document.querySelector("main").replaceWith(fresh.querySelector("main"));
    // The browser leaves the movement out for people who prefer less of it (see site.css).
    if (document.startViewTransition) await document.startViewTransition(show).updateCallbackDone;
    else show();
    version = next;
    document.title = fresh.title;
    const now = document.querySelector("h1")?.textContent;
    if (now !== before) document.querySelector("[role=status]").textContent = `New post: ${now}`;
  } catch {
    // Offline or restarting; the next look tries again.
  }
}

setInterval(look, 3000);
document.addEventListener("visibilitychange", look);

// Vite inserts the SHA-256 of the complete static HTML after bundling.
const digest = "__REPOGRAPH_SHA256__";
const scope = self.registration.scope;
const index = new URL("index.html", scope).href;
const prefix = "repograph-shell-v1:" + encodeURIComponent(scope) + ":";
const cacheName = prefix + digest;

async function verified(response) {
  if (
    !response ||
    response.status !== 200 ||
    response.redirected ||
    !/^text\/html\b/i.test(response.headers.get("Content-Type") || "")
  )
    return false;
  const hash = await crypto.subtle.digest("SHA-256", await response.clone().arrayBuffer());
  return (
    Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("") === digest
  );
}
async function installShell() {
  const response = await fetch(index, {
    cache: "no-store",
    credentials: "omit",
    redirect: "error",
  });
  if (!(await verified(response))) throw new Error("Unexpected app build.");
  const cache = await caches.open(cacheName);
  await cache.put(index, response);
}
async function cachedShell() {
  const response = await caches.match(index, { cacheName });
  return (await verified(response)) ? response : null;
}
self.addEventListener("install", (event) => {
  event.waitUntil(installShell().then(() => self.skipWaiting()));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      if (!(await cachedShell())) throw new Error("Incomplete app shell.");
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("message", (event) => {
  const channel = event.ports[0];
  if (!channel || !["repograph:check", "repograph:repair"].includes(event.data)) return;
  const result =
    event.data === "repograph:repair" ? installShell().then(cachedShell) : cachedShell();
  event.waitUntil(
    result.then(
      (response) => channel.postMessage(response ? digest : ""),
      () => channel.postMessage(""),
    ),
  );
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (
    request.method !== "GET" ||
    request.mode !== "navigate" ||
    (request.url !== scope && request.url !== index)
  )
    return;
  event.respondWith(
    (async () => {
      try {
        const response = await fetch(request);
        if (response.ok || response.status < 500) return response;
        return (await cachedShell()) || response;
      } catch {
        return (
          (await cachedShell()) ||
          new Response(
            "RepoGraph offline copy is missing or damaged. Reconnect and enable offline launch again.",
            {
              status: 503,
              headers: { "Content-Type": "text/plain;charset=UTF-8", "Cache-Control": "no-store" },
            },
          )
        );
      }
    })(),
  );
});

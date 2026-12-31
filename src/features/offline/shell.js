// Vite inserts the SHA-256 of the complete static HTML after bundling.
const digest = "__REPOGRAPH_SHA256__";
const scope = self.registration.scope;
const index = new URL("index.html", scope).href;
const prefix = "repograph-shell-v1:" + encodeURIComponent(scope) + ":";
// Verified Home and import are self-contained. The old one-document format is used in upgrade tests.
const appDigest = "__REPOGRAPH_APP_SHA256__";
const cacheName = prefix + "ui3:" + digest + (appDigest ? ":" + appDigest : "");
const documents = [{ url: index, hash: digest }];
if (appDigest)
  documents.push({
    url: new URL("import/index.html", scope).href,
    hash: appDigest,
  });

async function verified(response, hash) {
  if (
    !response ||
    response.status !== 200 ||
    response.redirected ||
    !/^text\/html\b/i.test(response.headers.get("Content-Type") || "")
  )
    return false;
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    await response.clone().arrayBuffer(),
  );
  return (
    Array.from(new Uint8Array(bytes), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("") === hash
  );
}
async function installShell() {
  // Validate every response before touching the cache or activating a replacement.
  const responses = await Promise.all(
    documents.map(async ({ url, hash }) => {
      const response = await fetch(url, {
        cache: "no-store",
        credentials: "omit",
        redirect: "error",
      });
      if (!(await verified(response, hash)))
        throw new Error("Unexpected app build.");
      return response;
    }),
  );
  const cache = await caches.open(cacheName);
  try {
    for (const [i, doc] of documents.entries())
      await cache.put(doc.url, responses[i]);
    if (!(await complete())) throw new Error("Incomplete replacement.");
  } catch (error) {
    // Never evict the previous release while writing a replacement.
    if (!(await complete())) await caches.delete(cacheName);
    throw error;
  }
}
async function cachedShell({ url, hash }) {
  const response = await caches.match(url, { cacheName });
  return (await verified(response, hash)) ? response : null;
}
async function complete() {
  return (await Promise.all(documents.map(cachedShell))).every(Boolean);
}
self.addEventListener("install", (event) => {
  event.waitUntil(installShell().then(() => self.skipWaiting()));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      if (!(await complete())) throw new Error("Incomplete app shell.");
      for (const key of await caches.keys()) {
        if (
          key.startsWith(prefix) &&
          /^(?:ui3:)?[a-f0-9]{64}(?::[a-f0-9]{64})?$/.test(
            key.slice(prefix.length),
          ) &&
          key !== cacheName
        )
          await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  );
});

// User-initiated confirmation only. An old active worker must not attest to a rejected deployment.
async function deployed() {
  const r = await fetch(self.location.href, {
    cache: "no-store",
    redirect: "error",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(6500),
  });
  if (!r.ok) return false;
  const header = (await r.text()).slice(0, 1024);
  return (
    /^const digest = "([a-f0-9]{64})";/m.exec(header)?.[1] === digest &&
    /^const appDigest = "([a-f0-9]{64})";/m.exec(header)?.[1] === appDigest &&
    complete()
  );
}
self.addEventListener("message", (event) => {
  const channel = event.ports[0];
  if (
    !channel ||
    !["repograph:check", "repograph:repair", "repograph:confirm"].includes(
      event.data,
    )
  )
    return;
  const result =
    event.data === "repograph:repair"
      ? installShell().then(complete)
      : event.data === "repograph:confirm"
        ? deployed()
        : complete();
  event.waitUntil(
    result.then(
      (response) =>
        channel.postMessage(
          response ? digest + (appDigest ? ":" + appDigest : "") : "",
        ),
      () => channel.postMessage(""),
    ),
  );
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const address = new URL(request.url);
  // A restored workspace or saved-list fragment still opens the same verified document.
  address.hash = "";
  if (address.search || request.method !== "GET" || request.mode !== "navigate")
    return;
  const entry = documents.find(
    ({ url }) =>
      address.href === url || address.href === new URL("./", url).href,
  );
  if (!entry) return;
  event.respondWith(
    (async () => {
      try {
        const response = await fetch(request);
        if (response.ok || response.status < 500) return response;
        return (await cachedShell(entry)) || response;
      } catch {
        return (
          (await cachedShell(entry)) ||
          new Response(
            "RepoGraph offline copy is missing or damaged. Reconnect and enable offline launch again.",
            {
              status: 503,
              headers: {
                "Content-Type": "text/plain;charset=UTF-8",
                "Cache-Control": "no-store",
              },
            },
          )
        );
      }
    })(),
  );
});

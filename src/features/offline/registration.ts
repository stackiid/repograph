// Home and /import/ share the original root worker across deploys.
// Only a build-time marker can choose the parent. Never read a scope from project data.
const scope = () => {
  const nested = document.head.querySelector(
    'meta[name="repograph-entry"][content="import"]',
  );
  return new URL(nested ? "../" : "./", window.location.href).href;
};
const script = () => new URL("repograph-sw.js", scope()).href;
const prefix = () => "repograph-shell-v1:" + encodeURIComponent(scope()) + ":";
export function supported() {
  return (
    window.isSecureContext &&
    /^https?:$/.test(location.protocol) &&
    "serviceWorker" in navigator &&
    "caches" in window
  );
}
async function ownRegistration() {
  const reg = await navigator.serviceWorker.getRegistration(scope());
  if (!reg || reg.scope !== scope()) return undefined;
  for (const w of [reg.active, reg.installing, reg.waiting])
    if (w && w.scriptURL !== script())
      throw new Error(
        "A different offline app already uses this address. Its data was left untouched.",
      );
  return reg;
}
function active(worker: ServiceWorker) {
  return new Promise<void>((resolve, reject) => {
    const finish = (error?: Error) => {
      window.clearTimeout(timer);
      worker.removeEventListener("statechange", changed);
      if (error) reject(error);
      else resolve();
    };
    const changed = () => {
      if (worker.state === "activated") finish();
      if (worker.state === "redundant")
        finish(
          new Error("App update failed verification. Reconnect and retry."),
        );
    };
    const timer = window.setTimeout(
      () =>
        finish(
          new Error(
            "Still waiting for the offline copy. Check its status again.",
          ),
        ),
      30000,
    );
    worker.addEventListener("statechange", changed);
    changed();
  });
}
function verify(
  worker: ServiceWorker,
  mode: "check" | "repair" | "confirm" = "check",
) {
  return new Promise<string>((resolve, reject) => {
    const channel = new MessageChannel();
    const timer = window.setTimeout(() => {
      channel.port1.close();
      reject(
        new Error("Offline verification timed out. Reopen settings to retry."),
      );
    }, 8000);
    channel.port1.onmessage = ({ data }) => {
      window.clearTimeout(timer);
      channel.port1.close();
      resolve(
        typeof data === "string" && /^[0-9a-f]{64}:[0-9a-f]{64}$/.test(data)
          ? data
          : "",
      );
    };
    try {
      worker.postMessage("repograph:" + mode, [channel.port2]);
    } catch (e) {
      window.clearTimeout(timer);
      channel.port1.close();
      channel.port2.close();
      reject(e);
    }
  });
}

const owned = (key: string) =>
  key.startsWith(prefix()) &&
  /^(?:ui3:)?[a-f0-9]{64}(?::[a-f0-9]{64})?$/.test(key.slice(prefix().length));
function exclusive(task: () => Promise<void>): Promise<void> {
  if (!navigator.locks) return task();
  return navigator.locks
    .request(prefix(), { signal: AbortSignal.timeout(30000) }, task)
    .then(() => {});
}
export const enableOffline = () => exclusive(install);
export const clearOffline = () => exclusive(remove);
async function currentCopy(worker: ServiceWorker, version: string) {
  const keys = (await caches.keys()).filter(owned);
  const reg = await ownRegistration();
  return (
    !!version &&
    keys.length === 1 &&
    keys[0] === prefix() + "ui3:" + version &&
    reg?.active === worker &&
    !reg.installing &&
    !reg.waiting
  );
}
export const offlineVersion = async () =>
  (await caches.keys()).filter(owned).sort().join("|");
export async function checkOffline() {
  const reg = await ownRegistration();
  if (!reg?.active)
    return (await caches.keys()).some(owned) ? "damaged" : "disabled";
  return (await currentCopy(reg.active, await verify(reg.active)))
    ? "ready"
    : "damaged";
}
async function remove() {
  if (!supported()) return;
  const current = await ownRegistration();
  if (current) await current.unregister();
  for (const key of await caches.keys())
    if (owned(key)) await caches.delete(key);
  if ((await ownRegistration()) || (await caches.keys()).some(owned))
    throw new Error(
      "Could not remove the entire offline copy. Close other tabs and retry.",
    );
}
async function install() {
  const current = await ownRegistration();
  const reg = current
    ? await current.update()
    : await navigator.serviceWorker.register(script(), {
        scope: scope(),
        updateViaCache: "none",
      });
  const worker = reg.installing ?? reg.waiting ?? reg.active;
  if (!worker)
    throw new Error("The browser could not install the offline app.");
  await active(worker);
  if (!(await verify(worker)) && !(await verify(worker, "repair")))
    throw new Error("The offline copy is incomplete. Reconnect and retry.");

  if (
    !(await currentCopy(worker, await verify(worker, "confirm"))) ||
    navigator.serviceWorker.controller !== worker
  )
    throw new Error("Could not confirm this deployment. Reconnect and retry.");
}

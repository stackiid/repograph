export const githubHosts = ["api.github.com", "raw.githubusercontent.com"] as const;
export function githubGet(address: string, signal?: AbortSignal) {
  const url = new URL(address);
  if (!githubHosts.some((host) => url.origin === "https://" + host) || url.username || url.password)
    throw new Error("Unsupported public import destination.");
  signal?.throwIfAborted();
  return fetch(address, {
    signal,
    method: "GET",
    credentials: "omit",
    redirect: "error",
    cache: "no-store",
    referrerPolicy: "no-referrer",
    headers:
      url.hostname === githubHosts[0] ? { Accept: "application/vnd.github+json" } : undefined,
  });
}

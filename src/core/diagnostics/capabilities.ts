function available(check: () => boolean) {
  try {
    return check();
  } catch {
    return false;
  }
}
// Feature detection only. Do not include a browser fingerprint, storage size or location.
export function capabilities() {
  return {
    workers: available(() => typeof Worker === "function"),
    indexedDB: available(() => typeof indexedDB !== "undefined"),
    streams: available(() => typeof ReadableStream === "function"),
    decompression: available(() => typeof DecompressionStream === "function"),
    webCrypto: available(() => !!globalThis.crypto?.subtle),
    offlineAPIs: available(
      () => !!globalThis.isSecureContext && "serviceWorker" in navigator && "caches" in globalThis,
    ),
  };
}

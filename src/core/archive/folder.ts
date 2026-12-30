import { normalizeRepoPath, hasBinaryNullBytes } from "./pathUtils";
import type { AnalysisOptions, ExcludedEntryRecord } from "../contracts/types";
import type { ArchiveExtractionOutput, ExtractedRawFile } from "./zipReader";
import { classify, sourceCeiling } from "./inventory";
import { OperationError } from "../diagnostics/operationError";

export type Directory = FileSystemDirectoryHandle & {
  values(): AsyncIterable<FileSystemHandle>;
  queryPermission?: (options: { mode: "read" }) => Promise<PermissionState>;
};
export type FolderSource = { handle: Directory } | { files: File[] };
type Item = { path: string; size: number; file: File; handle?: FileSystemFileHandle };
export type Inventory = { root: string; entries: Item[] };
const bound = 20000;
function fail(message: string): never {
  throw new OperationError(
    "inventory",
    message,
    "Choose the same folder again or open a local ZIP.",
  );
}
export function rulesFor(value: string, includeHidden: boolean) {
  const lines = value
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s && !s.startsWith("#"));
  if (lines.length > 64 || value.length > 4096) fail("Use up to 64 rules and 4,096 characters.");
  for (const s of lines) {
    const plain = s.replace(/\/$/, "").replace(/^\*\./, "ext.");
    if (
      !plain ||
      s.length > 200 ||
      s.startsWith("!") ||
      /[\\*?[\]]/.test(plain) ||
      !normalizeRepoPath(plain).safe ||
      normalizeRepoPath(plain).normalized !== plain ||
      s === "*." ||
      (s.startsWith("*.") && s.includes("/"))
    )
      fail("Use root-relative paths, folders ending in / or suffixes like *.log.");
  }
  return { includeHidden, lines };
}
export type ScopeRules = ReturnType<typeof rulesFor>;
export function hiddenFile(path: string) {
  return path
    .split("/")
    .some(
      (s) =>
        s.startsWith(".") ||
        /^(?:credentials|secrets?|id_rsa|id_ed25519)(?:\.|$)|\.(pem|p12|key|pfx|jks)$/i.test(s),
    );
}
function excluded(path: string, rules: ScopeRules) {
  return (
    path.split("/").includes(".git") ||
    (!rules.includeHidden && hiddenFile(path)) ||
    rules.lines.some((s) =>
      s.startsWith("*.")
        ? path.endsWith(s.slice(1))
        : s.endsWith("/")
          ? path.startsWith(s)
          : s === path,
    )
  );
}
export async function inspectFolder(
  source: FolderSource,
  signal: AbortSignal,
  progress?: (count: number) => void,
  options?: AnalysisOptions,
): Promise<Inventory> {
  const entries: Item[] = [],
    seen = new Set<string>();
  const start = performance.now();
  let units = 0,
    visited = 0;
  function check() {
    signal.throwIfAborted();
    if (++visited > bound || units > 4 * 1024 ** 2 || performance.now() - start > 120000)
      fail("Folder inventory limit reached. Select a smaller root.");
    if (visited % 128 === 0) progress?.(visited);
  }
  function append(raw: string, file: File, handle?: FileSystemFileHandle) {
    const { safe, normalized: path } = normalizeRepoPath(raw);
    if (
      !safe ||
      raw.trim() !== raw ||
      /[\u0000-\u001f]/.test(raw) ||
      seen.has(path) ||
      !Number.isSafeInteger(file.size) ||
      file.size < 0
    )
      fail("Unsafe or duplicate normalized folder path.");
    seen.add(path);
    units += path.length;
    entries.push({ path, size: file.size, file, handle });
  }
  let root = "";
  if ("files" in source) {
    for (const file of source.files) {
      check();
      const name = file.webkitRelativePath.replace(/\\/g, "/"),
        slash = name.indexOf("/");
      if (
        slash < 1 ||
        !normalizeRepoPath(name).safe ||
        name.slice(0, slash) === "." ||
        (root && name.slice(0, slash) !== root)
      )
        fail("Select one folder with relative file names.");
      root = name.slice(0, slash);
      append(name.slice(slash + 1), file);
      if (visited % 512 === 0) await new Promise((r) => setTimeout(r, 0));
    }
  } else {
    const { handle } = source;
    root = handle.name;
    if (handle.queryPermission && (await handle.queryPermission({ mode: "read" })) !== "granted")
      fail("Folder permission expired.");
    const ancestors = new Set<Directory>();
    async function walk(dir: Directory, prefix: string, depth: number) {
      if (depth > 62 || ancestors.has(dir)) fail("Cyclic or excessively deep folder.");
      ancestors.add(dir);
      let batch: FileSystemFileHandle[] = [];
      async function flush() {
        signal.throwIfAborted();
        const list = batch;
        batch = [];
        const files = await Promise.all(list.map((f) => f.getFile()));
        signal.throwIfAborted();
        files.forEach((file, i) => append(prefix + list[i].name, file, list[i]));
      }
      for await (const item of dir.values()) {
        check();
        if (
          !item.name ||
          item.name === "." ||
          item.name === ".." ||
          /[\\/]/.test(item.name) ||
          (item as { isSymbolicLink?: boolean }).isSymbolicLink
        )
          fail("Unsupported directory entry.");
        if (item.kind === "directory") {
          if (item.name === ".git" || options?.ignoredDirectories.includes(item.name)) {
            // Never walk a dependency cache. Count each pruned subtree once.
            append(prefix + item.name + "/[excluded]", new File([], "[excluded]"));
            continue;
          }
          await walk(item as Directory, prefix + item.name + "/", depth + 1);
        } else if (item.kind === "file") {
          batch.push(item as FileSystemFileHandle);
          if (batch.length === 24) await flush();
        } else fail("Special files are unsupported.");
      }
      if (batch.length) await flush();
      ancestors.delete(dir);
    }
    await walk(handle, "", 0);
  }
  signal.throwIfAborted();
  if (!entries.length || !root || root === ".git") fail("No usable project files under this root.");
  return {
    root,
    entries: entries.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0)),
  };
}
export function folderScope(inventory: Inventory, o: AnalysisOptions, rules: ScopeRules) {
  const files: Item[] = [],
    metadataFiles: Item[] = [],
    skipped: ExcludedEntryRecord[] = [],
    fold = new Set<string>();
  let bytes = 0,
    omitted = 0,
    ignored = 0,
    collisions = 0;
  for (const entry of inventory.entries) {
    const path = entry.path,
      key = path.toLowerCase();
    if (fold.has(key)) collisions++;
    fold.add(key);
    const why = excluded(path, rules)
      ? "ignored-directory"
      : classify(entry, o, files.length + metadataFiles.length, sourceCeiling(o) - bytes);
    if (why === "source") {
      files.push(entry);
      bytes += entry.size;
      continue;
    }
    if (why === "file-limit-reached") omitted++;
    else if (why === "file-too-large") metadataFiles.push(entry);
    else ignored++;
    skipped.push({
      path,
      reason: why,
      detail:
        why === "file-too-large"
          ? "Per-file limit. Metadata only."
          : why === "file-limit-reached"
            ? "Outside retained budget."
            : "Excluded from analysis.",
    });
  }
  return {
    files,
    metadataFiles,
    skipped,
    bytes,
    omitted,
    ignored,
    collisions,
    sources: files.length,
    metadata: metadataFiles.length,
  };
}
export type FolderPlan = ReturnType<typeof folderScope>;
export async function readFolder(
  plan: FolderPlan,
  signal: AbortSignal,
  progress?: (count: number) => void,
): Promise<ArchiveExtractionOutput> {
  const files: ExtractedRawFile[] = plan.metadataFiles.map((f) => ({
    path: f.path,
    sizeBytes: f.size,
    content: null,
    skippedContentReason: "file-too-large",
  }));
  const excludedEntries = plan.skipped.slice(),
    decoder = new TextDecoder();
  const start = performance.now();
  for (let i = 0; i < plan.files.length; ) {
    signal.throwIfAborted();
    let j = i,
      bytes = 0;
    while (
      j < plan.files.length &&
      j < i + 64 &&
      (j === i || bytes + plan.files[j].size <= 4 * 1024 ** 2)
    )
      bytes += plan.files[j++].size;
    // Up to four reads share the original byte cap. Decode in inventory order.
    const chunks = [];
    for (let k = i; k < j; k += 16) chunks.push(plan.files.slice(k, Math.min(j, k + 16)));
    const slabs = await Promise.all(
      chunks.map(
        async (chunk) => new Uint8Array(await new Blob(chunk.map((e) => e.file)).arrayBuffer()),
      ),
    );
    signal.throwIfAborted();
    for (const [n, batch] of chunks.entries()) {
      const slab = slabs[n];
      if (slab.length !== batch.reduce((sum, e) => sum + e.size, 0))
        fail("A file changed during the read.");
      let cursor = 0;
      for (const entry of batch) {
        const { path, size } = entry;
        const data = slab.subarray(cursor, cursor + size);
        cursor += size;
        if (data.length !== size) fail("A file changed during the read.");
        if (hasBinaryNullBytes(data))
          excludedEntries.push({
            path,
            reason: "binary-file",
            detail: "Skipped binary file containing null bytes",
          });
        else files.push({ path, sizeBytes: size, content: decoder.decode(data) });
      }
    }
    i = j;
    progress?.(i);
    if (performance.now() - start > 120000) fail("File read timed out.");
  }
  if (!files.length) fail("No eligible files. Review folder filters.");
  files.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  return {
    files,
    excludedEntries,
    totalDiscoveredEntries: plan.files.length + plan.skipped.length,
    strippedRootFolder: null,
    diagnostics: plan.omitted
      ? [
          {
            id: "partial-folder",
            severity: "warning",
            stage: "archive",
            message: "Some files fell outside the analysis limits.",
          },
        ]
      : [],
  };
}
// Compare a new snapshot of the root. An unreadable entry invalidates this whole attempt.
export async function verifyRead(
  source: FolderSource,
  inventory: Inventory,
  plan: FolderPlan,
  signal: AbortSignal,
  options: AnalysisOptions,
  contents: Record<string, string | null>,
) {
  if (!("handle" in source)) return;
  const next = await inspectFolder(source, signal, undefined, options);
  if (
    next.entries.length !== inventory.entries.length ||
    next.entries.some((n, i) => {
      const v = inventory.entries[i];
      return v.path !== n.path || v.size !== n.size || v.file.lastModified !== n.file.lastModified;
    })
  )
    fail("The folder changed during the read. Refresh again.");
  const current = new Map(next.entries.map((f) => [f.path, f.file]));
  for (let i = 0; i < plan.files.length; i += 6) {
    signal.throwIfAborted();
    await Promise.all(
      plan.files.slice(i, i + 6).map(async (f) => {
        const a = new Uint8Array(await f.file.arrayBuffer()),
          b = new Uint8Array(await current.get(f.path)!.arrayBuffer());
        if (
          (contents[f.path] != null && new TextDecoder().decode(b) !== contents[f.path]) ||
          a.length !== b.length ||
          !a.every((v, i) => v === b[i])
        )
          fail("A file changed during the read. Refresh again.");
      }),
    );
  }
}

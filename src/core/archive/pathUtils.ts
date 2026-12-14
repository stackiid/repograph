import type { LanguageId, NodeCategory } from "../contracts/types";

export interface SafePathResult {
  safe: boolean;
  normalized: string;
  reason?: string;
}

const BINARY_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".ico",
  ".bmp",
  ".tiff",
  ".pdf",
  ".zip",
  ".tar",
  ".gz",
  ".7z",
  ".rar",
  ".woff",
  ".woff2",
  ".ttf",
  ".otf",
  ".eot",
  ".mp3",
  ".mp4",
  ".wav",
  ".ogg",
  ".webm",
  ".wasm",
  ".exe",
  ".dll",
  ".so",
  ".dylib",
  ".class",
  ".jar",
  ".pyc",
  ".sqlite",
  ".db",
  ".lockb",
]);

export function normalizeRepoPath(rawPath: string): SafePathResult {
  if (!rawPath || typeof rawPath !== "string") {
    return { safe: false, normalized: "", reason: "Empty file path entry" };
  }

  if (rawPath.includes("\0")) {
    return { safe: false, normalized: "", reason: "Path contains null byte" };
  }

  const unified = rawPath.replace(/\\/g, "/").trim();

  if (unified.length > 4096 || unified.startsWith("/") || /^[a-zA-Z]:/.test(unified)) {
    return { safe: false, normalized: "", reason: "Absolute drive path rejected" };
  }

  const rawSegments = unified.split("/");
  if (
    rawSegments.length > 65 ||
    rawSegments.some((s) => s === "__proto__" || /^[a-zA-Z]:/.test(s))
  ) {
    return {
      safe: false,
      normalized: "",
      reason: "Reserved or excessively nested repository path",
    };
  }
  const cleanSegments: string[] = [];

  for (const seg of rawSegments) {
    if (seg === "" || seg === ".") {
      continue;
    }
    if (seg === "..") {
      return {
        safe: false,
        normalized: "",
        reason: `Path traversal segment '..' rejected in '${rawPath}'`,
      };
    }
    cleanSegments.push(seg);
  }

  if (cleanSegments.length === 0) {
    return { safe: false, normalized: "", reason: "Root-only entry skipped" };
  }

  return {
    safe: true,
    normalized: cleanSegments.join("/"),
  };
}

export function detectCommonRootPrefix(paths: string[]): string | null {
  if (paths.length === 0) return null;
  const firstSegments = new Set<string>();
  for (const p of paths) {
    const idx = p.indexOf("/");
    if (idx === -1) {
      // A top-level file exists at root, so there is no wrapper directory
      return null;
    }
    firstSegments.add(p.slice(0, idx));
    if (firstSegments.size > 1) {
      return null;
    }
  }
  const [onlyRoot] = Array.from(firstSegments);
  // Do not strip standard project source folders when a repo only has `src/...`
  const standardSourceDirs = new Set([
    "src",
    "lib",
    "app",
    "packages",
    "apps",
    "public",
    "docs",
    "test",
    "tests",
  ]);
  if (!onlyRoot || standardSourceDirs.has(onlyRoot)) {
    return null;
  }
  return `${onlyRoot}/`;
}

export function getExtension(filePath: string): string {
  const base = filePath.split("/").pop() ?? "";
  if (base.endsWith(".d.ts")) return ".d.ts";
  const idx = base.lastIndexOf(".");
  if (idx <= 0) return "";
  return base.slice(idx).toLowerCase();
}

export function getBaseName(filePath: string): string {
  return filePath.split("/").pop() ?? filePath;
}

export function getParentDirectory(filePath: string): string {
  const idx = filePath.lastIndexOf("/");
  return idx === -1 ? "." : filePath.slice(0, idx);
}

export function isBinaryExtension(ext: string): boolean {
  return BINARY_EXTENSIONS.has(ext.toLowerCase());
}

export function hasBinaryNullBytes(bytes: Uint8Array): boolean {
  const limit = bytes.length;
  for (let i = 0; i < limit; i++) {
    if (bytes[i] === 0) return true;
  }
  return false;
}

export function isTestFilePath(filePath: string): boolean {
  const lower = filePath.toLowerCase();
  const base = getBaseName(lower);
  return (
    /\.(test|spec)\.(ts|tsx|js|jsx|mjs|cjs)$/.test(base) ||
    /^test_.*\.py$/.test(base) ||
    /_test\.py$/.test(base) ||
    lower.includes("/__tests__/") ||
    lower.startsWith("__tests__/")
  );
}

export function classifyLanguage(filePath: string): LanguageId {
  const ext = getExtension(filePath);
  switch (ext) {
    case ".ts":
    case ".mts":
    case ".cts":
    case ".d.ts":
      return "typescript";
    case ".tsx":
      return "tsx";
    case ".js":
    case ".mjs":
    case ".cjs":
      return "javascript";
    case ".jsx":
      return "jsx";
    case ".py":
      return "python";
    case ".json":
    case ".jsonc":
      return "json";
    case ".css":
    case ".scss":
    case ".sass":
    case ".less":
      return "css";
    case ".md":
    case ".mdx":
      return "markdown";
    case ".html":
    case ".htm":
      return "html";
    default:
      return "other";
  }
}

export function classifyInitialCategory(filePath: string, language: LanguageId): NodeCategory {
  if (isTestFilePath(filePath)) return "test";
  const base = getBaseName(filePath);
  const lowerPath = filePath.toLowerCase();

  if (
    /^(main|index|app|server|cli|manage|wsgi|asgi)\.(ts|tsx|js|jsx|py)$/i.test(base) &&
    (lowerPath === base.toLowerCase() ||
      lowerPath.startsWith("src/") ||
      lowerPath.startsWith("app/"))
  ) {
    if (/^index\.(ts|tsx|js|jsx)$/i.test(base) && lowerPath.split("/").length > 2) {
      return "module";
    }
    return "entry";
  }

  if (/^use[A-Z0-9].*\.(ts|tsx|js|jsx)$/.test(base)) {
    return "hook";
  }

  if (
    lowerPath.includes("/routes/") ||
    lowerPath.includes("/pages/") ||
    /(^|\/)(page|layout|route)\.(tsx|ts|jsx|js)$/.test(lowerPath)
  ) {
    return "route";
  }

  if (language === "tsx" || language === "jsx" || /^[A-Z][A-Za-z0-9]*\.(tsx|jsx)$/.test(base)) {
    return "component";
  }

  if (language === "python") {
    return "python";
  }

  if (language === "css") {
    return "style";
  }

  if (
    language === "json" ||
    /(config|\.rc|vite\.config|tsconfig|pyproject|setup\.py)/i.test(base)
  ) {
    return "config";
  }

  if (language === "typescript" || language === "javascript") {
    return "module";
  }

  return "asset";
}

export function matchesIgnoredDirectory(
  filePath: string,
  ignoredDirectories: string[],
): string | null {
  const segments = filePath.split("/");
  const ignoreSet = new Set(ignoredDirectories.map((d) => d.trim()).filter(Boolean));
  // Check directory segments (all except final filename, plus OS junk files like .DS_Store)
  const fileName = segments[segments.length - 1];
  if (fileName === ".DS_Store" || fileName === "Thumbs.db") {
    return fileName;
  }
  for (let i = 0; i < segments.length - 1; i++) {
    if (ignoreSet.has(segments[i])) {
      return segments[i];
    }
  }
  return null;
}

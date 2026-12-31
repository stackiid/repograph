import { githubGet } from "../privacy/network";
export const PUBLIC_FILE_LIMIT = 260;
const validName = (value: string) => /^[A-Za-z0-9_.-]+$/.test(value) && !/^\.{1,2}$/.test(value);
import { normalizeRepoPath } from "./pathUtils";
export interface ParsedGitHubRepo {
  owner: string;
  repo: string;
  branch?: string;
}

export interface GitHubFetchFailureInfo {
  title: string;
  detail: string;
  directZipDownloadUrl: string;
}

export function parseGitHubRepoInput(rawInput: string): ParsedGitHubRepo | null {
  const trimmed = rawInput.trim().replace(/\/+$/, "");
  if (/[\\\x00-\x1f]/.test(trimmed) || trimmed.length > 2048) return null;
  if (!trimmed) return null;

  // Shorthand `owner/repo`
  const shortMatch = /^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/.exec(trimmed.replace(/\.git$/i, ""));
  if (shortMatch && validName(shortMatch[1]) && validName(shortMatch[2])) {
    return { owner: shortMatch[1], repo: shortMatch[2] };
  }

  try {
    const url = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    if (url.hostname !== "github.com" && url.hostname !== "www.github.com") {
      return null;
    }
    if (
      [...url.searchParams.keys()].some((key) =>
        /token|secret|auth|password|api[_-]?key/i.test(key),
      ) ||
      url.username ||
      url.password ||
      url.port ||
      !["http:", "https:"].includes(url.protocol)
    )
      return null;
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;
    const owner = parts[0];
    const repo = parts[1].replace(/\.git$/i, "");
    if (!validName(owner) || !validName(repo)) return null;
    if (parts.length > 2 && (parts[2] !== "tree" || !parts[3])) return null;
    let branch: string | undefined;
    if (parts[2] === "tree" && parts[3]) {
      branch = decodeURIComponent(parts.slice(3).join("/"));
      if (
        !branch ||
        /[\x00-\x20\\?#]/.test(branch) ||
        branch.split("/").some((part) => !part || part === "." || part === "..")
      )
        return null;
    }
    return { owner, repo, branch };
  } catch {
    return null;
  }
}

export function buildDirectGitHubZipUrl(parsed: ParsedGitHubRepo): string {
  const ref = parsed.branch ?? "HEAD";
  if (ref === "HEAD") {
    return `https://github.com/${parsed.owner}/${parsed.repo}/archive/HEAD.zip`;
  }
  return `https://github.com/${parsed.owner}/${parsed.repo}/archive/refs/heads/${ref}.zip`;
}

// Rebuild small public projects from GitHub metadata, tree and selected raw blobs.
export async function fetchPublicGitHubArchive(
  parsed: ParsedGitHubRepo,
  maxBytes: number,
  onStatus?: (msg: string, completed?: number, total?: number) => void,
  signal?: AbortSignal,
): Promise<
  | { ok: true; zipBytes: Uint8Array; resolvedRef: string; method: string }
  | { ok: false; failure: GitHubFetchFailureInfo }
> {
  const directZipDownloadUrl = buildDirectGitHubZipUrl(parsed);

  onStatus?.(`Checking public repository ${parsed.owner}/${parsed.repo} metadata...`);

  let defaultBranch = parsed.branch;
  try {
    const metaRes = await githubGet(
      `https://api.github.com/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}`,
      signal,
    );

    if (metaRes.status === 404) {
      return {
        ok: false,
        failure: {
          title: "Repository not found or private",
          detail:
            "GitHub returned 404. Private repositories are not supported in this frontend-only app. If the repository is public, verify the owner/repository spelling or upload a ZIP directly.",
          directZipDownloadUrl,
        },
      };
    }

    if (
      metaRes.status === 429 ||
      (metaRes.status === 403 && metaRes.headers.get("x-ratelimit-remaining") === "0")
    ) {
      return {
        ok: false,
        failure: {
          title: "GitHub unauthenticated API rate limit reached",
          detail:
            "Wait for GitHub to accept more requests, or download the repository ZIP and open it locally.",
          directZipDownloadUrl,
        },
      };
    }

    if (!metaRes.ok) {
      return {
        ok: false,
        failure: {
          title:
            metaRes.status === 403 || metaRes.status === 401
              ? "Missing permission to access this repository"
              : `GitHub API returned HTTP ${metaRes.status}`,
          detail:
            "Could not read public repository metadata from the browser. Use the direct GitHub ZIP link below and upload the archive.",
          directZipDownloadUrl,
        },
      };
    }

    const metaJson = (await metaRes.json()) as {
      default_branch?: string;
      private?: boolean;
      size?: number;
    };

    if (metaJson.private) {
      return {
        ok: false,
        failure: {
          title: "Private repository unsupported",
          detail:
            "RepoGraph runs purely in the browser without tokens or proxy servers, so private repositories cannot be fetched by URL.",
          directZipDownloadUrl,
        },
      };
    }

    if (typeof metaJson.size === "number" && metaJson.size * 1024 > maxBytes * 2) {
      return {
        ok: false,
        failure: {
          title: "Repository exceeds browser URL import limit",
          detail: `GitHub reports an estimated repository size of ${(metaJson.size / 1024).toFixed(
            1,
          )} MB. Download a branch ZIP directly and adjust archive limits if needed.`,
          directZipDownloadUrl,
        },
      };
    }

    defaultBranch = defaultBranch ?? metaJson.default_branch ?? "main";
  } catch (err) {
    if ((err as Error)?.name === "AbortError") throw err;
    return {
      ok: false,
      failure: {
        title: "Network or browser CORS restriction",
        detail:
          "The browser could not reach api.github.com (check network connectivity, content blockers, or Local-Only mode). You can download the ZIP archive directly and drop it onto the page.",
        directZipDownloadUrl,
      },
    };
  }

  // Client-side CORS-friendly public tree + raw.githubusercontent.com fetch packaged into an in-memory JSZip!
  // Why this works reliably in real browsers: `api.github.com/git/trees` AND `raw.githubusercontent.com` both serve
  // `Access-Control-Allow-Origin: *` headers in standard browsers unlike `codeload.github.com` zipballs!
  try {
    const JSZip = (await import("jszip")).default;
    onStatus?.(`Fetching file tree for '${defaultBranch}'...`);

    const treeRes = await githubGet(
      `https://api.github.com/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(
        parsed.repo,
      )}/git/trees/${encodeURIComponent(defaultBranch)}?recursive=1`,
      signal,
    );

    if (!treeRes.ok) {
      return {
        ok: false,
        failure: {
          title:
            treeRes.status === 429
              ? "GitHub rate limit reached"
              : treeRes.status === 403
                ? "GitHub denied access to the tree"
                : `Could not read branch '${defaultBranch}' tree (HTTP ${treeRes.status})`,
          detail:
            "Verify the branch name exists on GitHub or download the ZIP directly from GitHub.",
          directZipDownloadUrl: buildDirectGitHubZipUrl({
            ...parsed,
            branch: defaultBranch,
          }),
        },
      };
    }

    const treeJson = (await treeRes.json()) as {
      truncated?: boolean;
      tree?: Array<{ path?: string; type?: string; size?: number }>;
    };

    if (!Array.isArray(treeJson.tree)) throw new Error("Invalid repository tree.");
    const blobs = treeJson.tree.filter(
      (item) =>
        item.type === "blob" &&
        typeof item.path === "string" &&
        !item.path.includes("node_modules/") &&
        !item.path.startsWith(".git/") &&
        !item.path.startsWith("dist/") &&
        !item.path.startsWith("build/"),
    );

    if (treeJson.truncated || blobs.length > PUBLIC_FILE_LIMIT) {
      return {
        ok: false,
        failure: {
          title: `Large public repository (${blobs.length}${treeJson.truncated ? "+" : ""} files)`,
          detail: `Direct browser file-by-file CORS fetch is capped at ${PUBLIC_FILE_LIMIT} source files to avoid GitHub rate throttling. Choose 'Download ZIP from GitHub' below, then drag the downloaded .zip file right onto RepoGraph within the current ZIP limits.`,
          directZipDownloadUrl: buildDirectGitHubZipUrl({
            ...parsed,
            branch: defaultBranch,
          }),
        },
      };
    }

    const memZip = new JSZip();
    const CONCURRENCY = 8;
    let completed = 0;
    const report = () =>
      onStatus?.("Downloading public repository files...", completed, blobs.length);
    report();
    let totalBytes = 0;

    for (let i = 0; i < blobs.length; i += CONCURRENCY) {
      if (signal?.aborted) {
        throw new DOMException("Cancelled by user.", "AbortError");
      }
      const chunk = blobs.slice(i, i + CONCURRENCY);
      await Promise.all(
        chunk.map(async (blob) => {
          const p = blob.path!;
          if (!normalizeRepoPath(p).safe) throw new Error("Invalid repository path.");
          const rawUrl = `https://raw.githubusercontent.com/${encodeURIComponent(
            parsed.owner,
          )}/${encodeURIComponent(parsed.repo)}/${encodeURIComponent(defaultBranch!)}/${p
            .split("/")
            .map(encodeURIComponent)
            .join("/")}`;

          const r = await githubGet(rawUrl, signal);
          if (!r.ok || !r.body)
            throw new Error(
              r.status === 429
                ? "GitHub rate limit reached. Try later or use a ZIP."
                : r.status === 403
                  ? "Missing permission to read a public file. Use a ZIP."
                  : "Could not read all public files. Download the repository ZIP and retry.",
            );
          const reader = r.body.getReader();
          const chunks: Uint8Array<ArrayBuffer>[] = [];
          try {
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              totalBytes += value.byteLength;
              if (totalBytes > maxBytes) {
                await reader.cancel();
                throw new Error("Public repository exceeds the archive byte limit.");
              }
              chunks.push(new Uint8Array(value));
            }
          } finally {
            reader.releaseLock();
          }
          memZip.file(p, await new Blob(chunks).arrayBuffer());
          completed += 1;
          report();
        }),
      );
    }

    const zipBytes = await memZip.generateAsync({ type: "uint8array" });
    return {
      ok: true,
      zipBytes,
      resolvedRef: defaultBranch,
      method: "GitHub Public REST Tree + Raw Content CORS stream",
    };
  } catch (err) {
    if ((err as Error)?.name === "AbortError") throw err;
    return {
      ok: false,
      failure: {
        title: "Client-side GitHub download interrupted",
        detail:
          err instanceof Error
            ? err.message
            : "The repository could not be downloaded. Import a local ZIP to retry.",
        directZipDownloadUrl: buildDirectGitHubZipUrl({
          ...parsed,
          branch: defaultBranch,
        }),
      },
    };
  }
}

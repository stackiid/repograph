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
  const trimmed = rawInput.trim().replace(/\.git$/i, "");
  if (!trimmed) return null;

  // Shorthand `owner/repo`
  const shortMatch = /^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/.exec(trimmed);
  if (shortMatch) {
    return { owner: shortMatch[1], repo: shortMatch[2] };
  }

  try {
    const url = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    if (url.hostname !== "github.com" && url.hostname !== "www.github.com") {
      return null;
    }
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;
    const owner = parts[0];
    const repo = parts[1];
    let branch: string | undefined;
    if (parts[2] === "tree" && parts[3]) {
      branch = parts.slice(3).join("/");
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

/**
 * Attempts a strictly client-side public GitHub repository archive download without proxies or tokens.
 * Note: GitHub's zipball redirect target (`codeload.github.com`) often omits CORS `Access-Control-Allow-Origin`
 * headers for cross-origin browser `fetch()` requests, or enforces unauthenticated API rate limits (60 req/hr).
 * If blocked, we reconstruct an archive client-side via GitHub's public CORS-enabled Git Trees + Raw/Blobs API
 * for small/medium public repos, and otherwise return a clear explanation + 1-click direct ZIP download link!
 */
export async function fetchPublicGitHubArchive(
  parsed: ParsedGitHubRepo,
  maxBytes: number,
  onStatus?: (msg: string) => void,
  signal?: AbortSignal,
): Promise<
  | { ok: true; zipBytes: Uint8Array; resolvedRef: string; method: string }
  | { ok: false; failure: GitHubFetchFailureInfo }
> {
  const directZipDownloadUrl = buildDirectGitHubZipUrl(parsed);

  onStatus?.(`Checking public repository ${parsed.owner}/${parsed.repo} metadata...`);

  let defaultBranch = parsed.branch;
  try {
    const metaRes = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}`,
      {
        headers: { Accept: "application/vnd.github+json" },
        signal,
      },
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

    if (metaRes.status === 403 || metaRes.status === 429) {
      return {
        ok: false,
        failure: {
          title: "GitHub unauthenticated API rate limit reached",
          detail:
            "GitHub limits unauthenticated browser requests to 60 API calls per hour per IP address. Download the repository ZIP directly from GitHub below and drop it into RepoGraph.",
          directZipDownloadUrl,
        },
      };
    }

    if (!metaRes.ok) {
      return {
        ok: false,
        failure: {
          title: `GitHub API returned HTTP ${metaRes.status}`,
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

    const treeRes = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(
        parsed.repo,
      )}/git/trees/${encodeURIComponent(defaultBranch)}?recursive=1`,
      {
        headers: { Accept: "application/vnd.github+json" },
        signal,
      },
    );

    if (!treeRes.ok) {
      return {
        ok: false,
        failure: {
          title: `Could not read branch '${defaultBranch}' tree (HTTP ${treeRes.status})`,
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

    const CLIENT_URL_FILE_LIMIT = 260;
    if (treeJson.truncated || blobs.length > CLIENT_URL_FILE_LIMIT) {
      return {
        ok: false,
        failure: {
          title: `Large public repository (${blobs.length}${treeJson.truncated ? "+" : ""} files)`,
          detail: `Direct browser file-by-file CORS fetch is capped at ${CLIENT_URL_FILE_LIMIT} source files to avoid GitHub rate throttling. Click 'Download GitHub ZIP' below, then drag the downloaded .zip file right onto RepoGraph for fast analysis of up to 2,500+ files.`,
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

          const r = await fetch(rawUrl, { signal });
          if (!r.ok || !r.body)
            throw new Error(
              "Could not read all public files. Download the repository ZIP and retry.",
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
        }),
      );
      onStatus?.(
        `Downloading public repository files (${completed} / ${blobs.length}) over CORS...`,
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

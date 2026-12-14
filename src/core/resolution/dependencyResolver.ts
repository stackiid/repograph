import { resolveWorkspacePackage, type WorkspacePackages } from "./workspacePackages";
import type {
  ResolutionOutcome,
  LanguageId,
  RawImportStatement,
  TsConfigAliases,
} from "../contracts/types";
import { getParentDirectory } from "../archive/pathUtils";

const JS_TS_EXTENSIONS = [
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mts",
  ".cts",
  ".mjs",
  ".cjs",
  ".d.ts",
  ".json",
  ".css",
  ".scss",
];

const BARREL_FILES = [
  "index.ts",
  "index.tsx",
  "index.js",
  "index.jsx",
  "index.mts",
  "index.mjs",
  "index.d.ts",
];

export { extractTsConfigAliases, parseJsoncSafe } from "./tsconfig";

export function joinPosixPath(baseDir: string, relativeSpec: string): string {
  const combined = baseDir === "." || baseDir === "" ? relativeSpec : `${baseDir}/${relativeSpec}`;
  const parts = combined.split("/");
  const stack: string[] = [];

  for (const part of parts) {
    if (part === "" || part === ".") continue;
    if (part === "..") {
      if (!stack.length) return "";
      stack.pop();
    } else {
      stack.push(part);
    }
  }
  return stack.join("/");
}

function tryProbeJsTsCandidate(baseCandidate: string, fileSet: Set<string>): string | null {
  if (!baseCandidate) return null;

  // 1. Exact path match (e.g. `./styles.css`, `./types.ts`)
  if (fileSet.has(baseCandidate)) {
    return baseCandidate;
  }

  // 2. TypeScript ESM `.js` / `.jsx` -> `.ts` / `.tsx` substitution
  if (baseCandidate.endsWith(".js")) {
    const stem = baseCandidate.slice(0, -3);
    for (const replacement of [".ts", ".tsx", ".d.ts"]) {
      if (fileSet.has(stem + replacement)) return stem + replacement;
    }
  } else if (baseCandidate.endsWith(".jsx")) {
    const stem = baseCandidate.slice(0, -4);
    if (fileSet.has(`${stem}.tsx`)) return `${stem}.tsx`;
  }

  // 3. Extension probing
  for (const ext of JS_TS_EXTENSIONS) {
    if (fileSet.has(baseCandidate + ext)) {
      return baseCandidate + ext;
    }
  }

  // 4. Directory barrel probing
  for (const barrel of BARREL_FILES) {
    const candidate = `${baseCandidate}/${barrel}`;
    if (fileSet.has(candidate)) {
      return candidate;
    }
  }

  return null;
}

export type { ResolutionOutcome } from "../contracts/types";

function missingAlias(specifier: string, pattern: string): ResolutionOutcome {
  return {
    resolvedTargetId: null,
    confidence: "unresolved",
    resolutionMethod: "configured-alias",
    unresolvedReason: "missing-local-target",
    explanation: `Configured alias '${pattern}' matched '${specifier}', but its target was missing.`,
  };
}
export function resolveImportStatement(
  sourceFileId: string,
  sourceLanguage: LanguageId,
  stmt: RawImportStatement,
  fileSet: Set<string>,
  tsConfig: TsConfigAliases | null,
  packages?: WorkspacePackages,
): ResolutionOutcome {
  if (stmt.isDynamicExpression) {
    return {
      resolvedTargetId: null,
      confidence: "unsupported",
      resolutionMethod: "dynamic-expression",
      unresolvedReason: "dynamic-expression",
      explanation:
        "Dynamic import uses a runtime variable or expression that cannot be resolved statically.",
    };
  }

  const cleanSpec = stmt.specifier.split("?")[0].split("#")[0].trim();
  const importerDir = getParentDirectory(sourceFileId);

  if (sourceLanguage === "python") {
    return resolvePythonImport(sourceFileId, importerDir, cleanSpec, stmt, fileSet);
  }

  // 1. Relative JS/TS import (`./` or `../` or `.`)
  if (
    cleanSpec.startsWith("./") ||
    cleanSpec.startsWith("../") ||
    cleanSpec === "." ||
    cleanSpec === ".."
  ) {
    const candidateBase = joinPosixPath(importerDir, cleanSpec);
    const competing =
      candidateBase && !fileSet.has(candidateBase)
        ? JS_TS_EXTENSIONS.map((ext) => candidateBase + ext).filter((path) => fileSet.has(path))
        : [];
    if (competing.length > 1)
      return {
        resolvedTargetId: null,
        confidence: "unresolved",
        resolutionMethod: "ambiguous-extension",
        unresolvedReason: "ambiguous-target",
        explanation: "Multiple local extensions match: " + competing.join(", "),
      };
    const hit = tryProbeJsTsCandidate(candidateBase, fileSet);
    if (hit) {
      return {
        resolvedTargetId: hit,
        confidence: "confirmed",
        resolutionMethod:
          hit.includes("/index.") || hit.startsWith("index.") ? "relative-barrel" : "relative-path",
        explanation: `Resolved relative specifier '${cleanSpec}' from '${sourceFileId}' to '${hit}'.`,
      };
    }
    return {
      resolvedTargetId: null,
      confidence: "unresolved",
      resolutionMethod: "relative-lookup-failed",
      unresolvedReason: "missing-local-target",
      explanation: `No matching local file found for relative import '${cleanSpec}'.`,
    };
  }

  // 2. Configured tsconfig/jsconfig paths alias
  if (tsConfig) {
    for (const [pattern, targets] of Object.entries(tsConfig.paths).sort(
      ([a], [b]) =>
        Number(a.includes("*")) - Number(b.includes("*")) ||
        b.split("*")[0].length - a.split("*")[0].length,
    )) {
      if (pattern.includes("*")) {
        const [prefix, suffix] = pattern.split("*");
        if (cleanSpec.startsWith(prefix) && cleanSpec.endsWith(suffix)) {
          const captured = cleanSpec.slice(
            prefix.length,
            suffix.length > 0 ? cleanSpec.length - suffix.length : undefined,
          );
          for (const targetTpl of targets) {
            const mapped = targetTpl.replace("*", captured);
            const candidateBase = joinPosixPath(tsConfig.baseUrl, mapped);
            const hit = tryProbeJsTsCandidate(candidateBase, fileSet);
            if (hit) {
              return {
                resolvedTargetId: hit,
                confidence: "confirmed",
                resolutionMethod: `tsconfig-paths (${tsConfig.configPath})`,
                explanation: `Resolved alias '${cleanSpec}' via ${tsConfig.configPath} pattern '${pattern}' to '${hit}'.`,
              };
            }
          }
          return missingAlias(cleanSpec, pattern);
        }
      } else if (cleanSpec === pattern) {
        for (const targetTpl of targets) {
          const candidateBase = joinPosixPath(tsConfig.baseUrl, targetTpl);
          const hit = tryProbeJsTsCandidate(candidateBase, fileSet);
          if (hit) {
            return {
              resolvedTargetId: hit,
              confidence: "confirmed",
              resolutionMethod: `tsconfig-paths (${tsConfig.configPath})`,
              explanation: `Resolved exact alias '${cleanSpec}' via ${tsConfig.configPath} to '${hit}'.`,
            };
          }
        }
        return missingAlias(cleanSpec, pattern);
      }
    }

    if (tsConfig.baseUrl) {
      const baseCandidate = joinPosixPath(tsConfig.baseUrl, cleanSpec);
      const hit = tryProbeJsTsCandidate(baseCandidate, fileSet);
      if (hit) {
        return {
          resolvedTargetId: hit,
          confidence: "confirmed",
          resolutionMethod: `tsconfig-baseUrl (${tsConfig.baseUrl})`,
          explanation: `Resolved module '${cleanSpec}' relative to compilerOptions.baseUrl ('${tsConfig.baseUrl}').`,
        };
      }
    }
  }

  // 3. Conventional `@/` or `~/` workspace prefix heuristic when tsconfig was omitted or incomplete
  if (cleanSpec.startsWith("@/") || cleanSpec.startsWith("~/")) {
    const sub = cleanSpec.slice(2);
    for (const rootCandidate of [`src/${sub}`, sub]) {
      const hit = tryProbeJsTsCandidate(rootCandidate, fileSet);
      if (hit) {
        return {
          resolvedTargetId: hit,
          confidence: "inferred",
          resolutionMethod: "heuristic-workspace-alias",
          explanation: `Inferred workspace alias '${cleanSpec}' to '${hit}' (no explicit tsconfig path match).`,
        };
      }
    }
    return {
      resolvedTargetId: null,
      confidence: "unresolved",
      resolutionMethod: "alias-lookup-failed",
      unresolvedReason: "unsupported-alias",
      explanation: `Workspace alias '${cleanSpec}' could not be matched to any file in the archive.`,
    };
  }

  if (packages) {
    const localPackage = resolveWorkspacePackage(
      cleanSpec,
      packages,
      fileSet,
      tryProbeJsTsCandidate,
    );
    if (localPackage) return localPackage;
  }
  // 4. Bare specifier -> External package dependency (e.g., 'react', 'lodash/debounce')
  return {
    resolvedTargetId: null,
    confidence: "unresolved",
    resolutionMethod: "external-package",
    unresolvedReason: "external-package",
    explanation: `Treated '${cleanSpec}' as an external package dependency (node_modules is excluded).`,
  };
}

function resolvePythonImport(
  sourceFileId: string,
  importerDir: string,
  cleanSpec: string,
  stmt: RawImportStatement,
  fileSet: Set<string>,
): ResolutionOutcome {
  // Leading dots indicate Python relative imports (`from .utils import x`, `from ..core import y`)
  const leadingDotsMatch = /^(\.+)(.*)$/.exec(cleanSpec);
  if (leadingDotsMatch) {
    const dotCount = leadingDotsMatch[1].length;
    const remainder = leadingDotsMatch[2].replace(/\./g, "/");

    let baseParts = importerDir === "." ? [] : importerDir.split("/");
    // 1 dot = current package dir; 2 dots = parent dir, etc.
    const upLevels = Math.max(0, dotCount - 1);
    if (upLevels > baseParts.length)
      return {
        resolvedTargetId: null,
        confidence: "unresolved",
        resolutionMethod: "python-root-boundary",
        unresolvedReason: "missing-local-target",
        explanation: "Relative import leaves the repository.",
      };
    baseParts = baseParts.slice(0, Math.max(0, baseParts.length - upLevels));
    const baseDir = baseParts.join("/");
    const targetPrefix = [baseDir, remainder].filter(Boolean).join("/");

    // Try direct module `.py` or package `__init__.py`
    if (targetPrefix) {
      if (fileSet.has(`${targetPrefix}.py`)) {
        return {
          resolvedTargetId: `${targetPrefix}.py`,
          confidence: "confirmed",
          resolutionMethod: "python-relative-module",
          explanation: `Resolved relative Python module '${cleanSpec}' from '${sourceFileId}'.`,
        };
      }
      if (fileSet.has(`${targetPrefix}/__init__.py`)) {
        // Also check whether imported symbol itself is a sibling submodule (`from . import helper`)
        for (const sym of stmt.importedSymbols) {
          const subMod = `${targetPrefix}/${sym.imported}.py`;
          if (fileSet.has(subMod)) {
            return {
              resolvedTargetId: subMod,
              confidence: "confirmed",
              resolutionMethod: "python-relative-submodule",
              explanation: `Resolved Python submodule '${sym.imported}' from '${cleanSpec}'.`,
            };
          }
        }
        return {
          resolvedTargetId: `${targetPrefix}/__init__.py`,
          confidence: "confirmed",
          resolutionMethod: "python-relative-package",
          explanation: `Resolved relative Python package '${cleanSpec}' to '${targetPrefix}/__init__.py'.`,
        };
      }
    }

    // Only an empty module prefix can bind a direct sibling.
    for (const sym of remainder ? [] : stmt.importedSymbols) {
      const candidate = [baseDir, `${sym.imported}.py`].filter(Boolean).join("/");
      if (fileSet.has(candidate)) {
        return {
          resolvedTargetId: candidate,
          confidence: "confirmed",
          resolutionMethod: "python-relative-submodule",
          explanation: `Resolved relative Python import 'from ${cleanSpec} import ${sym.imported}' to '${candidate}'.`,
        };
      }
    }

    return {
      resolvedTargetId: null,
      confidence: "unresolved",
      resolutionMethod: "python-relative-failed",
      unresolvedReason: "missing-local-target",
      explanation: `Could not locate local Python module for relative import '${cleanSpec}'.`,
    };
  }

  // Absolute intra-repo Python module check (`analytics.pipeline` -> `analytics/pipeline.py` or `src/analytics/pipeline.py`)
  const slashPath = cleanSpec.replace(/\./g, "/");
  for (const prefix of ["", "src/", importerDir !== "." ? `${importerDir}/` : ""]) {
    const candidate = `${prefix}${slashPath}`;
    if (fileSet.has(`${candidate}.py`)) {
      return {
        resolvedTargetId: `${candidate}.py`,
        confidence: "confirmed",
        resolutionMethod: "python-module-path",
        explanation: `Resolved Python module '${cleanSpec}' to '${candidate}.py'.`,
      };
    }
    for (const sym of stmt.importedSymbols) {
      if (fileSet.has(`${candidate}/${sym.imported}.py`)) {
        return {
          resolvedTargetId: `${candidate}/${sym.imported}.py`,
          confidence: "confirmed",
          resolutionMethod: "python-submodule-path",
          explanation: `Resolved Python submodule '${cleanSpec}.${sym.imported}' to '${candidate}/${sym.imported}.py'.`,
        };
      }
    }
    if (fileSet.has(`${candidate}/__init__.py`)) {
      return {
        resolvedTargetId: `${candidate}/__init__.py`,
        confidence: "confirmed",
        resolutionMethod: "python-package-init",
        explanation: `Resolved Python package '${cleanSpec}' to '${candidate}/__init__.py'.`,
      };
    }
  }

  return {
    resolvedTargetId: null,
    confidence: "unresolved",
    resolutionMethod: "external-python-package",
    unresolvedReason: "external-package",
    explanation: `Treated '${cleanSpec}' as Python standard library or external site-packages import.`,
  };
}

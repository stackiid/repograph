import { resolvePythonImport } from "./python";
import { conditions } from "./conditions";
import {
  boundary,
  resolveWorkspacePackage,
  type WorkspacePackages,
} from "./workspacePackages";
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
  const combined =
    baseDir === "." || baseDir === ""
      ? relativeSpec
      : `${baseDir}/${relativeSpec}`;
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

function tryProbeJsTsCandidate(
  baseCandidate: string,
  fileSet: Set<string>,
): string | null {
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
  workerResource = false,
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

  const cleanSpec = stmt.specifier;
  const importerDir = getParentDirectory(sourceFileId);
  if (sourceLanguage === "python")
    return resolvePythonImport(
      sourceFileId,
      importerDir,
      cleanSpec,
      stmt,
      fileSet,
    );
  const scope = boundary(packages, importerDir);
  const mode = tsConfig?.moduleResolution ?? tsConfig?.module ?? "";
  const node = ["node16", "nodenext", "node18", "node20"].includes(mode);
  const typed = sourceLanguage === "typescript" || sourceLanguage === "tsx";
  const esm =
    /\.m[jt]s$/.test(sourceFileId) ||
    (!/\.c[jt]s$/.test(sourceFileId) && scope?.fields.type === "module");
  const strict =
    stmt.syntax !== "require" &&
    (esm || (node && stmt.kind === "dynamic-import")) &&
    (node || (!mode && !typed));
  const configured = [
    "bundler",
    "node",
    "node10",
    "node16",
    "nodenext",
    "node18",
    "node20",
  ].includes(mode);
  const context = tsConfig
    ? tsConfig.configPath + " (" + (mode || "unspecified mode") + ")"
    : (scope?.manifest ?? "no module resolution configuration");
  const skip = (
    reason: "unsupported-export" | "ambiguous-target",
    explanation: string,
  ): ResolutionOutcome => ({
    resolvedTargetId: null,
    confidence: reason === "ambiguous-target" ? "unresolved" : "unsupported",
    resolutionMethod:
      reason === "ambiguous-target" ? "ambiguous-extension" : "module-mode",
    unresolvedReason: reason,
    explanation: context + ". " + explanation,
  });

  // Query semantics require local, package-scoped evidence. Do not evaluate configuration.
  if (
    !workerResource &&
    scope &&
    stmt.syntax === "import" &&
    stmt.kind === "import" &&
    stmt.importedSymbols.length === 1 &&
    stmt.importedSymbols[0].imported === "default" &&
    !stmt.importedSymbols[0].isTypeOnly &&
    /^(?:javascript|typescript|jsx|tsx)$/.test(sourceLanguage)
  ) {
    const entry =
      /^([^%\\!#?:\s]+)\?(?:worker(?:&inline)?|inline&worker)$/.exec(cleanSpec);
    if (entry && !entry[1].startsWith("/") && !entry[1].includes("//")) {
      const root = scope.root;
      const config = ["ts", "js", "mts", "mjs", "cts", "cjs"].filter((ext) =>
        fileSet.has(root + "vite.config." + ext),
      );
      const declared = ["dependencies", "devDependencies"].some((group) => {
        const deps = scope.fields[group];
        return (
          deps &&
          typeof deps === "object" &&
          "vite" in deps &&
          typeof deps.vite === "string" &&
          deps.vite.length > 0
        );
      });
      let dir = importerDir;
      while (
        dir &&
        dir !== "." &&
        dir + "/" !== root &&
        !fileSet.has(dir + "/package.json")
      )
        dir = getParentDirectory(dir);
      if (
        config.length === 1 &&
        declared &&
        (!dir || dir === "." || dir + "/" === root)
      ) {
        const local = resolveImportStatement(
          sourceFileId,
          sourceLanguage,
          { ...stmt, specifier: entry[1] },
          fileSet,
          tsConfig,
          packages,
          true,
        );
        if (
          !local.resolvedTargetId &&
          local.unresolvedReason !== "external-package"
        )
          return local;
        if (
          local.resolvedTargetId &&
          /^(?:relative-|tsconfig-paths)/.test(local.resolutionMethod) &&
          /\.[cm]?[jt]sx?$/.test(local.resolvedTargetId) &&
          !local.resolvedTargetId.endsWith(".d.ts") &&
          (!/\.[cm]?[jt]sx?$/.test(entry[1]) ||
            local.resolvedTargetId.endsWith(
              entry[1].slice(entry[1].lastIndexOf(".")),
            ))
        )
          return {
            ...local,
            confidence: "inferred",
            resolutionMethod: "vite-worker-entry",
            explanation:
              "Vite worker entry (local configuration and package declaration). File dependency only, execution unknown. " +
              local.explanation,
          };
      }
    }
  }
  if (/[!?]/.test(cleanSpec) || cleanSpec.slice(1).includes("#"))
    return skip(
      "unsupported-export",
      "A plugin, loader, query or fragment requires an additional resolution rule. The original specifier was preserved.",
    );
  const candidates = (base: string) =>
    JS_TS_EXTENSIONS.map((x) => base + x).filter((f) => fileSet.has(f));
  let conflict: string[] = [];
  function probe(base: string) {
    if (!base) return null;
    if (!workerResource && typed && configured && /\.[cm]?jsx?$/.test(base)) {
      const ext = base.slice(base.lastIndexOf("."));
      const stem = base.slice(0, -ext.length);
      const alternatives =
        ext === ".mjs"
          ? [".mts", ".d.mts"]
          : ext === ".cjs"
            ? [".cts", ".d.cts"]
            : [".ts", ".tsx", ".d.ts"];
      for (const suffix of alternatives)
        if (fileSet.has(stem + suffix)) return stem + suffix;
    }
    if (fileSet.has(base)) return base;
    const choices = candidates(base);
    if (choices.length > 1) {
      if (configured && !workerResource) {
        const order =
          typed || mode === "bundler"
            ? [".ts", ".tsx", ".d.ts", ".js", ".jsx"]
            : [".js", ".json"];
        for (const ext of order) if (fileSet.has(base + ext)) return base + ext;
      }
      conflict = choices;
      return null;
    }
    if (!choices.length) {
      const barrels = BARREL_FILES.map((f) => base + "/" + f).filter((f) =>
        fileSet.has(f),
      );
      if (barrels.length > 1 && !configured) {
        conflict = barrels;
        return null;
      }
    }
    return tryProbeJsTsCandidate(base, fileSet);
  }
  const ambiguous = () =>
    skip(
      "ambiguous-target",
      "Multiple local extensions match: " +
        conflict.join(", ") +
        ". Supply a module resolution mode or an explicit suffix.",
    );
  if (
    cleanSpec.startsWith("#") &&
    packages &&
    scope?.fields.imports !== undefined
  ) {
    return resolveWorkspacePackage(
      cleanSpec,
      packages,
      fileSet,
      probe,
      conditions(stmt, node),
      scope,
    )!;
  }
  // 1. Relative JS/TS import (`./` or `../` or `.`)
  if (
    cleanSpec.startsWith("./") ||
    cleanSpec.startsWith("../") ||
    cleanSpec === "." ||
    cleanSpec === ".."
  ) {
    const candidateBase = joinPosixPath(importerDir, cleanSpec);
    if (
      strict &&
      !fileSet.has(candidateBase) &&
      !/\.[cm]?[jt]sx?$/.test(cleanSpec)
    )
      return skip(
        "unsupported-export",
        "Node ESM requires a file extension. Candidates: " +
          candidates(candidateBase).join(", "),
      );
    const hit = probe(candidateBase);
    if (conflict.length) return ambiguous();
    if (hit) {
      return {
        resolvedTargetId: hit,
        confidence: "confirmed",
        resolutionMethod:
          hit.includes("/index.") || hit.startsWith("index.")
            ? "relative-barrel"
            : "relative-path",
        explanation: `${context}. Resolved relative specifier '${cleanSpec}' from '${sourceFileId}' to '${hit}'.`,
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
            const mapped = targetTpl.replace("*", () => captured);
            const candidateBase = joinPosixPath(
              tsConfig.pathBase ?? tsConfig.baseUrl,
              mapped,
            );
            const hit = probe(candidateBase);
            if (conflict.length) return ambiguous();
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
          const candidateBase = joinPosixPath(
            tsConfig.pathBase ?? tsConfig.baseUrl,
            targetTpl,
          );
          const hit = probe(candidateBase);
          if (conflict.length) return ambiguous();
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

    if (
      tsConfig.baseUrl &&
      tsConfig.declaredBase !== false &&
      !cleanSpec.startsWith("#")
    ) {
      const baseCandidate = joinPosixPath(tsConfig.baseUrl, cleanSpec);
      const hit = probe(baseCandidate);
      if (conflict.length) return ambiguous();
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
      const hit = probe(rootCandidate);
      if (conflict.length) return ambiguous();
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
      probe,
      conditions(stmt, node),
      scope,
    );
    if (conflict.length) return ambiguous();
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

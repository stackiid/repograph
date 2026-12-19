# Reviewed extensions, API 1

Only a maintainer can add code by importing a local TypeScript module into src/core/extensions/builtins.ts and rebuilding. There is no runtime installer, plugin URL, user script field or uploaded JavaScript runner. Profiles and Markdown are data. All extensions run with the trust and privileges of application code. Review their imports, network, memory and storage behavior. Reject code that makes requests or reads unrelated data. Failure handling does not sandbox malicious code, infinite loops, global changes or asynchronous work. Only synchronous callbacks are supported.

## Register an analyzer

```ts
import type { AnalysisExtension } from "./contracts"

export const cycleCount: AnalysisExtension = {
  api: 1, id: "cycle-count", title: "Cyclic files", kind: "analyzer",
  run: files => String(files.filter(file => file.cycle).length)
}
```

Add the import and the declaration to the existing registerExtensions array. IDs are unique, lowercase and hyphenated, at most 48 characters, starting with a letter. The first valid registration owns the ID and parser languages. Incompatible API versions, duplicates and invalid declarations are skipped and reported in Insights under Extensions. Use a new API number and a migration guide for incompatible changes. Remove the registration and rebuild to roll back.

| Contract | Input and output | Failure behavior |
|---|---|---|
| parser | The existing typed ParserAdapter provides languages, capabilities, limitations and parseFile. It receives a path, source and language. Return ParsedFileResult with normalized records. | Parsing failures and malformed top-level arrays become a file diagnostic. Cancellation propagates. Full graph validation can still reject invalid nested evidence. |
| analyzer | A frozen list of frozen file facts with project-relative ID, local fan-in and fan-out, cycle membership and line count. Return up to 1024 characters of plain text. | Exceptions and invalid values produce a local error for this result. |
| overlay | The same facts. Return one badge per marked ID, each with a plain label of at most 80 characters. | Duplicate or unknown IDs reject the entire overlay. Highlights are optional and transient. |
| exporter | The same facts. Return one to 64 named nonnegative safe integer counts. | The host validates keys and values and previews JSON. Only an explicit user action requests a download. |

File paths may be private. Project extensions receive no source bodies. Parser code necessarily handles repository text. No callback should log input, use remote code, read browser storage or execute project code. Add Vitest fixtures for success and failure in src/test/workflows and exercise visible controls on the production build. See [architecture](SYSTEM_OVERVIEW.md).

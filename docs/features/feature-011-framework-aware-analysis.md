# Feature 011 - Framework-aware analysis

Macro-phase 2 · COMPLETE · Required for this phase · Completed 2026-12-12

Related features and dependencies are 003, 008. See [ADR 002](../architecture/ADR/002-phase-two.md) and the [tested capability matrix](../architecture/LANGUAGE_CAPABILITIES.md).

## Problem and user story

Generic JSX and hook-name matching could suggest a framework from unrelated names. There was no structured finding with rule provenance.

As a frontend developer I want the location and reason behind a route, hook, component, service, provider or store finding.

## Scope, algorithm and result

Added binding-aware React and React Router rules, then selected Next.js, Vue, Pinia, Angular, Svelte and Redux Toolkit APIs. Inspect Babel nodes, named and namespace imports and detected shadowing. Require matching value imports and syntax, deduplicate by role and location and label convention-based results inferred.

FrameworkFinding stores framework, role, label, rule method, confidence, explanation and one-based location on the file. The inspector and escaped Markdown use these records. JSON preserves them without needing source.

## Interaction and recovery

Select a file to see findings and jump to a source location. A file without evidence has no invented framework badge. Reopen a source-free snapshot to read the explanation without a preview.

Import progress covers parsing and resolution. Cancel discards the active job. A malformed project or snapshot shows a recoverable failure. Fix the affected source or import a known good copy. Unsupported files can appear as metadata. Locations are text-labeled, keyboard-accessible controls. Source actions are unavailable when the snapshot omits source. Use Table View as a graph alternative.

## Storage, safety and cost

Babel syntax and the normalized adapter records feed local analysis. The analysis worker and its local fallback never run project code. Local files generate no network traffic. Only an explicit public GitHub import requests remote repository data. Explicit Save uses IndexedDB. Schema 1.1.0 reads validated 1.0.0 data without reconstructing missing evidence. Reanalyze original files for new fields. Keep the original ZIP and a 1.0.0 backup for rollback. Default JSON strips source and evidence snippets but retains names, paths and derived labels. Review exports before sharing.

The parser and index stay outside the view layer. Reference and flow collections each stop at 200,000 records. The integrated 800-file TypeScript chain had a 455.6 ms median worker total in Chromium. This is a regression workload, not an individual feature timing. See [benchmarks](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and tests

- `src/core/frameworks/detect.ts`
- `src/features/frameworks/FrameworkFindings.tsx`
- `src/core/frameworks/context.ts`
- `src/core/frameworks/react.ts`
- `src/core/frameworks/importedApis.ts`
- `src/core/contracts/frameworks.ts`
- `src/core/parsers/javascript/visit.ts`
- `src/features/inspector/RightInspector.tsx`
- `src/core/export/markdown.ts`
- `src/test/languages/frameworks.test.ts`
- `tests/browser/phase02.py`

The [change inventory](../release/CHANGES_02.md) lists all added and changed files, including shared contracts and configuration. None removed.

- `node_modules/.bin/vitest run src/test/languages` passed all 26 tests, including 5 for this feature.
- `npx --no-install tsc --noEmit` and `npm run build` passed. `npx --no-install vitest run` passed 95 tests.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase02.py` passed. See [full verification](../release/PHASE_02_REPORT.md).

## QA reproduction and observed results

Select Page.tsx in the mixed project and follow the React Router evidence for /orders. The Chromium check opened the source. The fixture suite also rejects filenames, strings, unrelated imports, type-only bindings and shadowed hooks. See [QA methods](../testing/MANUAL_QA.md) for the distinction between browser automation and visual inspection.

## Acceptance

- [x] React hooks, context provider, JSX role and literal route detection have source evidence.
- [x] Every listed additional API family has positive fixtures and decoys are rejected.
- [x] Findings persist in source-free JSON and out-of-range evidence is rejected.

## Non-goals, false positives and missed cases

An injectable can serve a role other than a service, and a JSX helper can resemble a component. Wrappers, automatic JSX runtime, templates, file-based routing, computed paths and indirect re-exports may be missed. No .vue or .svelte template parser is claimed.

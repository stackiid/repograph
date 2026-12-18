# 056 - Local secret-pattern scanner

Macro-phase 8. Status COMPLETE. Required for this release. Completed 2026-12-13. Related features and dependencies include 005, 006, 046, 055.

## Problem and user story

Candidate text could be repeated in derived evidence or previews. A developer needs a safe starting point for local review.

I can inspect a masked candidate and its line, ignore known fixture paths and keep those files in my graph.

## Before this change

A basic local matcher produced limited previews without dedicated exclusions or broad leakage checks.

## Scope and implemented behavior

Seven pattern families, multiple matches per line, bounded findings and local exclusions now feed Health. Scanned text is masked before analysis and display. Original text remains available for Save and explicit source export.

Match fixed private key, AWS, GitHub, Stripe, Slack, bearer and generic assignment rules by line. Skip common examples and overlaps. Replace matched spans with equal-length text, mask key blocks, hide a whole line at 64 matches and list the first 500 candidates.

## Interaction and recovery states

No matches means no candidate list. Invalid exclusions leave the prior list active. Opt-out disables the editor. Skips and truncation generate diagnostics. Cancellation uses the analysis job. Binary or unreadable files have no text to check.

## Contracts and persistence

AnalysisSettings extends graph options locally. The exclusion validator accepts at most 64 literal project-relative paths up to 256 characters each. A trailing slash matches a folder. Findings retain file, line, rule and masked preview.

Preferences apply across projects on subsequent analysis. Snapshot options omit the exclusion list. Graph schema stays at 1.2.0. Imported snapshots do not trigger a rescan.

## Runtime boundaries

Fixed JavaScript expressions in the local worker or fallback. No additional package.

No requests, credential checks or reporting service.

The viewer and source search mask known text independently. Explicit Save and source-inclusive downloads keep original data. Excluded or disabled files can contribute sensitive metadata.

## Accessibility and cost

Labelled controls, described limits, inline alerts and keyboard-accessible finding actions.

Screen lines before testing each family. Yield between files. The scanner tests include a match beyond 5,000 characters and 503 candidates. Extra masked copies increase memory for large text.

## Implementation files

- `src/core/security/secretScanner.ts` (Changed)
- `src/core/security/scanInventory.ts` (Added)
- `src/core/security/patterns.ts` (Added)
- `src/core/security/exclusions.ts` (Added)
- `src/core/analysis/analysisInput.ts` (Changed)
- `src/core/analysis/analyzeProject.ts` (Changed)
- `src/core/analysis/parseInventory.ts` (Changed)
- `src/core/contracts/validateGraph.ts` (Changed)
- `src/core/search/projectSearch.ts` (Changed)
- `src/features/privacy/ScannerSettings.tsx` (Added)
- `src/features/settings/preferences.ts` (Changed)
- `src/features/health/HealthPanel.tsx` (Changed)
- `src/features/health/AnalysisDiagnostics.tsx` (Changed)
- `src/features/source-viewer/SourceViewerModal.tsx` (Changed)
- `src/features/inspector/RightInspector.tsx` (Changed)
- `src/features/inspector/EdgeInspector.tsx` (Changed)
- `src/workers/analysisProtocol.ts` (Changed)

No source files were removed. See [the full inventory](../release/CHANGES_08.md) for shared changes.

## Tests and outcomes

- `src/test/trust/scanner.test.ts` (Added)
- `tests/browser/scanner_checks.py` (Added)
- `tests/browser/phase08.py` (Added)

`python -B tests/browser/phase08.py` exited 0. The privacy, scanner, keyboard, virtual-reader and diagnostics scenarios passed. `npx --no-install vitest run` exited 0 with 214 tests across 55 files. The [release report](../release/PHASE_08_REPORT.md) records setup, other commands and outcomes.

## QA steps and observations

Use the two-file synthetic ZIP with fixtures/ excluded. Health listed one candidate, two files remained and no test value appeared in preview, browser console, requests or default JSON.

## Acceptance criteria

- [x] Synthetic matches, key blocks, long lines, examples and duplicate occurrences
- [x] Exact file and folder exclusions, invalid input, opt-out and ZIP extraction
- [x] Redacted UI and default output, original opt-in source, no logging or upload

## Limits, interpretation and recovery

This is a pattern aid only. Masked identifiers or configuration can change static relationships. A missing key footer can hide the rest of a file. Generated strings can match. Short, split, encoded, excluded or unknown credentials and values resembling placeholders can be missed.

Correct preferences and reanalyze the trusted original ZIP. Remove actual secrets from the source. Inspect metadata and source-inclusive files privately.

See [ADR 008](../architecture/ADR/008-phase-eight.md), [test instructions](../testing/TEST_STRATEGY.md) and the [feature index](FEATURE_INDEX.md).

# Phase 1 test strategy

Install from the lockfile, then run from the repository root.

```sh
npm ci --legacy-peer-deps --no-audit --fetch-retries=1
npx --no-install tsc --noEmit
npx --no-install vitest run
node tests/architecture.mjs
python tests/verify_release.py
npm run build
```

The package has no lint script or lint configuration. The original engine and hygiene suites remain in place. archiveLimits exercises directory and inflation limits. snapshotContracts imports the original v1 fixture and mutates nested records. analysisFoundation covers adapters, evidence, resolution, worker protocol and filtering. recovery covers both demos, mocked public requests, malformed inventory, settings and escaped output. performance checks chain sizes. The separate architecture check checks both emitted runtime imports and static TypeScript declarations, resolving aliases and type-only dependencies.

## Browser environment

The test harness requires Python 3, Playwright and Chromium. The application requires none of those test tools at runtime. The optional axe scan runs when AXE_JS points to axe.min.js. A missing AXE_JS prints a skip. For the recorded run, Playwright 1.62.0 and axe-core 4.10.3 were installed outside the product dependencies.

```sh
python -m pip install playwright==1.62.0
python -m playwright install chromium
npm install --prefix ../qa --no-audit --no-fund --ignore-scripts axe-core@4.10.3
AXE_JS=../qa/node_modules/axe-core/axe.min.js python tests/browser/phase01.py
```

Use CHROMIUM_BIN for an existing compatible executable. The script starts a loopback static server, creates isolated profiles, downloads into temporary browser storage and closes the server. Review [scenarios](MANUAL_QA.md), [benchmarks](PERFORMANCE_BENCHMARKS.md) and [actual commands](../release/PHASE_01_REPORT.md). Browser automation is separate from the unchanged Pages workflow.

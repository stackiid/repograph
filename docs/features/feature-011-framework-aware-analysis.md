# 011 - Framework-aware analysis

Macro-phase 2. Baseline status PARTIAL.

## Observed boundary

JSX and hook matches need framework-specific tests. Evidence location: src/core/parsers/babelJsTsAdapter.ts. coreEngine.test.ts (partial).

## Requirement

Build deterministic framework adapters, starting with React and then justified targets such as Next.js, Vue, Angular, and Svelte. Detect routes, components, hooks, providers, stores, services, and framework conventions only when source evidence supports them. Do not infer application behavior from filenames alone.

## Acceptance pending

framework-specific fixtures, evidence-backed findings, false-positive tests, and capability/limitation documentation.

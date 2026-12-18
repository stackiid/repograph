# Phase handoff

1. Read the [baseline](../architecture/BASELINE_AUDIT.md) and [feature registry](../features/PHASE_STATUS.md). Track changes only for the authorized phase. Keep passing original tests.
2. Run [typecheck, unit tests, architecture checks and the production build](../testing/TEST_STRATEGY.md). Check browser behavior on a static subpath and run the independent file consumers and schema check. Review errors, accessibility, input bounds, network, persistence compatibility and [performance](../testing/PERFORMANCE_BENCHMARKS.md).
3. Review the full changed-file inventory. Update feature documents, dates, evidence, remaining limits, changelog and phase report. Use the existing package manager, workflow and lockfile.
4. Archive the RepoGraph directory with source, tests, docs, root manifests and build configuration, including the Pages workflow. Exclude dependency trees, caches, outputs, Git history, credentials, private data and local logs.
5. From this checkout run `python tests/verify_release.py ../RepoGraph_Phase_7_Verified.zip`. Compare all bytes and check CRCs. Extract into a fresh directory, repeat the locked installation and regression checks, and recheck the archive. The verifier is scoped to Phase 7 and the first 54 numbered features. Update its expected completion set for subsequent approved phases.
6. Compare both generated files in dist across the original and extracted builds. Test a production subpath with opt-in offline launch, a rejected upgrade and a successful replacement. Keep index.html and repograph-sw.js together on the static host.
7. Deliver the verified ZIP and report. Wait for explicit confirmation before starting the next phase. A local static test does not publish a site.

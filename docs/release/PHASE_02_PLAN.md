# Phase 2 implementation plan

Input is RepoGraph_Phase_1_Verified.zip, SHA-256 22a81c4569e5e5f2fac007d9b7d8dcde1151237e7ba63df11760f078e39fe47b. Byte comparison passed for 201 files. Baseline typecheck, 69 tests, build (1,598.62 kB, 463.10 gzip), registry and architecture checks passed. No lint setup. Preserve the original fixture, workflows, npm lock and public module entry points.

| ID | Existing gap and planned changes | Acceptance and negative checks |
|---|---|---|
|009|Replace the line scanner with Python syntax trees. Resolve repository packages and aliases.|Multiline imports, local roots, aliases, cycles, damaged syntax, comments, reflection and failed lookup.|
|010|Add Java, then Go through independent parser and resolver modules.|Test packages, signatures, aliases, ambiguous targets, unsupported forms and recovery for each.|
|011|Use Babel syntax and imported bindings to identify React conventions, then named framework APIs.|Test real imported APIs, aliasing, same-name decoys and non-code text. Expose evidence in the inspector.|
|012|Build a normalized, indexed cross-file definition and reference model with spans and scope.|Determinism, local shadowing, re-exports, stale IDs, navigation and old snapshot compatibility.|
|013|Trace direct calls and limited argument and return relationships.|Known and inferred targets, ambiguity, callbacks, runtime-only expressions, cycles and bounded paths.|

Implement in order with focused checks, then run the full suite. Validate untrusted data, display unsupported states, test navigation, keyboard access and cancellation in Chromium, review network requests, run the same benchmarks, update feature records and verify the extracted ZIP. No Phase 3 work.

## Dependency decision before implementation

Babel handles JavaScript and TypeScript. There is no native browser Python, Java or Go syntax API. Line matching lacks the nested syntax and error locations needed here. Lezer's JavaScript grammars avoid a separate WebAssembly download, server or interpreter. Python addresses the existing gap. Java adds class-based packages. Go adds module-based imports. These share Lezer common, LR and highlight. The registry lists MIT licenses, updated package metadata on 2026-12-11 for Python 1.1.22, Java 1.2.4 and Go 1.0.3 and on 2026-11-25 for common 1.5.7. The reported unpacked grammar sizes are 135,533, 244,959 and 102,628 bytes respectively. Compare the actual production gzip delta after integration. Use pinned versions and existing TypeScript tooling. Treat all source as text, never load grammar code from the analyzed project, isolate parse errors and keep the worker cancellation path. Larger grammar sets and runtime compilers add cost outside this delivery.

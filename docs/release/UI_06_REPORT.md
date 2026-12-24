# RepoGraph UI Phase 6

19 December 2026

The baseline is RepoGraph_UI_Phase_5_Verified.zip, 794 members, SHA-256 89cb2e1ca39e21505077a09af8952d5a2454f0a7651c67fba8033f6390fa8747. Keep that source archive and its site manifest for rollback. The [interaction guide](../ui/REVIEW.md) covers loading, graph motion, investigation, recovery and export. See the [file inventory](CHANGES_UI_06.md) and [test instructions](../testing/FINAL_ACCEPTANCE.md).

## Implementation

The public shell and Import use an inline indicator and local assets. The workspace uses the same graph motif. Browser animations, SVG paths and frame callbacks handle playback, easing, movement and live reduced-motion changes. No code, audio or images from the supplied reference recording are distributed. Font Awesome supplies interface controls. React Flow corner attribution is hidden via its documented option. The distribution adds the exact MIT license files from both installed xyflow packages to the existing notices.

The review overview reuses the engine's change-impact, architecture and risk calculations. Saved views and decisions still use the existing revision check. The conflict flow keeps the open copy available for export. SVG and print share report identity and creation time. The PNG picker is independent of analysis, source opt-in and saved data.

No dependency, lockfile, project schema, database version, analysis algorithm, license or hosting address changed. This review build does not publish anything. Contact remains simulated locally and analytics remain off. No final policy terms, data retention periods or new reuse rights have been approved.

## Acceptance evidence

Run the current CI workflow, the benchmark suite and the two original-build upgrade checks described in [integrated acceptance](../testing/FINAL_ACCEPTANCE.md). The new test cases cover first paint under a blocked response, transition state, directed cycles, sequential playback, interruption, drag settling, persisted preferences, review navigation, PNG scope changes and small-screen sizing. The export consumer tests open the actual image, report and data outputs. The companion verification record stores final results, archive hashes, timings and any limits outside this source tree to avoid a self-referential checksum.

Real Android and iOS devices, Windows Chrome, NVDA and VoiceOver still require owner-side validation. Browser automation is a lab check. Publication, final policies and optional services remain outside UI Phase 6.

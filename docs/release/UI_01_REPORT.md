# RepoGraph UI Phase 1

16 December 2026 | Foundation, brand and product journey

## Baseline and constraints

The accepted `RepoGraph_Phase_10_Verified.zip` was checked before any edit. All 593 files matched. Its dependency, production, unit, documentation, accessibility, browser and benchmark gates passed. Node 24.24.0, npm 11.21.3, Python 3.12 and Chromium 158 on Linux were used for the handoff. The prior pair is the rollback reference.

| Rollback input | SHA-256 |
|---|---|
| Phase 10 ZIP | `401dd0e3ee6a54c97dcfc47c2fe6b8b5c0bf63ee026322dfd95a16c71543b299` |
| Phase 10 index.html | `dce2d3f62b2651205c563e8320cb7841f4375cec952c61673a556cdfc30b956d` |
| Phase 10 repograph-sw.js | `517be0bbbd502af1671771ba1f103000c3dda70a51d73095653697f6124594ae` |

## Delivery boundary

Production retains the working single-file application plus its service worker. The foundation changes the identity, semantic styles, typography, graph label and edge treatment, theme preference fallback and source destination. Explicit and legacy settings survive, including saved dark defaults that cannot be distinguished from intentional choices. The project dashboard accepts `#saved`. Local settings and storage keys, analysis engine, contracts, worker analysis messages, formats, dependency lock and existing licensing remain compatible.

The separate [route rehearsal](../ui/ROUTES.md) proves two entries on the Pages subpath. The review screens are a design prototype. ZIP and GitHub controls in the prototype lead to fixed examples. File selection, actual analysis and exports stay in the working app. See the [design and assets](../ui/BRAND.md), [feature ledger](../ui/COVERAGE.md) and [file inventory](CHANGES_UI_01.md).

## Checks

Use the QA environment in [final acceptance](../testing/FINAL_ACCEPTANCE.md) with Node 24. Run `npm run check:dependencies`, `npm ci --ignore-scripts --legacy-peer-deps --no-audit`, `npm ls --all`, `npm run ci` and `npm run benchmark`. The full CI run includes a split-build rehearsal. Set `RG_UI_PREVIOUS` as described in the route map for a real Phase 10 upgrade. The standalone check covers the original 11 browser suites plus UI 1. The new suite checks same-origin saved data, the worker, empty public storage, direct links, theme and reduced motion after reload, real app widths, sample navigation, long chain and layered graph search. The review uses viewport emulation. The companion verification file records measured results, artifact digests and the clean rebuild.

Package with `npm run package:source -- ../RepoGraph_UI_Phase_1_Verified.zip` using a fresh path. Verify with `python -B tests/verify_release.py ../RepoGraph_UI_Phase_1_Verified.zip`. Extraction into another directory and comparison of both production files and the regenerated ZIP are required for handoff.

## Pending review

Review the 16 px optical mark, warm and dark palettes, graph-first phone layout, file density, evidence and motion in the accompanying reference set. No public deployment, license grant, analytics, contact message or remote project fetch is required. Physical devices, other browser engines and native screen readers remain separate checks. Public pages and final editor layouts are future phase work. Stop after this handoff for Ubaid's approval.

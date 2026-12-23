# Brand and interface foundation

## UI Phase 5

The graph loader uses five CSS branches. Light travels from the hub toward its neighbors while work is pending. A stable hub and text communicate the same state with reduced motion. The toolbar, resize controls, folder tree and status bar use the existing palette and locally packaged Font Awesome Free symbols. The loader geometry is original. No new fonts, external artwork or license terms were introduced.

## UI Phase 4 icon inventory

Live pages, the review build and the workspace use Font Awesome Free icons supplied by the locked packages, including the diagram, disclosure, checkbox, tree and viewport controls. The approved RepoGraph mark remains the product identity. Graph geometry and browser control tracks are drawn by the application. The historical Material file and license remain in source for provenance. They are unused by the distributed pages.

## UI Phase 2 direction

Ubaid approved a warm, bright reading surface, device theme with manual override, comfortable spacing with a compact alternative, and a focused graph before the phone file list. Use one primary Home action, **Reveal my code map**. Use the bundled Pulse Commerce demo consistently. The highlighted relationship is `src/main.tsx` importing `./App` at line 3. The review shows four of 19 files. It does not claim full graph coverage.

Preserve the spelling **RepoGraph**. Use the seven-node icon with an upright Inter wordmark, weight 720, tracking -0.045 em and an 8 px gap. Allow the compact header variant at 14 px and a 6 px gap. Keep filenames in JetBrains Mono. Use the original letter casing for source and user data. Keep the symbol upright on burnt orange #C43C0B with pale gold #FFF0B4 nodes. The original has a large black margin. At tab size its visible artwork measures about 6 px. The replacement optical artwork covers 13.1 by 14.2 units on a 16-unit grid. The larger, more open master uses a 24-unit grid. Review both in light and dark surroundings.

## Implementation

- `src/core/contracts/brand.ts` holds geometry shared by React and the PNG composer. `src/shared/brand/` owns BrandMark, Wordmark, action roles and reviewed assets. Header, toolbar, print and PNG reuse this identity. An enabled offline launch uses the same HTML. Future public and social artwork will use the master.
- `favicon.svg` and the 16 px PNG use optical geometry. `master.svg` is the scalable large mark. ICO contains 16, 32 and 48 px PNGs. Additional PNGs cover 32, 48, 96, 180 (touch), 192 and 512 px. `node tests/ui/marks.mjs --write` and `python -B tests/ui/raster.py` regenerate the vectors and pixels from the contract in a Chromium QA environment. Review raster changes before updating `tests/ui/assets.json`.
- `src/shared/theme/` owns palette, 4 px spacing, control and card corners, elevation, typography, densities, motion and the Phase 10 variable map. Fixed node widths retain the original layout contract. Primary labels use 15 px or 14 px at normal zoom. Full paths remain available in the graph description, explorer and inspector.
- Light uses paper #FFF8ED, ink #291E19, action #B4360C and connector #856959. Dark uses paper #231E1D, panel #1B1918, ink #FFF3DE, action #FF8A50 and connector #BD9D84. Use gold #FFBA40 or #FFBC3D for highlights with the contrast-tested focus and text variants. Use a 1.85 px ordinary edge and a 3 px selected path at normal zoom, with text, arrow direction, opaque label backgrounds and dashes for inferred links. Contrast checks in `tests/ui/contrast.mjs` measure the token pairs. Dense graph fit and semantic zoom require UI 5 review.
- Interaction timing uses a 90 ms press, 120 ms hover and 200 ms panel entrance. Home traces one connection once in the study. Reduced motion suppresses movement. UI 2 uses CSS, the existing landing hook and Motion Mini for panel entrances on separate elements. See the [control guide](INTERACTIONS.md).
- The reference set lives in `tests/ui/`, grouped by Home, Import and Workspace. `stage.mjs` creates the replayable examples from these files. Demo progress is a review frame. The real loader continues to follow analysis events.

## Permission record

Ubaid confirmed permission to use and refine the supplied seven-node mark. The original artwork and the earlier refined study informed a new vector implementation. The original is retained separately. No original-project license was added or changed. Proposed boundary for a later written decision only: consider a scoped grant for audited parser, resolution, graph and contract files after reviewing dependencies, contributor rights and embedded brand references. Exclude identity, UI, design assets, demos, site copy and export styling from that proposal. No scope or license has been approved. Do not advertise an open-source grant. Existing third-party terms remain in force.

| Input | SHA-256 |
|---|---|
| Supplied Repograph Logo.webp | `fa6903cabb138f54f04d3b7ab7f515813e2d75b47acabf4cccc822a7cd5e750e` |
| Prior RepoGraph_UI_Icon_Review.zip | `ee37dd4244e9c4abf0f9ff3583cb385e8c4a87e54586a5c3534a3ab807fc226c` |
| Approved RepoGraph_UI_7_Phase_Plan.md | `2d68ec9b0bb0c4e239ab735c24240c43f432807804e8e702e0026c1193a03643` |

## Third-party assets

| Source | Local inventory and terms |
|---|---|
| [Inter](https://github.com/rsms/inter) from @fontsource-variable/inter 5.3.2 | Unmodified Latin variable normal WOFF2 subset. Copyright 2016 The Inter Project Authors. [SIL OFL 1.1](../../src/shared/theme/fonts/inter-OFL.txt) |
| [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) from @fontsource-variable/jetbrains-mono 5.3.1 | Unmodified Latin variable normal WOFF2 subset. Copyright 2020 The JetBrains Mono Project Authors. [SIL OFL 1.1](../../src/shared/theme/fonts/jetbrains-mono-OFL.txt) |
| [Material Symbols](https://github.com/google/material-design-icons) from @material-symbols/svg-400 0.51.0 | Google, Rounded account_tree. Local path retained, fill and presentation attributes adapted for the review. [Apache 2.0](../../src/shared/brand/assets/Apache-2.0.txt) |
| [Font Awesome Free](https://fontawesome.com/license/free) 7.3.1 | Fonticons, Inc. Existing named solid icons under CC BY 4.0, code under MIT. Review embeds the package notice. |

No third-party network font, icon kit or analytics script. The release inlines both font notices and the Motion family grants with the HTML. UI 2 regenerated the SVG, ICO and PNG family from the existing geometry with the approved warm colors. The original source permission is unchanged. The reviewed binary and SVG allowlist and SHA-256 file cover these assets independently of the unchanged [package inventory](../dependencies/INVENTORY.md).

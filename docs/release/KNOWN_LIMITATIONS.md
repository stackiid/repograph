# Supported scope and known limitations

## Interpreting a graph

- JavaScript, JSX, TypeScript and TSX use Babel. Python, Java and Go have bounded Lezer adapters. Some files are listed or searchable without syntax support. See [language and framework evidence](../architecture/LANGUAGE_CAPABILITIES.md) for the precise boundaries.
- Computed paths, runtime loading, build configuration, overload dispatch, reflection, wrappers and generated code can hide dependencies or make candidates ambiguous. Calls, data flow, risks, routes, components, test suggestions and JSX relationships are static clues. Check source before acting. A passing consistency check cannot verify provenance or prove behavioral equivalence.
- Unsupported or excluded files, truncated searches, parse errors, masking and projection into clusters affect what is visible. Read Health, filters and the legend. Use Table View or zoom into a neighborhood for dense graphs. Search bounds and rendering budgets limit work. Synthetic timings on one host cannot predict latency or memory use on another project.

## Data and recovery

- ZIP limits default to 60 MiB compressed, 150 MiB expanded, 2,500 retained files and 1.5 MiB per text file. Preparation, binary detection and exclusions can reduce coverage. Graph and portable bundle inputs are bounded separately at 64 MiB. Keep the original ZIP.
- IndexedDB, preferences and the opt-in cache belong to the current origin and browser profile. Quotas, private browsing, clearing and eviction can remove them. Storage can contain plaintext source. A stale save stops instead of merging. A matching save timestamp is a concurrency check within this client, with no cross-device synchronization. Older versions and explicit deletion are outside this guard.
- Updating needs a complete new ZIP. Changes to configuration, invalidation or a cold start may force a full analysis. Named views, drafts, profiles and decisions have their own storage and export paths. A portable graph is not a backup of every preference and note. See [format details](../contracts/FORMATS.md).
- Default graphs omit source bodies and evidence snippets. Paths, symbols, rules and findings still carry information. Explicit source inclusion, view notes and decision exports can be sensitive. Scanner coverage is incomplete and examples can trigger false matches. Inspect files and diagnostics before sharing.

## Environment and export

- Local work uses the downloaded app. Optional public GitHub access is subject to connectivity, rate limits and repository constraints. Strict mode blocks app-initiated public imports and installation actions. Browser checks for an installed worker may still reach the static host. Offline cold start requires a prior successful installation on HTTPS or localhost, a suitable URL and working storage.
- The print dialog and Save as PDF options depend on the browser and operating system. Raster PNG is finite even at 16K. Beyond native pixels use SVG where appropriate. Browser memory, geometry limits, available fonts and downstream renderers affect export fidelity. See [PNG support](../features/PNG_EXPORT.md).
- Extensions require review and bundling. There is no runtime third-party plugin loader. CI tools are separate from the client. The project owner has not supplied a redistribution license. See [dependency terms](../dependencies/REVIEW.md).
- Release testing covered Linux Chromium, simulated public API responses, loopback static hosting and a virtual reader. Native assistive technologies, other browser engines, physical mobile hardware, a live GitHub account, hosted Actions and a public Pages deployment were outside this run. No general accessibility certification or security guarantee is implied.

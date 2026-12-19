# RepoGraph Phase 10

14 December 2026 · Feature 070 · Integrated release of 001 through 070 and the Phase 6.1 PNG extension

## What changes for you

- When two tabs have the same saved project open, saving in the older tab after a new save or deletion stops with a warning. Export the open work before reloading. RepoGraph leaves the newer record alone. Importing a snapshot with an existing project ID asks before replacing that project.
- JSON and portable imports reject duplicated or contradictory relationship evidence, including in older formats. A bad import leaves healthy local projects available. Recover from an intact export or rebuild from the original source ZIP.
- Source preview and its keyboard command now agree when a source-free snapshot contains filenames such as `constructor`. The overview labels the on-device measurements as a local analysis summary.

## Compatibility and use

Open a local ZIP, explore dependencies or switch to the keyboard-accessible table, then inspect evidence or save a view. Compare revisions, review architecture and framework candidates, and export reports or diagrams. The application remains a static browser app. No new runtime package, account or migration step is needed. Graph 1.2.0 still reads valid 1.0.0 and 1.1.0 graphs. The portable container and IndexedDB stay at version 1.

After an upgrade, refresh any installed offline copy while online. Close old tabs before editing. A project saved with source can be more complete than the default export. Keep the original ZIP and review the [data formats](../contracts/FORMATS.md) before replacing anything.

## Release checks

CI now exercises every browser suite and fails on missing required accessibility tools. The source packager checks all 70 feature records, reports and archive bytes. See [verified results](PHASE_10_REPORT.md), [limits](KNOWN_LIMITATIONS.md), [all files](CHANGES_10.md) and [reproduction steps](RELEASE_PROCESS.md).

# Decision 001. Preserve v1 and isolate expensive imports

Accepted 2026-12-12 for Features 002 through 008.

Keep React, Vite, npm, existing libraries, schema 1.0.0 and IndexedDB version 1. Add optional location and resolution metadata. Derive folders from paths to avoid a second serialized inventory. Validate the full structure on read and write. A fixture captured with the supplied serializer tests backwards reading. No stored fields require a migration. For incompatible future changes, dispatch by explicit version and migrate a copy. Never overwrite the only recoverable record during a failed read.

Separate the central directory from inflation. JSZip remains useful for demo and public ZIP creation. Native streaming raw DEFLATE enforces an output limit before returning a member. Older browsers may require stored ZIPs.

A baseline 800-file direct run reached 63.9 ms before rendering or archive extraction. Separate import work from the UI with a per-job inline worker. Keep a validated main-thread fallback for blocked workers. This increases bundle size, and fallback cancellation can wait for synchronous work. Selection and layout remain in the UI. See [measurements](../../testing/PERFORMANCE_BENCHMARKS.md).

Roll back with the prior source and lockfile after exporting important workspaces. Keep the original ZIPs for reanalysis. The previous reader cannot interpret every new confidence explanation. No database reset is required for this release.

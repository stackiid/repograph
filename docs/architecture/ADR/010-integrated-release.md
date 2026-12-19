# ADR 010. Preserve workspace revisions and validate release evidence

Accepted on 14 December 2026 for Feature 070.

A second tab can save a valid yet obsolete graph. A syntactically valid download can also contradict its own relationship evidence. Both problems cross feature boundaries. The interactive inspector, offline restore and import must agree on what they accept.

- Check the expected workspace save time against IndexedDB inside the replacing transaction. On first creation require an absent key. On later saves advance the stored time by at least one millisecond. Signal a conflict and leave export available on mismatch. A separate read before the transaction could race. Merging graphs would require user choices about competing revisions.
- Keep the same database and portable formats. Check relationship sets and confidence against the stored statements before migration. Share the priority order with the analyzer. This is an internal consistency check. It cannot authenticate a file or establish runtime behavior.
- Keep QA tooling separate from the browser payload. Require every production suite, independent readers and accessibility output for release. Record actual measurements and compare the distributed source with a fresh build. A short workflow smoke test remains available to contributors.

The write guard reads an existing record during replacement, so costs increase with saved graph size. The [benchmarks](../../testing/PERFORMANCE_BENCHMARKS.md) include save measurements. Cross-tab tests cover re-saving and stale edits. See [operational limits](../../release/KNOWN_LIMITATIONS.md) and [rollback](../../release/RELEASE_PROCESS.md).

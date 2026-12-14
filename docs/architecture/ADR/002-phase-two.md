# ADR 002 - Browser syntax trees and scoped relationships

Accepted 2026-12-12 for Phase 2. See the [pre-implementation plan](../../release/PHASE_02_PLAN.md), [coverage matrix](../LANGUAGE_CAPABILITIES.md) and [notices](../THIRD_PARTY_NOTICES.md).

## Grammar choice

Babel already covers the four JavaScript and TypeScript variants. Its parser AST types come from the existing @babel/types 7.29.8 package, now explicit and pinned for type-only use. The prior Python line scanner could not reliably identify comments, multiline declarations, nesting or errors. Browsers have no Python, Java or Go source parser. A hosted analyzer would send project data away. Compiler runtimes and separately loaded grammar binaries increase installation and offline complexity.

Use pinned MIT-licensed @lezer/python 1.1.22, @lezer/java 1.2.4, @lezer/go 1.0.3 and @lezer/common 1.5.7 with shared @lezer/lr 1.4.13 and @lezer/highlight 1.2.5. These are JS packages with recent registry activity recorded in the plan. Recheck versions, advisories, fixture coverage and compressed build impact before changing them. Java exercises qualified type packages in class-based projects. Go tests a different module and package model with low additional grammar cost. Rust, C/C++, C#, PHP, Ruby, Kotlin, Swift and Dart were not added. Each needs its own grammar, resolver, supported subset and fixtures.

The intermediate build after adding the language adapters measured 603.21 kB gzip. The final single-file build grew from 463.10 to 617.23 kB gzip, including the inline worker, fallback, views, notices and new logic. There are no runtime downloads for grammars. Use existing archive limits, diagnostic isolation, abortable worker and reference limits. Syntax parsing is not proof of compilability. Very dense inputs can still exhaust browser memory.

## Data model

Keep definitions on file nodes. Build temporary maps by ID, path, local name and export. Store observations once as validated graph references with optional owner and target IDs. Static calls are a subset of those records. Flows link to a call ID. File edges remain available for the existing graph and dependency path finder. Framework rules consume Babel syntax and bindings. Views navigate by IDs and source locations without retaining syntax trees. Stop traversing exports at 64 distinct file/name pairs, leaving incomplete searches unresolved. Never choose an arbitrary overload or Go package file.

## Compatibility and recovery

Schema 1.1.0 adds optional framework evidence, reference and flow collections, scope, spans and signature metadata. Validation reads schema 1.0.0 graphs and matching workspace wrappers through a shallow copy. Original storage is unchanged until an explicit save. Missing reference data stays absent, distinct from a new empty index. No database or worker protocol version change is needed. Reject malformed nested records, dangling IDs, inconsistent flow endpoints, unsupported versions and inconsistent wrappers. Restore a known good export or the original ZIP and rerun analysis. Source-free snapshots cannot regenerate missing source.

Keep a Phase 1 backup before resaving. An older client may reject version 1.1.0. To roll back, serve the verified Phase 1 build and reopen a 1.0.0 backup or reimport original sources in a separate profile. Do not relabel new snapshots to force compatibility.

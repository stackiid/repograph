# ADR 007 | Local projects, analysis sessions and offline launch

Accepted 2026-12-13 for features 050 to 054.

## Problem

Saved graphs can contain private source and can be much larger than a view. Repository changes affect files the user has never opened. An installed app can outlive the page that installed it. These three lifetimes need separate storage and invalidation rules.

## Decision

Use a companion record in the existing IndexedDB store. The key is an array so a project string ID cannot collide with it. Keep navigation and the saved graph stable. Validate and migrate views on read, compare revisions before writes, and delete a project's graph and views together. The only automatic write is a user-enabled view draft. Never restore it over a project automatically.

Reuse successful local parser outputs only in the active analysis worker. Validate the cache generation and match exact source, adapter, language and path. Rebuild every derived relationship against the new inventory. This costs more than selectively updating a dependency subgraph but handles previously unresolved imports and newly introduced targets. A fresh worker, incompatible generation or invalid checksum forces a full pass.

Build a separate service worker from the SHA-256 digest of the final inlined HTML. The deployment path and digest define the cache name. The small asset list makes verification and invalidation practical. Keep the previous valid generation through a failed install. Intercept only the two canonical document addresses. Public repository responses and source archives have no cache route.

## Consequences and rollback

A pre-Phase 7 build may warn about unknown companion rows. Export named views before a downgrade. Clear the offline copy while this version is installed, then deploy the older HTML and reload open tabs. A view export is a readable record with no reimport action. Keep a separate project backup. Browser eviction can erase any of these local records. No lockfile, graph schema, hosting service or account changes were required.

# Deployment and rollback checklist

**Private review only.** Shipping a ZIP or running CI does not approve publication. Keep the repository variable REPOGRAPH_PUBLIC_RELEASE unset. No credentials belong in frontend config, a ZIP or an issue.

## Tested boundaries

| Item | Private build | Before a public release |
|---|---|---|
| Site | Static pages and self-contained Import document under /repograph/. Home, Guide, How it works, About and Story are indexable. | Crawl the deployed files at the canonical base and confirm status, response type, TLS certificate and HTTPS redirects. |
| Missing pages | A custom 404 and a local server test cover a nested bad URL and recovery links. | Verify true HTTP 404 and the correct page at the host. |
| Discovery | The build includes a project sitemap, a robots file, HTTPS canonicals, large-card metadata, local favicon and touch variants, alt text and a 1200 x 630 preview. | Validate a real social crawler preview. The project robots file cannot manage the origin. Merge its sitemap directive at the root only with host-owner approval. Avoid changing rules for sibling projects. |
| Policy | Ubaid Ahmad in Pakistan, worldwide audience, supplied contact address, written permission for original work subject to existing rights. Policies and contact stay noindex. | Confirm final rights for screenshots, reports, brand and possible engine licensing. Obtain reviewed text, dates, jurisdictions and retention details before publishing. Preserve third-party notices. |
| Optional analytics | Disabled. No analytics cookie, script, beacon or provider. No banner appears when there is nothing to accept. Accept, reject, manage and withdrawal use an isolated in-memory receiver in tests. | Obtain explicit approval for provider, fields, purpose, expiry and retention. Update disclosure, consent version, reviewed receiver and CSP together. Never load analytics on Import or in a workspace. |
| Contact | Local validation, topic-specific fields, honeypot, failure recovery and simulated responses only. A direct email is independent. | Confirm the receiving account and test with explicit permission. Verify recipient, processing locations, retention, server-side validation, spam controls and rate limits. Add only the approved destination to policy. A simulated response proves no delivery. |
| Storage | Preferences and profiles use local storage. IndexedDB holds workspaces, source when retained, decisions and views. Offline cache contains verified HTML for Home and Import. | Review sibling scripts, worker scopes, installed caches and headers on the actual origin. Browser limits, eviction and external downloads remain outside app control. |
| Network | Public pages use local assets. User-requested public imports contact api.github.com and raw.githubusercontent.com. Strict mode restricts app requests. Browser navigation and worker checks may still occur. | Recheck outbound requests with strict mode both on and off. Review response headers and CSP in staging. Keep worker, offline fallback, local assets and downloads functional. |
| Accessibility and performance | Automated contrast, layout, keyboard, virtual reader, interaction and performance checks. | Check Windows Chrome with NVDA, Android Chrome, iOS Safari and VoiceOver, 400 percent browser zoom, keyboard overlays and real hardware. Recheck large graphs with user-approved data. |

### Optional service contract

Only a reviewed future build may replace the null receiver in site/shared/boot.ts. The proposed in-memory event object has two fields. The page is an allowlisted public identifier. The action is view or reveal. No full URL, referral, search, form input, project data, saved identifier or device ID is supplied. The optional versioned decision would use repograph_optional_v1. Accept and reject have equal priority. Strict mode, unreadable storage and offline visits block events. No deferred event queue. Re-review the actual receiver before any activation. Keep the current public CSP and simulated contact behavior intact for this review.

## Host observations on 20 December 2026

Read-only HEAD requests against the existing Pages address returned HTTP 301 redirects to HTTPS for the root and each tested route. The HTTPS project root, public repository and developer portfolio returned 200. The planned public subpages, Import, sitemap and a nested missing route returned 404. The origin-level robots file also returned 404. These observations describe the existing host. They do not verify new deployment, settings access, custom error body, permission to change root files or service configuration. No live settings were changed.

## Rehearsal

1. Read the [test setup](../testing/FINAL_ACCEPTANCE.md). Use the exact installed versions, source archive and comparison builds. Run the release and source-screening gates. Inspect logs and review any matches privately. Rotate exposed credentials with the owner if found.
2. Test the preview at the same project base in an isolated profile. Verify strict local mode, interrupted import, save, two-tab conflict, deletion, opt-in offline launch, repair, cached startup, storage removal and rollback. Export private backups separately. Graph snapshots do not reconstruct every saved workspace record.
3. Keep the previous complete site, its manifest and worker together. Confirm both build hashes and the prior serving origin. Review legal terms, host ownership, services and device results with the owner. Obtain a separate launch decision.
4. After launch approval only, use the reviewed workflow on main with the explicit manual release flag. Check every hosted route, media type, status and canonical. Check redirect targets and body hashes. Monitor error states without enabling unapproved analytics.

## Recovery

Restore the entire known-good Phase 6 site at the same scheme, host, port and project path. Do not combine its worker with a different Home or Import. Verify manifest hashes and cached startup in a disposable profile. Keep other sites and user data intact. Use offline repair or remove just the scoped offline installation before re-enabling it. Never clear IndexedDB as a deployment step. Test a saved project, linked view, profile and decision before resuming rollout.

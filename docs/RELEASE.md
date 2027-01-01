# Build, distribution and rollback

## Defeat 05 packaging

Extract into an empty directory. Verify the input digest, install the locked dependencies with lifecycle scripts disabled, and run the full release suite. Compare production files with the clean rebuild. Never include the isolated legacy site, test logs or dependency directory. Ship notices alongside both editions. Check the final handoff for current status. To revert, export necessary local work, clear only the offline shell through Settings, then restore the previous static tree or standalone file. No storage format change is required.

## Defeat 04 local candidate

Use Node 24 with `npm ci --legacy-peer-deps --ignore-scripts --no-audit --no-fund` and `npm run ci`. Only package dist and private-dist with notices. Never ship node_modules or review-dist. Open the extracted index.html in an up-to-date desktop browser. Some file viewers restrict storage and downloads. Keep the Defeat 03 archives and a verified backup. To roll back, close other tabs, remove the optional offline shell, restore the prior static files at the same location and verify a saved map before clearing any browser data. No deployment or head-to-head win is approved.

Defeat 3 is a private review candidate based on the approved Defeat 2 source. The companion evidence and study kit are separate. No deployment or comparative ranking is approved. Roll back both static trees as a unit to the verified Defeat 2 archives, clear the offline app cache and relaunch. Preserve local projects and check a source-free backup first. Defeat 2 cannot import review handoffs. Source visibility, permission to reuse material and permission to publish a build are separate decisions. Review [Governance](../GOVERNANCE.md), [License](../LICENSE.md) and [Security](../SECURITY.md) before preparing a distribution.

## Build outputs

| Path | Required content |
|---|---|
| `dist/index.html` | Public Home document and the link to Import |
| `dist/coverage/index.html` | Self-contained catalog with language and framework evidence |
| `dist/import/index.html` | Bundled React importer and workspace with embedded application code, workers and notices |
| `dist/404.html` and page directories | Static public routes, including policies and Contact |
| `dist/assets`, `dist/notices` and favicons | Local fonts, social image, mark and redistribution notices |
| `dist/sitemap.xml` and `dist/robots.txt` | Discovery for indexable public routes |
| `dist/build-manifest.json` and `dist/repograph-sw.js` | Build file hashes and worker bound to the exact launch documents |

`review-dist` is generated separately for UI verification. It contains additional test material. Keep it out of the production artifact. The source package also excludes dependency directories, cache folders, compiled outputs and private logs.

## Prepare a candidate

1. Review the change list, source rights and [dependency declarations](THIRD_PARTY_NOTICES.md). Confirm the intentionally changed paths before updating any generated records.
2. Follow the [full environment procedure](TESTING.md). Run verification, release browser checks and the benchmark. Record browser versions, warnings, failed or skipped checks and the baseline used for upgrades.
3. Inspect the [manifest allowlist](../tests/release/archive.py). The path inventory stores the number and SHA-256 of sorted relative file names joined by a single LF without a trailing LF. If a path was intentionally added, removed or renamed, run the command below from the root and review the result. The path digest detects membership changes. The final archive comparison checks file bytes independently.
4. Use a new ZIP path. The packager refuses to replace an existing archive. Keep candidate checksums outside the package to avoid a self-reference.

```sh
python -B tests/release/update_paths.py
npm run check:docs
npm run package:source -- ../RepoGraph_Major_4.3.zip
python -B tests/verify_release.py ../RepoGraph_Major_4.3.zip
```

Run the path update only for reviewed membership changes. For normal verification skip that first command. Extract the final ZIP to a clean directory and repeat the checks with the same lock. Repack under another name and compare the bytes. The top-level folder inside a source archive is `RepoGraph`.

## Local site review

Run `npm run build` and `npm run preview`. Check Home, Guide, Coverage, Import and an unknown path under the hosting prefix. Verify mobile navigation, a local archive, source evidence, an export and a saved project. Inspect the page title, canonical path, preview metadata and discoverability. Verify the worker digests against the matching HTML.

For a portable preview include the complete contents of `dist` under a single folder. Extract before opening Home. File-based viewing supports the included page links. Service worker checks require a supported secure HTTP origin. Never include reviewer sessions, real project data, private screenshots or test logs in the public artifact.

## Publication gate

The [workflow](../.github/workflows/deploy.yml) verifies pushes and pull requests targeting `main` and allows manual dispatch. Both Pages upload and deployment require manual dispatch on `main` with the repository variable `REPOGRAPH_PUBLIC_RELEASE` set to `approved`. A passing review alone leaves publication pending.

The configured site base is `https://stackiid.github.io/repograph/`. The static host owns HTTPS and redirects. Verify host-side settings before launch. A domain change requires a review of canonical links, nested routes, service worker scope, origin storage, tests and discovery files. Keep analytics disabled. The configured Contact route sends only on deliberate submission. Verify the receiving inbox, provider settings, retention and policy details independently before public release. Automated checks intercept the requests. No approval for public deployment is implied.

## GitHub template filenames

Run `npm ls --all`, `npm run ci`, `npm run benchmark` and `npm run package:source -- ../RepoGraph_Refine_6_Source.zip` from the project root with a new output path. The packaging step verifies the document links, uppercase filenames, reviewed path list and every ZIP entry. A push runs verification. The Pages deployment job is separate and still needs the approved manual dispatch.

The published names are `.github/ISSUE_TEMPLATE/PROPOSAL.md`, `.github/ISSUE_TEMPLATE/BUG.md` and `.github/PULL_REQUEST_TEMPLATE.md`. The release reader accepts their lowercase basenames on disk, validates the actual bytes and writes the canonical names into the ZIP. It rejects collisions and missing files. Keep one copy of each template.

For a checkout that still tracks `proposal.md`, check `git ls-files .github`. Use the following two-step rename from a clean working tree to correct links on the repository website as well. Run it only if the lowercase file is the one tracked, with neither a duplicate nor an existing intermediate file.

```sh
git mv .github/ISSUE_TEMPLATE/proposal.md .github/ISSUE_TEMPLATE/proposal-case.tmp
git mv .github/ISSUE_TEMPLATE/proposal-case.tmp .github/ISSUE_TEMPLATE/PROPOSAL.md
```

## Recovery

- Keep a complete previous source ZIP, lockfile, static output and manifest. Verify saved projects against a separate browser profile before changing any deployment.
- Restore a matching full build after a failed deployment. Mixing an old HTML document and a new worker can prevent cache installation.
- Test warm and cold navigation. An existing installation can continue using its last verified copy. Use the app's offline repair controls as appropriate.
- Back up workspaces before clearing data or downgrading. Test schema compatibility independently of the site files. A rollback cannot recover deleted local source.
- Record the decision, affected version, evidence and outcome in the release history.

## Separate review packages

Build Standard with `npm run build`. Preserve all of `dist` including its scoped worker and notices. Run `npm run build:private` to produce `private-dist/index.html` separately, with inlined workers and a hash-based script policy. Keep notices alongside each package. Do not serve an old installed worker over private review files. For rollback, retain original 1.5.0 snapshots and the prior distribution separately. Restore the previous static files as a unit, refresh its shell and use a separate browser profile for older saves. Older readers can reject 1.6.0 data.

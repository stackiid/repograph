# Dependency review

20 December 2026. Major-2 pins Font Awesome Free Brands 7.3.1 for the programming language icons. Its license file matches the existing solid icon notice byte for byte. The offline dependency inventory now includes 248 records. No additional install scripts are required.


## UI Phase 3 update

18 December 2026. The [lock inventory](INVENTORY.md) covers 247 records. The new MIT-licensed Lezer JavaScript, HTML, CSS, JSON and Markdown grammar packages support local syntax colors. The previously transitive Lezer highlight and esbuild packages are now exact direct dependencies for the viewer and build respectively. The public bundle contains neither the grammars nor the analyzer. The private HTML includes grammar license notices. The analyzer contracts and user data formats have not changed.

## UI Phase 2 update

16 December 2026. The locked total is now 242 entries. `motion@15.0.3` is an exact direct production dependency. The lock adds `framer-motion@15.0.3`, `motion-dom@15.0.3` and `motion-utils@15.0.0` transitively. Each declares MIT and no installation script. The production and review builds carry the licenses. See the [inventory](INVENTORY.md).

Import only `motion/mini` for short, interruptible panel entrances. Retain the local CSS transitions and direct landing animation on their own elements. No duplicate runtime or animation library for the future Home illustration was added. The external verification record includes the whole build size change. Lock and script checks are separate from live vulnerability auditing.

## Historical Phase 8 dependency review

Reviewed 13 December 2026 using Node 24.24.0 and npm 11.21.3. See the [complete inventory](INVENTORY.md). The lock contains 238 entries, with 52 production and 186 development entries including optional platforms. A clean Linux x86-64 install selected 164 packages. The manifest has 14 production and 11 development dependencies, all at exact versions.

## Changes and reasons

- The starting npm audit reported one high finding for Vite and one low finding for esbuild. Applied the compatible Vite update from 7.3.2 to 7.3.8 and updated its esbuild dependency from 0.27.7 to 0.28.2. Checked the [Vite advisory](https://github.com/advisories/GHSA-fx2h-pf6j-xcff) and [esbuild advisory](https://github.com/advisories/GHSA-g7r4-m6w7-qqqr). An npm audit of the revised clean installation returned zero reported findings. This is a point-in-time registry result and cannot rule out other issues.
- Removed the unused Font Awesome regular icons package and GSAP. The browser Web Animations API handles the single short entrance effect and respects reduced motion. If unsupported the content appears immediately. No replacement dependency was introduced.
- Kept Babel and Lezer for parsing, React and XYFlow for the interactive graph, Font Awesome for icons, JSZip for portable archives and samples, and clsx and tailwind-merge for the existing class name utility. Type declarations, Tailwind, Vite, its plugins, TypeScript and Vitest are development tools. The updated lock records six dependencies bundled by the already optional Tailwind WASM binary. Their parent tarball provides the integrity digest.
- The prior release used legacy peer resolution. Continue the same locked installation, with lifecycle scripts disabled. npm ls --all checks the installed tree. The lock declares scripts for esbuild and macOS-only fsevents. Neither needs to run for the tested Linux build. If the native optional binary is unavailable, review the platform and installation first. Do not automatically allow scripts.

## License review

The inventory lists package-declared expressions. Most are MIT. The approved set also contains ISC, BSD-3-Clause, 0BSD, Apache-2.0, CC-BY-4.0, MPL-2.0 and three combined expressions. Review Font Awesome Free icon attribution and its MIT code, the caniuse-lite data attribution, JSZip's MIT option, pako's MIT and Zlib notices, and the MPL-2.0 lightningcss toolchain before redistribution. Preserve upstream notices. The original ZIP did not declare a project redistribution license. This review assigns none. No legal clearance is implied.

## Maintenance

Run npm run check:dependencies before installation. It checks direct versions, manifest agreement, approved source URLs, declared install scripts, license expressions, bundled exceptions and a committed digest. npm ci verifies the downloaded tarballs. The existing build workflow uses read-only repository access for checks and limits Pages publishing permissions to deployment.

Before release and at least monthly, run npm outdated --json, npm audit --json and npm ls --all on a clean tree. These registry checks disclose dependency metadata to the configured registry. They run separately from deterministic PR gates and never inside the app. Triage new findings by scope, reachability and severity. Resolve high or critical findings before release. Record lower-severity exceptions with a reason and next review date. The original outdated report indicated available major upgrades across UI, parser, build and test packages. Those independent migrations require compatibility tests. They were deferred to avoid combining migrations with the security patch.

For a proposed change, review the purpose, native alternatives, maintenance, provenance, licensing, script changes, bundle impact and compatibility. Update only the intended packages and lock with scripts disabled. Inspect the diff before regenerating the inventory with node tests/dependencies.mjs --write. Run the offline check, clean install, type, unit, production build, browser and artifact gates. Revert the manifest and lock together if a regression is found. No open advisory exceptions were accepted for this release.

## Phase 9 follow-up

The Phase 9 lock is byte-identical to Phase 8. The manifest adds package scripts only. Lint uses the existing TypeScript AST. Playwright 1.62.0 and axe-core 4.10.3 remain isolated test tools and now also gate the hosted build. They are outside the application inventory and runtime. The offline policy gate still validates all 238 entries. The earlier online advisory result is a historical measurement.

## Phase 10 review on 14 December 2026

Compared the locked [inventory](INVENTORY.md) with the accepted Phase 9 archive. The dependency declarations, lockfile and all 238 entries are unchanged. A clean installation selected 164 packages. The declared expressions break down into 199 MIT, 16 ISC, 12 MPL-2.0, four Apache-2.0, two BSD-3-Clause and one each for 0BSD, (MIT AND Zlib), CC-BY-4.0, (CC-BY-4.0 AND MIT) and (MIT OR GPL-3.0-or-later). No project license or new redistribution grant was added.

npm ls --all passed. npm audit --json returned zero listed findings at review time. npm outdated --json identified 16 direct dependencies with newer versions. The installed versions match the manifest selections. No dependency upgrade is part of this compatibility release. Review future upgrades independently. These results concern the application lock. The [isolated QA environment](../testing/FINAL_ACCEPTANCE.md) uses separate pinned direct tools, including axe-core, the virtual reader, Mermaid, Marked, Playwright, Pillow, jsonschema and pypdf. Those packages and browser binaries are not distributed in the source or client build.

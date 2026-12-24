# Releasing RepoGraph

1. Check the [registry](../features/PHASE_STATUS.md), all changed files and [dependency review](../dependencies/REVIEW.md). Compare the tree against the previous approved source. Keep the [inventory](CHANGES_UI_06.md) synchronized when adding or removing files. Update the feature documents and reports. Verify the owner's distribution terms before public release.
2. Run the [full acceptance sequence](../testing/FINAL_ACCEPTANCE.md) on a clean tree. Review the individual results, visual states and local requests. Stop on a failed test, missing evidence, privacy regression, incompatible migration or unresolved severe defect.
3. Retain the previous production build and manifest in a separate directory. Save a synthetic project in that build. Run phaseui01 against the approved UI Phase 5 site. Run phase10_upgrade separately against the original Phase 10 build to check the saved view, linked decision, profile and JSON on the same origin.
4. Create a fresh ZIP outside the repository. The command refuses to overwrite an existing path. Run the steps below from the project directory with the QA environment still active. Supply the previous source and build paths as shown or adjust them for your staging area.

```sh
set -e
original="$PWD"
prior="$original/../RepoGraph_UI_Phase_5_Verified.zip"
current="$original/../RepoGraph_UI_Phase_6_Verified.zip"
RG_UI_PREVIOUS="$original/../baseline-dist" python -B tests/browser/phaseui01.py
npm run package:source -- "$current"
python -B tests/verify_release.py "$current"
fresh="$(mktemp -d)"
python -m zipfile -e "$current" "$fresh"
cd "$fresh/RepoGraph"
npm run check:dependencies
npm ci --ignore-scripts --legacy-peer-deps --no-audit
npm ls --all
npm run ci
npm run benchmark
diff -qr dist "$original/dist"
python -B tests/browser/archive_parity.py "$prior" "$current"
npm run package:source -- "$fresh/rebuilt.zip"
cmp "$fresh/rebuilt.zip" "$current"
python -B tests/verify_release.py "$current"
sha256sum "$current"
```

The archive checker compares all expected paths, file types, sizes, CRCs and bytes. The writer fixes entry order, permissions and timestamp. Use the same Python and compression library for a byte comparison. The in-app check analyzes the actual current archive offline. It compares every path and checks that both updating the earlier ZIP and updating the current ZIP to itself reproduce a fresh analysis after removing the generated ID, analysis date and timing observations.

## Deployment and rollback

Keep the ZIP for source delivery. After approval, serve the entire manifest and all production files from `dist/` under the same HTTPS directory without rewriting their bytes. Test a fresh profile under the deployment subpath and the opt-in offline cache. The workflow checks pull requests and main builds. Only a successful main branch run outside pull requests can upload the Pages artifact and deploy with Pages permissions. This requires configured hosting. The local verification does not publish anything.

Back up sensitive data privately. For a bad rollout, restore the previous matched build, including its HTML and worker together. Refresh the offline copy online or clear it and reload. Retain user storage. Reopen projects and compare exports before continuing. Avoid mixing clients during rollback since older clients lack the conflict guard. If the ZIP fails any comparison, investigate the differences and issue a new tested archive with a new checksum.

# Building and distributing RepoGraph

A source archive, a Standard website and a Private application serve different purposes. Choose the artifact before copying files to a host. Publication of original material requires the authorization described in the [licence](../LICENCE).

## Prepare a candidate

1. Use a clean checkout and the [test environment](TESTING.md). Review any lockfile differences and the generated [notices](THIRD_PARTY_NOTICES.md).
2. Check the application version, the [changelog](../CHANGELOG.md), the public site address and the supported graph version independently.
3. Run `npm run ci`. Retain the output and review any retries. Run `npm run benchmark` separately to avoid measuring other test jobs.
4. Create the source package outside the repository and verify it.

```sh
npm run package:source -- ../RepoGraph_Source.zip
python -B tests/verify_release.py ../RepoGraph_Source.zip
```

The [packager](../tests/verify_release.py) checks the tracked source inventory. Review any new paths before updating that inventory. Exclude dependencies, caches, local review data, test output and previous archives. Rebuild from an extraction of this ZIP.

## Build the editions

| Target | Command | Delivery directory |
| --- | --- | --- |
| Standard | `npm run build` | `dist/` with the website, notices, import application and discovery files |
| Private | `npm run build:private` | `private-dist/` with the standalone `index.html` |

Keep distributed notices and entry instructions with each package. Private should work from a local file. Check that its application contains no public importer or form endpoint. In Standard, open a deep route directly and verify its Home link. Check contact through an intercepted response. Never include compatibility fixtures or build tools on the public site.

## Static hosts

Use the repository root as the project directory. [Vercel](../vercel.json) and [Netlify](../netlify.toml) build Standard and publish `dist`. Use Node 24. Both set a referrer policy, block framing and require worker revalidation. Each page has its own HTML file. Avoid a rewrite that sends every unknown URL to Home.

Set `REPOGRAPH_PUBLIC_URL` before building if the permanent address changes. This controls public metadata. It cannot configure a custom domain or move files into the right directory for you. See [SEO](SEO.md) for checks on the generated URLs.

## GitHub Pages

The [Pages workflow](../.github/workflows/deploy.yml) verifies pushes to main, pull requests targeting main and manual runs. Publication requires a manual run on main and the repository variable `REPOGRAPH_PUBLIC_RELEASE` set to `approved`. A skipped deployment on a normal push is expected. Investigate a failed verification step from its first error.

## Recovery

Record archive checksums and keep the previous tested distribution. For a rollback, restore the complete previous site including its worker and asset files. Reopen a returning browser profile and check the offline shell. Preserve user snapshots and verify compatibility before advising anyone to clear storage.

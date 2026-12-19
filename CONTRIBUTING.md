# Contributing to RepoGraph

## Clean checkout

Use Node 24, npm 11 and Python 3.12. From the extracted RepoGraph directory, run the following commands. The lockfile uses legacy peer resolution. Install scripts are disabled.

```sh
npm run check:dependencies
npm ci --ignore-scripts --legacy-peer-deps --no-audit
npm run verify
npm run dev
```

Open the URL shown by Vite. Stop the server with Ctrl+C. For the full CI check, set up [browser QA](docs/testing/FINAL_ACCEPTANCE.md) and run `npm run ci` followed by `npm run benchmark`. Keep [the inventory](docs/release/CHANGES_10.md) aligned with any file additions and removals. Production hosting uses the entire dist directory. Keep index.html and repograph-sw.js together.

## Preparing a change

1. Read the [module map](docs/architecture/SYSTEM_OVERVIEW.md), [standards](docs/contributing/CONTRIBUTOR_GUIDE.md) and [governance](docs/community/GOVERNANCE.md). Use a proposal for changes affecting data formats, security, dependencies, accessibility or public interfaces.
2. Work on a focused branch. Include a synthetic reproduction and tests covering valid input, missing information, errors and recovery. Keep parsing, domain logic, storage and React presentation separate.
3. Review the [privacy boundaries](docs/architecture/SECURITY_AND_PRIVACY.md) and [extension contract](docs/architecture/EXTENSIONS.md). Never upload real repositories, credentials, private paths or user diagnostics to an issue.
4. Run the checks above, update feature and architecture records and use the pull request template. List any skipped checks. Include rollback and compatibility information.

## Ownership and licensing

No project license has been selected by the owner. This repository supplies no grant of redistribution rights. Do not add license text or assume a license for contributions. Check permission with the owner before contributing or redistributing. Preserve third-party notices and review [dependency terms](docs/dependencies/REVIEW.md).

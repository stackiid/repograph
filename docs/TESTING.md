# Testing RepoGraph

Run commands from the source root. Use Node.js 24, npm 11 and Python 3.12 with assertions enabled. The [workflow](../.github/workflows/deploy.yml) is the reference for a clean Linux runner. Keep the browser tools outside the application lockfile.

## Set up a clean environment

Use a fresh Python virtual environment. The commands below install the project, prepare a Chromium browser and add an isolated set of accessibility, diagram and Markdown tools. The browser installation with system dependencies may need administrator access. On a prepared machine, use the browser-only installer or supply a compatible absolute path in `CHROMIUM_BIN`.

```sh
set -e
npm run check:dependencies
npm ci --legacy-peer-deps --ignore-scripts --no-audit
npm ls --all
python -m pip install playwright==1.62.0 pypdf==6.21.4 jsonschema==4.26.0 Pillow==13.0.0
python -m playwright install --with-deps chromium
qa="$(mktemp -d)"
npm install --prefix "$qa" --ignore-scripts --no-audit --no-fund --save-exact axe-core@4.10.3 mermaid@11.17.2 marked@15.0.12 @guidepup/virtual-screen-reader@0.33.0
node_modules/.bin/esbuild "$qa/node_modules/@guidepup/virtual-screen-reader" --bundle --format=iife --platform=browser --global-name=Guidepup --outfile="$qa/reader.js"
export AXE_JS="$qa/node_modules/axe-core/axe.min.js"
export RG_READER="$qa/reader.js"
export MERMAID_JS="$qa/node_modules/mermaid/dist/mermaid.min.js"
export MARKED_JS="$qa/node_modules/marked/lib/marked.umd.js"
npm run ci
npm run benchmark
```

The shell variables need to be present in the session running the suite. The default browser runs are sequential. Set `RG_QA_JOBS` to a small positive number only when the machine has enough memory for concurrent browsers. Run the benchmark alone.

## Choose a check

| Command | Evidence |
| --- | --- |
| `npm run typecheck` and `npm run lint` | TypeScript contracts, component gallery and project lint rules |
| `npm test` | Unit and integration examples, including compatibility coverage |
| `npm run check:schema` | Agreement between the graph schema and its generator |
| `npm run check:architecture` | Source module boundaries |
| `npm run build` then `npm run check:pages` | Generated site, assets, color checks, metadata, local links and catalog |
| `npm run test:packaging` and `npm run check:docs` | Source inventory, archive guards, commands, feature links and document structure |
| `npm run test:trust` | Labeled synthetic analysis cases and evidence handling |
| `python -B tests/browser/readme.py` | Seven code fences parsed as Markdown and rendered as Mermaid diagrams |

`npm run verify` combines the common source checks and Standard build. `npm run ci` adds Private, the analysis fixtures, UI gallery and release browser runs. Keep the compatibility build used by tests separate from the two deliverables.

## Reproduce a failure

Keep the first failing command, exit code, browser version and relevant trace. Use a clean copy of the smallest failing fixture and rerun the individual suite before changing a timeout. If a retry succeeds under lower concurrency, record both outcomes and the resource difference.

Use invented names and data. Intercept contact and GitHub requests in automation. Test failures, repeated submits and cancellation without delivering messages or retrieving a user's project.

## Check the packages

Extract each archive into a new directory. Compare the built files with the package and open the actual entry point. Try a demo, a local project, an evidence site, a snapshot round trip and the table with keyboard navigation. Confirm Private remains independent of the public site.

Automated viewport and accessibility checks cannot establish usability on every physical device. Record the devices and browser engines actually exercised. See [Release](RELEASE.md) for the packaging procedure.

# Dependency reference

Use this table to trace an installed package to its exact lock entry. Two entries with the same name can belong to different parents. A platform-specific binary may appear here even when your machine never installs it.

## Read an entry

Start with [package.json](../package.json) for direct pins and [package-lock.json](../package-lock.json) for the complete resolution. Run `npm ls --all` to inspect your installed tree. License expressions come from package declarations. A listed package may be used only to build or test the site.

Run `npm run check:dependencies` before installation. It checks origins, version pins, integrity fields, allowed install scripts and bundled entries offline. For an approved change follow [the review procedure](THIRD_PARTY_NOTICES.md#reviewing-changes). An integrity match does not establish that a dependency is safe.

## Locked packages

Normalized lock SHA-256 is 7a3c48294f7bf634511b553f527a645059bef0d097cac31a3fbc24cbe072d003.

| Lock entry | Version | License | Scope | Integrity | Install script |
|---|---|---|---|---|---|
| node_modules/@babel/code-frame | 7.29.7 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@babel/compat-data | 7.29.7 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@babel/core | 7.29.7 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@babel/generator | 7.29.8 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@babel/helper-compilation-targets | 7.29.7 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@babel/helper-globals | 7.29.7 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@babel/helper-module-imports | 7.29.7 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@babel/helper-module-transforms | 7.29.7 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@babel/helper-plugin-utils | 7.29.7 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@babel/helper-string-parser | 7.29.7 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/@babel/helper-validator-identifier | 7.29.7 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/@babel/helper-validator-option | 7.29.7 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@babel/helpers | 7.29.10 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@babel/parser | 7.29.9 | MIT | Production direct | SHA-512 | None declared |
| node_modules/@babel/plugin-transform-react-jsx-self | 7.29.7 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@babel/plugin-transform-react-jsx-source | 7.29.7 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@babel/template | 7.29.7 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@babel/traverse | 7.29.10 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@babel/types | 7.29.8 | MIT | Production direct | SHA-512 | None declared |
| node_modules/@esbuild/aix-ppc64 | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/android-arm | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/android-arm64 | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/android-x64 | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/darwin-arm64 | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/darwin-x64 | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/freebsd-arm64 | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/freebsd-x64 | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/linux-arm | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/linux-arm64 | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/linux-ia32 | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/linux-loong64 | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/linux-mips64el | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/linux-ppc64 | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/linux-riscv64 | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/linux-s390x | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/linux-x64 | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/netbsd-arm64 | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/netbsd-x64 | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/openbsd-arm64 | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/openbsd-x64 | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/openharmony-arm64 | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/sunos-x64 | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/win32-arm64 | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/win32-ia32 | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@esbuild/win32-x64 | 0.28.2 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@fortawesome/fontawesome-common-types | 7.3.1 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/@fortawesome/fontawesome-svg-core | 7.3.1 | MIT | Production direct | SHA-512 | None declared |
| node_modules/@fortawesome/free-brands-svg-icons | 7.3.1 | (CC-BY-4.0 AND MIT) | Production direct | SHA-512 | None declared |
| node_modules/@fortawesome/free-solid-svg-icons | 7.3.1 | (CC-BY-4.0 AND MIT) | Production direct | SHA-512 | None declared |
| node_modules/@fortawesome/react-fontawesome | 3.5.0 | MIT | Production direct | SHA-512 | None declared |
| node_modules/@jridgewell/gen-mapping | 0.3.13 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@jridgewell/remapping | 2.3.5 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@jridgewell/resolve-uri | 3.1.2 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@jridgewell/sourcemap-codec | 1.6.0 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@jridgewell/trace-mapping | 0.3.31 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@lezer/common | 1.5.7 | MIT | Production direct | SHA-512 | None declared |
| node_modules/@lezer/css | 1.3.9 | MIT | Production direct | SHA-512 | None declared |
| node_modules/@lezer/go | 1.0.3 | MIT | Production direct | SHA-512 | None declared |
| node_modules/@lezer/highlight | 1.2.5 | MIT | Production direct | SHA-512 | None declared |
| node_modules/@lezer/html | 1.3.14 | MIT | Production direct | SHA-512 | None declared |
| node_modules/@lezer/java | 1.2.4 | MIT | Production direct | SHA-512 | None declared |
| node_modules/@lezer/javascript | 1.5.8 | MIT | Production direct | SHA-512 | None declared |
| node_modules/@lezer/json | 1.0.3 | MIT | Production direct | SHA-512 | None declared |
| node_modules/@lezer/lr | 1.4.13 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/@lezer/markdown | 1.8.3 | MIT | Production direct | SHA-512 | None declared |
| node_modules/@lezer/python | 1.1.22 | MIT | Production direct | SHA-512 | None declared |
| node_modules/@napi-rs/lzma-linux-x64-gnu | 1.5.1 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rolldown/pluginutils | 1.0.0-beta.47 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@rollup/rollup-android-arm-eabi | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-android-arm64 | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-darwin-arm64 | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-darwin-x64 | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-freebsd-arm64 | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-freebsd-x64 | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-linux-arm-gnueabihf | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-linux-arm-musleabihf | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-linux-arm64-gnu | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-linux-arm64-musl | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-linux-loong64-gnu | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-linux-loong64-musl | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-linux-ppc64-gnu | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-linux-ppc64-musl | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-linux-riscv64-gnu | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-linux-riscv64-musl | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-linux-s390x-gnu | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-linux-x64-gnu | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-linux-x64-musl | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-openbsd-x64 | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-openharmony-arm64 | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-win32-arm64-msvc | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-win32-ia32-msvc | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-win32-x64-gnu | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@rollup/rollup-win32-x64-msvc | 4.64.12 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@standard-schema/spec | 1.1.0 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@tailwindcss/node | 4.1.17 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@tailwindcss/oxide | 4.1.17 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@tailwindcss/oxide-android-arm64 | 4.1.17 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@tailwindcss/oxide-darwin-arm64 | 4.1.17 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@tailwindcss/oxide-darwin-x64 | 4.1.17 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@tailwindcss/oxide-freebsd-x64 | 4.1.17 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@tailwindcss/oxide-linux-arm-gnueabihf | 4.1.17 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@tailwindcss/oxide-linux-arm64-gnu | 4.1.17 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@tailwindcss/oxide-linux-arm64-musl | 4.1.17 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@tailwindcss/oxide-linux-x64-gnu | 4.1.17 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@tailwindcss/oxide-linux-x64-musl | 4.1.17 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@tailwindcss/oxide-wasm32-wasi | 4.1.17 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@emnapi/core | 1.6.0 | MIT | Development transitive, optional | Parent integrity | None declared |
| node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@emnapi/runtime | 1.6.0 | MIT | Development transitive, optional | Parent integrity | None declared |
| node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@emnapi/wasi-threads | 1.1.0 | MIT | Development transitive, optional | Parent integrity | None declared |
| node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@napi-rs/wasm-runtime | 1.0.7 | MIT | Development transitive, optional | Parent integrity | None declared |
| node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@tybys/wasm-util | 0.10.1 | MIT | Development transitive, optional | Parent integrity | None declared |
| node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/tslib | 2.8.1 | 0BSD | Development transitive, optional | Parent integrity | None declared |
| node_modules/@tailwindcss/oxide-win32-arm64-msvc | 4.1.17 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@tailwindcss/oxide-win32-x64-msvc | 4.1.17 | MIT | Development transitive, optional | SHA-512 | None declared |
| node_modules/@tailwindcss/vite | 4.1.17 | MIT | Development direct | SHA-512 | None declared |
| node_modules/@types/babel__core | 7.20.5 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@types/babel__generator | 7.27.0 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@types/babel__template | 7.4.4 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@types/babel__traverse | 7.28.0 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@types/chai | 5.2.3 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@types/d3-color | 3.1.3 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/@types/d3-drag | 3.0.7 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/@types/d3-interpolate | 3.0.4 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/@types/d3-selection | 3.0.12 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/@types/d3-transition | 3.0.9 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/@types/d3-zoom | 3.0.9 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/@types/deep-eql | 4.0.2 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@types/estree | 1.0.9 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@types/node | 22.19.17 | MIT | Development direct | SHA-512 | None declared |
| node_modules/@types/react | 19.2.7 | MIT | Development direct | SHA-512 | None declared |
| node_modules/@types/react-dom | 19.2.3 | MIT | Development direct | SHA-512 | None declared |
| node_modules/@vitejs/plugin-react | 5.1.1 | MIT | Development direct | SHA-512 | None declared |
| node_modules/@vitest/expect | 4.1.12 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@vitest/mocker | 4.1.12 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@vitest/pretty-format | 4.1.12 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@vitest/runner | 4.1.12 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@vitest/snapshot | 4.1.12 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@vitest/spy | 4.1.12 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@vitest/utils | 4.1.12 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/@xyflow/react | 12.12.0 | MIT | Production direct | SHA-512 | None declared |
| node_modules/@xyflow/system | 0.0.83 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/assertion-error | 2.0.1 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/baseline-browser-mapping | 2.11.30 | Apache-2.0 | Development transitive | SHA-512 | None declared |
| node_modules/braces | 3.0.3 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/browserslist | 4.29.4 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/caniuse-lite | 1.0.30001817 | CC-BY-4.0 | Development transitive | SHA-512 | None declared |
| node_modules/chai | 6.3.0 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/classcat | 5.0.5 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/clsx | 2.1.1 | MIT | Production direct | SHA-512 | None declared |
| node_modules/convert-source-map | 2.0.0 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/core-util-is | 1.0.3 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/csstype | 3.2.3 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/d3-color | 3.1.0 | ISC | Production transitive | SHA-512 | None declared |
| node_modules/d3-dispatch | 3.0.1 | ISC | Production transitive | SHA-512 | None declared |
| node_modules/d3-drag | 3.0.0 | ISC | Production transitive | SHA-512 | None declared |
| node_modules/d3-ease | 3.0.1 | BSD-3-Clause | Production transitive | SHA-512 | None declared |
| node_modules/d3-interpolate | 3.0.1 | ISC | Production transitive | SHA-512 | None declared |
| node_modules/d3-selection | 3.0.0 | ISC | Production transitive | SHA-512 | None declared |
| node_modules/d3-timer | 3.0.1 | ISC | Production transitive | SHA-512 | None declared |
| node_modules/d3-transition | 3.0.1 | ISC | Production transitive | SHA-512 | None declared |
| node_modules/d3-zoom | 3.0.0 | ISC | Production transitive | SHA-512 | None declared |
| node_modules/debug | 4.4.3 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/detect-libc | 2.1.2 | Apache-2.0 | Development transitive | SHA-512 | None declared |
| node_modules/electron-to-chromium | 1.5.461 | ISC | Development transitive | SHA-512 | None declared |
| node_modules/enhanced-resolve | 5.26.0 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/es-module-lexer | 2.3.2 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/esbuild | 0.28.2 | MIT | Development direct | SHA-512 | Declared |
| node_modules/escalade | 3.2.0 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/estree-walker | 3.0.3 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/expect-type | 1.4.0 | Apache-2.0 | Development transitive | SHA-512 | None declared |
| node_modules/fdir | 6.5.0 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/fill-range | 7.1.1 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/framer-motion | 15.0.3 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/fsevents | 2.3.3 | MIT | Development transitive, optional | SHA-512 | Declared |
| node_modules/gensync | 1.0.0-beta.2 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/graceful-fs | 4.2.11 | ISC | Development transitive | SHA-512 | None declared |
| node_modules/immediate | 3.0.6 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/inherits | 2.0.4 | ISC | Production transitive | SHA-512 | None declared |
| node_modules/is-number | 7.0.0 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/isarray | 1.0.0 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/jiti | 2.7.0 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/js-tokens | 4.0.0 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/jsesc | 3.1.0 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/json5 | 2.2.3 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/jszip | 3.10.2 | (MIT OR GPL-3.0-or-later) | Production direct | SHA-512 | None declared |
| node_modules/lie | 3.3.0 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/lightningcss | 1.30.2 | MPL-2.0 | Development transitive | SHA-512 | None declared |
| node_modules/lightningcss-android-arm64 | 1.30.2 | MPL-2.0 | Development transitive, optional | SHA-512 | None declared |
| node_modules/lightningcss-darwin-arm64 | 1.30.2 | MPL-2.0 | Development transitive, optional | SHA-512 | None declared |
| node_modules/lightningcss-darwin-x64 | 1.30.2 | MPL-2.0 | Development transitive, optional | SHA-512 | None declared |
| node_modules/lightningcss-freebsd-x64 | 1.30.2 | MPL-2.0 | Development transitive, optional | SHA-512 | None declared |
| node_modules/lightningcss-linux-arm-gnueabihf | 1.30.2 | MPL-2.0 | Development transitive, optional | SHA-512 | None declared |
| node_modules/lightningcss-linux-arm64-gnu | 1.30.2 | MPL-2.0 | Development transitive, optional | SHA-512 | None declared |
| node_modules/lightningcss-linux-arm64-musl | 1.30.2 | MPL-2.0 | Development transitive, optional | SHA-512 | None declared |
| node_modules/lightningcss-linux-x64-gnu | 1.30.2 | MPL-2.0 | Development transitive, optional | SHA-512 | None declared |
| node_modules/lightningcss-linux-x64-musl | 1.30.2 | MPL-2.0 | Development transitive, optional | SHA-512 | None declared |
| node_modules/lightningcss-win32-arm64-msvc | 1.30.2 | MPL-2.0 | Development transitive, optional | SHA-512 | None declared |
| node_modules/lightningcss-win32-x64-msvc | 1.30.2 | MPL-2.0 | Development transitive, optional | SHA-512 | None declared |
| node_modules/lru-cache | 5.1.1 | ISC | Development transitive | SHA-512 | None declared |
| node_modules/magic-string | 0.30.21 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/micromatch | 4.0.8 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/micromatch/node_modules/picomatch | 2.3.2 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/motion | 15.0.3 | MIT | Production direct | SHA-512 | None declared |
| node_modules/motion-dom | 15.0.3 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/motion-utils | 15.0.0 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/ms | 2.1.3 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/nanoid | 3.3.20 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/node-releases | 2.0.59 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/obug | 2.2.1 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/pako | 1.0.11 | (MIT AND Zlib) | Production transitive | SHA-512 | None declared |
| node_modules/pathe | 2.0.3 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/picocolors | 1.1.1 | ISC | Development transitive | SHA-512 | None declared |
| node_modules/picomatch | 4.0.7 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/postcss | 8.5.31 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/process-nextick-args | 2.0.1 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/react | 19.2.6 | MIT | Production direct | SHA-512 | None declared |
| node_modules/react-dom | 19.2.6 | MIT | Production direct | SHA-512 | None declared |
| node_modules/react-refresh | 0.18.0 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/readable-stream | 2.3.8 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/rollup | 4.64.12 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/safe-buffer | 5.1.2 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/scheduler | 0.27.0 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/semver | 6.3.1 | ISC | Development transitive | SHA-512 | None declared |
| node_modules/setimmediate | 1.0.5 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/siginfo | 2.0.0 | ISC | Development transitive | SHA-512 | None declared |
| node_modules/source-map-js | 1.2.2 | BSD-3-Clause | Development transitive | SHA-512 | None declared |
| node_modules/stackback | 0.0.2 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/std-env | 4.3.0 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/string_decoder | 1.1.1 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/tailwind-merge | 3.4.0 | MIT | Production direct | SHA-512 | None declared |
| node_modules/tailwindcss | 4.1.17 | MIT | Development direct | SHA-512 | None declared |
| node_modules/tapable | 2.3.3 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/tinybench | 2.9.0 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/tinyexec | 1.3.1 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/tinyglobby | 0.2.17 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/tinyrainbow | 3.2.0 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/to-regex-range | 5.0.1 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/typescript | 5.9.3 | Apache-2.0 | Development direct | SHA-512 | None declared |
| node_modules/undici-types | 6.21.0 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/update-browserslist-db | 1.3.4 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/use-sync-external-store | 1.7.0 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/util-deprecate | 1.0.2 | MIT | Production transitive | SHA-512 | None declared |
| node_modules/vite | 7.3.8 | MIT | Development direct | SHA-512 | None declared |
| node_modules/vite-plugin-singlefile | 2.3.0 | MIT | Development direct | SHA-512 | None declared |
| node_modules/vitest | 4.1.12 | MIT | Development direct | SHA-512 | None declared |
| node_modules/why-is-node-running | 2.3.0 | MIT | Development transitive | SHA-512 | None declared |
| node_modules/yallist | 3.1.1 | ISC | Development transitive | SHA-512 | None declared |
| node_modules/zustand | 4.5.7 | MIT | Production transitive | SHA-512 | None declared |

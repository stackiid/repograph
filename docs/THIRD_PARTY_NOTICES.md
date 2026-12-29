# Third-party notices

RepoGraph's [source-available policy](../LICENSE.md) applies to original project material. Each third-party component remains governed by its own terms. Review the [locked package inventory](DEPENDENCIES.md) for versions and declared license expressions. The inventory includes development packages and platform variants. A lock entry does not by itself establish that a module ships in a particular page.

## Assets and bundled code

| Resource | Notice and location |
|---|---|
| Inter and JetBrains Mono | Local font files under `src/shared/theme/fonts`. Keep the [Inter license](../src/shared/theme/fonts/inter-OFL.txt) and [JetBrains Mono license](../src/shared/theme/fonts/jetbrains-mono-OFL.txt) with the fonts. |
| Font Awesome Free | Interface icons and selected language marks. The site copies the package license to `notices/fontawesome.txt` and embeds the public notices. Distributed notice text uses plain hyphens. The installed package retains its original punctuation. Retain the notices and respect third-party marks. |
| Reference icon | The [Apache 2.0 terms](../src/shared/brand/assets/Apache-2.0.txt) accompany the historical account tree reference used by review tools. The current RepoGraph mark has separate rights. |
| React Flow, Motion and Lezer | [Vite configuration](../vite.config.ts) inserts the relevant package notices into the self-contained application. Keep those notices when preparing a permitted build. |
| Other application dependencies | Inspect the exact package directory and its included license or notice before distributing any bundle. Review [package.json](../package.json) and the lock together. |

## Reviewing changes

Run `npm run check:dependencies` before installation. The check compares exact manifest pins, lock metadata, allowed sources and licenses, install scripts and integrity fields. For an approved upgrade inspect the lock diff, run `node tests/dependencies.mjs --write` to regenerate the inventory, review new terms and run the full checks. The local gate does not query an advisory service.

## Parser notices

The following Lezer modules are bundled in the browser build. Both groups use the same MIT terms below.

```text
@lezer/python, @lezer/java, @lezer/go
MIT License

Copyright (C) 2020 by Marijn Haverbeke <marijn@haverbeke.berlin> and others

@lezer/common, @lezer/lr, @lezer/highlight
MIT License

Copyright (C) 2018 by Marijn Haverbeke <marijn@haverbeke.berlin> and others

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

## Technology symbols

RepoGraph uses 120 distinct locally bundled Font Awesome Free symbols for 40 Python profiles, 50 JavaScript and TypeScript profiles and 30 profiles across 12 other languages. These include brand glyphs where available and representative symbols for other profiles. See the [glyph mapping](../src/shared/ui/technologyGlyphs.ts). Each symbol is paired with a product name or a text alternative. These illustrations imply no endorsement by the corresponding package authors. The Font Awesome notices above apply.

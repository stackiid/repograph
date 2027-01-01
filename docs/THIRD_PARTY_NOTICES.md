# Third-party notices

The [RepoGraph licence](../LICENCE) covers the project's original material. Preserve the terms supplied by each dependency when preparing an authorized distribution. The [dependency reference](DEPENDENCIES.md) identifies the versions in the lockfile, including tools and platform-specific packages that may never enter a browser bundle.

## Materials in the distribution

| Component | Where to look and what to retain |
| --- | --- |
| Inter | Keep the [Inter Open Font License](../src/shared/theme/fonts/inter-OFL.txt) with the bundled interface font. |
| JetBrains Mono | Keep the [JetBrains Mono Open Font License](../src/shared/theme/fonts/jetbrains-mono-OFL.txt) with the code font. |
| Font Awesome Free | Retain the package notice. The site supplies `notices/fontawesome.txt`. Check the separate conditions for icons, fonts and code. Plain-text copies normalize long dashes. The installed package contains the original punctuation. |
| Reference artwork | The historical account tree reference carries [Apache 2.0 terms](../src/shared/brand/assets/Apache-2.0.txt). The current RepoGraph mark belongs to the original project material. |
| React Flow, Motion and Lezer | Review the notices included by the [application build](../vite.config.ts). Preserve them in single-file editions. |
| Other dependencies | Compare the [manifest](../package.json) with the shipped modules. Read each installed package's licence and any additional notice file. |

Third-party names identify products or supported syntax. Their owners retain their rights. A listed integration implies no endorsement.

## Reviewing changes

Run `npm run check:dependencies` before installing. Inspect new package origins, integrity fields, licence expressions and install scripts. For an approved update, regenerate the reference with `node tests/dependencies.mjs --write` and review the diff. Check both application editions for retained terms. The local check uses the lockfile and does not query an advisory service.

## Parser notices

The Lezer packages named below share the following terms.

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

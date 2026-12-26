# RepoGraph Major-2

Private review build for 20 December 2026. Run with Node 24 and the locked dependencies. The [inventory](CHANGES_MAJOR_2.md) compares every shipped path against Major-1.

## Using a multilingual project

Open Import and expand **Supported languages and analysis limits**. Choose a ZIP or a public repository, then open **File types and connections** in Explorer. Selecting a language adds a search term. Select it again to clear that term. Search also accepts short names such as `lang:js`, `lang:c++`, `lang:c#` and `lang:py`. JSX and TSX count towards their parent languages in this view. Inspect a link to see its evidence. Insights summarizes programming language files. Formats without a programming language profile remain available in the file list.

## Six groups in delivery order

Each consecutive group of five was tested both individually and cumulatively. This is the agreed sequence for this release. The icon column gives the portable badge on exported cards. The interface uses Font Awesome brands, database and terminal glyphs where available and distinct letter badges for the remaining languages. Diagrams use compact badges for consistent rendering without network fonts.

| Order | Language | File suffixes | Icon | Analysis scope |
|---|---|---|---|---|
| 01 | JavaScript | `.js` `.mjs` `.cjs` `.jsx` | JS | Babel ES imports, CommonJS literals and JSX. |
| 02 | SQL | `.sql` `.ddl` `.psql` `.plsql` `.mysql` `.tsql` | SQL | Matches local SQL objects and literal table references. Runtime SQL and search paths are unknown. |
| 03 | Python | `.py` `.pyi` `.pyw` | PY | Lezer local and package imports with relative and grouped forms. |
| 04 | Bash / Shell | `.sh` `.bash` `.ksh` `.zsh` `.dash` | SH | Local dot and source statements. Shell expansion and PATH lookups are not evaluated. |
| 05 | TypeScript | `.ts` `.mts` `.cts` `.d.ts` `.tsx` | TS | Babel type imports, path aliases and TSX. |
| 06 | Java | `.java` | JV | Lezer explicit class and static member imports. |
| 07 | C# | `.cs` `.csx` | C# | Resolves declared namespaces and unambiguous type references. Generated and partial classes may have multiple owners. |
| 08 | PowerShell | `.ps1` `.psm1` `.psd1` | PS | Dot sourcing, literal modules and PSScriptRoot references. No profile or command execution. |
| 09 | C++ | `.cpp` `.cxx` `.cc` `.hpp` `.hxx` `.hh` `.ipp` `.tpp` `.c++` `.h++` | C++ | Local include paths, type and function declarations. Build flags and preprocessor branches are unknown. |
| 10 | C | `.c` `.h` | C | Quoted and local includes, function declarations and types. Macros are not evaluated. |
| 11 | Rust | `.rs` | RS | Conventional mod files and simple use paths. Macros, conditional compilation and workspace aliases may change the result. |
| 12 | PHP | `.php` `.php5` `.phtml` `.php8` | PHP | Literal includes, __DIR__ and qualified declarations. Autoloader execution is outside the graph. |
| 13 | Go | `.go` | GO | Lezer local modules with unambiguous Go package files. |
| 14 | Kotlin | `.kt` `.kts` | KT | Explicit package imports and type constructors. No Gradle classpath or generated sources. |
| 15 | Lua | `.lua` `.luau` | LUA | Literal require, dofile and loadfile. Custom package searchers are not run. |
| 16 | Assembly | `.asm` `.s` `.inc` `.nasm` `.a51` | ASM | Common assembler include, label and call forms. CPU and macro dialects vary. |
| 17 | Swift | `.swift` | SW | Infers unique local constructors, calls and static members. Imported SDK modules and target membership need build information. |
| 18 | Ruby | `.rb` `.rbw` `.rake` `.gemspec` `.ru` | RB | Literal require_relative, require and load. Rails autoloading is outside static resolution. |
| 19 | Dart | `.dart` | D | Local Dart imports, exports and parts. SDK and unconfigured package references stay external. |
| 20 | R | `.r` `.rscript` `.rprofile` | R | Literal source calls and named functions. Search paths and working directory changes are not executed. |
| 21 | Nix | `.nix` | NIX | Local import and callPackage paths including default.nix. Evaluation, flakes and store expansion are skipped. |
| 22 | GDScript | `.gd` | GD | Script inheritance, load and preload. res:// is relative to the enclosing Godot project. |
| 23 | Visual Basic .NET | `.vb` `.vbnet` | VB | Imports, namespaces and new type references. Project-level implicit imports may be missing. |
| 24 | VBA | `.bas` `.cls` `.frm` `.vba` | VBA | Exported VBA text modules and qualified calls. Binary Office containers are not executed or unpacked. |
| 25 | Groovy | `.groovy` `.gvy` `.gy` `.gsh` `.gradle` | GR | Explicit imports, local script applications and declarations. Dynamic Gradle APIs are outside analysis. |
| 26 | Perl | `.pl` `.pm` `.perl` `.t` `.psgi` | PL | Package files in the script directory and local lib roots. Dynamic @INC modifications are ignored. |
| 27 | MATLAB | `.m` | MAT | Function and class declarations and unique named calls. Matrix indexing, search paths and transposes can be ambiguous. |
| 28 | Zig | `.zig` `.zig.zon` | ZIG | Literal @import file references. Built-in and configured package names remain external. |
| 29 | Lisp | `.lisp` `.lsp` `.cl` `.asd` `.el` `.scm` `.ss` | LSP | Common Lisp forms and basic Scheme and Emacs Lisp syntax. Reader macros and system definitions are not executed. |
| 30 | Elixir | `.ex` `.exs` | EX | Declared modules and simple aliases, imports, calls and Code.require_file. No macro expansion or Mix execution. |

## How it works

- The first five existing language families retain Babel or Lezer. Twenty-five new profiles provide bounded lexical analysis of common declarations, paths, module names and object references. No uploaded code runs. The source reader shares the language rules for highlighting. No grammar is downloaded. Rules and keywords are initialized on demand inside each runtime. Workers and the fallback share the same registry.
- Name lookups are scoped by language. Literal includes may bridge C and C++ headers. Shell commands with an explicit interpreter may point to a file of the corresponding language. Search paths are approximate. Missing targets and ambiguous candidates remain visible where identified. A unique declaration can supply an inferred call through a linked file. Cycles, impact and export all consume the resulting graph.
- A mixed map can have disconnected components. A database client, HTTP endpoint or generated binding does not establish a file link by itself. Computed paths, macros, complex multiline syntax, aliases, reflection, package installation and runtime dispatch can produce missed or incorrect matches. The new scanners do not validate whole programs. Very long lines beyond 16,384 characters and files reaching the scanner budget receive diagnostics. The existing file, byte, evidence and source retention limits still apply.
- Header heuristics use C by default for .h, with C++ hints where present. Assembly includes use .inc. The .m suffix assumes MATLAB unless common Objective-C markers occur. VBA means text modules. Notebook and Office containers are outside these adapters. Saved maps keep their previous evidence. Import the original ZIP again to analyze newly supported files.
- Shared modules in `src/core/languages` handle the catalog, scanner, linking and call bindings. A new language requires a dedicated definition, a contract ID, a catalog entry, an icon or badge, a syntax fixture and a linked project fixture. Regenerate the structural schema and run the full release checks. Existing snapshot fields and older language IDs remain supported. Older apps may reject newer IDs.
- Font Awesome Free Brands 7.3.1 supplies the nine brand marks. It uses the same license text as the existing bundled solid icons. See [dependency inventory](../dependencies/INVENTORY.md). No license change to RepoGraph, analytics, real contact submission or publication is part of this delivery.

## Verification

Use `npm run verify` for the source gate and the [acceptance guide](../testing/FINAL_ACCEPTANCE.md) for browser tooling. Run `python -B tests/browser/phasemajor2.py` against a production build. Set `RG_MIXED_STRESS=1` for 10,000 files. This larger synthetic archive combines the 30-language fixture with repeated shell and C++ pairs. The test raises the file-count limit for that run. It does not measure every repository topology or guarantee device performance.

The [fixture matrix](../../src/test/languages/samples.json) is shared by the unit tests and real ZIP browser test. Each row contains the language ID, entry path and text, dependency path and text, expected symbol and optional metadata. The baseline has 60 source files, one go.mod file and 30 expected edges. Additional tests cover ambiguity, inter-language links, cycle detection, recovery, shadowing, path conventions, incremental reuse and serialization.


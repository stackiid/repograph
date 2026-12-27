# RepoGraph Major-2.2

Private review build for 21 December 2026. The [inventory](CHANGES_MAJOR_2_2.md) compares the release with all 932 paths in Major-2.1. No deployment, analytics activation, permissions or licensing changes are part of this release.

## Explore a project

1. In Import, expand **Supported languages and analysis limits**. Search by language, extension or filename. Try `BUILD`, `CMakeLists.txt`, `.vsh` or `.ml`. Each card shows the corresponding Explorer search term.
2. Import the original project ZIP. Re-import source to refresh older saved analysis. A snapshot retains the evidence available when created.
3. Choose **File types and connections** in Explorer, or enter `lang:coffeescript`, `lang:sml` or `lang:glsl`. Inspect a connection for evidence. Open Source to check the original line. Clear the filter for the full language mix.
4. The separate sample ZIP has 141 files and 70 directed links. Each language supplies an independent pair of linked files. Go also includes go.mod. These are small static-analysis examples. They do not form one buildable application.

## What changed

- The first group adds CoffeeScript, ReScript, PureScript, Racket and Raku. The second adds Standard ML, Starlark, CMake, GLSL and HLSL. Each has its own definition under `src/core/languages/definitions`. The shaders share a directive scanner and keep separate resolution scopes.
- CMake recognizes literal source arguments in add_library, add_executable and target_sources as well as local include and add_subdirectory references. Starlark recognizes local load paths and Bazel labels rooted at the nearest workspace marker. Remote dependencies stay external. Build tools, user code and package managers are never run during analysis.
- CoffeeScript and ReScript can reference explicit local JavaScript paths. PureScript foreign value declarations target sibling JavaScript. Raku module declarations and Racket require forms have their own analysis rules. Supported shell interpreter commands can create cross-language links.
- For ambiguous files RepoGraph checks the first 16,384 source characters. Racket language headers can claim .scm and .ss, Standard ML structures or signatures can claim .ml, and shader declarations can claim .vsh. Without matching evidence, the previous Lisp, OCaml and V defaults remain. Incomplete declarations and misleading text can still affect detection.
- All 70 languages have distinct visual identities. The 60 existing marks remain. The ten additions use Font Awesome symbols for the UI and short labels for compact canvas and exported diagrams. These symbols are visual cues, independent of official language logos.
- Source scanning streams lines and reuses scratch sets. The private parser cache retains entries that fit its existing 16 Mi code-unit budget. Oversize entries are reparsed. Validation still rejects a damaged generation. Unchanged nodes are relinked when targets change. Metadata-only runs also yield for cancellation.

## Verification guide

Each stage was checked before the next. Focused test totals include earlier stages.

| Stage | Verification |
|---|---|
| 2.2.1 | 166 tests with 65 languages and the original 60-language baseline |
| 2.2.2 | 180 tests with 70 languages, build filenames and shader isolation |
| 2.2.3 | 186 tests including mixed bindings, interpreter discovery, shared suffixes, cycles and diagnostics |
| 2.2.4 | 189 tests plus the built desktop table, filters, phone guide and export scene |
| 2.2.5 | 199 tests, cache limits and cancellation plus the 10,000-file workload |
| 2.2.6 | Fresh installation, production build, regression suites, individual ZIPs, combined ZIP, upgrades, offline checks and release archive comparison |

Run `npm run verify` after installing the locked dependencies with Node 24. For browser test prerequisites see [final acceptance](../testing/FINAL_ACCEPTANCE.md). Run `npm run ci` with the QA dependencies available. Additional checks use the production build.

- `python -B tests/browser/language_projects.py` opens each standalone ZIP through a browser worker. Optional start and stop indices allow smaller batches.
- `python -B tests/browser/language_projects.py mixed` checks the combined source, language mix, PNG and source-free snapshot restoration.
- `RG_MIXED_STRESS=1 python -B tests/browser/phasemajor2.py` raises the file limit for a synthetic 10,000-file test with 4,999 links. The default limit remains 2,500. Browser resources, file lengths and graph density affect performance.

## Language matrix

Use each ID after `lang:` in Explorer. JSX and TSX belong to their parent families. Preview highlighting for JSON, HTML, CSS and Markdown is separate. Five families have tree parsers and the others use language-specific static rules. Symbol coverage varies. Macros, generated code, complex multiline expressions, conditional compilation, dynamic paths, package settings and runtime calls can leave missing or approximate links. Check inferred edges against source.

| No. | Language | ID | Label | Filenames and extensions | Coverage and limits |
|---:|---|---|---|---|---|
| 1 | JavaScript | javascript | JS | `.js` `.mjs` `.cjs` `.jsx` | Babel or Lezer. See the [parser details](../architecture/LANGUAGE_CAPABILITIES.md). |
| 2 | SQL | sql | SQL | `.sql` `.ddl` `.psql` `.plsql` `.mysql` `.tsql` | Matches local SQL objects and literal table references. Runtime SQL and search paths are unknown. |
| 3 | Python | python | PY | `.py` `.pyi` `.pyw` | Babel or Lezer. See the [parser details](../architecture/LANGUAGE_CAPABILITIES.md). |
| 4 | Bash / Shell | shell | SH | `.sh` `.bash` `.ksh` `.zsh` `.dash` | Local dot and source statements. Shell expansion and PATH lookups are not evaluated. |
| 5 | TypeScript | typescript | TS | `.ts` `.mts` `.cts` `.d.ts` `.tsx` | Babel or Lezer. See the [parser details](../architecture/LANGUAGE_CAPABILITIES.md). |
| 6 | Java | java | JV | `.java` | Babel or Lezer. See the [parser details](../architecture/LANGUAGE_CAPABILITIES.md). |
| 7 | C# | csharp | C# | `.cs` `.csx` | Resolves declared namespaces and unambiguous type references. Generated and partial classes may have multiple owners. |
| 8 | PowerShell | powershell | PS | `.ps1` `.psm1` `.psd1` | Dot sourcing, literal modules and PSScriptRoot references. No profile or command execution. |
| 9 | C++ | cpp | C++ | `.cpp` `.cxx` `.cc` `.hpp` `.hxx` `.hh` `.ipp` `.tpp` `.c++` `.h++` | Local include paths, type and function declarations. Build flags and preprocessor branches are unknown. |
| 10 | C | c | C | `.c` `.h` | Quoted and local includes, function declarations and types. Macros are not evaluated. |
| 11 | Rust | rust | RS | `.rs` | Conventional mod files and simple use paths. Macros, conditional compilation and workspace aliases may change the result. |
| 12 | PHP | php | PHP | `.php` `.php5` `.phtml` `.php8` | Literal includes, __DIR__ and qualified declarations. Autoloader execution is outside the graph. |
| 13 | Go | go | GO | `.go` | Babel or Lezer. See the [parser details](../architecture/LANGUAGE_CAPABILITIES.md). |
| 14 | Kotlin | kotlin | KT | `.kt` `.kts` | Explicit package imports and type constructors. No Gradle classpath or generated sources. |
| 15 | Lua | lua | LUA | `.lua` `.luau` | Literal require, dofile and loadfile. Custom package searchers are not run. |
| 16 | Assembly | assembly | ASM | `.asm` `.s` `.inc` `.nasm` `.a51` | Common assembler include, label and call forms. CPU and macro dialects vary. |
| 17 | Swift | swift | SW | `.swift` | Infers unique local constructors, calls and static members. Imported SDK modules and target membership need build information. |
| 18 | Ruby | ruby | RB | `.rb` `.rbw` `.rake` `.gemspec` `.ru` | Literal require_relative, require and load. Rails autoloading is outside static resolution. |
| 19 | Dart | dart | DRT | `.dart` | Local Dart imports, exports and parts. SDK and unconfigured package references stay external. |
| 20 | R | r | R | `.r` `.rscript` `.rprofile` | Literal source calls and named functions. Search paths and working directory changes are not executed. |
| 21 | Nix | nix | NIX | `.nix` | Local import and callPackage paths including default.nix. Evaluation, flakes and store expansion are skipped. |
| 22 | GDScript | gdscript | GD | `.gd` | Script inheritance, load and preload. res:// is relative to the enclosing Godot project. |
| 23 | Visual Basic .NET | vbnet | VB | `.vb` `.vbnet` | Imports, namespaces and new type references. Project-level implicit imports may be missing. |
| 24 | VBA | vba | VBA | `.bas` `.cls` `.frm` `.vba` | Exported VBA text modules and qualified calls. Binary Office containers are not executed or unpacked. |
| 25 | Groovy | groovy | GR | `.groovy` `.gvy` `.gy` `.gsh` `.gradle` | Explicit imports, local script applications and declarations. Dynamic Gradle APIs are outside analysis. |
| 26 | Perl | perl | PL | `.pl` `.pm` `.perl` `.t` `.psgi` | Package files in the script directory and local lib roots. Dynamic @INC modifications are ignored. |
| 27 | MATLAB | matlab | MAT | `.m` | Function and class declarations and unique named calls. Matrix indexing, search paths and transposes can be ambiguous. |
| 28 | Zig | zig | ZIG | `.zig` `.zig.zon` | Literal @import file references. Built-in and configured package names remain external. |
| 29 | Lisp | lisp | LSP | `.lisp` `.lsp` `.cl` `.asd` `.el` `.scm` `.ss` | Common Lisp forms and basic Scheme and Emacs Lisp syntax. Reader macros and system definitions are not executed. |
| 30 | Elixir | elixir | EX | `.ex` `.exs` | Declared modules and simple aliases, imports, calls and Code.require_file. No macro expansion or Mix execution. |
| 31 | Objective-C | objectivec | OC | `.mm` `.m` `.h` | Local #import and #include paths, interfaces, implementations and method names. Framework headers may be external. |
| 32 | Haskell | haskell | HS | `.hs` `.hs-boot` `.lhs` | Named modules, qualified imports, simple declarations and signatures. Package flags and generated modules are unknown. |
| 33 | Scala | scala | SC | `.scala` `.sc` `.sbt` | Package-qualified types, objects, methods and simple imports. Implicits and build-time packages can alter bindings. |
| 34 | Delphi | delphi | PAS | `.pas` `.dpr` `.dpk` `.pp` | Case-insensitive units, multiline uses lists, literal paths and routine declarations. Build-specific search paths may differ. |
| 35 | Fortran | fortran | F90 | `.f` `.f90` `.f95` `.f03` `.f08` `.for` `.f77` `.f18` `.ftn` | Modules, USE dependencies, literal INCLUDE files and routine definitions. Preprocessor configuration is unavailable. |
| 36 | Erlang | erlang | ERL | `.erl` `.hrl` `.escript` | Named modules, remote calls, imports and local header includes. External OTP libraries and macros may stay unresolved. |
| 37 | Julia | julia | JL | `.jl` | Literal includes, using, import and named functions. Package environments and metaprogramming may change dependencies. |
| 38 | Clojure | clojure | CLJ | `.clj` `.cljc` `.cljs` `.edn` | Namespace declarations, require and use vectors, load-file paths, functions and records. Reader conditionals and macros are approximate. |
| 39 | Gleam | gleam | GLM | `.gleam` | Local module imports, type constructors, functions and constants. Package resolution is limited to available files. |
| 40 | Ada | ada | ADA | `.ads` `.adb` `.ada` | With clauses, package specifications, bodies, procedures and functions. Local specs take precedence over corresponding bodies. |
| 41 | F# | fsharp | F# | `.fs` `.fsx` `.fsi` | Source loads, named modules, open clauses and let bindings. Build-time project ordering is approximate. |
| 42 | OCaml | ocaml | ML | `.ml` `.mli` `.mll` `.mly` | Module opens, includes, qualified uses and #use paths. Generated module aliases and build wrapping may differ. |
| 43 | COBOL | cobol | CBL | `.cob` `.cbl` `.cpy` `.cobol` `.copy` | Program IDs, named copybooks, records, paragraphs and literal CALL. Dynamic targets and library search paths are not executed. |
| 44 | Prolog | prolog | PRO | `.pro` `.prolog` `.plg` `.pl` | Directives, consult lists, module declarations and named predicates. Ambiguous .pl files rely on syntax clues. |
| 45 | Solidity | solidity | SOL | `.sol` | Literal local imports, contracts, events and function names. Package remapping and generated artifacts require build context. |
| 46 | Mojo | mojo | MJO | `.mojo` | Imports, structs, functions and literal Python.import_module calls. Python packages outside the project are not loaded. |
| 47 | Odin | odin | OD | `.odin` | Literal local package imports, procedure and type declarations. A package with several owners is reported as ambiguous. |
| 48 | Elm | elm | ELM | `.elm` | Declared modules, aliases, exposed imports and top-level values. Package and source-directory configuration is inferred. |
| 49 | D | d | D | `.d` `.di` | Module names and selective, aliased or static imports. Mixins and conditional build flags are not evaluated. |
| 50 | Nim | nim | NIM | `.nim` `.nims` `.nimble` | Local imports, from, include, grouped paths and proc declarations. Macros and package paths can affect runtime resolution. |
| 51 | Crystal | crystal | CR | `.cr` | Literal local requires, class and module declarations, methods and macros. Glob imports and shard configuration are not expanded. |
| 52 | Haxe | haxe | HX | `.hx` | Packages, imports, using clauses and named types. Macro expansion, wildcard packages and compiler flags can change resolution. |
| 53 | V | v | V | `.v` `.vsh` `.vv` | Modules, imports, methods and structs. Multiple files that declare the same module can make a target ambiguous. |
| 54 | Tcl | tcl | TCL | `.tcl` `.tk` `.itcl` | Source paths, named packages and procedures. Substitution of variables and nested commands remains unresolved. |
| 55 | AWK | awk | AWK | `.awk` `.gawk` | GNU AWK literal includes, extension loads and function definitions. External AWKPATH settings and runtime commands are not evaluated. |
| 56 | ABAP | abap | ABP | `.abap` | Reports, includes, named classes, methods and forms. Runtime program names and external SAP objects stay outside the local graph. |
| 57 | Apex | apex | APX | `.apex` `.trigger` `.cls` | Salesforce classes, triggers, constructors and static references. Runtime metadata, SOQL targets and generated records can be external. |
| 58 | SAS | sas | SAS | `.sas` | Literal %include paths, macro definitions and calls, DATA and SET references. Macro expansion, library mappings and filerefs can be unresolved. |
| 59 | Verilog | verilog | VLG | `.vh` `.sv` `.svh` `.v` | Verilog modules, literal includes and named instantiations. Common SystemVerilog suffixes share this analyzer. Conditional compilation and macro substitution can affect links. |
| 60 | VHDL | vhdl | VHD | `.vhd` `.vhdl` | Entities, package declarations, architectures and work library references. External libraries, configurations and elaboration are not evaluated. |
| 61 | CoffeeScript | coffeescript | COF | `.coffee` `.litcoffee` | Literal require and ES imports, classes and arrow functions. Interpolated paths, generated code and literate prose can leave gaps. |
| 62 | ReScript | rescript | RES | `.res` `.resi` | Module opens, aliases, qualified references and external module paths. Interfaces take precedence. Compiler-generated namespaces may differ. |
| 63 | PureScript | purescript | PUR | `.purs` | Declared modules, imports, aliases, data types and value definitions. Foreign values point to sibling JS files. Package paths may vary. |
| 64 | Racket | racket | RKT | `.rkt` `.rktl` `.rktd` `.scm` `.ss` | Local require forms, file paths, definitions and structures. Collection paths and macro-generated imports may remain external. |
| 65 | Raku | raku | RAK | `.raku` `.rakumod` `.rakutest` `.p6` `.pm6` `.t6` | Unit packages, named imports, subroutines and methods. Runtime loading, version selectors and custom module repositories may change resolution. |
| 66 | Standard ML | sml | SML | `.sml` `.sig` `.fun` `.ml` | Local use paths, named structures and signatures, functions and open declarations. Build manifests and opaque functors can affect binding. |
| 67 | Starlark | starlark | BZL | `BUILD` `WORKSPACE` `BUILD.bazel` `WORKSPACE.bazel` `MODULE.bazel` `.bzl` `.star` `.bazel` | Local load paths and Bazel labels, rules and function declarations. External repositories and generated targets are not evaluated. |
| 68 | CMake | cmake | CMK | `CMakeLists.txt` `.cmake` | CMakeLists.txt, local includes, subdirectories, literal target sources, macros and functions. Generated arguments and custom module paths may stay unresolved. |
| 69 | GLSL | glsl | GLS | `.glsl` `.vert` `.frag` `.geom` `.comp` `.tesc` `.tese` `.rgen` `.rmiss` `.rchit` `.vsh` | Shader functions, uniforms, structures and literal includes. Includes depend on toolchain support. Macros and conditional compilation can change results. |
| 70 | HLSL | hlsl | HLS | `.hlsl` `.hlsli` `.fx` `.fxh` | Shader functions, structures, constant buffers and literal includes. Compiler search directories and macro expansion may change resolution. |

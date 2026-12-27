# RepoGraph Major-2.1

Private review build, 21 December 2026. [File inventory](CHANGES_MAJOR_2_1.md). No publishing, analytics activation or changes to licensing. Each group extends the previous one.

## Explore a project

Open Import, expand **Supported languages and analysis limits** and use the search field. Enter `.v` to compare V and Verilog. Load your source ZIP or the separate sample ZIP. Choose **File types and connections** in Explorer or enter `lang:verilog` or `lang:v`. Inspect a line for the file and line number, switch to Source to check its context and open Insights to see the language mix. Old snapshots retain the evidence they were saved with. Re-import original sources for fresh analysis.

## Language coverage

The [first 30 profiles](MAJOR_2_REPORT.md) are retained. Dart now uses DRT to keep D unambiguous. JavaScript and TypeScript include JSX and TSX respectively. Five families use Babel or Lezer. The other 55 use local language-specific scanners. Font Awesome supplies 11 brand marks and two semantic icons. The other 47 languages use distinct compact text marks. Diagrams can use the short label for any language. HTML, CSS, JSON and Markdown highlighting is separate from this count.

| Order | Language | Search ID | Label | Suffixes | Scope |
|---|---|---|---|---|---|
| 31 | Objective-C | `objectivec` | OC | `.mm`, `.m`, `.h` | Local #import and #include paths, interfaces, implementations and method names. Framework headers may be external. |
| 32 | Haskell | `haskell` | HS | `.hs`, `.hs-boot`, `.lhs` | Named modules, qualified imports, simple declarations and signatures. Package flags and generated modules are unknown. |
| 33 | Scala | `scala` | SC | `.scala`, `.sc`, `.sbt` | Package-qualified types, objects, methods and simple imports. Implicits and build-time packages can alter bindings. |
| 34 | Delphi | `delphi` | PAS | `.pas`, `.dpr`, `.dpk`, `.pp` | Case-insensitive units, multiline uses lists, literal paths and routine declarations. Build-specific search paths may differ. |
| 35 | Fortran | `fortran` | F90 | `.f`, `.f90`, `.f95`, `.f03`, `.f08`, `.for`, `.f77`, `.f18`, `.ftn` | Modules, USE dependencies, literal INCLUDE files and routine definitions. Preprocessor configuration is unavailable. |
| 36 | Erlang | `erlang` | ERL | `.erl`, `.hrl`, `.escript` | Named modules, remote calls, imports and local header includes. External OTP libraries and macros may stay unresolved. |
| 37 | Julia | `julia` | JL | `.jl` | Literal includes, using, import and named functions. Package environments and metaprogramming may change dependencies. |
| 38 | Clojure | `clojure` | CLJ | `.clj`, `.cljc`, `.cljs`, `.edn` | Namespace declarations, require and use vectors, load-file paths, functions and records. Reader conditionals and macros are approximate. |
| 39 | Gleam | `gleam` | GLM | `.gleam` | Local module imports, type constructors, functions and constants. Package resolution is limited to available files. |
| 40 | Ada | `ada` | ADA | `.ads`, `.adb`, `.ada` | With clauses, package specifications, bodies, procedures and functions. Local specs take precedence over corresponding bodies. |
| 41 | F# | `fsharp` | F# | `.fs`, `.fsx`, `.fsi` | Source loads, named modules, open clauses and let bindings. Build-time project ordering is approximate. |
| 42 | OCaml | `ocaml` | ML | `.ml`, `.mli`, `.mll`, `.mly` | Module opens, includes, qualified uses and #use paths. Generated module aliases and build wrapping may differ. |
| 43 | COBOL | `cobol` | CBL | `.cob`, `.cbl`, `.cpy`, `.cobol`, `.copy` | Program IDs, named copybooks, records, paragraphs and literal CALL. Dynamic targets and library search paths are not executed. |
| 44 | Prolog | `prolog` | PRO | `.pro`, `.prolog`, `.plg`, `.pl` | Directives, consult lists, module declarations and named predicates. Ambiguous .pl files rely on syntax clues. |
| 45 | Solidity | `solidity` | SOL | `.sol` | Literal local imports, contracts, events and function names. Package remapping and generated artifacts require build context. |
| 46 | Mojo | `mojo` | MJO | `.mojo` | Imports, structs, functions and literal Python.import_module calls. Python packages outside the project are not loaded. |
| 47 | Odin | `odin` | OD | `.odin` | Literal local package imports, procedure and type declarations. A package with several owners is reported as ambiguous. |
| 48 | Elm | `elm` | ELM | `.elm` | Declared modules, aliases, exposed imports and top-level values. Package and source-directory configuration is inferred. |
| 49 | D | `d` | D | `.d`, `.di` | Module names and selective, aliased or static imports. Mixins and conditional build flags are not evaluated. |
| 50 | Nim | `nim` | NIM | `.nim`, `.nims`, `.nimble` | Local imports, from, include, grouped paths and proc declarations. Macros and package paths can affect runtime resolution. |
| 51 | Crystal | `crystal` | CR | `.cr` | Literal local requires, class and module declarations, methods and macros. Glob imports and shard configuration are not expanded. |
| 52 | Haxe | `haxe` | HX | `.hx` | Packages, imports, using clauses and named types. Macro expansion, wildcard packages and compiler flags can change resolution. |
| 53 | V | `v` | V | `.v`, `.vsh`, `.vv` | Modules, imports, methods and structs. Multiple files that declare the same module can make a target ambiguous. |
| 54 | Tcl | `tcl` | TCL | `.tcl`, `.tk`, `.itcl` | Source paths, named packages and procedures. Substitution of variables and nested commands remains unresolved. |
| 55 | AWK | `awk` | AWK | `.awk`, `.gawk` | GNU AWK literal includes, extension loads and function definitions. External AWKPATH settings and runtime commands are not evaluated. |
| 56 | ABAP | `abap` | ABP | `.abap` | Reports, includes, named classes, methods and forms. Runtime program names and external SAP objects stay outside the local graph. |
| 57 | Apex | `apex` | APX | `.apex`, `.trigger`, `.cls` | Salesforce classes, triggers, constructors and static references. Runtime metadata, SOQL targets and generated records can be external. |
| 58 | SAS | `sas` | SAS | `.sas` | Literal %include paths, macro definitions and calls, DATA and SET references. Macro expansion, library mappings and filerefs can be unresolved. |
| 59 | Verilog | `verilog` | VLG | `.vh`, `.sv`, `.svh`, `.v` | Verilog modules, literal includes and named instantiations. Common SystemVerilog suffixes share this analyzer. Conditional compilation and macro substitution can affect links. |
| 60 | VHDL | `vhdl` | VHD | `.vhd`, `.vhdl` | Entities, package declarations, architectures and work library references. External libraries, configurations and elaboration are not evaluated. |

## How the analyzer handles mixed projects

- Every language has its own definition under `src/core/languages/definitions`. Shared suffix claims check the first 16,384 source characters. A file without distinctive syntax falls back to MATLAB for .m, Perl for .pl, VBA for .cls, V for .v and the existing C or C++ header rules for .h. Comments or unusually short examples can give ambiguous results.
- Resolution indexes include language and declaration ownership. A unique inferred declaration can create an edge. Several possible owners leave a diagnostic instead. Header imports across C, C++ and Objective-C, supported shell commands and literal Python module references in Mojo can cross language boundaries.
- Existing worker execution and incremental parsing are retained. Rules and adapters are reused. Declaration indices store one owner or an ambiguity marker. A changed language invalidates cached parsing. Each import rebuilds the project lookup tables so removing or adding a target affects cached callers too.
- Scanners recognize representative syntax, preserve evidence locations and skip unusually long lines. They never load packages or run source code. Their symbol and dependency coverage varies by language. Build flags, generated code, multiline expressions, computed paths, macros, incomplete source files and external dependencies can leave missing links. Review inferred links against the source. No general cross-runtime call tracing is implied.

## Verification

Each gate ran the analyzer, mixed-project, syntax, type and graph schema checks. The reported test totals include earlier languages.

| Stage | Added | Total languages | Focused tests passed |
|---|---|---:|---:|
| 2.1.1 | Objective-C, Haskell, Scala, Delphi, Fortran | 35 | 91 |
| 2.1.2 | Erlang, Julia, Clojure, Gleam, Ada | 40 | 103 |
| 2.1.3 | F#, OCaml, COBOL, Prolog, Solidity | 45 | 115 |
| 2.1.4 | Mojo, Odin, Elm, D, Nim | 50 | 127 |
| 2.1.5 | Crystal, Haxe, V, Tcl, AWK | 55 | 139 |
| 2.1.6 | ABAP, Apex, SAS, Verilog, VHDL | 60 | 152 |

Run `npm run verify` from a clean installation with Node 24. For full browser checks see [final acceptance](../testing/FINAL_ACCEPTANCE.md) and run `npm run ci`. Optional checks after build use the same environment.

- `python -B tests/browser/language_projects.py` opens all 60 ZIPs individually and verifies worker use, symbols, icons and exact source-free JSON edges.
- `python -B tests/browser/language_projects.py mixed` checks all languages together, exports an 8K PNG and restores a snapshot.
- `RG_MIXED_STRESS=1 python -B tests/browser/phasemajor2.py` tests 10,000 short files including repeated C++ and shell pairs, with a temporary increase to the file limit. This workload measures capacity for this example only. Graph density, file length and device resources affect speed.
- The sample is built from `src/test/languages/samples.json`. Each language supplies two source files with one expected edge. Go also supplies go.mod for 121 files and 60 edges. These small fixtures are for static analysis and are not a single buildable application.

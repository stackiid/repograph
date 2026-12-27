# Language and technology coverage

Open **Coverage** in the site navigation, the book icon on Import or **More > Coverage** in the workspace. The catalog opens in a separate tab from the app so it leaves the active graph untouched. Its filter works locally. Search a language, suffix, filename, API or package. Use Escape to clear the query. With scripts disabled the page still contains all rows.

[Languages](#language-profiles) · [Frameworks and libraries](#frameworks-and-libraries) · [Other support](#other-support)

## How to interpret a result

- **Babel** reads JavaScript and TypeScript syntax trees, including JSX and TSX. A hook call or capitalized function containing JSX still needs context. Type-only dependencies can matter to a build without producing runtime calls.
- **Lezer** supplies syntax trees for Python, Java and Go. The adapters record selected declarations and imports. Python roots, Java packages and local Go modules use static evidence. Multiple Go files can make a file-level target ambiguous.
- **Static rules** combine language-specific lexical scanning, declaration indexing and selected path or symbol lookups. They do not evaluate builds, expand arbitrary macros or substitute for a compiler.
- **Confirmed** identifies the recorded static relationship. **Inferred** depends on a convention or other incomplete information. **Unresolved** leaves the target open. **Unsupported** means a construct could not be mapped by the applicable rules. Some dynamic behavior leaves no recognizable syntax at all.

## Reproduce a lookup

1. Try `.v` to compare V with Verilog, `.ml` for OCaml and Standard ML, or `.m` for MATLAB and Objective-C. File content can disambiguate shared suffixes. Missing or misleading headers can change the result. The catalog lists candidates. The actual detector sees source when available.
2. Try `CMakeLists.txt`, `BUILD` or `Gemfile`. The [detector](../src/core/languages/catalog.ts) also handles selected shebangs and case-specific names. Check the file inspector after importing.
3. Use `lang:python` in Explorer, select a file and open its evidence. A visible file with no outgoing edges can reflect an unsupported format, an empty module, a scan limit or a failed lookup. Consult Diagnostics.
4. Try `configureStore` in Coverage. An imported Toolkit call can yield a store finding in a script. A matching package in a manifest alone does not establish that any API was called.

## Evidence sources

The [format index](../src/features/project-import/formatGuideIndex.ts) supplies display order and filename hints. The [adapter registry](../src/core/parsers/adapterRegistry.ts) supplies limits. [Framework rules](../src/core/frameworks/importedApis.ts), [React rules](../src/core/frameworks/react.ts), [routes](../src/core/frameworks/routes.ts), [filesystem candidates](../src/core/frameworks/routeIndex.ts) and [component inspection](../src/core/components/inspectSyntax.ts) supply the behavior summarized below. These are checks in supported scripts. Arbitrary templates and runtime services are outside their scope.

The 70 [fixture pairs](../src/test/languages/samples.json) exercise separate and mixed projects. Each pair demonstrates a limited path through the analyzer. Exact graph completeness depends on the supplied source, configuration and static evidence. The list follows registry order and makes no popularity claim.

After an approved change, build the site, inspect its entries, run `python -B tests/release/catalog.py --write` and review the resulting tables.

## Language profiles

| No. | Language | Explorer | Filename or suffix | Method | Evidence and limits |
|---|---|---|---|---|---|
| 01 | JavaScript | `lang:javascript` | .js · .mjs · .cjs · .jsx | Babel | Direct bindings use lexical and import evidence. JSX and hooks can be candidates. Generated code, reflection and runtime dispatch may differ. |
| 02 | SQL | `lang:sql` | .sql · .ddl · .psql · .plsql · .mysql · .tsql | Static rules | Matches local SQL objects and literal table references. Runtime SQL and search paths are unknown. |
| 03 | Python | `lang:python` | .py · .pyi · .pyw | Lezer | Static imports, classes, methods and calls. Package roots are inferred. Dynamic imports, decorators, reflection and namespace packages may require runtime context. |
| 04 | Bash / Shell | `lang:shell` | .bashrc · .bash_profile · .bash_login · .zshrc · .profile · bashrc · .sh · .bash · .ksh · .zsh · .dash | Static rules | Local dot and source statements. Shell expansion and PATH lookups are not evaluated. |
| 05 | TypeScript | `lang:typescript` | .ts · .mts · .cts · .d.ts · .tsx | Babel | Direct bindings use lexical and import evidence. JSX and hooks can be candidates. Generated code, reflection and runtime dispatch may differ. |
| 06 | Java | `lang:java` | .java | Lezer | Explicit package and static imports, classes, interfaces, enums and methods. No classpath, overload inference, wildcard expansion or runtime dispatch. |
| 07 | C# | `lang:csharp` | .cs · .csx | Static rules | Resolves declared namespaces and unambiguous type references. Generated and partial classes may have multiple owners. |
| 08 | PowerShell | `lang:powershell` | .ps1 · .psm1 · .psd1 | Static rules | Dot sourcing, literal modules and PSScriptRoot references. No profile or command execution. |
| 09 | C++ | `lang:cpp` | .cpp · .cxx · .cc · .hpp · .hxx · .hh · .ipp · .tpp · .c++ · .h++ · .h · .C · .H | Static rules | Local include paths, type and function declarations. Build flags and preprocessor branches are unknown. |
| 10 | C | `lang:c` | .c · .h | Static rules | Quoted and local includes, function declarations and types. Macros are not evaluated. |
| 11 | Rust | `lang:rust` | .rs | Static rules | Conventional mod files and simple use paths. Macros, conditional compilation and workspace aliases may change the result. |
| 12 | PHP | `lang:php` | .php · .php5 · .phtml · .php8 | Static rules | Literal includes, __DIR__ and qualified declarations. Autoloader execution is outside the graph. |
| 13 | Go | `lang:go` | .go | Lezer | Explicit imports in local go.mod modules, types, functions and methods. No build tags, replacements, dynamic dispatch or dot import expansion. |
| 14 | Kotlin | `lang:kotlin` | .kt · .kts | Static rules | Explicit package imports and type constructors. No Gradle classpath or generated sources. |
| 15 | Lua | `lang:lua` | .lua · .luau | Static rules | Literal require, dofile and loadfile. Custom package searchers are not run. |
| 16 | Assembly | `lang:assembly` | .asm · .s · .inc · .nasm · .a51 | Static rules | Common assembler include, label and call forms. CPU and macro dialects vary. |
| 17 | Swift | `lang:swift` | .swift | Static rules | Infers unique local constructors, calls and static members. Imported SDK modules and target membership need build information. |
| 18 | Ruby | `lang:ruby` | Gemfile · Rakefile · Vagrantfile · Podfile · .rb · .rbw · .rake · .gemspec · .ru | Static rules | Literal require_relative, require and load. Rails autoloading is outside static resolution. |
| 19 | Dart | `lang:dart` | .dart | Static rules | Local Dart imports, exports and parts. SDK and unconfigured package references stay external. |
| 20 | R | `lang:r` | .r · .rscript · .rprofile | Static rules | Literal source calls and named functions. Search paths and working directory changes are not executed. |
| 21 | Nix | `lang:nix` | .nix | Static rules | Local import and callPackage paths including default.nix. Evaluation, flakes and store expansion are skipped. |
| 22 | GDScript | `lang:gdscript` | .gd | Static rules | Script inheritance, load and preload. res:// is relative to the enclosing Godot project. |
| 23 | Visual Basic .NET | `lang:vbnet` | .vb · .vbnet | Static rules | Imports, namespaces and new type references. Project-level implicit imports may be missing. |
| 24 | VBA | `lang:vba` | .bas · .cls · .frm · .vba | Static rules | Exported VBA text modules and qualified calls. Binary Office containers are not executed or unpacked. |
| 25 | Groovy | `lang:groovy` | Jenkinsfile · .groovy · .gvy · .gy · .gsh · .gradle | Static rules | Explicit imports, local script applications and declarations. Dynamic Gradle APIs are outside analysis. |
| 26 | Perl | `lang:perl` | .pl · .pm · .perl · .t · .psgi | Static rules | Package files in the script directory and local lib roots. Dynamic @INC modifications are ignored. |
| 27 | MATLAB | `lang:matlab` | .m | Static rules | Function and class declarations and unique named calls. Matrix indexing, search paths and transposes can be ambiguous. |
| 28 | Zig | `lang:zig` | .zig · .zig.zon | Static rules | Literal @import file references. Built-in and configured package names remain external. |
| 29 | Lisp | `lang:lisp` | .lisp · .lsp · .cl · .asd · .el · .scm · .ss | Static rules | Common Lisp forms and basic Scheme and Emacs Lisp syntax. Reader macros and system definitions are not executed. |
| 30 | Elixir | `lang:elixir` | .ex · .exs | Static rules | Declared modules and simple aliases, imports, calls and Code.require_file. No macro expansion or Mix execution. |
| 31 | Objective-C | `lang:objectivec` | .mm · .m · .h | Static rules | Local #import and #include paths, interfaces, implementations and method names. Framework headers may be external. |
| 32 | Haskell | `lang:haskell` | .hs · .hs-boot · .lhs | Static rules | Named modules, qualified imports, simple declarations and signatures. Package flags and generated modules are unknown. |
| 33 | Scala | `lang:scala` | .scala · .sc · .sbt | Static rules | Package-qualified types, objects, methods and simple imports. Implicits and build-time packages can alter bindings. |
| 34 | Delphi | `lang:delphi` | .pas · .dpr · .dpk · .pp | Static rules | Case-insensitive units, multiline uses lists, literal paths and routine declarations. Build-specific search paths may differ. |
| 35 | Fortran | `lang:fortran` | .f · .f90 · .f95 · .f03 · .f08 · .for · .f77 · .f18 · .ftn | Static rules | Modules, USE dependencies, literal INCLUDE files and routine definitions. Preprocessor configuration is unavailable. |
| 36 | Erlang | `lang:erlang` | .erl · .hrl · .escript | Static rules | Named modules, remote calls, imports and local header includes. External OTP libraries and macros may stay unresolved. |
| 37 | Julia | `lang:julia` | .jl | Static rules | Literal includes, using, import and named functions. Package environments and metaprogramming may change dependencies. |
| 38 | Clojure | `lang:clojure` | .clj · .cljc · .cljs · .edn | Static rules | Namespace declarations, require and use vectors, load-file paths, functions and records. Reader conditionals and macros are approximate. |
| 39 | Gleam | `lang:gleam` | .gleam | Static rules | Local module imports, type constructors, functions and constants. Package resolution is limited to available files. |
| 40 | Ada | `lang:ada` | .ads · .adb · .ada | Static rules | With clauses, package specifications, bodies, procedures and functions. Local specs take precedence over corresponding bodies. |
| 41 | F# | `lang:fsharp` | .fs · .fsx · .fsi | Static rules | Source loads, named modules, open clauses and let bindings. Build-time project ordering is approximate. |
| 42 | OCaml | `lang:ocaml` | .ml · .mli · .mll · .mly | Static rules | Module opens, includes, qualified uses and #use paths. Generated module aliases and build wrapping may differ. |
| 43 | COBOL | `lang:cobol` | .cob · .cbl · .cpy · .cobol · .copy | Static rules | Program IDs, named copybooks, records, paragraphs and literal CALL. Dynamic targets and library search paths are not executed. |
| 44 | Prolog | `lang:prolog` | .pro · .prolog · .plg · .pl | Static rules | Directives, consult lists, module declarations and named predicates. Ambiguous .pl files rely on syntax clues. |
| 45 | Solidity | `lang:solidity` | .sol | Static rules | Literal local imports, contracts, events and function names. Package remapping and generated artifacts require build context. |
| 46 | Mojo | `lang:mojo` | .mojo | Static rules | Imports, structs, functions and literal Python.import_module calls. Python packages outside the project are not loaded. |
| 47 | Odin | `lang:odin` | .odin | Static rules | Literal local package imports, procedure and type declarations. A package with several owners is reported as ambiguous. |
| 48 | Elm | `lang:elm` | .elm | Static rules | Declared modules, aliases, exposed imports and top-level values. Package and source-directory configuration is inferred. |
| 49 | D | `lang:d` | .d · .di | Static rules | Module names and selective, aliased or static imports. Mixins and conditional build flags are not evaluated. |
| 50 | Nim | `lang:nim` | .nim · .nims · .nimble | Static rules | Local imports, from, include, grouped paths and proc declarations. Macros and package paths can affect runtime resolution. |
| 51 | Crystal | `lang:crystal` | .cr | Static rules | Literal local requires, class and module declarations, methods and macros. Glob imports and shard configuration are not expanded. |
| 52 | Haxe | `lang:haxe` | .hx | Static rules | Packages, imports, using clauses and named types. Macro expansion, wildcard packages and compiler flags can change resolution. |
| 53 | V | `lang:v` | .v · .vsh · .vv | Static rules | Modules, imports, methods and structs. Multiple files that declare the same module can make a target ambiguous. |
| 54 | Tcl | `lang:tcl` | .tcl · .tk · .itcl | Static rules | Source paths, named packages and procedures. Substitution of variables and nested commands remains unresolved. |
| 55 | AWK | `lang:awk` | .awk · .gawk | Static rules | GNU AWK literal includes, extension loads and function definitions. External AWKPATH settings and runtime commands are not evaluated. |
| 56 | ABAP | `lang:abap` | .abap | Static rules | Reports, includes, named classes, methods and forms. Runtime program names and external SAP objects stay outside the local graph. |
| 57 | Apex | `lang:apex` | .apex · .trigger · .cls | Static rules | Salesforce classes, triggers, constructors and static references. Runtime metadata, SOQL targets and generated records can be external. |
| 58 | SAS | `lang:sas` | .sas | Static rules | Literal %include paths, macro definitions and calls, DATA and SET references. Macro expansion, library mappings and filerefs can be unresolved. |
| 59 | Verilog | `lang:verilog` | .vh · .sv · .svh · .v | Static rules | Verilog modules, literal includes and named instantiations. Common SystemVerilog suffixes share this analyzer. Conditional compilation and macro substitution can affect links. |
| 60 | VHDL | `lang:vhdl` | .vhd · .vhdl | Static rules | Entities, package declarations, architectures and work library references. External libraries, configurations and elaboration are not evaluated. |
| 61 | CoffeeScript | `lang:coffeescript` | .coffee · .litcoffee | Static rules | Literal require and ES imports, classes and arrow functions. Interpolated paths, generated code and literate prose can leave gaps. |
| 62 | ReScript | `lang:rescript` | .res · .resi | Static rules | Module opens, aliases, qualified references and external module paths. Interfaces take precedence. Compiler-generated namespaces may differ. |
| 63 | PureScript | `lang:purescript` | .purs | Static rules | Declared modules, imports, aliases, data types and value definitions. Foreign values point to sibling JS files. Package paths may vary. |
| 64 | Racket | `lang:racket` | .rkt · .rktl · .rktd · .scm · .ss | Static rules | Local require forms, file paths, definitions and structures. Collection paths and macro-generated imports may remain external. |
| 65 | Raku | `lang:raku` | .raku · .rakumod · .rakutest · .p6 · .pm6 · .t6 | Static rules | Unit packages, named imports, subroutines and methods. Runtime loading, version selectors and custom module repositories may change resolution. |
| 66 | Standard ML | `lang:sml` | .sml · .sig · .fun · .ml | Static rules | Local use paths, named structures and signatures, functions and open declarations. Build manifests and opaque functors can affect binding. |
| 67 | Starlark | `lang:starlark` | BUILD · WORKSPACE · BUILD.bazel · WORKSPACE.bazel · MODULE.bazel · .bzl · .star · .bazel | Static rules | Local load paths and Bazel labels, rules and function declarations. External repositories and generated targets are not evaluated. |
| 68 | CMake | `lang:cmake` | CMakeLists.txt · .cmake | Static rules | CMakeLists.txt, local includes, subdirectories, literal target sources, macros and functions. Generated arguments and custom module paths may stay unresolved. |
| 69 | GLSL | `lang:glsl` | .glsl · .vert · .frag · .geom · .comp · .tesc · .tese · .rgen · .rmiss · .rchit · .vsh | Static rules | Shader functions, uniforms, structures and literal includes. Includes depend on toolchain support. Macros and conditional compilation can change results. |
| 70 | HLSL | `lang:hlsl` | .hlsl · .hlsli · .fx · .fxh | Static rules | Shader functions, structures, constant buffers and literal includes. Compiler search directories and macro expansion may change resolution. |

## Frameworks and libraries

| No. | Name | Look for | Interpretation |
|---|---|---|---|
| 01 | React | react | Imported hooks, JSX component candidates, context providers and useContext. A matching hook name alone is insufficient. |
| 02 | React Router | react-router · react-router-dom | Literal Route paths, useRoutes and browser, hash or memory router configurations. Computed paths can remain unknown. |
| 03 | Next.js | next/navigation · next/router | useRouter, redirect and usePathname. With Next.js evidence, conventional app and pages files can suggest routes. |
| 04 | Vue | vue | defineComponent and provide, plus inject usage in component analysis. Single-file templates have no dedicated parser. |
| 05 | Vue Router | vue-router | createRouter with a readable routes array. Nested children can contribute literal paths. |
| 06 | Pinia | pinia | defineStore calls appear as Vue store evidence. Store contents and runtime values stay unknown. |
| 07 | Angular | @angular/core · @angular/router | Component and Injectable class decorators, plus provideRouter configurations. Template bindings are outside this check. |
| 08 | Svelte stores | svelte/store | writable, readable and derived calls in scripts. This check does not parse .svelte templates. |
| 09 | Redux Toolkit | @reduxjs/toolkit | configureStore calls provide Redux store evidence. Middleware and state updates are outside this check. |
| 10 | React Redux | react-redux | Provider, useSelector, useDispatch, useStore and connect can supply component evidence. Verify the selected store in source. |

## Other support

| No. | Name | Look for | Interpretation |
|---|---|---|---|
| 01 | Syntax highlighting | HTML · CSS · JSON · Markdown | Read highlighted text in Source when retained. Highlighting alone creates no import edges. |
| 02 | Resolution hints | tsconfig.json · jsconfig.json · package.json · go.mod | Selected aliases, package entries and local module names can help resolve imports. Build scripts never run. |
| 03 | Test candidates | *.test.ts · *.spec.js · test_*.py · *_test.go · *Test.java | Naming patterns and local links suggest tests to inspect. RepoGraph does not run tests in the imported project. |
| 04 | Project input | ZIP · public GitHub | Open a local archive or request public repository files from GitHub. Use a ZIP for a private repository. |
| 05 | Portable projects | JSON · .repograph | Reopen a validated graph or portable bundle. Source is optional. Import the original files again for a fresh analysis. |
| 06 | Maps and reports | PNG · SVG · Mermaid · CSV · Markdown · print | Share a diagram, tables or a technical report. Review paths, labels and notes first. Use the print dialog to save PDF where available. |

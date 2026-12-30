# Language and technology coverage

Open **Coverage** in the site navigation, the book icon on Import or **More > Coverage** in the workspace. The catalog opens in a separate tab from the app so it leaves the active graph untouched. Its filter works locally. Search a language, suffix, filename, API or package. Use Escape to clear the query. With scripts disabled the page still contains all rows.

[Languages](#language-profiles) · [Python frameworks](#python-frameworks) · [Python libraries](#python-libraries) · [JavaScript frameworks](#javascript-frameworks) · [JavaScript libraries](#javascript-libraries) · [Other languages](#other-languages) · [Frameworks and libraries](#frameworks-and-libraries) · [Other support](#other-support)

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

## Check a Python dependency

Select **Insights > Technologies**, open a result, compare scopes, and use **Show files on map** to filter the graph. Choose the file in Table or Explorer to inspect evidence. An example search is `lang:python tech:fastapi evidence:usage`. Switch to `tech:fastapi evidence:declared` to include declarations in manifests. Combining a language filter with a manifest query may hide those files.

- A dependency declaration can appear in requirements, project, optional or development groups. A lock entry alone can represent a transitive dependency.
- An import identifies a source reference. Selected calls, base classes, decorators and members supply stronger evidence of use. Configuration can suggest a technology. None of these checks establish that a service ran.
- Imports through aliases such as `import numpy as np` and package names such as `PIL` for Pillow are supported. Local modules can hide external package names. Computed imports, unusual packaging syntax and unrecognized bindings can leave gaps.
- Service scopes keep competing versions separate. The catalog reads supported static declarations without installing packages or running configuration files. Inspect [the profiles](../src/core/technologies/python.json) and [their examples](../src/test/languages/pythonTechnologies.json) for the specific names covered.

## Check a JavaScript or TypeScript dependency

1. Open **Insights > Technologies** and choose **JS and TS**. Expand a technology to compare the files and versions across workspaces. Each of the [50 profiles](../src/core/technologies/javascript.json) has an [isolated example](../src/test/languages/javascriptTechnologies.json). The ten original API groups below describe additional evidence within this catalog.
2. Compare `tech:axios evidence:declared` with `tech:axios evidence:usage`. An entry in `package.json` records a dependency role. A lockfile can include a transitive package. An import names a reference. A supported call such as `http.get()` through an Axios alias gives more specific evidence. Type-only imports remain distinct from runtime API usage.
3. Check `scope:"web"` for a particular package root. The analyzer uses nearby package manifests, recognized npm aliases and supported npm, pnpm and Yarn lock entries. Local packages and resolved TypeScript path mappings take precedence over external imports. Unusual workspace protocols, generated manifests and computed paths may be missed.
4. Use the line link to inspect JS, JSX, TS or TSX. Vue and Svelte script sections and Astro frontmatter keep file-relative line numbers. The analyzer does not compile templates. Treat configuration and file-route hints as inferred. A test function named `describe` on its own is insufficient to identify a runner.

## Check the additional ecosystems

**Insights > Technologies > Other languages** covers profiles 091 to 120. Expand a technology to compare its workspace roots. Check the evidence type before concluding that a source file uses a dependency. A declaration, a lock entry and a call provide different information.

| Language | Where RepoGraph looks | What to check |
|---|---|---|
| Java and Kotlin | Explicit imports, selected annotations and classes, Maven dependencies and literal Gradle coordinates | Java and Kotlin in one service can share a JVM package. Generated Gradle values, build plugins and classpath resolution can leave gaps. |
| C# | Namespace imports, builders, attributes, base types and selected project references | The Web SDK can supply context for an implicit builder. Generated bindings and conditional MSBuild are outside this scan. |
| PHP | Composer dependency sections, selected lock entries, namespace imports, aliases and qualified uses | An autoloader is never executed. A local name alone is insufficient. |
| Ruby | Gemfile and gemspec declarations, selected lock entries, literal require calls and Rails or RSpec constants | Dynamic DSL calls and runtime autoloading may be absent. |
| Go | Module requirements, grouped imports, aliases and known API names | Local module replacements are checked. No module download occurs. |
| Rust | Cargo dependencies, inline renamed crates, supported use paths, attributes and methods | Path dependencies are local. Procedural macros and arbitrary workspace inheritance are outside the scan. |
| Swift | Explicit imports, selected views, application declarations, requests and literal Alamofire package URLs | SwiftUI requires no dependency manifest. Swift Package Manager is never run. |
| Dart | Package URIs, import prefixes, Flutter widgets, Riverpod providers and pubspec entries | Local path dependencies are distinguished from external packages. Generated code can be missed. |
| C and C++ | Direct header names, selected Qt, Boost and SDL symbols, literal CMake package lookups | Local header matches can shadow a library. Compiler search paths and macro expansion are unavailable. |
| R | Package loads, namespaced references and DESCRIPTION dependency fields | A similarly named function without package context gives insufficient evidence. |

Try `tech:tokio scope:"worker"` to isolate one Cargo package or `tech:swiftui evidence:usage` to find views. The [ordered definitions](../src/core/technologies/multi.json) and [examples](../src/test/languages/multiTechnologies.json) show the named patterns. A file can have many technologies and one language. An isolated file can still produce a result. A framework never adds a synthetic file edge.

## Evidence sources

The [format index](../src/features/project-import/formatGuideIndex.ts) supplies display order and filename hints. The [adapter registry](../src/core/parsers/adapterRegistry.ts) supplies limits. [Framework rules](../src/core/frameworks/importedApis.ts), [React rules](../src/core/frameworks/react.ts), [routes](../src/core/frameworks/routes.ts), [filesystem candidates](../src/core/frameworks/routeIndex.ts) and [component inspection](../src/core/components/inspectSyntax.ts) supply the behavior summarized below. These are checks in supported scripts. Arbitrary templates and runtime services are outside their scope.

The 70 [fixture pairs](../src/test/languages/samples.json) exercise separate and mixed projects. Each pair demonstrates a limited path through the analyzer. Exact graph completeness depends on the supplied source, configuration and static evidence. The list follows registry order and makes no popularity claim.

After an approved change, build the site, inspect its entries, run `python -B tests/release/catalog.py --write` and review the resulting tables.

## Scope of exact link evidence

| Inputs | Supported evidence | Limits |
|---|---|---|
| JS, JSX, TypeScript, TSX | Literal imports, require, re-exports, lazy imports, type and mixed roles, selected usage spans | Custom loaders, arbitrary build settings and runtime expressions are outside this model |
| Vue, Svelte, Astro | Supported inline script blocks or Astro front matter retain document coordinates | Separate template syntax is outside the script pass |
| Python | Relative modules, packages, package exports and candidate source roots | Path order and dynamic attributes may be unknown |
| Java | Explicit imports and selected qualified references matched by package and local type | Duplicate classes, wildcard expansion and receiver shadowing need review |
| Go | Local go.mod paths, aliases and single-file packages | Multiple files, replacements and build tags can require abstention |
| Other profiles | Existing language-specific syntax, literal evidence or inventory | Check each profile. A recognized technology alone creates no runtime dependency |

The five-language synthetic test does not measure every profile or project structure.

## Change review matrix

| Family | Evidence to check | Limits |
|---|---|---|
| JavaScript, TypeScript | Named imports, aliases, supported barrels and calls | JSX and hook use may be inferred. Computed access may be unknown. |
| Python | Explicit imports and supported lexical calls | Runtime import selection and monkey patching |
| Java | Indexed classes and unique static methods | Overloads and virtual dispatch |
| Go | Resolvable packages and qualified calls | Interface dispatch and build conditions |
| Other profiles | Existing file evidence or metadata | No general guarantee of binding resolution |

The technology catalog describes recognition. It does not imply symbol-level support.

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

## Python frameworks

| No. | Technology | Explorer | Distribution or module | First supported | Evidence example |
|---|---|---|---|---|---|
| 01 | FastAPI | `tech:fastapi` | fastapi | Python · 4.1 | FastAPI or APIRouter and a route decorator. |
| 02 | Django | `tech:django` | django | Python · 4.1 | URL patterns, Django models or settings bindings. |
| 03 | Flask | `tech:flask` | flask | Python · 4.1 | Flask or Blueprint with a route. |
| 04 | Django REST Framework | `tech:django-rest-framework` | djangorestframework · rest_framework | Python · 4.1 | APIView, ViewSet or serializer subclass. |
| 05 | Starlette | `tech:starlette` | starlette | Python · 4.1 | Starlette application or Route entry. |
| 06 | aiohttp | `tech:aiohttp` | aiohttp | Python · 4.1 | web.Application or ClientSession, with the role identified. |
| 07 | Tornado | `tech:tornado` | tornado | Python · 4.1 | RequestHandler or web.Application. |
| 08 | Streamlit | `tech:streamlit` | streamlit | Python · 4.1 | Page configuration or a bound widget call. |
| 09 | Dash | `tech:dash` | dash | Python · 4.1 | Dash application or a callback registration. |
| 10 | Scrapy | `tech:scrapy` | scrapy | Python · 4.1 | Spider subclass and its entry method. |
| 11 | pytest | `tech:pytest` | pytest | Python · 4.1 | Fixture decorator or parameterized test. |
| 12 | Celery | `tech:celery` | celery | Python · 4.1 | Celery application or task registration. |
| 13 | Apache Airflow | `tech:airflow` | apache-airflow · apache-airflow-core · airflow | Python · 4.1 | DAG context or task decorator. |
| 14 | LangChain | `tech:langchain` | langchain | Python · 4.1 | Agent factory or chain construction. |
| 15 | Ray | `tech:ray` | ray | Python · 4.1 | Remote task or actor registration. |
| 16 | PyTorch | `tech:pytorch` | torch | Python · 4.1 | nn.Module subclass or tensor creation. |
| 17 | TensorFlow | `tech:tensorflow` | tensorflow · tensorflow-cpu · tensorflow-intel · tensorflow-macos | Python · 4.1 | Tensor operation or model defined through TensorFlow. |
| 18 | Lightning | `tech:lightning` | lightning · pytorch-lightning · pytorch_lightning | Python · 4.1 | LightningModule or Trainer. |
| 19 | Sanic | `tech:sanic` | sanic | Python · 4.1 | Sanic application and route. |
| 20 | Typer | `tech:typer` | typer | Python · 4.1 | CLI group or command decorator. |

## Python libraries

| No. | Technology | Explorer | Distribution or module | First supported | Evidence example |
|---|---|---|---|---|---|
| 01 | NumPy | `tech:numpy` | numpy | Python · 4.1 | Array or matrix creation through a bound alias. |
| 02 | pandas | `tech:pandas` | pandas | Python · 4.1 | DataFrame construction or read_csv. |
| 03 | SciPy | `tech:scipy` | scipy | Python · 4.1 | Optimization or statistics call. |
| 04 | scikit-learn | `tech:scikit-learn` | scikit-learn · sklearn | Python · 4.1 | Estimator, pipeline or model selection. |
| 05 | Matplotlib | `tech:matplotlib` | matplotlib | Python · 4.1 | pyplot figure or plot call. |
| 06 | Seaborn | `tech:seaborn` | seaborn | Python · 4.1 | Statistical plot such as heatmap. |
| 07 | Plotly | `tech:plotly` | plotly | Python · 4.1 | Express chart or graph object. |
| 08 | Polars | `tech:polars` | polars | Python · 4.1 | DataFrame or lazy scan. |
| 09 | Boto3 | `tech:boto3` | boto3 | Python · 4.1 | Service client or resource creation. |
| 10 | Pillow | `tech:pillow` | pillow · PIL | Python · 4.1 | Image.open or image creation. |
| 11 | Requests | `tech:requests` | requests | Python · 4.1 | Session or HTTP request. |
| 12 | HTTPX | `tech:httpx` | httpx | Python · 4.1 | Client or AsyncClient. |
| 13 | SQLAlchemy | `tech:sqlalchemy` | sqlalchemy | Python · 4.1 | Engine, session or mapped model. |
| 14 | Pydantic | `tech:pydantic` | pydantic | Python · 4.1 | BaseModel subclass or field validator. |
| 15 | Beautiful Soup | `tech:beautifulsoup` | beautifulsoup4 · bs4 | Python · 4.1 | BeautifulSoup parser construction. |
| 16 | Hugging Face Transformers | `tech:transformers` | transformers | Python · 4.1 | AutoModel or pipeline. |
| 17 | OpenCV for Python | `tech:opencv` | opencv-python · opencv-contrib-python · opencv-python-headless · opencv-contrib-python-headless · cv2 | Python · 4.1 | Image read or image transform. |
| 18 | PyYAML | `tech:pyyaml` | pyyaml · yaml | Python · 4.1 | YAML load or dump. |
| 19 | Keras | `tech:keras` | keras | Python · 4.1 | Standalone model or layer. |
| 20 | OpenAI Python SDK | `tech:openai` | openai | Python · 4.1 | OpenAI or AsyncOpenAI client construction. |

## JavaScript frameworks

| No. | Technology | Explorer | Distribution or module | First supported | Evidence example |
|---|---|---|---|---|---|
| 01 | Next.js | `tech:next` | next | JS and TS · 4.2 | File routes with Next context or navigation imports. |
| 02 | Vue | `tech:vue` | vue | JS and TS · 4.2 | createApp, defineComponent or a Vue script block. |
| 03 | Angular | `tech:angular` | @angular/core · @angular/router · @angular/common · @angular/forms · @angular/platform-browser · @angular/platform-browser-dynamic | JS and TS · 4.2 | Component, Injectable or router configuration. |
| 04 | Svelte | `tech:svelte` | svelte | JS and TS · 4.2 | Component script, lifecycle or store binding. |
| 05 | Express | `tech:express` | express | JS and TS · 4.2 | Application or Router and registered methods. |
| 06 | NestJS | `tech:nestjs` | @nestjs/common · @nestjs/core · @nestjs/microservices · @nestjs/graphql · @nestjs/platform-express | JS and TS · 4.2 | Module or Controller decorator. |
| 07 | Nuxt | `tech:nuxt` | nuxt · @nuxt/kit · nuxt3 | JS and TS · 4.2 | Framework configuration or a supported file route. |
| 08 | SvelteKit | `tech:sveltekit` | @sveltejs/kit | JS and TS · 4.2 | Route handler or load function in a verified app. |
| 09 | Astro | `tech:astro` | astro | JS and TS · 4.2 | Configuration or frontmatter in an Astro component. |
| 10 | Remix | `tech:remix` | @remix-run/react · @remix-run/node · @remix-run/server-runtime · @remix-run/dev | JS and TS · 4.2 | Remix import or a contextual loader. |
| 11 | React Native | `tech:react-native` | react-native | JS and TS · 4.2 | Native component or AppRegistry. |
| 12 | Expo | `tech:expo` | expo · expo-router · expo-constants · expo-splash-screen | JS and TS · 4.2 | Expo root registration or app configuration. |
| 13 | Electron | `tech:electron` | electron | JS and TS · 4.2 | BrowserWindow or app lifecycle. |
| 14 | Ionic Framework | `tech:ionic` | @ionic/angular · @ionic/react · @ionic/vue · @ionic/core · @ionic/react-router | JS and TS · 4.2 | Ionic application shell or navigation. |
| 15 | Gatsby | `tech:gatsby` | gatsby | JS and TS · 4.2 | Page or build API with Gatsby evidence. |
| 16 | Fastify | `tech:fastify` | fastify | JS and TS · 4.2 | Server creation or route registration. |
| 17 | Hono | `tech:hono` | hono | JS and TS · 4.2 | Hono app and route methods. |
| 18 | Koa | `tech:koa` | koa | JS and TS · 4.2 | Koa app and middleware registration. |
| 19 | AngularJS | `tech:angularjs` | angular | JS and TS · 4.2 | Legacy angular.module in an AngularJS context. |
| 20 | Ember.js | `tech:ember` | ember-source · @ember/routing · @ember/service · @ember/component · @ember/application · @ember/object · @ember/controller · @ember/runloop · ember | JS and TS · 4.2 | Router definition or Ember service. |
| 21 | Jest | `tech:jest` | jest · @jest/globals · jest-mock | JS and TS · 4.2 | Test or mock with verified runner context. |
| 22 | Vitest | `tech:vitest` | vitest | JS and TS · 4.2 | Imported test, suite or mock. |
| 23 | Mocha | `tech:mocha` | mocha | JS and TS · 4.2 | Test suite with Mocha configuration or import. |
| 24 | Cypress | `tech:cypress` | cypress · @cypress/react | JS and TS · 4.2 | Test configuration or bound Cypress commands. |
| 25 | Playwright Test | `tech:playwright` | @playwright/test · playwright/test · playwright | JS and TS · 4.2 | Test declaration or test configuration. |

## JavaScript libraries

| No. | Technology | Explorer | Distribution or module | First supported | Evidence example |
|---|---|---|---|---|---|
| 01 | React | `tech:react` | react · react-dom | JS and TS · 4.2 | Imported hook, component, context or provider. |
| 02 | React Router | `tech:react-router` | react-router · react-router-dom | JS and TS · 4.2 | Router creation or Route element. |
| 03 | Vue Router | `tech:vue-router` | vue-router | JS and TS · 4.2 | createRouter or route record. |
| 04 | Pinia | `tech:pinia` | pinia | JS and TS · 4.2 | defineStore or createPinia. |
| 05 | Redux Toolkit | `tech:redux-toolkit` | @reduxjs/toolkit | JS and TS · 4.2 | configureStore or createSlice. |
| 06 | React Redux | `tech:react-redux` | react-redux | JS and TS · 4.2 | Provider, useSelector or useDispatch. |
| 07 | Redux | `tech:redux` | redux | JS and TS · 4.2 | Direct Redux import and store or reducer helper. |
| 08 | Zustand | `tech:zustand` | zustand | JS and TS · 4.2 | Store creation. |
| 09 | TanStack Query | `tech:tanstack-query` | @tanstack/react-query · @tanstack/vue-query · @tanstack/query-core · @tanstack/svelte-query | JS and TS · 4.2 | Query client or query hook. |
| 10 | RxJS | `tech:rxjs` | rxjs | JS and TS · 4.2 | Observable, Subject or operator chain. |
| 11 | Axios | `tech:axios` | axios | JS and TS · 4.2 | Client creation or request. |
| 12 | jQuery | `tech:jquery` | jquery | JS and TS · 4.2 | Imported selector or event binding. |
| 13 | Lodash | `tech:lodash` | lodash · lodash-es | JS and TS · 4.2 | Utility import including a subpath. |
| 14 | Zod | `tech:zod` | zod | JS and TS · 4.2 | Schema construction or parse. |
| 15 | Socket.IO | `tech:socket-io` | socket.io · socket.io-client | JS and TS · 4.2 | Server or client role and event binding. |
| 16 | D3 | `tech:d3` | d3 · d3-selection · d3-scale · d3-array · d3-shape | JS and TS · 4.2 | Selection or scale construction. |
| 17 | Three.js | `tech:three` | three | JS and TS · 4.2 | Scene, camera or renderer. |
| 18 | Chart.js | `tech:chart-js` | chart.js | JS and TS · 4.2 | Chart construction or registration. |
| 19 | date-fns | `tech:date-fns` | date-fns | JS and TS · 4.2 | Date formatting or parsing helper. |
| 20 | Motion for React | `tech:motion` | motion/react · framer-motion · motion | JS and TS · 4.2 | Motion element or animation hook. |
| 21 | Material UI | `tech:material-ui` | @mui/material | JS and TS · 4.2 | Component or theme creation. |
| 22 | Apollo Client | `tech:apollo-client` | @apollo/client | JS and TS · 4.2 | Client initialization or query hook. |
| 23 | Mongoose | `tech:mongoose` | mongoose | JS and TS · 4.2 | Schema construction or model registration. |
| 24 | Prisma Client | `tech:prisma-client` | @prisma/client | JS and TS · 4.2 | PrismaClient construction. |
| 25 | React Hook Form | `tech:react-hook-form` | react-hook-form | JS and TS · 4.2 | useForm or Controller. |

## Other languages

| No. | Technology | Explorer | Distribution or module | First supported | Evidence example |
|---|---|---|---|---|---|
| 091 | Spring Boot | `tech:spring-boot` | org.springframework.boot · org.springframework.boot:spring-boot-starter-web | Java · 4.3 | Framework. SpringBootApplication or SpringApplication.run. |
| 092 | JUnit | `tech:junit` | org.junit · junit.framework · org.junit.jupiter:junit-jupiter | Java · 4.3 | Framework. Test annotation or assertions. |
| 093 | Hibernate ORM | `tech:hibernate` | org.hibernate · org.hibernate.orm:hibernate-core | Java · 4.3 | Framework. SessionFactory or Session. |
| 094 | Jackson | `tech:jackson` | com.fasterxml.jackson · tools.jackson · com.fasterxml.jackson.core:jackson-databind | Java · 4.3 | Library. ObjectMapper serialization or reading. |
| 095 | ASP.NET Core | `tech:aspnet-core` | Microsoft.AspNetCore · Microsoft.AspNetCore.App | C# · 4.3 | Framework. WebApplication builder or mapped endpoint. |
| 096 | Entity Framework Core | `tech:ef-core` | Microsoft.EntityFrameworkCore | C# · 4.3 | Framework. DbContext or DbSet. |
| 097 | Json.NET | `tech:json-net` | Newtonsoft.Json | C# · 4.3 | Library. JsonConvert or JSON tokens. |
| 098 | xUnit.net | `tech:xunit` | Xunit · xunit · xunit.v3 | C# · 4.3 | Framework. Fact or Theory attribute. |
| 099 | Laravel | `tech:laravel` | Illuminate\Support\Facades\Route · Illuminate\Foundation · laravel/framework | PHP · 4.3 | Framework. Route facade or controller with Laravel context. |
| 100 | Symfony | `tech:symfony` | Symfony\Bundle\FrameworkBundle · Symfony\Component\Routing · symfony/framework-bundle | PHP · 4.3 | Framework. Framework kernel or routing in a Symfony app. |
| 101 | PHPUnit | `tech:phpunit` | PHPUnit\Framework · phpunit/phpunit | PHP · 4.3 | Framework. TestCase subclass. |
| 102 | Gin | `tech:gin` | github.com/gin-gonic/gin | Go · 4.3 | Framework. Engine and route registration. |
| 103 | GORM | `tech:gorm` | gorm.io/gorm | Go · 4.3 | Library. Database open or model operation. |
| 104 | Cobra | `tech:cobra` | github.com/spf13/cobra | Go · 4.3 | Library. Command registration. |
| 105 | Tokio | `tech:tokio` | tokio | Rust · 4.3 | Library. Main attribute, task spawn or runtime. |
| 106 | Serde | `tech:serde` | serde | Rust · 4.3 | Library. Serialize or Deserialize derive. |
| 107 | Axum | `tech:axum` | axum | Rust · 4.3 | Framework. Router and handler mapping. |
| 108 | Ruby on Rails | `tech:rails` | rails · rails/all | Ruby · 4.3 | Framework. Rails application or route declaration. |
| 109 | RSpec | `tech:rspec` | rspec · rspec/core · rspec-core | Ruby · 4.3 | Framework. RSpec.describe group or expectation. |
| 110 | Jetpack Compose | `tech:jetpack-compose` | androidx.compose · androidx.compose.runtime:runtime | Kotlin · 4.3 | Framework. Composable function with imported annotation. |
| 111 | Ktor | `tech:ktor` | io.ktor · io.ktor:ktor-client-core | Kotlin · 4.3 | Framework. Server route or client initialization. |
| 112 | SwiftUI | `tech:swiftui` | SwiftUI | Swift · 4.3 | Framework. View conformance or App declaration. |
| 113 | Alamofire | `tech:alamofire` | Alamofire | Swift · 4.3 | Library. AF.request or Session. |
| 114 | Flutter | `tech:flutter` | package:flutter · flutter | Dart · 4.3 | Framework. Widget subclass or runApp. |
| 115 | Riverpod | `tech:riverpod` | package:riverpod · package:flutter_riverpod · riverpod · flutter_riverpod | Dart · 4.3 | Library. Provider declaration or consumer. |
| 116 | Qt | `tech:qt` | QtWidgets · QApplication · Qt6 · Qt5 | C++ · 4.3 | Framework. Qt include and application or widget type. |
| 117 | Boost | `tech:boost` | boost/ · Boost | C++ · 4.3 | Library. Header include and bound namespace. |
| 118 | SDL | `tech:sdl` | SDL.h · SDL2/SDL.h · SDL3/SDL.h · SDL2 · SDL3 | C · 4.3 | Library. SDL header and initialization. |
| 119 | ggplot2 | `tech:ggplot2` | ggplot2 | R · 4.3 | Library. Package loading or a namespaced plot. |
| 120 | dplyr | `tech:dplyr` | dplyr | R · 4.3 | Library. Namespaced data transformation. |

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

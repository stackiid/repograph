# Language and framework capabilities

See the [current 60-language matrix](../release/MAJOR_2_1_REPORT.md) for the full list of suffixes, analyzers and limitations. The following sections describe the original tree-based parsers and framework rules. The format guide is derived from the adapter registry. A file being listed, searchable or readable as text does not imply syntax analysis. No interpreter, compiler, build tool, class loader or package installer runs on imported code.

## Language matrix

| Language | Parser | Imports and dependencies | Symbols and uses | Important boundaries |
|---|---|---|---|---|
| JavaScript | Babel | ES imports, aliases, named and star re-exports, literal require and dynamic import | Functions, arrows, classes, methods, variables, direct calls, selected reads and JSX | No runtime module loader, computed targets or complete CommonJS export analysis |
| JSX | Babel with JSX | JavaScript rules | JavaScript and JSX references, component candidates | A JSX element does not prove React or runtime rendering |
| TypeScript | Babel with TypeScript | JavaScript rules plus type imports and configured local aliases | Functions, methods, interfaces, type aliases and selected type references | No type checker, overload resolution or runtime use from type-only bindings |
| TSX | Babel with both plugins | TypeScript rules | TypeScript symbols, JSX and supported framework roles | No general component composition or runtime route tree |
| Python | Lezer | Absolute, relative, grouped and aliased imports, local modules and package initializers at root and src, simple literal import_module and __import__ | Classes, functions, async and decorated definitions, methods, simple assignments, selected reads, annotations and calls | Inferred roots. No sys.path evaluation, namespace merging, reflection, decorator execution, wildcard expansion or computed import resolution |
| Java | Lezer | Explicit type and static imports against locally declared packages and types | Classes, records, interfaces, enums, constructors, methods, type names and method invocations | No classpath, annotation processors, wildcard expansion, implicit package scan for each use, generic specialization or overload dispatch |
| Go | Lezer | Single and grouped imports, aliases, local go.mod prefix and a unique non-test file under a package directory | Named types, interfaces, functions, receiver methods, direct and selected qualified calls | Multi-file packages remain ambiguous at file granularity. No dot binding, build tags, vendor or replace mapping, workspace evaluation or interface dispatch |

Babel may recover with diagnostics. Unrecoverable syntax and Lezer error nodes exclude a file's outgoing analysis and keep its file record. Lezer reports at most 20 syntax or import diagnostics per file. Other files remain usable. Unsupported file formats, including Vue and Svelte single-file templates, have no dedicated grammar here. Config files can still help resolve imports. Review the Health panel before interpreting missing edges.

## Framework evidence in JavaScript and TypeScript files

| Framework | Required source evidence | Interpretation |
|---|---|---|
| React | React import plus capitalized function containing JSX, imported use-prefixed hook call, hook-named wrapper, or local createContext used with Provider | Component and wrapper are inferred. Hook calls and Provider syntax have direct evidence. Automatic JSX runtime files without a React import can be missed. |
| React Router | Imported Route with literal path or direct route objects in literal arrays passed to createBrowserRouter, createHashRouter, createMemoryRouter or useRoutes | Route syntax only. Computed paths, arbitrary nested configuration and filename routes are outside scope. |
| Next.js | useRouter from next/router or next/navigation, redirect or usePathname from next/navigation | Navigation API use. No inference from pages or app directory names. |
| Vue and Pinia | defineComponent or provide from vue, defineStore from pinia | Component, provider and store declarations or calls. No template evaluation. |
| Angular | Class decorated with Component or Injectable from @angular/core | Component syntax or inferred service. An injectable need not be a service. |
| Svelte | writable, readable or derived from svelte/store | Store creation syntax only. |
| Redux | configureStore from @reduxjs/toolkit | Store configuration syntax only. |

Named aliases and supported namespace references are matched against value imports. Type-only imports and detected shadowing are excluded. A file path, string, unrelated symbol or plain object is insufficient evidence. A package alias could redirect a name to a different implementation. Wrappers, barrel imports and dynamic registrations can hide evidence. The inspector and Markdown report present the matched rule or explanation and its location.

## Reading the results

- **Confirmed** means the imported API syntax or a unique unqualified static binding is visible. A path says nothing about which branches run.
- **Inferred** means evidence depends on package layout, a receiver, a language convention or framework heuristic. Resolved Python, Java and Go call targets use this level.
- **Unresolved** means no unique callable or local file was established. Examples include external modules, ambiguous declarations, callbacks and missing files.
- **Unsupported** marks constructs the adapter cannot safely link, such as runtime-computed expressions. Not every dynamic operation has a recognizable call site.

Code > Symbols shows indexed declarations and matched incoming references. Code > Calls shows call sites, including uncertain ones. A trace connects named owners to matched callable declarations. Only confirmed edges participate by default. Select the same endpoint twice to search for recursion. A site can have an argument-to-parameter link, a result assigned to a name, or a result returned by a caller when the syntax supports it. This analysis does not evaluate values, prove order, follow mutations or track taint. An unresolved site contributes no guessed data flow.

The graph's file-level evidence summarizes dependencies. A symbol-level call is a separate, scoped observation and can have a different confidence. Identifiers and spans are stable for the same files and parser version. Reimport after editing. See [decisions](ADR/002-phase-two.md), [QA](../testing/MANUAL_QA.md) and [tests](../testing/TEST_STRATEGY.md).

## Phase 5 additions

| Input | Recognized evidence | Limits |
|---|---|---|
| React Router | Imported Route elements, useRoutes and createBrowserRouter, createHashRouter or createMemoryRouter with inline arrays | Nested children remain relative. Computed values receive no invented URL. |
| Vue and Angular | Imported createRouter with inline routes and provideRouter arrays in JavaScript or TypeScript | No runtime evaluation or arbitrary wrapper expansion. |
| Next.js | pages and app page conventions with a project signal and default export | File-level inference only. Special, private and intercepted routes have incomplete support. |
| JS and TS with JSX | Composition, explicit JSX names, provider and context clues, Redux consumers, hooks and Vue inject | Spreads, shadowing and dynamic providers can hide targets. Syntax details require readable, clean selected source. |
| JS, TS, Python, Go, Java | Test suffix or directory conventions, direct imports, nearby or unique matching stems | May include setup helpers or miss custom runners. No test execution or coverage measurement. |

Source mode scans available text independently of parse support. Identifier and reference navigation use the indexed subset. Reimport the original ZIP to acquire newly recognized framework data for an old snapshot.

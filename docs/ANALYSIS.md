# How to read Architecture health

## Defeat 05 resolution details

The JS/TS pass collects declarations before attributing writes. Function bodies, parameters, classes, catch bindings, blocks and loops have separate owners. Declaration order still matters for alias reads. A direct optional call is a possible invocation. A callback argument or a computed key cannot prove that invocation.

Only an ordinary single default value import in a package declaring Vite as a dependency or development dependency, with one recognized local Vite config, qualifies for worker resolution. Supported flags are `worker`, `worker&inline` and `inline&worker`. The local path goes through existing resolution, with ambiguity preserved. The role is `vite-worker-entry` with inferred confidence. This says nothing about plugin execution or a default export in the worker source. Configuration files are evidence of intent only. Dynamic Python imports retain their uncertainty.

Every result uses the full validated graph before visual filtering and folding. A resolved edge goes from the importer to the dependency and groups all statements for that directed file pair. Confirmed and inferred relationships participate. External, missing, ambiguous and unsupported imports have no target and create no edge. A dependency can be type-only. Execution and business importance cannot be established by these measurements.

## Cycles

The ordered iterative Kosaraju algorithm traverses the graph and its transpose. A strongly connected component with at least two files, or one file with a self-loop, forms one group. Every internal edge belongs to a cycle. Members sort by file ID and groups by first member. The default path starts at the smallest member and uses a breadth-first search for a shortest return to that member. Trace loop fixes the first hop to the selected edge. It then finds a shortest return within that component. Every consecutive pair has relationship evidence. A component may contain many loops. The UI lists all internal edges for inspection instead of enumerating an exponential number of simple cycles. The report includes every member, a closed path per group and the underlying relationship evidence.

## Entry points, depth and candidates

Automatic entries require successful analysis outside the test category. They include recognized literal routes and the entry category. The latter covers main, index, app, server, cli, manage, wsgi or asgi in TS, TSX, JS, JSX and Python at the project root or under src or app, excluding deeply nested JS/TS index barrels. Additional main.go, Main.java, __main__.py and main files with js, ts, cjs, cts, mjs or mts extensions are recognized anywhere. These are heuristics. Use Rules to replace them with a nonempty list of analyzed files.

Depth is the minimum number of resolved hops from any active entry. A multi-source breadth-first traversal processes roots and neighbors in lexical order. Entries have depth 0. A disconnected file or an entire graph without entries has null depth, shown as unreachable. A reachable cycle is visited once per file. The displayed path is one shortest witness.

An orphan candidate must be unreachable, have zero incoming non-self dependencies and pass the eligibility checks. A candidate can import other files. Even a separate group with no entry can escape this test if every file has an incoming edge. Export candidates are top-level exported declarations other than methods with no matched target ID among indexed references. A recursive reference counts as use. With references disabled or absent, only file candidates are computed. Neither heuristic includes active entries, route-bearing files, excluded or unsuccessfully analyzed files, test and config categories, .d.ts, test.py, Go _test.go or Java Test.java suffixes. Candidate count includes both kinds and can exceed file count. The sidebar orphan filter counts files only.

External consumers, runtime loaders, framework conventions, callbacks, generated source and partial indexing can hide references. A misleading entry name can suppress a finding. Never delete code based only on these candidates.

## Structural metrics

| Measurement | Formula and evidence |
|---|---|
| Fan-in and fan-out | Count distinct other source and target file IDs respectively. Self-loops are excluded. Opposite directions count separately. Select a contributing edge for locations. |
| Instability | Out / (in + out), rounded to two decimals, or 0 if isolated. This compares outgoing and incoming connections. |
| Degree centrality | (In + out) / (2 × (N - 1)), rounded to six decimals, where N includes all retained files. Use 0 if N is below two. Ranking uses descending score then file ID. The denominator is the maximum possible directed degree. Metadata and isolates affect normalization. |
| Directory cohesion | Internal / (internal + crossing) using distinct directed non-self file pairs touching that exact parent directory. Subdirectories are separate groups. A crossing edge contributes once per incident directory. No incident edges means unavailable. This measures structural locality, not semantic relatedness. |

For a five-file inventory, a file with three incoming and two outgoing neighbors has instability 0.40 and centrality 0.625. A folder with four internal and two crossing edges has cohesion 4/6, displayed as 0.667. No metric is automatically a defect.

## Complexity and coverage

File size comes from inventory bytes. Retained text line count is the number of segments after splitting at CRLF, CR, LF, U+2028 or U+2029. A trailing newline can add an empty line. Function size for indexed functions, methods, components and hooks with end locations is end line minus start line plus one. This includes the declaration, comments inside its span and nested functions.

For clean Babel parses of JS, JSX, TS and TSX, the file decision count sums one per if, for, for-in, for-of, while, do-while, catch, ternary, non-default switch case and logical expression (including nullish coalescing). Each decision records its start line. Control nesting counts enclosing and current if, loop, switch, catch and ternary nodes, resetting at function boundaries. Cases and logical expressions add no nesting. Maximum nesting is the largest such count, or zero for no controls. Counts are syntax indicators. They do not compute independent executable paths. Recovered or failed syntax, Python, Java, Go and older graphs without profiles show unavailable branch values. Other indexed languages can still provide declaration spans.

Overview shows retained language counts, total edges, cycle groups, non-package unresolved statements, active policy findings, file plus export candidates, parsed coverage, decisions summed over measured files and the maximum nesting among those files. If nothing is measured, it reports unavailability. No composite health score is generated.

## Risk map

Each of five columns contributes one flag at most. Rows sort by descending flag count then file ID. The columns are membership in a cycle group, at least one non-package unresolved statement, high directed degree, syntax complexity and at least one outgoing policy violation. Hub threshold is max(3, ceil(0.75 × maximum directed degree)). It highlights relatively connected files while excluding simple chains. Complexity starts at 10 decisions or 4 nested controls. These fixed review cutoffs are heuristics. The per-file explanation includes the underlying values, evidence or links to inspect them. N/A indicates missing syntax coverage. An unflagged file may still require review.

Review the policy example below alongside the [performance notes](PERFORMANCE.md).

## Impact and related tests

The inspector retains its eight-hop reverse summary. The Impact view follows all resolved kinds to exhaustion, even when the canvas is filtered. It excludes the focus file from the dependent set and preserves one shortest chain per reached file. Uses must target a different, nearer file. Unresolved local and dynamic evidence remains separate. Test membership uses the same import and naming rules as the Tests panel. Saved snapshots preserve earlier metric values until reanalysis. Neither count predicts production failures or test coverage.

## Local dependency rules

Open Architecture > Rules. Start from Layer preset or Package preset, adapt the paths, then choose Preview rules. Review covered edges, exclusions, exceptions, unmatched selectors and findings. Select a preview edge to read up to twelve locations without leaving the draft. Apply rules updates only the active project. Close the dashboard and choose Save in the toolbar to retain it in IndexedDB. Opening Findings after application lets you inspect full edge evidence. Changing the draft clears the previous preview. Closing the dashboard discards unapplied changes.

## Example rule file

```json
{
  "version": 1,
  "entries": ["src/main.ts"],
  "layers": [
    {"name":"View","paths":["src/ui/"],"allow":["Domain"]},
    {"name":"Domain","paths":["src/domain/"],"allow":[]},
    {"name":"Data","paths":["src/data/"],"allow":["Domain"]}
  ],
  "owners": [
    {"name":"Client","paths":["src/ui/"],"allow":null,"deny":["Storage"]},
    {"name":"Storage","paths":["src/data/"],"allow":[],"deny":[]}
  ],
  "exclude": ["src/ui/generated/"],
  "exceptions": [{"from":"src/ui/adapter.ts","to":"src/data/public.ts"}]
}
```

A direct dependency from src/ui/view.ts to src/data/io.ts in this example has two findings. View does not permit Data and Client explicitly denies Storage. Both refer to the same underlying edge. An import from src/ui/adapter.ts to src/data/public.ts is excepted. Reversing it is a separate check.

## Matching order

1. Only resolved source-target edges with evidence are eligible. Match exact case-sensitive file IDs or a directory prefix with a final slash. A selector such as src/ui/ does not match src/ui2/. Paths are relative to the displayed root. There are no globs, scripts or regular expressions.
2. Excluding either endpoint skips the policy checks. A matching ordered from/to pair skips both policies in that direction. Exclusions and exceptions do not remove dependencies from the graph or change depth.
3. Each policy independently needs both endpoints mapped. Unmapped endpoints do not establish a violation. Check the displayed coverage before interpreting an empty result. Unmatched selectors and policy sets with no eligible edges generate warnings.
4. Internal edges are allowed. For cross-layer edges the source must allow the destination layer. An owner may deny named targets. Its allow value can be null for all non-denied targets or a list of permitted owners. An empty list permits no other owner. Unknown names, self-references, repeated or conflicting targets, duplicate names and overlapping selectors within a policy are errors. Layer and owner paths may overlap each other.
5. Entries are null for automatic selection or up to 256 distinct analyzed files. Explicit entries replace all automatic roots. Missing entries block preview and application. See metric definitions.

## Validation and storage

Version 1 requires exactly the six root keys shown. Group names start with an ASCII letter and use up to 48 letters, digits, spaces, underscores or hyphens. Use up to 64 groups per policy, 1 to 64 selectors per group, 64 names per target list, 64 exclusions and 128 directed exceptions. Each selector has at most 512 characters. A rule file is limited to 64 KiB UTF-8. Duplicate JSON keys, malformed structures, unsafe paths, unsupported versions and extra fields fail validation. Rules are data. They cannot load other files or issue requests.

Import rules reads a draft from a local JSON file. Export rules downloads the validated draft, which can differ from the applied policy. A project JSON snapshot carries the applied policy, including potentially sensitive paths, names and exceptions. If validation fails, correct the draft or choose Revert draft to restore the applied policy. Empty draft clears checks only after preview and apply. No policy is shared across projects automatically. Keep backups before replacing saved records.

## Following a statement

The nearest supported tsconfig or jsconfig supplies bounded local inheritance and path mappings. Exact mappings precede wildcard prefixes. The nearest package boundary supplies local # imports and export conditions. Literal import, require and type conditions can select different targets. Explicit asset suffixes remain meaningful. Node ESM can require extensions where a configured bundler accepts a same-stem TypeScript file. Without a rule a collision remains unresolved. The Evidence panel distinguishes missing, computed, unsupported, ambiguous and external cases. No plugin runs.

Choose a relationship and Why this link? to read ordered evidence, a location and the binding rule. Confirmation describes a static match. A value filter includes mixed and lazy relationships. Counts and cycle witnesses describe the full analysis. A project with incomplete analysis cannot establish that a file is unused.

## Incremental folder semantics

Retained decoded source is compared in full, including same-size edits with identical timestamps. File identity is a case-sensitive normalized path. A unique removed and added pair with identical nonempty text suggests a move. An ambiguous match never transfers notes. Metadata-only bodies have no edit proof. A project setting or configuration change invalidates the parser context. A cache miss or an unsupported file may yield less reuse. For any accepted analysis, resolution, symbols, references, calls, technology hints, tests, rules, cycles, metrics and entry paths are rebuilt from the current inventory. Even a previously unresolved importer may now link.

A missing item means absent from the retained scope. Inspect the exclusions, scan settings and budget before interpreting it. A denied directory or failed verification invalidates the transaction. An input-list snapshot cannot confirm subsequent edits or the identity of a reselected directory with the same name.

## Reading change evidence

A file import is weaker evidence than a reference to the edited binding. A caller path is static and can miss runtime dispatch. Old consumers of a deletion are traced in the base. New paths are traced in the candidate. A changed line number is shown separately. Missing body text can leave an edit unknown. Related tests are ranked by reference, import, transitive link and filename. Hits in an optional trace do not prove assertion quality.

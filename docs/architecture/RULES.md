# Local dependency rules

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
5. Entries are null for automatic selection or up to 256 distinct analyzed files. Explicit entries replace all automatic roots. Missing entries block preview and application. See [metric definitions](METRICS.md).

## Validation and storage

Version 1 requires exactly the six root keys shown. Group names start with an ASCII letter and use up to 48 letters, digits, spaces, underscores or hyphens. Use up to 64 groups per policy, 1 to 64 selectors per group, 64 names per target list, 64 exclusions and 128 directed exceptions. Each selector has at most 512 characters. A rule file is limited to 64 KiB UTF-8. Duplicate JSON keys, malformed structures, unsafe paths, unsupported versions and extra fields fail validation. Rules are data. They cannot load other files or issue requests.

Import rules reads a draft from a local JSON file. Export rules downloads the validated draft, which can differ from the applied policy. A project JSON snapshot carries the applied policy, including potentially sensitive paths, names and exceptions. If validation fails, correct the draft or choose Revert draft to restore the applied policy. Empty draft clears checks only after preview and apply. No policy is shared across projects automatically. Keep backups before replacing saved records.

# Interpreting an analysis

Start with an arrow. If `checkout.ts` imports a function and a type from `cart.ts`, the graph records one directed pair from checkout to cart. Expand its evidence for the statements and locations behind that pair. Counts of statements, symbols and distinct file pairs are different measures.

## Confidence and resolution

A confirmed relationship has direct static evidence. An inferred relationship depends on a convention or an incomplete signal. Neither establishes that a specific path runs in production.

A path with several plausible targets is ambiguous. A missing target remains unresolved. External package references and unsupported constructs can appear as evidence without becoming local arrows. A dynamic expression can leave no useful static signal at all.

Check the original source span before reporting a false positive. Line and column positions start at one. Columns count UTF-16 units and the end position is exclusive. An editor that counts display cells can disagree after a tab or a character outside the basic multilingual plane.

## Read the metrics

| Measure | Calculation | Useful question |
| --- | --- | --- |
| Fan-in | Distinct other files that use this file | Which consumers need review? |
| Fan-out | Distinct other files that this file uses | How much does the file coordinate? |
| Instability | Outgoing divided by incoming plus outgoing, zero for an isolated file | Does the file mostly provide or consume dependencies? |
| Depth | Fewest resolved hops from any active entry | How near is this file to a recognized start? |
| Impact | Follow incoming paths within the chosen bounds | What could depend on this implementation indirectly? |

Entries start at depth zero. An unreachable file has no measured depth. Review automatic entries before interpreting an orphan signal. Rules can supply an explicit list of analyzed entry files. Test helpers, generated registrations and external consumers can explain apparent gaps.

## Cycles and candidates

The [cycle detector](../src/core/graph/cycleDetector.ts) finds strongly connected components using the graph and its reverse. Two or more mutually reachable files form a group. A single file with a self-loop also qualifies. A group can contain several distinct loops. The displayed closed path gives one example. Trace a particular edge to inspect a return path through the group.

An orphan candidate is an eligible unreachable file with no incoming dependency from another file. An unused export candidate has no matched indexed reference. A separate cycle may contain no orphan candidates because each member has an incoming link. Check runtime loaders and external entry points before deleting anything.

## Risk map

Project health uses the whole graph. Each column contributes at most one signal per file.

- **Cycle** marks membership in a cycle group.
- **Unresolved** marks a non-package statement with no resolved target.
- **Hub** uses the larger of three and the ceiling of 75 percent of the highest directed degree in this project.
- **Complexity** starts at ten decisions or four nested controls. Missing syntax coverage is shown separately.
- **Rule** marks an outgoing relationship that violates the configured policy.

Start with a row, read the reason for each flag and check the source sites. A high score prioritizes review. It cannot prove a defect. Continue with [Change review](CHANGE_REVIEW.md) to test the implications for a specific edit.

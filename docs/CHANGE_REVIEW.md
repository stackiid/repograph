# Reviewing a change

A useful review answers three questions. Which files changed? Which dependencies now point somewhere else? What evidence would confirm that a dependent still works?

## Establish a comparison

1. Open the earlier project. Record the root, revision, active profile, exclusions and unresolved count. Save a snapshot if you need to reproduce the earlier result.
2. Change a copy of the project outside RepoGraph. For an exercise, move `src/cart.ts` into `src/services/cart.ts` and update only one of two consumers.
3. Use **Update ZIP** for an archive or **Refresh** for the active folder. If asked, select the same root again. Use the comparison tools for separate graph records.
4. Check the two inputs before reading the findings. A root prefix change can make every path look new. Different filters, file budgets or missing text can change what the analyzer sees.
5. Open the added, removed and modified paths. Trace the updated importer to the new target. Check the second consumer for a newly unresolved statement.

A resolved link can disappear because the import was removed, the path stopped resolving or the target dropped out of scope. Review the source and diagnostics for each side before counting a disappearance as a fix.

## Decide what to check

Start at the changed module. Use the incoming links for direct consumers, then inspect the next hop. Follow one route at a time and identify where a changed value reaches a user-facing feature. Review test candidates separately. Matching a test by name or dependency does not establish that it exercises a particular branch.

Open the cycle list to see whether the change closed a loop. Review configured layer or boundary findings against the intended architecture. Save a short decision that records the affected files, evidence and the reason for accepting or rejecting the connection.

## Attach evidence

Plain UTF-8 attachments are bounded to 4 MiB each. RepoGraph reads these files as evidence.

| Input | How to prepare it | Important limitation |
| --- | --- | --- |
| Unified diff | Use an ordinary two-way Git diff with paths and hunk information. | The workspace never applies the patch. Combined merge diffs need a two-way comparison. |
| LCOV | Check the source paths and strip an explicit local prefix if necessary. Identify the measured revision. | Equal line counts can hide stale coverage. Verify the producing revision yourself. |
| History JSON | Review relative paths and the ordered counts from the [history helper](../tests/review_history.py). | Frequent edits say little about correctness on their own. |

Run the optional history helper only on a trusted checkout you control. It uses your local Git outside the browser. You can skip this input entirely.

## Share the decision

Use review JSON for another review session and Markdown or print for a reader. The default record uses counts, categories, strength and decision state. Including paths can expose real locations. A matching digest helps detect a mismatch but cannot establish authorship. Review the actual file before sharing. See [Export formats](EXPORT_FORMATS.md) for the distinction between review records and project snapshots.

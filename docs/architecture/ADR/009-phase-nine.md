# 009. Keep project workflows local and independently versioned

Accepted 2026-12-14 for Features 061 through 069.

## Decision

Use typed context commands, local presentation preferences and an inline guide. Resolve slash aliases only within the command palette. Register reviewed adapters statically. Use a separate validated profile format to evaluate existing evidence without mutating the canonical graph. Put private Markdown records in the same revision-controlled transaction as their saved views. Build project-wide JSX reuse groups from indexed identities and fetch static prop names on demand.

## Reasons and consequences

A single global key can be disabled and avoids competing editor bindings. A static registry reduces the code execution surface, although reviewed code still runs with app privileges. Profiles can be shared without a project, while view renames and decision links remain atomic. Removing a saved workspace also removes its journal. Old builds can reject the optional journal field, so export sensitive entries before downgrading. No server, runtime plugin loader or new application dependency is required.

See [workflows](../WORKFLOWS.md), [extension contracts](../EXTENSIONS.md), [formats](../../contracts/FORMATS.md) and [governance](../../community/GOVERNANCE.md).

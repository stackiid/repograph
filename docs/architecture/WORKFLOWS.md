# Commands, profiles, decisions and component relationships

## Getting started

Use the inline three-step guide to learn where project data goes, how to inspect evidence and when a project is saved. Skipping, finishing and restarting change only the local guide state. Trying a demo opens the bundled sample through the analysis pipeline with its own identity and source type. Import Another drops the active graph and parser session. A local Save includes available source, including demo source when you explicitly choose Save.

Ctrl or Cmd + K opens the palette outside text controls, composition, dialogs and modifier combinations. You can turn it off in Personalization. Commands and Jump remain available by button. Type a command name or a slash alias. Arrows navigate matches, Enter activates the selected command or the first match, and Escape returns to the opener. Global single-letter bindings are avoided.

| Context | Examples |
|---|---|
| Landing | /zip, /snapshot, /github when allowed, /demo, /guide, /cancel while busy |
| Both | /settings, /theme |
| Project | /search, /analysis, /impact, /save, /export, /import, /reset, /view, /help |
| Project tools | /profiles, /decisions, /design, /extensions, /history, /legend |
| Selection | /fit for a selected file and /source for an available source body |

Project actions include direct layout changes, existing bookmarks and up to 25 matching files. Duplicate IDs and conflicting aliases fail registration. Saving can include source. The palette asks before leaving an open project for another import.

## Preferences

The default theme remains dark for compatibility. Follow system subscribes to color scheme changes. Motion follows system preferences by default and may be set explicitly. The two larger interface sizes adjust root font size and supported controls. Fixed-size canvas cards and some compact labels retain constrained dimensions. Graph density controls graph presentation. Changing a layout directly updates the preferred layout. Applying a named view changes the active layout without replacing this preference. Reset personalization restores the standard display, system motion, enabled palette shortcut, default graph appearance and hierarchical layout. It does not clear projects, guide state, scanner exclusions, privacy settings or limits.

## Profiles

Under Insights, choose Profiles. Give a draft a unique name and set nonnegative integer ceilings. An empty folder selects the whole graph. A trailing slash restricts the profile to that exact project-relative directory prefix. For example, use src/ui/ and a maximum of five outgoing links. Six links raise a flag. Five do not.

| Check | Evidence | Interpretation |
|---|---|---|
| Frontend | Number of indexed JSX sites per file | Includes unresolved indexed sites. The graph requires symbol indexing. |
| Dependency | Per-file fan-out and optional cycle membership | Counts distinct resolved file links across the graph. A scoped file can point outside the selected folder. |
| Maintainability | Line count and recorded branch decisions | Missing branch profiles are excluded. The panel reports coverage. |
| Secret patterns | Existing candidates in selected scanner families | No additional scan. Exclusions, reporting limits and missed patterns remain possible. |

Run profile evaluates the draft over the whole analysis independent of visual filters. Results sort by file ID, line and reason. Saving persists only the profile. Import accepts JSON as an unsaved draft. Export profile writes that draft after validation. Choose a saved preset to edit, rename or delete it. A stale revision or failed write leaves an error and permits exporting the draft. Reopen Profiles before retrying. Browser local storage is shared by tabs. Simultaneous writes cannot provide a transactional lock.

## Decisions and notes

Save the project explicitly before authoring entries. In Decisions choose the entry type and supply a title and Markdown. Use the optional module and view selectors to link, change or remove targets. A title, body, kind, path or view name can be searched. Link buttons open existing modules and named views. Renaming a view updates matching entries in the same transaction. Removing a view unlinks it while keeping the entry. A missing module after an update is marked and can be reassigned.

The app keeps authored Markdown as text and never renders it as active HTML. A dedicated download exports one saved entry. Its title, timestamp and links are included. HTML, brackets and URL delimiters are escaped. Common headings, emphasis and lists remain readable. The file is for review and is not a lossless backup of the editor state. No source-derived decision or business intent is generated. Changing tabs discards unsaved drafts. Close and reopen after refreshing stale data. Export entries before deleting their project.

## Design system

Open Design system and select a candidate. The summary and counts use the complete graph. Reuse groups use symbol identity, not a display name. Consumers count distinct files, including the defining file if it uses the component. Site counts retain repeated calls in one file. JSX aliases and supported re-exports use the existing binding resolver. A matching framework finding adds supporting evidence. Inferred bindings can be incorrect when runtime dispatch, wrappers, lazy loading or framework conventions intervene.

Unassigned JSX sites include unknown and indirect bindings. Other framework declarations appear separately. Template consumption outside JSX is unsupported. A declaration does not prove membership in an organization's design system. Inspect prop evidence reads explicit JSX attribute names at a specific line and column from available text. It never evaluates values. Spreads remain unknown. Additional syntax inspection is limited to 256 Ki characters per file and 40 names per site. Damaged syntax and missing source produce a reason. Reimport the original ZIP to recover source and index information.

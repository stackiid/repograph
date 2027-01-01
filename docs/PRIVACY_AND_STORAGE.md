# Local state and network boundaries

This guide describes where the application keeps a project and how to remove it. The shorter [privacy notice](../PRIVACY.md) covers ordinary use.

## Choose the operating mode

In Standard, open **Settings and privacy** and review the local-only setting before starting. This setting restricts outward project actions and manual offline installation, update and repair. It belongs to the current browser origin. Existing service workers can still make same-origin checks. Ordinary navigation and browser extensions operate independently.

For a review on a disconnected device, extract Private and open its `index.html`. Use a synthetic project first to verify file access and the ability to save or export. Local file storage behavior can differ from a hosted page and between browser profiles.

## Data lifetime

| Location | Contents | Removal |
| --- | --- | --- |
| Active tab | Current graph, retained text and unsaved workspace state | Close and forget the session. |
| IndexedDB | Saved records in `repograph_local_db`, store `workspaces`, database version 1 | Delete the selected record or clear saved data in settings. |
| Browser preferences | `repograph_preferences_v1` stores display choices and analysis limits | Clear preferences or remove site data. Editing a setting can create a new record. |
| Offline application cache | App documents used to open the workspace again | Remove the offline installation or clear the site's cache and registration. |
| Downloads | Snapshots, PNGs, review documents and other exports | Delete the files and any synchronized copies separately. |

A saved project can contain available source text even if the last snapshot download excluded it. Treat storage in a shared browser profile as readable by other users of that profile. Storage capacity and retention depend on the browser. A saved project is a convenience copy, not a backup strategy.

## Requests in Standard

Loading the site requests application files from its host. The public importer contacts `api.github.com` and `raw.githubusercontent.com` for the repository and revision you supply. It omits credentials and the referring address. GitHub can still see the requested paths and connection details.

Contact sends the submitted fields to Formspree for delivery. The workspace graph is separate from that form. A failed request can leave your text in the form so that you can retry. Do not include credentials or sensitive code.

Optional offline installation retrieves the same-site worker and application documents. The installed shell covers startup and import. Keep a complete extracted site when you also need the reference pages offline.

## Verify cleanup

1. Export only the authorized records you intend to retain.
2. Remove saved projects, close the active session and reset preferences where appropriate.
3. Remove the offline application if the browser is shared. Check downloads and any external storage.
4. Reopen the same origin in the same profile and confirm that the saved list is empty.

If the browser refused a storage operation, keep a separate copy before trying again. See [Support](../SUPPORT.md) for recovery checks.

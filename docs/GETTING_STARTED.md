# Your first dependency map

Begin with a question you can answer by reading two or three files. In the Pulse Commerce sample, a product team plans to change how the cart total is calculated. Which parts of the storefront should someone check afterward?

## Choose an edition

Standard contains the public website, the import page and the analysis workspace. Extract the package and start at `index.html`, or serve the directory through a local static server. Keep the asset and page directories together. Private opens directly into the application and supports local project review without the public website.

For a source checkout, follow the [build instructions](../README.md#local-setup). You do not need to start the imported application's development server. RepoGraph reads files and does its own analysis.

## Walk from a calculation to the interface

1. From Home, choose **Reveal my code map**. Select **Demos** and start **Pulse Commerce**. If Saved opens first, change the import tab.
2. Open **Jump** with Ctrl+K or Command+K. Type `cartEngine.ts` and select the file under services.
3. Read **Used by**. This side of the inspector lists files that depend on the current file. On a phone, tap **Inspect** after selecting the node.
4. Choose `useCart.ts` and inspect the connection to the cart engine. Check the module path and the location of the statement. The `@/` alias is why the written import looks different from the project path.
5. Open **Source**. Look for `computeCartTotals`. The imported type and the function appear in one statement. The graph groups evidence between the two files.
6. Return to `useCart.ts` and follow the incoming paths. Check both the checkout page and the navigation bar. Add them to the manual review list.

At this point you have a hypothesis about the effects of an edit. Test the cart calculation and the interface separately in your own development environment. A static graph cannot establish the result of running the application.

## Repeat with your project

Open a [folder or archive](IMPORTS.md). Compare the inventory count with the number of files you intended to include. Investigate any exclusions before drawing conclusions from an isolated node.

Choose a file whose dependencies you know well. Verify one outgoing arrow against the source and one incoming arrow against a caller. If either is missing, check the [language profile](LANGUAGES.md) and the unresolved statements. Then move to unfamiliar code.

## Finish the session

Save only if you want a copy in this browser profile. For a portable copy, export a source-free snapshot and reopen it to check its scope. On a shared device, remove saved records and downloads separately. Continue with [Workspace](WORKSPACE.md) for navigation or [Change review](CHANGE_REVIEW.md) for a second revision.

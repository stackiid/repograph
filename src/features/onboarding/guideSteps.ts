import type { Method } from "../project-import/methods";
export type GuideStep = 0 | 1 | 2 | "skipped" | "done";
type Step = [string, string];
export const instructions: Record<Method, [Step, Step, Step]> = {
  zip: [
    [
      "Choose a project",
      "Compress the project folder. Leave out dependencies, build output and private files. Drop the ZIP or browse your device.",
    ],
    [
      "Follow a connection",
      "RepoGraph reads files and links imports locally. Select a file on the map, then open a connection to inspect the code.",
    ],
    [
      "Review and save",
      "Check Diagnostics for skipped files. Save keeps a copy in this browser. Export a snapshot to take it elsewhere.",
    ],
  ],
  github:
    import.meta.env.MODE === "private"
      ? [
          ["", ""],
          ["", ""],
          ["", ""],
        ]
      : [
          [
            "Choose a project",
            "Use a public GitHub URL, a branch URL or owner/repository. Leave out credentials.",
          ],
          [
            "Review the request",
            "Check the address, then choose Analyze Public Repo. If GitHub limits the request, switch to a ZIP.",
          ],
          [
            "Inspect the map",
            "Select a file or open Table View. Follow the import back to its source line.",
          ],
        ],
  snapshot: [
    ["Choose a project", "Select a JSON or .repograph snapshot exported by RepoGraph."],
    [
      "Check the export",
      "RepoGraph checks the schema and version. The map can open even when the export omits source.",
    ],
    [
      "Keep a local copy",
      "Review the loaded map before using Save. Confirm replacement only if you want to change the saved copy.",
    ],
  ],
  saved: [
    [
      "Choose a project",
      "Find a local copy by its saved time, file count and source availability.",
    ],
    ["Restore your view", "Choose Open or select a named view to restore its filters and focus."],
    [
      "Keep your changes",
      "Save updates the local copy. Export a backup before clearing browser data.",
    ],
  ],
  demo: [
    [
      "Choose a project",
      "Start with Pulse Commerce or explore the mixed-language Telemetry example.",
    ],
    [
      "Follow a connection",
      "In Pulse Commerce, open src/main.tsx and follow the App import on line 3.",
    ],
    [
      "Explore without risk",
      "Use Insights or Source Preview. A demo stays separate from saved projects until you choose Save.",
    ],
  ],
};

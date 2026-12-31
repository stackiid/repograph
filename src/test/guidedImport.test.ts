import { describe, expect, it } from "vitest";
import { preferred, routeFile, sources } from "../features/project-import/methods";
import { instructions } from "../features/onboarding/guideSteps";
import { describeStage } from "../features/project-import/progressStages";
import { PUBLIC_FILE_LIMIT, parseGitHubRepoInput } from "../core/archive/githubFetcher";
import { DEMO_REPOSITORIES } from "../core/demo/sampleProjects";

describe("Choosing an import source", () => {
  it("respects a saved bookmark before the browser catalog resolves", () => {
    expect(preferred(0, "#saved")).toBe("saved");
    expect(preferred(1, "")).toBe("saved");
    expect(preferred(0, "")).toBe("zip");
    expect(preferred(0, "#workspace")).toBe("zip");
  });
  it("routes mixed case ZIPs and both snapshot formats", () => {
    expect(["a.ZIP", "map.repograph.JSON", "a.REPOGRAPH"].map(routeFile)).toEqual([
      "zip",
      "snapshot",
      "snapshot",
    ]);
  });
  it("supplies exactly three steps for every source", () => {
    if (import.meta.env.MODE !== "private") expect(sources).toHaveLength(5);
    else expect(sources.map((s) => s.id)).toEqual(["zip", "snapshot", "saved", "demo"]);
    for (const { id } of sources) expect(instructions[id]).toHaveLength(3);
  });
  it("distinguishes progress units only where meaningful", () => {
    expect(
      describeStage({
        stage: "reading-archive",
        message: "Downloading public repository files...",
      }),
    ).toEqual({
      label: import.meta.env.MODE !== "private" ? "Reading from GitHub" : "Reading files",
      unit: "files",
    });
    expect(describeStage({ stage: "filtering-files", message: "Extracting" }).unit).toBe("entries");
    expect(
      describeStage({ stage: "reading-archive", message: "Validating snapshot..." }).label,
    ).toBe("Checking snapshot");
  });
  it("refuses personal access parameters and file links before any request", () => {
    for (const s of [
      "https://github.com/org/repo?access_token=secret",
      "github.com/org/repo/blob/main/index.ts",
      "org/repo/tree",
      "https://github.com/org/repo/tree",
    ])
      expect(parseGitHubRepoInput(s)).toBeNull();
    expect(parseGitHubRepoInput("github.com/org/repo/tree/testing/a")).toEqual({
      owner: "org",
      repo: "repo",
      branch: "testing/a",
    });
    expect(PUBLIC_FILE_LIMIT).toBe(260);
  });
  it("uses the public walkthrough's actual source lines", () => {
    const [first, second] = DEMO_REPOSITORIES;
    expect(first.id).toBe("pulse-commerce-web");
    expect(second.name).toMatch(/telemetry/);
    expect(first.files["src/main.tsx"].split("\n")[2]).toContain("import { App }");
    expect(first.files["src/App.tsx"].split("\n").slice(2, 5)).toEqual([
      'import { TopNav } from "@/components/layout/TopNav";',
      'import { CatalogPage } from "./pages/CatalogPage";',
      'import { CheckoutPage } from "./pages/CheckoutPage";',
    ]);
  });
});

import { describe, it, expect } from "vitest";
import {
  indexFolders,
  openAncestors,
  toggleDirectory,
  folderProjection,
  folderLayout,
} from "../../core/graph/folderMap";
import type { FileNode, RelationshipEdge } from "../../core/contracts/types";
import { parseGitHubRepoInput } from "../../core/archive/githubFetcher";

const file = (path: string) => ({ id: path, path, name: path.split("/").at(-1) }) as FileNode;
const files = ["main.ts", "a/x.ts", "a/ui/item.ts", "ab/ui/item.ts", "__proto__/index.ts"].map(
  file,
);
const links = [
  { id: "one", source: "main.ts", target: "a/x.ts" },
  { id: "two", source: "a/x.ts", target: "ab/ui/item.ts" },
] as RelationshipEdge[];
const index = indexFolders(files);
const display = (ids: string[]) => folderProjection(index, new Set(ids), files, links);
describe("folder map", () => {
  it("keeps root files and distinct folder cards without manufacturing evidence", () => {
    const root = display([]);
    expect([...root.revealed]).toEqual(["main.ts"]);
    expect([...root.info.keys()].sort()).toEqual(["/__proto__", "/a", "/ab"]);
    expect(root.view.edges).toEqual([]);
    expect(root.branches).toEqual([]);
    expect(root.view.files).toBe(files);
    expect(root.view.links).toBe(links);
    expect(root.info.get("/a")).toMatchObject({ items: 2, files: 2, expanded: false });
  });
  it("opens one level and only exposes original links with both ends visible", () => {
    const map = display(["/a"]);
    expect(map.info.get("/a/ui")?.expanded).toBe(false);
    expect([...map.revealed]).toEqual(["main.ts", "a/x.ts"]);
    expect(map.branches.map((b) => b.child)).toEqual(["/a/ui", "a/x.ts"]);
    expect(map.view.edges).toEqual([links[0]]);
    expect(map.view.edges[0]).toBe(links[0]);
  });
  it("closes descendants without affecting a sibling with the same prefix", () => {
    const all = openAncestors(index, new Set(), ["a/ui/item.ts", "ab/ui/item.ts"]);
    const closed = toggleDirectory(all, "/a");
    expect(closed).toEqual(new Set(["/ab", "/ab/ui"]));
    const reopened = toggleDirectory(closed, "/a");
    expect(display([...reopened]).view.edges).toEqual(links);
    expect(display([...reopened]).revealed.has("a/ui/item.ts")).toBe(false);
    expect(all.size).toBe(4);
  });
  it("keeps wide and nested layouts stable with distinct positions", () => {
    const many = Array.from({ length: 1500 }, (_, i) => file("lib/file" + i + ".ts"));
    const idx = indexFolders(many);
    const map = folderProjection(idx, new Set(["/lib"]), many, []);
    const { positions } = folderLayout(idx, map, 1);
    expect(new Set(Object.values(positions).map((p) => p.x + "," + p.y)).size).toBe(1501);
    expect(positions).toEqual(folderLayout(idx, map, 1).positions);
    expect(map.branches.length).toBe(1500);
  });
  it("supports flat projects and empty filters even with stale expansion paths", () => {
    for (const list of [[], [file("file.ts")]]) {
      const idx = indexFolders(list);
      const map = folderProjection(idx, new Set(["/lib"]), list, []);
      expect(map.view.nodes).toEqual(list);
      expect(map.info.size).toBe(0);
      expect(Object.keys(folderLayout(idx, map, 1).positions)).toHaveLength(list.length);
    }
  });
});
describe("public import targets", () => {
  it("supports shorthand, clone URLs and explicit branches", () => {
    for (const url of ["owner/project.git", "https://github.com/owner/project.git/"])
      expect(parseGitHubRepoInput(url)).toMatchObject({ owner: "owner", repo: "project" });
    expect(parseGitHubRepoInput("https://github.com/owner/project/tree/fix/test")?.branch).toBe(
      "fix/test",
    );
  });
  it("rejects unrelated routes, malformed paths and credentials", () => {
    for (const url of [
      "https://token@github.com/o/r",
      "https://github.com/o/r?access_token=secret",
      "https://github.com.evil.example/o/r",
      "https://github.com/o/r/blob/dev/src/a.ts",
      "https://github.com/o/r/tree/dev%5c2",
      "../r",
      "a/..",
      "o/r\\name",
    ])
      expect(parseGitHubRepoInput(url), url).toBeNull();
  });
});

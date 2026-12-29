import { it, expect } from "vitest";
import JSZip from "jszip";
import { project } from "./project";
import examples from "./multiTechnologies.json";
import { rulesForTech } from "../../core/contracts/technologies";
import { analyzeZipProject } from "../../core/analysis/analyzeProject";
import { multiProfiles } from "../../core/technologies/registry";
import { inventory } from "../../core/technologies/inventory";

export async function archive(files: Record<string, string>) {
  const zip = new JSZip();
  for (const [path, body] of Object.entries(files)) zip.file(path, body);
  return analyzeZipProject(
    await zip.generateAsync({ type: "uint8array", compression: "DEFLATE" }),
    { name: "Example", sourceOriginLabel: "Local", sourceKind: "zip-upload" },
  );
}
export const combined = Object.fromEntries(
  examples.flatMap<[string, string]>((t) => [
    [t.id + "/" + t.file, t.source],
    ...(t.manifest ? [[t.id + "/" + t.manifest, t.content] as [string, string]] : []),
  ]),
);
for (const t of examples)
  it(t.id + " has separate declaration, import and use evidence", async () => {
    const g = await archive({
      [t.file]: t.source,
      ...(t.manifest ? { [t.manifest]: t.content } : {}),
    });
    expect(g.nodes.length).toBe(t.manifest ? 2 : 1);
    const facts = g.nodes.find((n) => n.name === t.file)?.technologies ?? [];
    expect(facts.map((f) => [f.id, f.line, rulesForTech[f.rule]])).toEqual(
      expect.arrayContaining([
        [t.id, 1, "imported"],
        [t.id, 2, "usage"],
      ]),
    );
    expect(facts.every((f) => f.id === t.id && f.scope === "")).toBe(true);
    const original = await project({ [t.file]: t.source });
    expect(original.nodes[0].technologies).toEqual(facts);
    if (t.manifest) {
      const decl = await project({ [t.manifest]: t.content });
      expect(decl.nodes[0].technologies?.map((a) => [a.id, rulesForTech[a.rule]])).toEqual([
        [t.id, "declared"],
      ]);
    }
    const comment = /\.(rb|R)$/.test(t.file) ? "#" : "//";
    const neg = await project({
      [t.file]:
        t.source
          .split("\n")
          .map((l) => comment + " " + l)
          .join("\n") +
        "\n" +
        JSON.stringify(t.source),
    });
    expect(inventory(neg.nodes)).toEqual([]);
  });
it("preserves exact associations across all new workspaces in either order", async () => {
  const g = await archive(combined);
  expect(g.edges).toHaveLength(0);
  expect(multiProfiles.map((t) => t.id)).toEqual(examples.map((t) => t.id));
  expect(inventory(g.nodes)).toHaveLength(examples.length);
  for (const n of g.nodes)
    expect([...new Set(n.technologies?.map((t) => t.id + "/" + t.scope))], n.path).toEqual([
      n.directory + "/" + (n.directory === "swiftui" ? "" : n.directory),
    ]);
  const reverse = await archive(Object.fromEntries(Object.entries(combined).reverse()));
  expect(g.nodes).toEqual(reverse.nodes);
});

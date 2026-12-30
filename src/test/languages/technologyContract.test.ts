import { expect, it } from "vitest";
import { project } from "./project";
import { byId, technologies } from "../../core/technologies/registry";
import { inventory } from "../../core/technologies/inventory";
import { packageIndex } from "../../core/technologies/packages";
import { validateGraph } from "../../core/contracts/validateGraph";
import { serializeProjectSnapshot, readSnapshot } from "../../core/export/snapshot";
import { createBundle } from "../../core/export/bundle/create";
import { openSnapshotFile } from "../../core/export/bundle/open";

it("keeps 120 distinct technology records and scoped validated evidence without source", async () => {
  expect(byId.size).toBe(120);
  expect(new Set(technologies.map((t) => t.mark.toLowerCase())).size).toBe(120);
  expect(technologies.filter((t) => t.kind === "library")).toHaveLength(57);
  const g = await project({
    "foo/main.py": "# redaction probe",
    "foo/pyproject.toml": "",
    "bar/requirements.txt": "",
    "bar/requests.py": "x=1",
  });
  const index = packageIndex(g.nodes);
  const file = g.nodes.find((n) => n.name === "main.py")!;
  expect(index.scopeFor(file.path)).toBe("foo");
  expect(index.shadows(file, "foo", "requests")).toBe(false);
  const fact = { id: "pandas", scope: "foo", line: 1, column: 2, rule: "import" as const };
  file.technologies = [fact];
  const data = serializeProjectSnapshot(g);
  expect(data).not.toContain("redaction probe");
  expect(inventory(readSnapshot(data).graph.nodes)[0].scope).toBe("foo");
  const b = await openSnapshotFile(new File([await createBundle(g)], "g.repograph"));
  expect(b.graph.nodes.find((n) => n.path === file.path)?.technologies).toEqual([fact]);
  for (const bad of [
    { id: "missing" },
    { line: 2 },
    { column: 0 },
    { scope: "bar" },
    { version: "https://invalid" },
    { rule: "bad" },
    { column: 99 },
  ]) {
    file.technologies = [{ ...fact, ...bad } as typeof fact];
    expect(() => validateGraph(g)).toThrow();
  }
  file.technologies = [fact, fact];
  expect(() => validateGraph(g)).toThrow();
  delete file.technologies;
  delete g.technologyVersion;
  const previous = validateGraph({ ...g, schemaVersion: "1.2.0" });
  expect(previous.schemaVersion).toBe("1.6.0");
  expect(previous.rules).toEqual(g.rules);
  expect(previous.technologyVersion).toBeUndefined();
});

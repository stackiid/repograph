import { it, expect } from "vitest";
import { project } from "./project";
import examples from "./pythonTechnologies.json";
import { inventory } from "../../core/technologies/inventory";
import { rulesForTech } from "../../core/contracts/technologies";
import { ParserSession } from "../../core/analysis/incremental/parserSession";
import { serializeProjectSnapshot, readSnapshot } from "../../core/export/snapshot";
import { updateGraph } from "../../core/analysis/incremental/update";

for (const { id, source, module, dependency } of examples)
  it("identifies " + id + " in isolation and rejects decoys", async () => {
    const g = await project({ "example.py": source });
    expect(g.nodes[0].technologies?.map((t) => t.id)).toEqual(expect.arrayContaining([id]));
    expect(g.nodes[0].technologies?.every((t) => t.id === id)).toBe(true);
    expect(g.nodes[0].technologies?.map((f) => rulesForTech[f.rule])).toEqual(
      expect.arrayContaining(["imported", "usage"]),
    );
    expect(g.nodes[0].technologies?.[0].line).toBe(1);
    const declared = await project({ "requirements.txt": dependency + "==2.0.1" });
    expect(declared.nodes[0].technologies).toEqual([
      { id, scope: "", rule: "manifest", line: 1, column: 1, version: "==2.0.1" },
    ]);
    const negatives: Record<string, string>[] = [
      { "decoy.py": "# import " + module + '\ntext = """' + source + '"""\n' },
      { "fake.py": "import " + module + "_local\n" },
      { "fake.py": source, [module + ".py"]: "" },
    ];
    for (const f of negatives) {
      const bad = await project(f);
      expect(inventory(bad.nodes)).toHaveLength(0);
    }
  });

export function pythonProject() {
  const files: Record<string, string> = {};
  for (const t of examples) files["examples/" + t.id.replace(/-/g, "_") + "_sample.py"] = t.source;
  files["requirements.txt"] = examples.map((t) => t.dependency).join("\n");
  return files;
}
it("collects 40 technologies from one Python project in either order", async () => {
  const files = pythonProject();
  for (const input of [files, Object.fromEntries(Object.entries(files).reverse())]) {
    const g = await project(input);
    expect(g.summary.parseErrorCount).toBe(0);
    const groups = inventory(g.nodes);
    expect(groups.map((g) => g.profile.id).sort()).toEqual(examples.map((e) => e.id).sort());
    for (const g of groups) {
      expect(g.levels).toEqual(new Set(["declared", "imported", "usage"]));
      expect(g.files.size).toBe(2);
    }
    expect(inventory(readSnapshot(serializeProjectSnapshot(g)).graph.nodes)).toEqual(
      inventory(g.nodes),
    );
  }
});
it("recognizes bounded dependency metadata, local includes and scoped roles", async () => {
  const g = await project({
    "api/pyproject.toml":
      '[project]\nname = "not-numpy"\ndependencies = [\n "FastAPI>=0.98", "uvicorn",\n "pillow==10" ]\n[project.optional-dependencies]\nextra = ["httpx"]\n[dependency-groups]\ntest = ["pytest"]',
    "app/Pipfile": '[packages]\nrequests = "*"\n[dev-packages]\npytest = "*"',
    "app/Pipfile.lock": '{"default":{"pandas":{"version":"==2.1"}}}',
    "svc/setup.cfg": "[options]\ninstall_requires =\n    scipy>=1.0\n    pandas==2.0",
    "svc/requirements.txt": "-r extras.txt\n-r ../outside.txt\n# django",
    "svc/extras.txt": "-r requirements.txt\npydantic>=2",
    "outside.txt": "boto3",
    "api/uv.lock": '[[package]]\nname = "numpy"\nversion = "2.1"',
    "bot/pyproject.toml":
      '[tool.poetry.dependencies]\nbeautifulsoup4 = "^4.2"\n[tool.poetry.group.dev.dependencies]\npytest = "*"',
  });
  const facts = g.nodes.flatMap(
    (n) => n.technologies?.map((t) => [t.scope, t.id, t.rule, t.version || ""].join(":")) ?? [],
  );
  expect(facts.sort()).toEqual(
    [
      "api:fastapi:manifest:>=0.98",
      "api:pillow:manifest:==10",
      "api:httpx:optional:",
      "api:pytest:development:",
      "api:numpy:locked:2.1",
      "app:requests:manifest:*",
      "app:pytest:development:*",
      "app:pandas:locked:==2.1",
      "svc:scipy:manifest:>=1.0",
      "svc:pandas:manifest:==2.0",
      "svc:pydantic:manifest:>=2",
      "bot:beautifulsoup:manifest:^4.2",
      "bot:pytest:development:*",
    ].sort(),
  );
});
it("links decorators, rejects parameter shadowing, reassignments and relative imports", async () => {
  const g = await project({
    "a.py":
      'from fastapi import FastAPI as API\napp = API()\n@app.get("/")\ndef home():\n    return 42\nimport numpy as np\ndef compute(np):\n    np.array([1])\nnp = other\nnp.array([])\nfrom . import pandas\n',
  });
  expect(g.nodes[0].technologies?.map((f) => [f.line, f.rule])).toEqual([
    [1, "import"],
    [2, "call"],
    [3, "decorator"],
    [6, "import"],
  ]);
});
it("invalidates cached project scope after manifest edits and module moves", async () => {
  const session = new ParserSession();
  const input = {
    "src/a.py": "import pandas as data\nframe=data.DataFrame()",
    "requirements.txt": "pandas==2",
  };
  const before = await project(input, { parserSession: session });
  const revisions: Record<string, string>[] = [
    { ...input, "src/pandas.py": "" },
    { ...input, "requirements.txt": "flask==3" },
    { "demo/b.py": "import numpy as np" },
    { "other.py": "x=1" },
  ];
  for (const files of revisions) {
    const current = updateGraph(before, await project(files, { parserSession: session }));
    expect(current.nodes).toEqual((await project(files)).nodes);
  }
});

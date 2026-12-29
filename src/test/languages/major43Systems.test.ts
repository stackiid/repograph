import { it, expect } from "vitest";
import { project } from "./project";
import { ParserSession } from "../../core/analysis/incremental/parserSession";
it("resolves renamed crates from the current workspace and ignores path dependencies", async () => {
  const parserSession = new ParserSession();
  const source = "use rt::task;\n#[rt::main] async fn main(){ task::spawn(async {}); }";
  const files = { "server/src/main.rs": source, "other/src/main.rs": source };
  for (const [value, total] of [
    ['{package="tokio", version="1"}', 1],
    ['{package="tokio",path="../dev"}', 0],
    ['"2"', 0],
  ] as const) {
    const f = { ...files, "server/Cargo.toml": "[dependencies]\nrt=" + value };
    const g = await project(f, { parserSession });
    expect(g.nodes).toEqual((await project(f)).nodes);
    expect(g.nodes.filter((n) => n.name === "main.rs" && n.technologies?.length)).toHaveLength(
      total,
    );
    if (total)
      expect(g.nodes.find((n) => n.path === "server/src/main.rs")?.technologies?.[1]).toMatchObject(
        { rule: "decorator", id: "tokio", alias: "rt", scope: "server" },
      );
  }
});
it("reads Go import groups, excludes locally replaced paths and similarly named modules", async () => {
  const g = await project({
    "app/go.mod":
      "module app\nrequire (\n github.com/gin-gonic/gin v1.0.0\n gorm.io/gorm v1.0.0\n)\nreplace gorm.io/gorm => ./local",
    "app/main.go":
      'package main\nimport (\n g "github.com/gin-gonic/gin"\n "gorm.io/gorm"\n "github.com/spf13/cobra-other"\n)\nfunc main(){ g.Default(); gorm.Open(nil) }',
  });
  expect(g.nodes.flatMap((n) => n.technologies?.map((t) => t.id))).toEqual(["gin", "gin", "gin"]);
});

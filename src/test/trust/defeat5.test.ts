import { describe, it, expect } from "vitest";
import { project } from "../languages/project";
import { ParserSession } from "../../core/analysis/incremental/parserSession";
import { files, expected } from "../../../tests/trust/replay.json";
import { review } from "../../core/review/review";

type Analysis = Awaited<ReturnType<typeof project>>;
function calls(g: Analysis) {
  const target = g.nodes
    .find((n) => n.id === "pricing.ts")!
    .symbols!.find((s) => s.name === "net")!.id;
  return g
    .references!.filter((r) => r.kind === "call" && r.targetId === target)
    .map((r) => [r.fileId, r.line, r.column])
    .sort();
}
async function refresh(
  data: Record<string, string>,
  parserSession: ParserSession,
) {
  const incremental = await project(data, { parserSession }),
    clean = await project(data);
  for (const key of [
    "nodes",
    "edges",
    "references",
    "unresolvedImports",
    "excludedEntries",
  ] as const)
    expect(incremental[key]).toEqual(clean[key]);
  return clean;
}
describe("declaration ownership", () => {
  it("classifies every replay client and both review revisions at exact spans", async () => {
    const candidate = await project(files),
      base = await project({
        ...files,
        "pricing.ts":
          "export function net(){return 10}\nexport function gross(){return 18}",
      });
    const trace = await review({
      base,
      candidate,
      types: true,
      inferred: true,
    });
    const want = Object.entries(expected)
      .flatMap(([name, rows]) =>
        rows.map((line) => [
          name,
          line,
          name === "shadowClosure.ts"
            ? 45
            : /^(shadowBlock|arrowParam|catch|copyAndCall)\./.test(name)
              ? 1
              : 31,
        ]),
      )
      .sort();
    expect(want).toHaveLength(15);
    for (const revision of ["base", "candidate"] as const) {
      expect(calls({ base, candidate }[revision])).toEqual(want);
      expect(
        trace.rows
          .filter(
            (r) =>
              r.revision === revision &&
              r.kind === "binding" &&
              r.trail?.[0]?.kind === "call" &&
              r.trail[0].to === "pricing.ts",
          )
          .map((r) => [r.file, r.line, r.trail![0].column])
          .sort(),
      ).toEqual(want);
    }
  });
  for (const ext of ["js", "jsx", "ts", "tsx"])
    for (const file of ["otherMutation.ts", "otherAliasMutation.ts"] as const) {
      it(file + " edits in " + ext, async () => {
        const session = new ParserSession(),
          path = file.replace(".ts", "." + ext);
        for (const edit of ["original", "rename", "remove", "bind"]) {
          const lines = files[file].split("\n"),
            i = lines.length - 2;
          if (ext.startsWith("j")) lines[i] = lines[i].replace(":number", "");
          if (edit === "rename")
            lines[i] = lines[i].replace(/net|amount/g, "arg");
          if (edit === "remove")
            lines[i] = lines[i].replace(/(?:net=0|amount\+\+);/, "");
          if (edit === "bind")
            lines[i + 1] = lines[i + 1].replace(
              "bill()",
              file.startsWith("otherAlias") ? "bill(amount)" : "bill(net)",
            );
          const result = await refresh(
            { [path]: lines.join("\n"), "pricing.ts": files["pricing.ts"] },
            session,
          );
          expect(calls(result)).toEqual(
            edit === "bind" ? [] : [[path, i + 2, 31]],
          );
        }
      });
    }
  const pairs = [
    ["function f({net}){net+=2}", "function f({net}){net()}"],
    ["function f(net=3){net++}", "function f(net=3){net()}"],
    ["try{}catch(net){net=0}", "try{}catch(net){net()}"],
    [
      "function a(net){net=0} function b(){}",
      "function a(net){net=0} function b(net){net()}",
    ],
    ["for(let net of list){net++}", "for(net of list){} net()"],
    ["function f(){net++;var net}", "function f(){net();var net}"],
    [
      "function f(net){return ()=>{net++}}",
      "function f(net){return ()=>net()}",
    ],
    ["{let net;({net}=obj)}", "({net}=obj);net()"],
    ["const holder={net};holder.net=0", "const holder={net};holder.net()"],
    ["class C{f(net){net++}}", "class C{f(net){net()}}"],
    ["const a=net;const b=a; b?.()", "let a=net;a=other;a()"],
    ["const a=net;a()", "a();const a=net"],
    ["const a=net;a?.()", "const a=b;const b=a;b()"],
    ["const a=net;a()", "list.map(net)"],
    ["net?.()", "const table={net};table[key]()"],
    ["net()", 'import type {net} from "./pricing";type A=typeof net'],
  ];
  pairs.forEach(([a, b], i) =>
    it("separates " + b, async () => {
      for (const code of [a, b]) {
        const body =
          (code.startsWith("import type")
            ? ""
            : 'import {net} from "./pricing";\n') +
          code +
          (code === a && i < 10 ? "\nnet()" : "");
        const g = await project({
          "pricing.ts": files["pricing.ts"],
          "client.ts": body,
        });
        expect(calls(g), body).toHaveLength(code === a ? 1 : 0);
      }
    }),
  );
});
const config = {
  "package.json": '{"devDependencies":{"vite":"7"}}',
  "vite.config.ts": "export default {}",
  "tsconfig.json":
    '{"compilerOptions":{"moduleResolution":"bundler","baseUrl":".","paths":{"@/*":["src/*"]}}}',
};
const target = "src/a.worker.ts";
const make = (q: string) => ({
  ...config,
  [target]: "export function run(){}",
  "src/c.ts": `import C from "${q}"; C()`,
});
const workers = (g: Analysis) =>
  g.edges.filter((e) =>
    e.evidence.some((r) => r.resolutionMethod === "vite-worker-entry"),
  );
describe("local worker evidence", () => {
  it("preserves specifier, source location and scope without a fabricated binding", async () => {
    for (const q of [
      "./a.worker?worker&inline",
      "@/a.worker?worker",
      "./a.worker.ts?inline&worker",
    ]) {
      const g = await project(make(q));
      expect(workers(g)).toHaveLength(1);
      expect(workers(g)[0]).toMatchObject({
        source: "src/c.ts",
        target,
        evidence: [
          { specifier: q, line: 1, column: 1, confidence: "inferred" },
        ],
      });
      expect(
        g.references?.some((r) => r.kind === "call" && r.targetId),
      ).toBeFalsy();
    }
  });
  it("refuses ambiguous or unknown syntax", async () => {
    for (const q of [
      "?worker&worker",
      "?inline",
      "?raw",
      "?url",
      "?worker&url",
      "?worker#other",
      "?worker&",
      "?worker&a",
      "?worker&inline&inline",
      "?worker?worker",
      "https://a.worker?worker",
      "loader!./a.worker?worker",
      "%2e%2e/a.worker?worker",
      "./missing?worker",
      "../node_modules/lib/a?worker",
    ]) {
      const g = await project(make(q.startsWith("?") ? "./a.worker" + q : q));
      expect(workers(g), q).toEqual([]);
    }
  });
  it("invalidates changes to package scope, config, ambiguous targets and moves", async () => {
    const session = new ParserSession();
    const data: Record<string, string> = make("./a.worker?worker");
    for (const [k, v, n] of [
      ["vite.config.ts", null, 0],
      ["vite.config.ts", "export default {}", 1],
      ["src/package.json", "{}", 0],
      ["src/vite.config.ts", "export default {}", 0],
      ["src/package.json", config["package.json"], 1],
      ["src/vite.config.js", "export default {}", 0],
      ["src/vite.config.js", null, 1],
      ["src/a.worker.js", "export {}", 0],
      ["src/a.worker.js", null, 1],
      [target, null, 0],
      ["src/b.worker.ts", "export {}", 0],
      ["src/c.ts", 'import W from "./b.worker?worker"', 1],
    ] as const) {
      if (v === null) delete data[k];
      else data[k] = v;
      expect(workers(await refresh(data, session)), k).toHaveLength(n);
    }
  });
});

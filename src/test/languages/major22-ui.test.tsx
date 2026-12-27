import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { LanguageIcon } from "../../shared/ui/LanguageIcon";
import { profiles, languageName } from "../../core/languages/catalog";
import { findFormats } from "../../features/project-import/formatGuideIndex";
import { LanguageMix } from "../../features/graph-explorer/LanguageMix";
import { project } from "./project";
import { samples } from "./samples";
import { compileSearch } from "../../core/graph/search";
it("renders 70 distinct language identities and recognizable full names", () => {
  const ids = profiles.map((p) => {
    const html = renderToStaticMarkup(<LanguageIcon id={p.id} />);
    expect(html).toContain('data-language="' + p.id + '"');
    expect(languageName(p.id)).toBe(p.name);
    return /data-icon="([^"]+)"/.exec(html)?.[1] ?? p.badge;
  });
  expect(new Set(ids).size).toBe(70);
  expect(languageName("tsx")).toBe("TSX");
});
it("indexes short names, special filenames and shared extensions", () => {
  for (const [q, id] of [
    ["V", "v"],
    ["cmakelists.txt", "cmake"],
    ["BUILD", "starlark"],
    ["PureScript", "purescript"],
    [".hlsli", "hlsl"],
  ])
    expect(findFormats(q).map((x) => x.p.id)).toEqual([id]);
  expect(findFormats(".vsh").map((x) => x.p.id)).toEqual(["v", "glsl"]);
  expect(findFormats(".ml").map((x) => x.p.id)).toEqual(["ocaml", "sml"]);
  expect(findFormats("")).toHaveLength(70);
});
it("matches each language filter to the same two files shown in Insights", async () => {
  const files: Record<string, string> = {};
  for (const [id, a, b, c, d] of samples) {
    files[id + "/" + a] = b;
    files[id + "/" + c] = d;
  }
  const g = await project(files);
  const markup = renderToStaticMarkup(<LanguageMix graph={g} />);
  expect(markup).toContain("140 files");
  for (const p of profiles) {
    expect(markup).toContain('data-language="' + p.id + '"');
    expect(g.nodes.filter(compileSearch(g, "lang:" + p.id).matches).map((n) => n.language)).toEqual(
      [p.id, p.id],
    );
  }
});

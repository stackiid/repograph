import { it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { HighlightedLine, highlight } from "../../features/source-viewer/HighlightedLine";
import { sourceProblem, indexDocument, MAX_SOURCE_UNITS } from "../../core/source/document";
it("escapes hostile source while retaining literal tokens", () => {
  const line = 'const n = 10; "</span><script>bad()</script><img src=x onerror=bad()>" // test';
  const out = renderToStaticMarkup(<HighlightedLine language="javascript" line={line} />);
  expect(out).toContain("&lt;script&gt;");
  expect(out).not.toContain("<img");
  expect(out).toContain("syntax-keyword");
  expect(
    highlight(line, "javascript")
      .map((p) => p.text)
      .join(""),
  ).toBe(line);
});
it("indexes late pages, CRLF, Unicode breaks and empty sources", () => {
  const doc = indexDocument("x\r\n".repeat(4100) + "a\u2028b\u2029c\rd\n");
  expect(doc.count).toBe(4105);
  expect(doc.page(4101).find((r) => r.number === 4104)?.text).toBe("d");
  expect(doc.page(0)).toEqual([]);
  expect(doc.page(5000)).toEqual([]);
  expect(indexDocument("").count).toBe(1);
  expect(indexDocument("\n".repeat(3000)).page(3001)).toEqual([{ number: 3001, text: "" }]);
});
it("guards binary, oversized, skipped and long-line text", () => {
  const text = { extension: ".txt" };
  expect(sourceProblem(text, "a\0b")).toMatch(/Binary/);
  expect(sourceProblem({ extension: ".png" }, "test")).toMatch(/Binary/);
  expect(sourceProblem(text, undefined)).toMatch(/not available/);
  expect(sourceProblem(text, "x".repeat(MAX_SOURCE_UNITS + 1))).toContain("limit");
  expect(highlight("a".repeat(30000), "python")).toHaveLength(1);
});

it("keeps 3000-line previews whole and uses nearby block boundaries only when feasible", () => {
  for (const size of [79, 81, 2999, 3000, 3001, 5980, 6000, 6001, 9050]) {
    const lines = Array.from({ length: size }, (_, i) =>
      i === 2988 ? "}" : i === 5979 ? "" : String(i),
    );
    const doc = indexDocument(lines.join("\r\n"));
    expect(doc.pages.length).toBe(Math.ceil(size / 3000));
    if (size === 3001) expect(doc.pages[1].first).toBe(2990);
    if (size === 6000) expect(doc.pages[1].first).toBe(3001);
    const rows = doc.pages.flatMap(({ first }, i) => {
      const page = doc.page(first);
      expect(page.length).toBeLessThanOrEqual(3000);
      expect(doc.pageIndex(page[page.length - 1].number)).toBe(i);
      return page;
    });
    expect(rows.map((r) => r.text)).toEqual(lines);
    expect(rows.every((r, i) => r.number === i + 1)).toBe(true);
  }
});

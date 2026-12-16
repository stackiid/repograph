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
  expect(indexDocument("\n".repeat(80)).page(81)).toEqual([{ number: 81, text: "" }]);
});
it("guards binary, oversized, skipped and long-line text", () => {
  const text = { extension: ".txt" };
  expect(sourceProblem(text, "a\0b")).toMatch(/Binary/);
  expect(sourceProblem({ extension: ".png" }, "test")).toMatch(/Binary/);
  expect(sourceProblem(text, undefined)).toMatch(/not available/);
  expect(sourceProblem(text, "x".repeat(MAX_SOURCE_UNITS + 1))).toContain("limit");
  expect(highlight("a".repeat(30000), "python")).toHaveLength(1);
});

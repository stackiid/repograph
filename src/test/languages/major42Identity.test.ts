import { it, expect } from "vitest";
import { legacyProducts, packageRoot } from "../../core/technologies/javascript/identity";
it("preserves all ten legacy products independently of labels and similar names", () => {
  expect(new Set(legacyProducts.values()).size).toBe(10);
  expect(
    [
      "react/jsx-runtime",
      "next/navigation",
      "@reduxjs/toolkit/query/react",
      "react-redux",
      "svelte/store",
      "reactive",
      "redux",
      "./react",
    ].map((x) => legacyProducts.get(packageRoot(x))),
  ).toEqual([
    "react",
    "next",
    "redux-toolkit",
    "react-redux",
    "svelte",
    undefined,
    undefined,
    undefined,
  ]);
});

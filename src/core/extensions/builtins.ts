import { babelJsTsAdapter } from "../parsers/babelJsTsAdapter";
import { goAdapter } from "../parsers/goAdapter";
import { javaAdapter } from "../parsers/javaAdapter";
import { pythonAdapter } from "../parsers/pythonAdapter";
import { registerExtensions } from "./registry";
import type { ParserExtension } from "./contracts";
import { additionalAdapters } from "../languages/adapter";
const parsers = [
  babelJsTsAdapter,
  pythonAdapter,
  javaAdapter,
  goAdapter,
  ...additionalAdapters,
].map(
  (adapter): ParserExtension => ({
    api: 1,
    id: adapter.id,
    title: adapter.displayName,
    kind: "parser",
    adapter,
  }),
);
// Only reviewed, statically imported declarations belong here.
export const extensions = registerExtensions([
  ...parsers,
  {
    api: 1,
    id: "isolated-modules",
    title: "Isolated modules",
    kind: "analyzer",
    run: (files) =>
      files.filter((f) => !f.fanIn && !f.fanOut).length +
      " files have no resolved local file links.",
  },
  {
    api: 1,
    id: "consumer-badges",
    title: "Consumer counts",
    kind: "overlay",
    run: (files) =>
      files
        .filter((f) => f.fanIn > 0)
        .map((f) => ({
          id: f.id,
          label: f.fanIn + " direct consumer" + (f.fanIn === 1 ? "" : "s"),
        })),
  },
  {
    api: 1,
    id: "size-summary",
    title: "Project sizes",
    kind: "exporter",
    run: (files) => ({
      files: files.length,
      lines: files.reduce((a, b) => a + b.lines, 0),
      cycleFiles: files.filter((f) => f.cycle).length,
    }),
  },
]);

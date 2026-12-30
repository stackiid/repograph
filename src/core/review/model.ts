import type { ProjectGraph } from "../contracts/types";
export type Side = "base" | "candidate";
export type Origin = Side | "both" | "patch" | "annotation";
export const sections = ["Changes", "Impact", "Tests", "Gaps", "Activity"] as const;
export type Section = (typeof sections)[number];
export const levels = ["Priority", "Review", "Context"] as const;
export const strengths = ["confirmed", "inferred", "unknown"] as const;
export type Hop = {
  file: string;
  line: number;
  to?: string;
  kind: string;
  confidence: string;
  column?: number;
};
export interface Finding {
  section: Section;
  revision: Origin;
  kind: string;
  title: string;
  file: string;
  detail: string;
  line: number;
  confidence: (typeof strengths)[number];
  severity: (typeof levels)[number];
  trail?: Hop[];
  symbol?: string;
  rank?: number;
  root?: string;
  oldLine?: number;
  lines?: [number, number][];
  context?: string;
}
export type Emit = (
  row: Pick<Finding, "file" | "section" | "revision" | "kind" | "title" | "detail"> &
    Partial<Finding>,
) => void;
export type Pair = { candidate: ProjectGraph; base?: ProjectGraph };
export type Focus = { file: string; symbol?: string; side: Side; simulate?: boolean };
export interface Plan extends Pair {
  focus?: Focus;
  types: boolean;
  inferred: boolean;
  patch?: string;
  history?: string;
  coverage?: { input: string; side: Side; root: string; revision: string };
}
export type Review = {
  rows: Finding[];
  limits: string[];
  mode: string;
  key: string;
  baseKey: string;
  patchPaths: string[];
  measured?: { file: string; lines: [number, number][]; side: Side }[];
};
export function revision(g: ProjectGraph) {
  return g.id + " @ " + g.analyzedAt;
}
export function unique<T>(items: Iterable<T>) {
  return [...new Set(items)];
}
export function order(a: string, b: string) {
  return a < b ? -1 : a > b ? 1 : 0;
}
export function check(ok: unknown, message: string): asserts ok {
  if (!ok) throw new Error(message);
}
export const inputCap = 4 * 1024 * 1024;
export function bounded(text: string) {
  check(
    text.length > 0 &&
      text.length <= inputCap &&
      !text.includes("\0") &&
      new TextEncoder().encode(text).length <= inputCap,
    "Invalid or oversized input. Use UTF-8 up to 4 MiB.",
  );
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  check(
    lines.length <= 100000 && lines.every((x) => x.length <= 65536),
    "Too many or excessively long lines.",
  );
  return lines;
}
export function relative(raw: string) {
  check(
    raw.length > 0 &&
      raw.length < 2049 &&
      !/^[a-z]+:|[\\\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/i.test(raw) &&
      raw.split("/").every((p) => p && p !== "." && p !== ".." && !/^\.git$/i.test(p)),
    "Unsafe path. Use a project-relative path outside Git internals.",
  );
  return raw;
}

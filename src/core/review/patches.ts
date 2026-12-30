import { readSource } from "../source/document";
import { bounded, check, relative, type Pair } from "./model";
import type { ProjectGraph } from "../contracts/types";
interface Hunk {
  old: number;
  next: number;
  minus: string[];
  plus: string[];
  changes: [number, number][];
}
interface Item {
  from?: string;
  to?: string;
  hunks: Hunk[];
  binary: boolean;
  header?: boolean;
  rename?: boolean;
  meta?: boolean;
}
function unquote(raw: string) {
  if (!raw.startsWith('"')) return raw;
  check(raw.endsWith('"'), "Unclosed quoted path.");
  const parts = raw.slice(1, -1).split(/(\\[0-7]{3}|\\.)/g);
  const bytes: number[] = [];
  const enc = new TextEncoder();
  for (const s of parts) {
    if (s.startsWith("\\")) {
      if (/^\\[0-3][0-7]{2}$/.test(s)) bytes.push(parseInt(s.slice(1), 8));
      else if (s === '\\"') bytes.push(34);
      else throw Error("Unsupported path escape.");
    } else for (const b of enc.encode(s)) bytes.push(b);
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(new Uint8Array(bytes));
}
function file(raw: string, prefix: string) {
  const p = unquote(raw.split("\t")[0]);
  if (p === "/dev/null") return undefined;
  return relative(p.startsWith(prefix) ? p.slice(2) : p);
}
function names(raw: string) {
  let split = raw.indexOf(" b/");
  if (raw.startsWith('"')) {
    const first = /^"(?:[^"\\]|\\.)*"/.exec(raw);
    check(first, "Invalid quoted path.");
    split = first[0].length;
  } else if (split < 0) split = raw.indexOf(' "b/');
  check(split > 0, "Expected a/ and b/ Git paths.");
  return { from: file(raw.slice(0, split), "a/"), to: file(raw.slice(split + 1), "b/") };
}
export function parsePatch(input: string) {
  const lines = bounded(input);
  let item: Item | undefined;
  const out: Item[] = [];
  const start = (paths: Partial<Item>) => {
    check(out.length < 2500, "Too many patch files.");
    const v: Item = { ...paths, hunks: [], binary: false };
    out.push(v);
    return v;
  };
  for (let i = 0; i < lines.length; i++) {
    const s = lines[i];
    if (!s || s === "\\ No newline at end of file") continue;
    if (/^diff --(cc|combined)|^@@@/.test(s))
      throw Error("Combined merge diffs are unsupported. Export one parent.");
    if (s.startsWith("diff --git ")) {
      item = start(names(s.slice(11)));
      continue;
    }
    if (s.startsWith("--- ")) {
      if (!item || item.header) item = start({});
      const next = lines[++i];
      check(next?.startsWith("+++ "), "Missing new file header.");
      const from = file(s.slice(4), "a/"),
        to = file(next.slice(4), "b/");
      check(
        (!item.from || !from || item.from === from) && (!item.to || !to || item.to === to),
        "Conflicting patch headers.",
      );
      Object.assign(item, { from, to, header: true });
      continue;
    }
    check(item, "Expected a unified Git patch.");
    if (s.startsWith("@@ ")) {
      const match = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(?: .*)?$/.exec(s);
      check(match && item.header, "Invalid hunk or missing path header.");
      const [, a, m = "1", b, n = "1"] = match;
      const h: Hunk = { old: +a, next: +b, minus: [], plus: [], changes: [] };
      check(
        Math.max(+a, +b, +m, +n) <= 10000000 && (!+m || +a > 0) && (!+n || +b > 0) && (+m || +n),
        "Invalid hunk range.",
      );
      const prev = item.hunks[item.hunks.length - 1];
      check(
        !prev || (+a >= prev.old + prev.minus.length && +b >= prev.next + prev.plus.length),
        "Overlapping hunks.",
      );
      while (h.minus.length < +m || h.plus.length < +n) {
        const l = lines[++i];
        check(l !== undefined, "Truncated patch.");
        if (l === "\\ No newline at end of file") continue;
        check(/^[ +-]/.test(l), "Invalid hunk line.");
        if (l[0] !== " ") h.changes.push([h.old + h.minus.length, h.next + h.plus.length]);
        if (l[0] !== "+") h.minus.push(l.slice(1));
        if (l[0] !== "-") h.plus.push(l.slice(1));
        check(h.minus.length <= +m && h.plus.length <= +n, "Hunk length mismatch.");
      }
      check(h.changes.length, "Empty hunk.");
      item.hunks.push(h);
      continue;
    }
    if (s.startsWith("rename from ")) {
      const old = relative(unquote(s.slice(12))),
        next = lines[++i];
      check(next?.startsWith("rename to "), "Missing rename target.");
      const to = relative(unquote(next.slice(10)));
      check(old === item.from && to === item.to, "Inconsistent rename.");
      item.rename = true;
      continue;
    }
    if (s.startsWith("new file mode ")) {
      item.from = undefined;
      item.meta = true;
      continue;
    }
    if (s.startsWith("deleted file mode ")) {
      item.to = undefined;
      item.meta = true;
      continue;
    }
    if (/^Binary files .+ differ$|^GIT binary patch$/.test(s)) {
      item.binary = true;
      if (s === "GIT binary patch")
        while (i + 1 < lines.length && !lines[i + 1].startsWith("diff --")) i++;
      continue;
    }
    if (/^(old|new) mode \d+$/.test(s)) {
      item.meta = true;
      continue;
    }
    check(
      /^(?:index [a-f\d]+\.\.[a-f\d]+(?: \d+)?|(?:dis)?similarity index \d+%)$/i.test(s),
      "Malformed or unsupported patch record.",
    );
  }
  const old = new Set<string>(),
    next = new Set<string>();
  check(out.length, "No file changes found.");
  for (const p of out) {
    check(
      (p.from || p.to) && (p.hunks.length || p.binary || p.rename || p.meta),
      "Incomplete file patch.",
    );
    if (p.from) {
      check(!old.has(p.from), "Duplicate patch path.");
      old.add(p.from);
    }
    if (p.to) {
      check(!next.has(p.to), "Duplicate patch path.");
      next.add(p.to);
    }
  }
  return out;
}
export function matchPatch(input: string, pair: Pair) {
  const lookup = (g?: ProjectGraph) => new Set(g?.nodes.map((n) => n.id));
  const old = lookup(pair.base),
    next = lookup(pair.candidate);
  const matches = (g: ProjectGraph, path: string, items: Hunk[], before: boolean) => {
    const text = readSource(g, path);
    if (text === undefined) return "unknown";
    const lines = text.replace(/\r\n?/g, "\n").split("\n");
    for (const h of items) {
      const data = before ? h.minus : h.plus;
      const start = before ? h.old : h.next;
      if (start > lines.length || data.some((s, i) => s !== lines[start + i - 1]))
        return "mismatch";
    }
    return items.length ? "matched" : "unknown";
  };
  return parsePatch(input).map((item) => {
    const { from, to, hunks } = item;
    const compare = (
      g: ProjectGraph | undefined,
      set: Set<string>,
      p: string | undefined,
      left: boolean,
    ) =>
      !g ? "unavailable" : !p ? "absent" : !set.has(p) ? "unmatched" : matches(g, p, hunks, left);
    const base = compare(pair.base, old, from, true),
      candidate = compare(pair.candidate, next, to, false);
    const stale =
      [base, candidate].some((x) => x === "unmatched" || x === "mismatch") ||
      (!from && !!pair.base && !!to && old.has(to)) ||
      (!to && !!from && next.has(from));
    return {
      from,
      to,
      base,
      candidate,
      stale,
      binary: item.binary,
      line: hunks[0]?.next || hunks[0]?.old || 1,
      hunks: hunks.length,
    };
  });
}

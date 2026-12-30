import { bounded, check, relative, type Emit, order } from "./model";
import { record } from "../contracts/guards";
export function history(input: string, emit: Emit, allowed: Set<string>) {
  bounded(input);
  const data: unknown = JSON.parse(input);
  check(
    record(data) &&
      data.version === 1 &&
      Array.isArray(data.commits) &&
      data.commits.length &&
      data.commits.length <= 5000,
    "Expected history version 1 with up to 5,000 commits.",
  );
  let bulk = 0,
    unmapped = 0,
    total = 0;
  const churn = new Map<string, { adds: number; deletes: number; count: number }>();
  const pairs = new Map<string, number>();
  const months: string[] = [];
  for (const [index, c] of data.commits.entries()) {
    check(
      record(c) &&
        c.order === index + 1 &&
        typeof c.month === "string" &&
        /^\d{4}-(0[1-9]|1[0-2])$/.test(c.month) &&
        Array.isArray(c.files) &&
        c.files.length,
      "Invalid revision order, month or files.",
    );
    months.push(c.month);
    const seen = new Set<string>(),
      paths: string[] = [];
    const wide = c.files.length > 30;
    if (wide) bulk++;
    for (const f of c.files) {
      check(
        ++total <= 40000 && record(f) && typeof f.path === "string",
        "Invalid or excessive history files.",
      );
      const p = relative(f.path);
      const { additions: a, deletions: d } = f;
      check(
        !seen.has(p) &&
          typeof a === "number" &&
          typeof d === "number" &&
          [a, d].every((n) => Number.isSafeInteger(n) && n >= 0 && n <= 10000000),
        "Duplicate path or invalid history counts.",
      );
      seen.add(p);
      if (wide) continue;
      if (!allowed.has(p)) {
        unmapped++;
        continue;
      }
      const item = churn.get(p) ?? { adds: 0, deletes: 0, count: 0 };
      item.adds += a;
      item.deletes += d;
      item.count++;
      churn.set(p, item);
      paths.push(p);
    }
    paths.sort();
    paths.forEach((p, i) => {
      for (const other of paths.slice(i + 1)) {
        const key = p + "\0" + other;
        pairs.set(key, (pairs.get(key) ?? 0) + 1);
        check(pairs.size <= 80000, "Too many history pairs.");
      }
    });
  }
  months.sort();
  emit({
    section: "Activity",
    revision: "annotation",
    file: "",
    kind: "history",
    title: months[0] + " to " + months[months.length - 1],
    confidence: "inferred",
    detail:
      months.length +
      " commits. " +
      bulk +
      " bulk commits over 30 paths excluded. " +
      unmapped +
      " unmatched paths. Co-change is association only. No ownership, chronology proof or causality.",
  });
  for (const [file, v] of [...churn].sort((a, b) => b[1].count - a[1].count || order(a[0], b[0])))
    emit({
      section: "Activity",
      revision: "annotation",
      file,
      kind: "churn",
      title: v.count + " revisions",
      detail: "Added " + v.adds + " lines, removed " + v.deletes + ". From local history.",
      confidence: "inferred",
    });
  for (const [key, count] of [...pairs]
    .sort((a, b) => b[1] - a[1] || order(a[0], b[0]))
    .slice(0, 100)) {
    const [file, p] = key.split("\0");
    emit({
      section: "Activity",
      revision: "annotation",
      file,
      kind: "co-change",
      title: "Changed together " + count + " times",
      detail: p,
      confidence: "inferred",
    });
  }
  if (pairs.size > 100)
    emit({
      section: "Activity",
      revision: "annotation",
      file: "",
      kind: "limit",
      title: "Top 100 co-changes",
      detail: "Pairs recorded: " + pairs.size,
    });
}

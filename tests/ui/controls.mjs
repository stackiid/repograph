import ts from "typescript";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

// JSX-aware counting excludes generics like useState<Input>() and sample source strings.
const totals = {},
  obsolete = [],
  dialogs = new Set();
function count(name) {
  totals[name] = (totals[name] ?? 0) + 1;
}
for (const dir of ["src/app", "src/features", "src/shared", "src/core"]) {
  for (const file of readdirSync(dir, { recursive: true }).filter((n) => /\.[jt]sx?$/.test(n))) {
    const path = join(dir, file);
    const source = ts.createSourceFile(
      path,
      readFileSync(path, "utf8"),
      ts.ScriptTarget.Latest,
      true,
    );
    const shared = dir === "src/shared";
    function visit(n) {
      if (ts.isCallExpression(n)) {
        if (
          /^(?:(?:window|globalThis)\.)?(?:confirm|alert|prompt)$/.test(
            n.expression.getText(source),
          )
        )
          obsolete.push(path);
        if (n.expression.getText(source) === "ask") {
          count("ask");
          const title = n.arguments[0].getText(source).match(/title:\s*"([^"]+)"/);
          assert(title, path);
          dialogs.add(path);
        }
      }
      if (!shared && (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n))) {
        const name = n.tagName.getText(source);
        if (
          /^(select|option|button|a|input|textarea|form|details|table|progress|dialog)$/.test(name)
        )
          obsolete.push(path + " " + name);
        if (/^[A-Z]/.test(name)) count(name);
      }
      ts.forEachChild(n, visit);
    }
    visit(source);
  }
}
assert.deepEqual(obsolete, []);
const targets = {
  Button: 237,
  IconButton: 14,
  Link: 2,
  Select: 33,
  Choice: 74,
  Checkbox: 14,
  SearchField: 11,
  NumberField: 6,
  Input: 15,
  FileInput: 1,
  TextArea: 5,
  FileDrop: 1,
  Form: 5,
  Dialog: 10,
  Drawer: 1,
  Tabs: 1,
  Progress: 2,
  Table: 1,
  Notification: 63,
  ScrollArea: 9,
  Disclosure: 22,
  ask: 11,
};
for (const [tag, total] of Object.entries(targets)) {
  assert.equal(
    totals[tag],
    total,
    tag + " consumers changed. Reconcile the ledger in docs/ui/INTERACTIONS.md.",
  );
}
assert.equal(totals.Button + totals.IconButton + totals.Drawer + 1, 253);
assert.equal(
  totals.Input + totals.FileInput + totals.NumberField + totals.SearchField + totals.Checkbox - 1,
  46,
);
console.log("PASS shared consumers", JSON.stringify(targets), "confirmation modules", dialogs.size);

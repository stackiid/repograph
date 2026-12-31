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
          const checkTitle = (node) => {
            if (ts.isConditionalExpression(node)) {
              checkTitle(node.whenTrue);
              checkTitle(node.whenFalse);
            } else if (ts.isObjectLiteralExpression(node)) {
              const prop = node.properties.find(
                (p) => ts.isPropertyAssignment(p) && p.name.getText(source) === "title",
              );
              assert(prop, path);
              checkTitle(prop.initializer);
            } else assert(ts.isStringLiteral(node) && node.text.trim(), path);
          };
          checkTitle(n.arguments[0]);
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
  Button: 330,
  CloseButton: 10,
  ViewStrip: 2,
  IconButton: 24,
  Link: 6,
  Select: 38,
  Choice: 86,
  Checkbox: 21,
  SearchField: 14,
  NumberField: 6,
  Input: 20,
  FileInput: 1,
  TextArea: 7,
  FileDrop: 1,
  Form: 5,
  Dialog: 12,
  Drawer: 1,
  Tabs: 2,
  Progress: 2,
  Table: 1,
  Notification: 62,
  ScrollArea: 10,
  Disclosure: 40,
  ask: 14,
};
for (const [tag, total] of Object.entries(targets)) {
  assert.equal(
    totals[tag],
    total,
    tag + " consumers changed. Reconcile the ledger in docs/WORKSPACE.md.",
  );
}
assert.equal(totals.Button + totals.IconButton + totals.CloseButton + totals.Drawer, 365);
assert.equal(
  totals.Input + totals.FileInput + totals.NumberField + totals.SearchField + totals.Checkbox - 1,
  61,
);
console.log("PASS shared consumers", JSON.stringify(targets), "confirmation modules", dialogs.size);

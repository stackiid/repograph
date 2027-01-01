import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

function collectFilesRecursively(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFilesRecursively(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

describe("RepoGraph Brand, Security & Copy Hygiene Gate", () => {
  const projectRoot = process.cwd();
  // Binary payloads have a separate exact-path digest and format gate in tests/ui/check-assets.mjs.
  const srcFiles = collectFilesRecursively(path.join(projectRoot, "src")).filter(
    (f) => !f.endsWith("hygieneAndCompliance.test.ts") && !/\.(?:png|ico|woff2)$/.test(f)
  );
  const docFiles = [
    ...collectFilesRecursively(path.join(projectRoot, "docs")),
    path.join(projectRoot, "README.md"),
    path.join(projectRoot, "CONTRIBUTING.md"),
    path.join(projectRoot, "SECURITY.md"),
    path.join(projectRoot, "CHANGELOG.md"),
    path.join(projectRoot, "GOVERNANCE.md"),
    ...["LICENCE", "PRIVACY.md", "SUPPORT.md"].map((name) => path.join(projectRoot, name)),
    path.join(projectRoot, "index.html"),
  ].filter((f) => fs.existsSync(f));

  it("contains zero em dashes across all source and documentation files", () => {
    const violations: string[] = [];
    for (const file of [...srcFiles, ...docFiles]) {
      const content = fs.readFileSync(file, "utf-8");
      if (content.includes("\u2014")) {
        violations.push(path.relative(projectRoot, file));
      }
    }
    expect(violations).toEqual([]);
  });

  it("contains zero emojis across all source and documentation files", () => {
    // Matches Extended_Pictographic Unicode emoji characters
    const emojiRegex = /\p{Extended_Pictographic}/u;
    const violations: string[] = [];
    for (const file of [...srcFiles, ...docFiles]) {
      const content = fs.readFileSync(file, "utf-8");
      if (emojiRegex.test(content)) {
        violations.push(path.relative(projectRoot, file));
      }
    }
    expect(violations).toEqual([]);
  });

  it("contains zero forbidden purple/violet/indigo color tokens in UI code and styles", () => {
    const forbiddenPalette = /\b(purple|violet|indigo|lavender|fuchsia)-\d{2,3}\b/i;
    const violations: string[] = [];
    for (const file of srcFiles) {
      const content = fs.readFileSync(file, "utf-8");
      if (forbiddenPalette.test(content)) {
        violations.push(path.relative(projectRoot, file));
      }
    }
    expect(violations).toEqual([]);
  });

  it("never invokes unsafe code execution or unescaped HTML rendering sinks", () => {
    const unsafeSinkRegex = /\b(eval\s*\(|new\s+Function\s*\(|dangerouslySetInnerHTML)\b/;
    const violations: string[] = [];
    for (const file of srcFiles) {
      const content = fs.readFileSync(file, "utf-8");
      if (unsafeSinkRegex.test(content)) {
        violations.push(path.relative(projectRoot, file));
      }
    }
    expect(violations).toEqual([]);
  });
});

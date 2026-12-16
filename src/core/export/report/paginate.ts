import type { Page } from "./printModel";
// Keep a section together. Share spare space between short sections,
// leaving room for wrapping long labels, headers and footers.
export function paginate(sections: Page[]) {
  const sheets: Page[][] = [];
  let left = 0;
  for (const part of sections) {
    const cost = 2 + Math.max(part.rows.length, 1);
    if (cost > left) {
      sheets.push([]);
      left = 8;
    }
    sheets[sheets.length - 1].push(part);
    left -= cost;
  }
  return sheets;
}

const input = document.querySelector<HTMLInputElement>("#lookup")!;
const erase = document.getElementById("erase")!;
const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-scope]"));
const norm = (value: string) => value.toLowerCase().trim();
const groups = Array.from(
  document.querySelectorAll<HTMLElement>(".catalog section"),
  (section) => ({
    section,
    rows: Array.from(section.querySelectorAll<HTMLTableRowElement>("tbody tr"), (row) => {
      const terms = [
        row.querySelector("th span")!.firstChild!.textContent!,
        ...row.children[1].textContent!.split(" · "),
      ];
      const token = row.querySelector("code")?.textContent;
      if (token) terms.push(token, token.slice(5), row.querySelector("b")?.textContent || "");
      const keys = terms.filter((term) => term && term !== ".C" && term !== ".H").map(norm);
      return { row, keys, text: [...keys, row.children[2].textContent].join(" ").toLowerCase() };
    }),
  }),
);
let scope = "all";
function update() {
  const original = input.value.trim();
  const upper = original === ".H" || original === ".C";
  const query = upper ? "lang:cpp" : norm(original);
  const exact =
    query &&
    groups.some(
      (g) =>
        (scope === "all" || scope === g.section.id) && g.rows.some((r) => r.keys.includes(query)),
    );
  const suffix = !exact && query.includes(".") ? query.slice(query.lastIndexOf(".")) : "";
  let count = 0;
  for (const { section, rows } of groups) {
    let shown = 0;
    for (const { row, keys, text } of rows) {
      const match = exact
        ? keys.includes(query)
        : query.startsWith(".")
          ? keys.some((k) => k.startsWith(query))
          : text.includes(query) || (!!suffix && keys.includes(suffix));
      row.hidden = !(match && (scope === "all" || scope === section.id));
      if (!row.hidden) shown++;
    }
    section.hidden = !shown;
    section.querySelector("h2 small")!.textContent = String(shown);
    count += shown;
  }
  erase.hidden = !input.value;
  tabs.forEach((tab) => tab.setAttribute("aria-pressed", String(tab.dataset.scope === scope)));
  document.getElementById("no-match")!.hidden = !!count;
  document.getElementById("matches")!.textContent = count + (count === 1 ? " entry" : " entries");
}
function clearQuery() {
  input.value = "";
  update();
  input.focus();
}
input.addEventListener("input", update);
input.addEventListener("keydown", (e) => {
  if (e.key === "Escape") clearQuery();
});
erase.addEventListener("click", clearQuery);
tabs.forEach((tab) =>
  tab.addEventListener("click", () => {
    scope = tab.dataset.scope!;
    update();
  }),
);
document.getElementById("reset")!.addEventListener("click", () => {
  scope = "all";
  clearQuery();
});
document.getElementById("catalog-search")!.hidden = false;
window.addEventListener("pageshow", update);
update();
export {};

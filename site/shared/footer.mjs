import { brand } from "./header.mjs";
import { identity } from "../settings.mjs";
import { icon } from "./icons.mjs";
export function footer(link) {
  const groups = [
    [
      "Explore",
      [
        ["home", "Home"],
        ["guide", "Guide"],
        ["coverage", "Coverage"],
        ["how-it-works", "How it works"],
        ["import", "Import a project"],
      ],
    ],
    [
      "Project",
      [
        ["story", "Origin story"],
        ["about", "About Ubaid"],
        ["contact", "Contact"],
      ],
    ],
    [
      "Policies",
      [
        ["privacy", "Privacy"],
        ["terms", "Terms and conditions"],
        ["permissions", "Permissions"],
      ],
    ],
  ];
  return `<footer><div class="wrap footgrid">
   <div class="signature">${brand}<p>Built by <a href="${link("about")}">Ubaid Ahmad</a></p>
    <a class="external" href="${identity.repository}" rel="noreferrer">View source ${icon("ArrowUpRightFromSquare")}</a><p class="reuse">Source-available. <a href="${link("permissions")}">Written permission required for reuse.</a></p></div>
    ${groups.map(([title, items]) => `<nav aria-label="${title}"><strong>${title}</strong>${items.map(([dest, name]) => `<a href="${link(dest)}">${name}</a>`).join("")}</nav>`).join("")}
 </div></footer>`;
}

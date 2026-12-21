import * as icons from "@fortawesome/free-solid-svg-icons";
import { readFileSync } from "node:fs";
export const mark = readFileSync("src/shared/brand/assets/master.svg", "utf8").replace(
  "<svg ",
  '<svg aria-hidden="true" width="34" height="34" ',
);
export function icon(name) {
  if (name === "Map")
    return readFileSync("src/shared/brand/assets/account_tree.svg", "utf8").replace(
      "<svg ",
      '<svg class="icon" aria-hidden="true" ',
    );
  const data = icons["fa" + name];
  if (!data) throw Error("Unknown icon " + name);
  const [w, h, , , path] = data.icon;
  return `<svg class="icon" aria-hidden="true" focusable="false" viewBox="0 0 ${w} ${h}" fill="currentColor"><path d="${path}"/></svg>`;
}

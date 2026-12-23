import { readFileSync } from "node:fs";
export const loaderCSS = readFileSync("src/shared/ui/feedback/loader.css", "utf8");
export const loader =
  '<span class="node-loader node-loader-large" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';

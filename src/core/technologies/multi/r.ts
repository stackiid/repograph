import { mask, type Reader } from "./source";
import { eachLine, type MetadataReader } from "./declarations";
const plots =
  /^(?:ggplot|aes|theme|labs|ggsave|facet_wrap|facet_grid|coord_flip|geom_\w+|scale_\w+|theme_\w+)$/;
const transforms =
  /^(?:filter|select|mutate|summari[sz]e|arrange|group_by|ungroup|across|n|rename|count|left_join|inner_join|distinct|slice|bind_rows|case_when|pull)$/;
export const r: Reader = ({ code, literal, state, emit }) => {
  for (const m of code.matchAll(
    /\b(library|require|requireNamespace)\s*\(\s*(?:package\s*=\s*)?("|[\w.]+)/g,
  )) {
    const at = m.index + m[0].length - m[2].length;
    const dep = m[2] === '"' ? literal(at) : m[2];
    if (dep === "ggplot2" || dep === "dplyr") {
      emit(dep, at, "import");
      if (m[1] !== "requireNamespace") state.set(dep, "loaded");
    }
  }
  for (const m of code.matchAll(/\b([\w.]+)\s*:::?\s*(\w+)/g)) {
    const id = m[1],
      name = m[2];
    if (id === "ggplot2" || id === "dplyr") {
      emit(id, m.index, "import");
      if ((id === "ggplot2" ? plots : transforms).test(name)) {
        const call = /^\s*\(/.test(code.slice(m.index + m[0].length, m.index + m[0].length + 40));
        emit(id, m.index + m[0].lastIndexOf(name), call ? "call" : "member");
      }
    }
    code = code.slice(0, m.index) + mask(m[0]) + code.slice(m.index + m[0].length);
  }
  for (const m of code.matchAll(/\b(\w+)\s*(<-|=(?!=)|\()/g)) {
    const name = m[1];
    if (m[2] !== "(") {
      state.set("shadow:" + name, "1");
      continue;
    }
    const id = plots.test(name) ? "ggplot2" : transforms.test(name) ? "dplyr" : "";
    if (id && state.has(id) && !state.has("shadow:" + name)) emit(id, m.index, "call");
  }
};
export const description: MetadataReader = (_, text, add) => {
  let section = "";
  eachLine(text, (line, at) => {
    if (/^\S/.test(line) || !line.trim())
      section = /^(Depends|Imports|Suggests|LinkingTo):/.exec(line)?.[1] ?? "";
    if (!section) return;
    for (const m of line.matchAll(/(?:^|[:,])\s*(ggplot2|dplyr)(?=\s|,|\(|$)(?:\s*\(([^)]+)\))?/g))
      add(
        m[1],
        at + m.index + m[0].indexOf(m[1]),
        m[2],
        section === "Suggests" ? "optional" : "manifest",
      );
  });
};

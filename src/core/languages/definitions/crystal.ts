import type { Profile } from "../profile";
export const crystalProfile: Profile = {
  id: "crystal",
  name: "Crystal",
  badge: "CR",
  extensions: [".cr"],
  notes:
    "Literal local requires, class and module declarations, methods and macros. Glob imports and shard configuration are not expanded.",
  rules: () => ({
    comments: ["#"],
    keywords:
      "require class module struct enum def private protected alias include extend macro abstract end do if else elsif unless return nil true false yield getter setter property",
    scan({ code, link, literal, define }) {
      const m = /^\s*require\s+/.exec(code);
      if (m) {
        const v = literal(m[0].length);
        if (!v || /[*?]|#\{/.test(v)) link("<computed require>", "dynamic", m[0].length);
        else link(v, v.startsWith(".") ? "path" : "library", m[0].length);
      }
      const d =
        /^\s*(?:(?:private|protected|abstract)\s+)*(class|struct|module|enum|alias|def|macro)\s+(?:self\.)?([\w:]+[?!]?)/.exec(
          code,
        );
      if (d)
        define(
          d[2],
          /def|macro/.test(d[1]) ? "function" : d[1] === "class" ? "class" : "type",
          d[0].length - d[2].length,
        );
    },
  }),
};

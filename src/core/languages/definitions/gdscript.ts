import type { Profile } from "../profile";
export const gdscriptProfile: Profile = {
  id: "gdscript",
  name: "GDScript",
  badge: "GD",
  extensions: [".gd"],
  notes: "Script inheritance, load and preload. res:// is relative to the enclosing Godot project.",
  rules: () => ({
    comments: ["#"],
    blocks: [['"""', '"""']],
    keywords:
      "class_name extends class func var const preload load signal return await if else elif in as is static self true null false",
    scan({ code, link, literal, define }) {
      for (const m of code.matchAll(/\b(?:extends\s+|(?:preload|load)\s*\(\s*)("|[\w.]+)/g)) {
        const v = m[1] === '"' ? literal(m.index! + m[0].indexOf('"')) : m[1];
        if (m[1] !== '"') link(v, m[0].startsWith("extends") ? "implicit" : "dynamic", m.index);
        else if (v)
          link(v.replace(/^res:\/\//, ""), v.startsWith("res://") ? "root" : "path", m.index);
      }
      for (const m of code.matchAll(/\b(func|class_name|class|signal|var|const)\s+(\w+)/g))
        define(
          m[2],
          m[1] === "func" ? "function" : m[1].startsWith("class") ? "class" : "variable",
        );
    },
  }),
};

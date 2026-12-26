import type { Profile } from "../profile";
export const assemblyProfile: Profile = {
  id: "assembly",
  name: "Assembly",
  badge: "ASM",
  extensions: [".asm", ".s", ".inc", ".nasm", ".a51"],
  notes: "Common assembler include, label and call forms. CPU and macro dialects vary.",
  rules: () => ({
    comments: [";", "//"],
    keywords:
      "include section segment proc endp bits global extern define mov jmp int call add sub ret cmp xor push pop db dw equ align text data macro",
    scan({ code, literal, define, link }) {
      const m = /^\s*[%.#]?include\s+("|[^\s;]+)/i.exec(code);
      if (m) link(m[1] === '"' ? literal(m[0].indexOf('"')) : m[1], "path", m.index);
      const d = /^\s*([\w.$?]+)\s*(?::|\s+(?:proc|equ)\b)/i.exec(code);
      if (d) define(d[1], "function");
      const ref = /^\s*(?:call|bl|jal)\s+([\w.]+)/i.exec(code);
      if (ref) link(ref[1], "implicit", ref.index);
    },
  }),
};

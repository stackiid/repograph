import type { Profile } from "../profile";
export const cobolProfile: Profile = {
  id: "cobol",
  name: "COBOL",
  badge: "CBL",
  extensions: [".cob", ".cbl", ".cpy", ".cobol", ".copy"],
  notes:
    "Program IDs, named copybooks, records, paragraphs and literal CALL. Dynamic targets and library search paths are not executed.",
  modulePaths: true,
  rules: () => ({
    comments: ["*>"],
    lineComment: /^[ \d]{6}[*\/]/,
    insensitive: true,
    keywords:
      "identification division program-id data working-storage section procedure display perform call stop run copy replacing end-call if then else move to using pic value end",
    scan({ code, define, link, literal, namespace }) {
      const text = code.replace(/^\d{6} /, "       ");
      const program = /\bprogram-id\.\s*([\w-]+|")/i.exec(text);
      if (program) {
        const id =
          program[1] === '"' ? literal(program.index + program[0].indexOf('"')) : program[1];
        if (id) {
          namespace(id);
          define(id, "function", program.index + program[0].lastIndexOf(program[1]));
        }
      }
      for (const m of text.matchAll(/\b(copy|call)\s+("|[\w-]+)/gi)) {
        const val = m[2] === '"' ? literal(m.index! + m[0].indexOf('"')) : m[2];
        link(
          val,
          /^call$/i.test(m[1]) && m[2] !== '"' ? "dynamic" : /[./\\]/.test(val) ? "path" : "unit",
          m.index,
        );
      }
      const field = /^\s*\d\d\s+([\w-]+)/.exec(text);
      if (field) define(field[1], "variable");
      const para = /^\s*([a-z][a-z0-9-]*)\s*\.\s*$/i.exec(text);
      if (para && !/^(?:exit|end-if|goback|end-call)$/i.test(para[1])) define(para[1], "function");
    },
  }),
};

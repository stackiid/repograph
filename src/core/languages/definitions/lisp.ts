import type { Profile } from "../profile";
export const lispProfile: Profile = {
  id: "lisp",
  name: "Lisp",
  badge: "LSP",
  extensions: [".lisp", ".lsp", ".cl", ".asd", ".el", ".scm", ".ss"],
  notes:
    "Common Lisp forms and basic Scheme and Emacs Lisp syntax. Reader macros and system definitions are not executed.",
  rules: () => ({
    comments: [";"],
    blocks: [["#|", "|#"]],
    quotes: '"',
    insensitive: true,
    keywords:
      "defun defmacro defvar defparameter let lambda defclass define defpackage load require provide defmethod cond loop if when unless in-package setf progn format quote list car cdr",
    scan({ code, link, define, literal }) {
      for (const m of code.matchAll(
        /\((defun|defmacro|defvar|defparameter|defclass|defmethod|define|defpackage|provide)\s+['(:#]*([\w+*?!-]+)/gi,
      ))
        define(m[2], /^(defun|defmacro|defmethod|define)$/i.test(m[1]) ? "function" : "type");
      for (const m of code.matchAll(/\((load|require|load-file)\s+(?:"|[':#]*([\w./-]+))/gi)) {
        const v = m[2] || literal(m.index! + m[0].indexOf('"'));
        link(v, /require/i.test(m[1]) ? "module" : m[2] ? "dynamic" : "path", m.index);
      }
    },
  }),
};

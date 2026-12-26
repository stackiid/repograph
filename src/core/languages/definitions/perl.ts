import type { Profile } from "../profile";
export const perlProfile: Profile = {
  id: "perl",
  name: "Perl",
  badge: "PL",
  extensions: [".pl", ".pm", ".perl", ".t", ".psgi"],
  notes:
    "Package files in the script directory and local lib roots. Dynamic @INC modifications are ignored.",
  rules: () => ({
    comments: ["#"],
    keywords:
      "use require package my our sub print say if else elsif foreach while return shift bless strict warnings undef local",
    scan({ code, link, define, literal, namespace }) {
      for (const d of code.matchAll(/\b(package|sub)\s+([\w:]+)/g)) {
        if (d[1] === "package") namespace(d[2]);
        define(d[2], d[1] === "package" ? "class" : "function");
      }
      for (const m of code.matchAll(/\b(use|require)\s+("|[\w:]+)/g)) {
        const name = m[2];
        if (name === '"') link(literal(m.index! + m[0].indexOf('"')), "path", m.index);
        else if (!/^(?:strict|warnings|lib|feature|constant|utf8|v?\d+)/.test(name))
          link(name.replace(/::/g, "/") + ".pm", "library", m.index);
      }
    },
  }),
};

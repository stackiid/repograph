import type { Profile } from "../profile";
export const rubyProfile: Profile = {
  id: "ruby",
  name: "Ruby",
  badge: "RB",
  extensions: [".rb", ".rbw", ".rake", ".gemspec", ".ru"],
  notes:
    "Literal require_relative, require and load. Rails autoloading is outside static resolution.",
  rules: () => ({
    comments: ["#"],
    blocks: [["=begin", "=end"]],
    keywords:
      "require_relative require load class module def self private protected end do if return yield else true false puts new attr_reader nil unless",
    scan({ code, literal, define, link }) {
      for (const m of code.matchAll(/\b(require_relative|require|load)\b\s*\(?\s*("?)/g)) {
        const v = m[2] ? literal(m.index! + m[0].indexOf('"')) : "";
        link(
          v || "computed file",
          !v || v.includes("#{") ? "dynamic" : m[1] === "require" ? "library" : "path",
          m.index,
        );
      }
      for (const m of code.matchAll(/\b(class|module|def)\s+(?:self\.)?([\w:!?=]+)/g))
        define(m[2], m[1] === "def" ? "function" : "class");
    },
  }),
};

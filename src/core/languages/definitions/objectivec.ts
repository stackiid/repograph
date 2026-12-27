import type { Profile } from "../profile";
export const objectivecProfile: Profile = {
  id: "objectivec",
  name: "Objective-C",
  badge: "OC",
  extensions: [".mm"],
  notes:
    "Local #import and #include paths, interfaces, implementations and method names. Framework headers may be external.",
  claims: {
    ".m": /^\s*(?:@(?:interface|implementation|protocol|class|autoreleasepool|import)\b|#\s*(?:import|include)\b)|\bNS(?:String|Object|Log)\b/m,
    ".h": /^\s*(?:@(?:interface|protocol|class|property|import)\b|#\s*import\b)/m,
  },
  rules: () => ({
    comments: ["//"],
    blocks: [["/*", "*/"]],
    keywords:
      "import include interface implementation class end protocol property synthesize nonatomic strong weak readonly void self id return instancetype if else",
    scan({ code, define, link, literal }) {
      const directive = /^\s*#\s*(?:import|include)\s*(?:"|<([^>]+)>)/.exec(code);
      if (directive)
        link(
          directive[1] || literal(directive[0].indexOf('"')),
          directive[1] ? "library" : "path",
          directive.index,
        );
      else if (/^\s*#\s*(?:import|include)\b/.test(code)) link("computed header", "dynamic");
      for (const m of code.matchAll(/@(interface|implementation|protocol)\s+(\w+)/g))
        define(
          m[2],
          m[1] === "protocol" ? "interface" : "class",
          m.index! + m[0].lastIndexOf(m[2]),
        );
      const method = /^\s*[-+]\s*\([^)]+\)\s*(\w+)/.exec(code);
      if (method) define(method[1], "method", method[0].lastIndexOf(method[1]));
    },
  }),
};

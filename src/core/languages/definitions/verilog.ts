import type { Profile } from "../profile";
export const verilogProfile: Profile = {
  id: "verilog",
  name: "Verilog",
  badge: "VLG",
  extensions: [".vh", ".sv", ".svh"],
  notes:
    "Verilog modules, literal includes and named instantiations. Common SystemVerilog suffixes share this analyzer. Conditional compilation and macro substitution can affect links.",
  claims: {
    ".v": /^\s*(?:module\s+\w+\s*(?:\(|#|;)|endmodule\b|\x60(?:timescale|include|define|ifdef)\b|(?:input|output)\s+(?:reg|wire)\s+)/m,
  },
  rules: () => ({
    comments: ["//"],
    blocks: [["/*", "*/"]],
    quotes: '"',
    keywords:
      "module endmodule input output inout reg wire logic assign always initial begin end if else case endcase posedge negedge parameter localparam generate endgenerate function endfunction task endtask include define package endpackage import",
    scan({ code, link, define, literal }) {
      const inc = /^\s*\x60include\s+/.exec(code);
      if (inc) {
        const target = literal(inc[0].length);
        link(target || "<macro include>", target ? "path" : "dynamic", inc[0].length);
      }
      const decl =
        /^\s*(module|interface|package|primitive|function|task|\x60define)\s+(?:(?:automatic|static|integer|void|logic|wire)\s+)*(\w+)/.exec(
          code,
        );
      if (decl)
        define(
          decl[2],
          /function|task/.test(decl[1]) ? "function" : "type",
          decl[0].length - decl[2].length,
        );
      for (const m of code.matchAll(
        /(?:^|;)\s*(\w+)\s+(?:#\s*\((?:[^()]|\([^()]*\))*\)\s*)?\w+\s*\(/g,
      )) {
        if (
          !/^(module|if|else|begin|always|function|task|input|output|wire|reg|interface|assign|return)$/.test(
            m[1],
          )
        )
          link(m[1], "implicit", m.index! + m[0].indexOf(m[1]));
      }
      const pkg = /^\s*import\s+(\w+)::/.exec(code);
      if (pkg) link(pkg[1], "module", code.indexOf(pkg[1]));
    },
  }),
};

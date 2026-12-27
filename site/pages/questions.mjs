import { icon } from "../shared/icons.mjs";
const answers = [
  [
    "Which languages and file types can I explore?",
    "JavaScript, SQL, Python, Bash and Shell, TypeScript, Java, C#, PowerShell, C++, C, Rust, PHP, Go, Kotlin, Lua, Assembly, Swift, Ruby, Dart, R, Nix, GDScript, Visual Basic .NET, VBA, Groovy, Perl, MATLAB, Zig, Lisp, Elixir, Objective-C, Haskell, Scala, Delphi, Fortran, Erlang, Julia, Clojure, Gleam, Ada, F#, OCaml, COBOL, Prolog, Solidity, Mojo, Odin, Elm, D, Nim, Crystal, Haxe, V, Tcl, AWK, ABAP, Apex, SAS, Verilog, VHDL, CoffeeScript, ReScript, PureScript, Racket, Raku, Standard ML, Starlark, CMake, GLSL and HLSL. Source Preview also highlights HTML, CSS, JSON and Markdown. A file can appear in the tree even when the analyzer cannot trace its dependencies.",
  ],
  [
    "Can I explore a private repository?",
    "Yes. Download your project as a ZIP and open it locally. The GitHub option works for public repositories only. Never enter a token or password.",
  ],
  [
    "Does my code leave this browser?",
    "Local ZIPs and snapshots are analyzed in your browser. Choosing a public GitHub import makes requests to GitHub. Strict Local-Only Mode disables this option.",
  ],
  [
    "Can I return to a map or share it?",
    "Choose Save for a local browser copy. Use Export to share a diagram or a portable snapshot. Source is left out by default. Review filenames and other project details before sharing.",
  ],
  [
    "Why are some connections missing?",
    "Static analysis can miss paths built at runtime. Open Diagnostics to check unresolved imports, excluded files and parser limits. Follow the source before making changes.",
  ],
];
export function questions(link) {
  return (
    `<section class="wrap answers" aria-labelledby="answer-title"><div>
 <span class="kicker">Common questions</span><h2 id="answer-title">What you can map</h2>
 <p>Explore 70 programming languages in one project. Trace a Python script from a shell command, follow a C++ include or see which SQL view reads a table. JSX and TSX are included.</p>
 <p>Open a ZIP for local analysis. RepoGraph only saves a copy when you choose Save.</p>
 <a class="quiet" href="` +
    link("privacy") +
    `">` +
    icon("ShieldHalved") +
    ` How your data is handled</a></div>
 <div>` +
    answers
      .map(
        ([q, a]) =>
          `<details><summary>` + q + icon("ChevronDown") + `</summary><p>` + a + `</p></details>`,
      )
      .join("") +
    `</div></section>`
  );
}

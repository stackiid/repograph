import { targetSources } from "../buildSources";
import type { Profile } from "../profile";
export const cmakeProfile: Profile = {
  id: "cmake",
  name: "CMake",
  badge: "CMK",
  extensions: [".cmake"],
  notes:
    "CMakeLists.txt, local includes, subdirectories, literal target sources, macros and functions. Generated arguments and custom module paths may stay unresolved.",
  filenames: ["CMakeLists.txt"],
  rules: () => ({
    comments: ["#"],
    blocks: [
      ["#[[", "]]"],
      ["#[=[", "]=]"],
    ],
    quotes: '"',
    insensitive: true,
    keywords:
      "project include add_subdirectory function endfunction macro endmacro add_library add_executable find_package target_link_libraries set if else endif foreach endforeach message option cmake_minimum_required",
    scan(ctx) {
      targetSources(ctx);
      const { code, link, define, literal, state } = ctx;
      const head =
        /^\s*(include|add_subdirectory|function|macro|project|add_library|add_executable|set|find_package)\s*\(\s*/i.exec(
          code,
        );
      const cmd = head?.[1].toLowerCase() ?? state.get("first");
      if (!cmd) return;
      const at = head ? head[0].length : code.search(/\S/);
      if (at === code.length) {
        state.set("first", cmd);
        return;
      }
      state.delete("first");
      const quoted = code[at] === '"';
      const raw = quoted ? literal(at) : (/^[^\s;)]+/.exec(code.slice(at))?.[0] ?? "");
      if (!raw) return;
      const value = raw.replace(/^\$\{CMAKE_CURRENT_(?:LIST|SOURCE)_DIR\}\//, "");
      if (cmd === "include" || cmd === "add_subdirectory") {
        if (/[$\\]/.test(value)) link("<computed cmake path>", "dynamic", at);
        else if (cmd === "add_subdirectory")
          link(value.replace(/\/$/, "") + "/CMakeLists.txt", "path", at);
        else link(value, /[/\\]|\.cmake$/i.test(value) ? "path" : "library", at);
      } else if (cmd === "find_package") link(value, "external", at);
      else if (!value.includes("$"))
        define(
          value,
          /function|macro/.test(cmd) ? "function" : cmd === "set" ? "variable" : "type",
          at + Number(quoted),
        );
    },
  }),
};

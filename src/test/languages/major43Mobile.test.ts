import { it, expect } from "vitest";
import { project } from "./project";
import { inventory } from "../../core/technologies/inventory";
it("separates scoped Dart aliases and path dependencies, quoted local headers and hidden R names", async () => {
  const g = await project({
    "a/pubspec.yaml":
      "name: app\ndependencies:\n  riverpod: ^2.4.0\n  flutter:\n    path: ../local",
    "a/lib/state.dart":
      "import 'package:riverpod/riverpod.dart' as river;\nimport 'package:flutter/widgets.dart';\nfinal v = river.Provider((ref)=>42); runApp();",
    "b/main.c": '#include "SDL.h"\nint main(){ SDL_Init(0); }',
    "b/SDL.h": "void SDL_Init(int x);",
    "b/App.swift": "// import SwiftUI\nstruct Surface: View {}",
    "demo.R":
      "library(dplyr)\nfilter <- function(x) x\nfilter(a)\nstats::filter(x)\nggplot2::ggplot(x)",
  });
  expect(
    inventory(g.nodes)
      .map((t) => t.profile.id)
      .sort(),
  ).toEqual(["dplyr", "ggplot2", "riverpod"]);
  const f = g.nodes.find((t) => t.path === "demo.R")!.technologies!;
  expect(f.filter((t) => t.rule === "call").map((t) => t.line)).toEqual([5]);
  expect(g.nodes.find((t) => t.name === "state.dart")!.technologies?.[0].alias).toBe("river");
});
it("keeps metadata and evidence attached to their ecosystem", async () => {
  const g = await project({
    "viz/DESCRIPTION": "Description: dplyr\nImports: ggplot2 (>= 3.1),\n  dplyr (>= 1.0)",
    "viz/CMakeLists.txt": "# find_package(SDL2)\nfind_package(Boost 1.70)\nfind_package(Qt6)",
    "viz/app.R": "requireNamespace('ggplot2')\nfilter(x)",
    "viz/Card.swift": "import SwiftUI\nstruct Card: View {}",
  });
  expect(g.nodes.find((n) => n.name === "DESCRIPTION")?.technologies?.map((a) => a.line)).toEqual([
    2, 3,
  ]);
  expect(inventory(g.nodes).find((g) => g.profile.id === "swiftui")?.scope).toBe("");
  expect(g.nodes.find((n) => n.name === "CMakeLists.txt")?.technologies?.map((a) => a.id)).toEqual([
    "boost",
    "qt",
  ]);
});

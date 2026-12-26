import { cFamily } from "../cFamily";
import type { Profile } from "../profile";
export const cProfile: Profile = {
  id: "c",
  name: "C",
  badge: "C",
  extensions: [".c", ".h"],
  notes: "Quoted and local includes, function declarations and types. Macros are not evaluated.",
  rules: cFamily,
};

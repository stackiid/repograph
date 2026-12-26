import { cFamily } from "../cFamily";
import type { Profile } from "../profile";
export const cppProfile: Profile = {
  id: "cpp",
  name: "C++",
  badge: "C++",
  extensions: [".cpp", ".cxx", ".cc", ".hpp", ".hxx", ".hh", ".ipp", ".tpp", ".c++", ".h++"],
  notes:
    "Local include paths, type and function declarations. Build flags and preprocessor branches are unknown.",
  rules: cFamily,
};

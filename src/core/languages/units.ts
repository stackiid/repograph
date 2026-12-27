import type { FileNode } from "../contracts/types";
import { languageProfile, rulesFor } from "./catalog";

// Repeated declarations from different files are ambiguous. Keep one path or a
// sentinel instead of allocating a collection of owners for every lookup key.
type Ownership = Map<string, string | null>;
function record(index: Ownership, key: string, path: string) {
  if (!index.has(key)) index.set(key, path);
  else if (index.get(key) !== path) index.set(key, null);
}
function normalized(file: FileNode, name: string) {
  const profile = languageProfile(file.language);
  if (rulesFor(file.language)?.insensitive || profile?.moduleCase === "lower")
    name = name.toLowerCase();
  if (profile?.moduleCase === "capitalize") name = name.charAt(0).toUpperCase() + name.slice(1);
  return file.language + "\0" + name;
}
export function unitIndex() {
  const declared: Ownership = new Map(),
    stems: Ownership = new Map(),
    specifications: Ownership = new Map();
  return {
    add(file: FileNode, namespace?: string) {
      const profile = languageProfile(file.language);
      if (!profile?.modulePaths) return;
      const name = file.name.slice(0, file.name.length - file.extension.length);
      if ([".ads", ".mli", ".fsi", ".di", ".resi"].includes(file.extension))
        record(specifications, normalized(file, namespace || name), file.id);
      if (namespace) record(declared, normalized(file, namespace), file.id);
      record(stems, normalized(file, name), file.id);
      if (file.directory !== ".")
        record(stems, normalized(file, file.directory + "/" + name), file.id);
    },
    resolve(file: FileNode, spec: string) {
      const k = normalized(file, spec);
      if (specifications.has(k)) return specifications.get(k);
      if (declared.has(k)) return declared.get(k);
      if (file.directory !== ".") {
        const components = file.directory.split("/");
        do {
          const local = normalized(file, components.join("/") + "/" + spec);
          if (stems.has(local)) return stems.get(local);
          components.pop();
        } while (components.length && spec.includes("/"));
      }
      return stems.get(k);
    },
  };
}

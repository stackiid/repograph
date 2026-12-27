import { profiles } from "../../core/languages/catalog";
// Special names and C++ header signatures handled by catalog.detect.
const special: Record<string, string[]> = {
  groovy: ["Jenkinsfile"],
  ruby: ["Gemfile", "Rakefile", "Vagrantfile", "Podfile"],
  shell: [".bashrc", ".bash_profile", ".bash_login", ".zshrc", ".profile", "bashrc"],
};
const entries = profiles.map((p) => {
  const ext = [
    ...p.extensions,
    ...(p.id === "cpp" ? [".h", ".C", ".H"] : []),
    ...Object.keys(p.claims ?? {}),
    ...(p.id === "javascript" ? [".jsx"] : p.id === "typescript" ? [".tsx"] : []),
  ];
  const names = [...new Set([...(p.filenames ?? []), ...(special[p.id] ?? [])])];
  return { p, ext, names, keys: [p.name, p.id, p.badge, ...names].map((k) => k.toLowerCase()) };
});
export function findFormats(value: string) {
  const term = value.trim().toLowerCase();
  if (!term) return entries;
  if (value.trim() === ".H" || value.trim() === ".C")
    return entries.filter((entry) => entry.p.id === "cpp");
  const exact = entries.filter((entry) => entry.keys.includes(term));
  if (exact.length) return exact;
  if (term.startsWith(".")) return entries.filter((entry) => entry.ext.includes(term));
  return entries.filter(
    (entry) =>
      entry.keys.some((key) => key.includes(term)) ||
      entry.ext.some((extension) => extension.includes(term)),
  );
}

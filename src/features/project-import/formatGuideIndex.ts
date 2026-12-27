import { profiles } from "@/core/languages/catalog";
const entries = profiles.map((p) => {
  const ext = [
    ...p.extensions,
    ...Object.keys(p.claims ?? {}),
    ...(p.id === "javascript" ? [".jsx"] : p.id === "typescript" ? [".tsx"] : []),
  ];
  const names = [...(p.filenames ?? [])];
  return { p, ext, names, keys: [p.name, p.id, p.badge, ...names].map((k) => k.toLowerCase()) };
});
export function findFormats(value: string) {
  const term = value.trim().toLowerCase();
  if (!term) return entries;
  if (term.startsWith(".")) return entries.filter((entry) => entry.ext.includes(term));
  const exact = entries.filter((entry) => entry.keys.includes(term));
  if (exact.length) return exact;
  return entries.filter(
    (entry) =>
      entry.keys.some((key) => key.includes(term)) ||
      entry.ext.some((extension) => extension.includes(term)),
  );
}

import multiData from "./multi.json";
import jsData from "./javascript.json";
import python from "./python.json";

export interface TechnologyProfile {
  ecosystem: string;
  order?: number;
  id: string;
  name: string;
  mark: string;
  kind: "framework" | "library";
  distributions: string[];
  modules: string[];
  hint: string;
}
function profiles(
  rows: typeof python,
  ecosystem: TechnologyProfile["ecosystem"],
): TechnologyProfile[] {
  return rows.map((row) => {
    if (row.kind !== "framework" && row.kind !== "library")
      throw new Error("Invalid technology kind");
    return { ...row, kind: row.kind, ecosystem };
  });
}
export const javascript = profiles(jsData, "JavaScript");
export const pythonProfiles = profiles(python, "Python");
export const multiProfiles = multiData.flatMap((row) => profiles([row], row.ecosystem));
export const technologies = [...pythonProfiles, ...javascript, ...multiProfiles];
export function packageKey(value: string) {
  return value.toLowerCase().replace(/[-_.]+/g, "-");
}
const index = (values: (t: TechnologyProfile) => string[]) => {
  const result = new Map<string, TechnologyProfile>();
  for (const row of technologies)
    for (const key of values(row)) {
      if (result.has(key)) throw new Error("Duplicate technology identifier " + key);
      result.set(key, row);
    }
  return result;
};
export const byId = index((t) => [t.id]);
export const byModule = index((t) => (t.ecosystem === "Python" ? t.modules : []));
export const byDistribution = index((t) =>
  t.ecosystem === "Python" ? t.distributions.map(packageKey) : [],
);
export function technologyByName(raw: string) {
  const k = packageKey(raw);
  return (
    byId.get(k) ??
    byDistribution.get(k) ??
    technologies.find(
      (t) =>
        t.name.toLowerCase() === raw.toLowerCase() ||
        [...t.modules, ...t.distributions].some((m) => m.toLowerCase() === raw.toLowerCase()),
    )
  );
}

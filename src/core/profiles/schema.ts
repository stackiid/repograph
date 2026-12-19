import { count, flag, fields, list, text, record } from "../contracts/guards";
import { rejectDuplicateKeys } from "../contracts/jsonKeys";
import { patterns } from "../security/patterns";
import { validExclusions } from "../security/exclusions";
export const families = patterns.map((p) => p.name);
export interface Profile {
  version: 2;
  name: string;
  folder: string;
  maxJsx: number;
  maxFanOut: number;
  maxLines: number;
  maxBranches: number;
  cycles: boolean;
  rules: string[];
}
export const freshProfile = (): Profile => ({
  version: 2,
  name: "",
  folder: "",
  maxJsx: 12,
  maxFanOut: 10,
  maxLines: 400,
  maxBranches: 15,
  cycles: true,
  rules: [...families],
});
const limit = (v: unknown): v is number => count(v) && v <= 100000;
const shape = fields<Profile>({
  version: (v): v is 2 => v === 2,
  name: (v): v is string =>
    text(v) && !!v && v === v.trim() && v.length <= 64 && !/[\u0000-\u001f\u007f]/.test(v),
  folder: (v): v is string => text(v) && (!v || (v.endsWith("/") && validExclusions([v]))),
  maxJsx: limit,
  maxFanOut: limit,
  maxLines: limit,
  maxBranches: limit,
  cycles: flag,
  rules: list((v): v is string => text(v) && families.some((n) => n === v), families.length),
});
export function readProfile(raw: unknown): Profile {
  if (record(raw) && raw.version === 1)
    raw = { folder: "", cycles: true, rules: [...families], ...raw, version: 2 };
  if (!shape(raw) || new Set(raw.rules).size !== raw.rules.length)
    throw Error("Invalid profile. Check version, name, folder, thresholds and scanner rules.");
  return { ...freshProfile(), ...raw, rules: families.filter((rule) => raw.rules.includes(rule)) };
}
export const profileBytes = 16384;
export function importProfile(content: string) {
  if (new Blob([content]).size > profileBytes) throw Error("Profile exceeds 16 KiB.");
  let raw: unknown;
  try {
    raw = JSON.parse(content);
    rejectDuplicateKeys(content);
  } catch {
    throw Error("Use valid profile JSON with unique keys.");
  }
  return readProfile(raw);
}
export function exportProfile(profile: Profile) {
  return JSON.stringify(readProfile(profile), null, 2);
}

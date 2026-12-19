import { readProfile, type Profile } from "./schema";
import { record, count } from "../contracts/guards";
export const profileKey = "repograph_profiles";
export type Shelf = { revision: number; profiles: Profile[] };
export function loadProfiles(): Shelf {
  const raw = localStorage.getItem(profileKey);
  if (raw === null) return { revision: 0, profiles: [] };
  if (raw.length > 256 * 1024) throw Error("Profile storage is too large.");
  const v: unknown = JSON.parse(raw);
  if (
    !record(v) ||
    v.version !== 1 ||
    !count(v.revision) ||
    !Array.isArray(v.profiles) ||
    v.profiles.length > 24
  )
    throw Error("Invalid profile storage.");
  const profiles = v.profiles.map(readProfile);
  if (new Set(profiles.map((p) => p.name)).size !== profiles.length)
    throw Error("Duplicate profiles.");
  return { revision: v.revision, profiles };
}
export function changeProfile(shelf: Shelf, previous: string, profile?: Profile): Shelf {
  const next = profile && readProfile(profile);
  if (previous && !shelf.profiles.some((p) => p.name === previous))
    throw Error("Profile no longer exists. Reopen Profiles.");
  if (!previous && !next) throw Error("Choose a saved profile.");
  const profiles = shelf.profiles.filter((p) => p.name !== previous);
  if (next) {
    if (profiles.some((p) => p.name === next.name)) throw Error("Choose a unique profile name.");
    if (profiles.length >= 24)
      throw Error("Remove a profile first. This browser holds up to 24 profiles.");
    profiles.unshift(next);
  }
  return { profiles, revision: shelf.revision + 1 };
}
export function saveProfiles(shelf: Shelf, previous: string, profile?: Profile) {
  const next = changeProfile(shelf, previous, profile);
  try {
    if (loadProfiles().revision !== shelf.revision) throw Error();
    localStorage.setItem(profileKey, JSON.stringify({ version: 1, ...next }));
  } catch {
    throw Error(
      "Profiles changed or storage is unavailable. Export this draft and reopen Profiles.",
    );
  }
  return next;
}

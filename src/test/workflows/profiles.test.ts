import { describe, it, expect, vi, afterEach } from "vitest";
import { project } from "../languages/project";
import {
  freshProfile,
  readProfile,
  exportProfile,
  importProfile,
} from "../../core/profiles/schema";
import { evaluateProfile } from "../../core/profiles/evaluate";
import { loadProfiles, saveProfiles, changeProfile } from "../../core/profiles/storage";
const profile = {
  ...freshProfile(),
  name: "Review",
  maxFanOut: 0,
  maxJsx: 0,
  maxBranches: 0,
  maxLines: 0,
};
afterEach(() => vi.unstubAllGlobals());
describe("review profiles", () => {
  it("imports v1 into v2 with safe defaults and a stable representation", () => {
    const a = importProfile(
      JSON.stringify({
        version: 1,
        maxJsx: 0,
        maxFanOut: 0,
        maxLines: 0,
        maxBranches: 0,
        name: "Review",
      }),
    );
    expect(a).toEqual(profile);
    expect(exportProfile(importProfile(exportProfile(a)))).toBe(exportProfile(profile));
  });
  it("rejects malformed values, duplicate keys, unknown rules and oversized input", () => {
    for (const v of [
      { version: 3 },
      { folder: "../" },
      { maxFanOut: 1.2 },
      { maxLines: Infinity },
      { maxBranches: -1 },
      { name: " " },
      { script: "x" },
      { rules: ["bogus"] },
      { rules: ["GitHub Token", "GitHub Token"] },
    ])
      expect(() => readProfile({ ...profile, ...v })).toThrow();
    for (const content of ['{"name":"a","name":"b"}', "x".repeat(16385), "null", "[]"])
      expect(() => importProfile(content)).toThrow();
  });
  it("creates, renames and deletes with conflict and quota protection", () => {
    let raw: string | null = null;
    const storage = {
      getItem: () => raw,
      setItem: (_: string, s: string) => {
        raw = s;
      },
    };
    vi.stubGlobal("localStorage", storage);
    const empty = loadProfiles(),
      first = saveProfiles(empty, "", profile);
    expect(loadProfiles()).toEqual(first);
    expect(() => saveProfiles(empty, "", profile)).toThrow();
    expect(() => changeProfile(first, "", profile)).toThrow(/unique/);
    const updated = saveProfiles(first, "Review", { ...profile, name: "Revised" });
    expect(saveProfiles(updated, "Revised").profiles).toEqual([]);
    storage.setItem = () => {
      throw Error("quota");
    };
    expect(() => saveProfiles(loadProfiles(), "", profile)).toThrow(/storage/);
    expect(loadProfiles().profiles).toEqual([]);
  });
  it("evaluates four review areas deterministically without changing analysis", async () => {
    const graph = await project({
      "src/main.tsx":
        "import {Card} from './card';export function A(){if(ok)return <Card />;return null}",
      "src/card.tsx": "export function Card(){return <div/>}",
      "a.env": "ghp_" + "a7".repeat(14),
    });
    const before = JSON.stringify(graph),
      result = evaluateProfile(graph, profile);
    for (const signal of [
      "Outgoing file links",
      "Indexed JSX",
      "Pattern candidate",
      "Lines",
      "Branch decisions",
    ])
      expect(JSON.stringify(result)).toContain(signal);
    expect(result).toEqual(
      evaluateProfile(
        { ...graph, nodes: [...graph.nodes].reverse() },
        importProfile(exportProfile(profile)),
      ),
    );
    expect(evaluateProfile(graph, { ...profile, folder: "src/", rules: [] }).files).toBe(2);
    expect(JSON.stringify(graph)).toBe(before);
  });
});

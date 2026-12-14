export const frameworkNames = [
  "React",
  "React Router",
  "Next.js",
  "Angular",
  "Vue",
  "Svelte",
  "Redux",
] as const;
export const frameworkRoles = [
  "component",
  "hook",
  "provider",
  "route",
  "store",
  "service",
  "navigation",
] as const;
export interface FrameworkFinding {
  framework: (typeof frameworkNames)[number];
  role: (typeof frameworkRoles)[number];
  label: string;
  line: number;
  column: number;
  method: string;
  confidence: "confirmed" | "inferred";
  explanation: string;
}

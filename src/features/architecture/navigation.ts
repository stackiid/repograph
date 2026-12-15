import type { Dashboard } from "@/core/architecture/dashboard";
export const screens = ["Overview", "Metrics", "Cycles", "Findings", "Risk map", "Rules"] as const;
export type Screen = (typeof screens)[number];
export interface Navigation {
  data: Dashboard;
  page: (s: Screen) => void;
  metric: (file: string) => void;
  inspect: (edge: string) => void;
  source: (file: string, line: number) => void;
}

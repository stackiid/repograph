import type { InsightTab } from "./ReviewRail";
export const evidence: Record<InsightTab, string> = {
  Technologies:
    "Choose a framework or library to see where it appears in your code. A package listing alone does not prove API use.",
  Overview:
    "Choose a focus file to trace incoming dependencies. Risk signals and cycles cover the whole project.",
  Impact: "Open a path to check the calls and references behind each potential change.",
  "Review changes":
    "Choose two revisions for a comparison or explore one. All inputs stay in this review. Close Insights to discard the session.",
  Compare:
    "Compare two analyzed snapshots. Check changed declarations in source before drawing conclusions about behavior.",
  Symbols:
    "Follow indexed declarations to the original lines. Unresolved names and computed access may be absent.",
  "Calls & flow":
    "Inspect resolved call sites and argument mappings. Verify inferred targets in source. This view cannot establish runtime data flow.",
  Routes:
    "Inspect the registration line for each route. Generated routes and runtime configuration may be missing.",
  Components:
    "Follow JSX references and explicit props to their definitions. Spread values are unknown.",
  "Design system":
    "Review token and component links in source. Computed styles can change the rendered result.",
  Tests:
    "Open a candidate to check coverage. Names and references alone cannot establish that a test runs.",
  Profiles:
    "Review analysis settings before importing again. Applying a profile leaves the current graph intact.",
  Decisions:
    "Keep a record of a decision and its supporting files. Export private notes deliberately.",
  Extensions: "Inspect the declared inputs and access limits before applying a local overlay.",
};

export const topics = [
  ["general", "General", "How can I help?", ""],
  [
    "support",
    "Support",
    "What were you trying to do, and where did you get stuck?",
    "Browser and device",
  ],
  ["issue", "Report an issue", "What happened, and what did you expect?", "Steps to reproduce"],
  ["question", "Question", "What would you like to know?", ""],
  [
    "feature",
    "Feature idea",
    "What would you like to do in RepoGraph?",
    "Who would use this feature?",
  ],
  [
    "permission",
    "Permissions",
    "How and where do you plan to use the material?",
    "Material you want to use",
  ],
] as const;
export type Topic = (typeof topics)[number][0];
export interface Message {
  topic: Topic;
  name: string;
  email: string;
  subject: string;
  message: string;
  details: string;
}

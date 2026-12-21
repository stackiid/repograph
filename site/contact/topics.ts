export const topics = [
  ["general", "General contact", "Tell me what you have in mind.", ""],
  [
    "support",
    "Get support",
    "Which task were you trying to complete?",
    "Browser and step where you got stuck",
  ],
  [
    "issue",
    "Report an issue",
    "What happened? Include what you expected and what actually happened.",
    "Steps to reproduce",
  ],
  ["question", "Ask a question", "What would you like to understand?", ""],
  [
    "feature",
    "Suggest a feature",
    "What would you like to be able to do?",
    "Who would benefit and why?",
  ],
  [
    "permission",
    "Request permission",
    "Where will it appear, for what purpose, for how long and with what distribution?",
    "Original files, lines or design elements",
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
export const outcomes = [
  ["accepted", "Accepted"],
  ["slow", "Slow response"],
  ["offline", "Offline"],
  ["rate", "Rate limited"],
  ["unavailable", "Unavailable"],
  ["unknown", "Uncertain delivery"],
] as const;
export type Outcome = (typeof outcomes)[number][0];

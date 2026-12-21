import type { Message, Outcome } from "./topics";
export async function preview(data: Message, state: Outcome): Promise<Exclude<Outcome, "slow">> {
  if (!navigator.onLine) return "offline";
  if (!data.email || !data.message) return "unavailable";
  if (state === "slow") {
    await new Promise((resolve) => setTimeout(resolve, 1600));
    return "accepted";
  }
  return state;
}
export const responses = {
  accepted: "Test passed. No message was sent. Use the email link for a real request.",
  offline: "Offline. Keep this page open and try again when connected.",
  rate: "Too many attempts. Wait before trying again.",
  unavailable: "Delivery is unavailable. Try later or use the email link.",
  unknown: "Delivery could not be confirmed. Check before trying again to avoid a duplicate.",
};

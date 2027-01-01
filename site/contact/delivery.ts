import type { Message } from "./topics";

export const responses = {
  accepted: "Message sent. Thanks for getting in touch.",
  offline: "You’re offline. Reconnect and try again.",
  local: "Strict Local-Only Mode is on. To send a message, turn it off in Settings or use email.",
  blocked: "Your privacy settings couldn’t be read. Please use email instead.",
  rate: "Too many messages. Please wait a few minutes before trying again.",
  rejected:
    "Your message couldn’t be accepted. Check your email and message, or contact me by email.",
  unavailable: "The form is unavailable. Please try again later or email me directly.",
  unknown:
    "I couldn’t confirm delivery. Your message is still here. Please check before sending it again.",
};

export function deliveryBlock() {
  try {
    const prefs = JSON.parse(localStorage.getItem("repograph_preferences_v1") ?? "{}");
    if (!prefs || typeof prefs !== "object" || Array.isArray(prefs)) return "blocked";
    if (prefs.localOnlyMode) return "local";
  } catch {
    return "blocked";
  }
  return navigator.onLine ? null : "offline";
}

export async function deliver(data: Message, endpoint: string): Promise<keyof typeof responses> {
  const block = deliveryBlock();
  if (block) return block;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 15000);
  try {
    const body = new FormData();
    // Only explicitly submitted contact fields. Never attach a project or browser state.
    for (const key of ["topic", "name", "email", "subject", "details", "message"] as const)
      if (data[key]) body.set(key, data[key]);
    body.set("_gotcha", "");
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { Accept: "application/json" },
      body,
      signal: controller.signal,
      credentials: "omit",
      redirect: "error",
      referrerPolicy: "no-referrer",
      cache: "no-store",
    });
    if (response.status === 429) return "rate";
    if (response.status === 422 || response.status === 400) return "rejected";
    if (!response.ok) return "unavailable";
    if (!response.headers.get("content-type")?.includes("application/json")) return "unknown";
    const result = await response.json();
    if (result?.error || result?.errors?.length || result?.ok === false) return "rejected";
    return result?.ok === true || result?.success === true || result?.success === "true"
      ? "accepted"
      : "unknown";
  } catch {
    // A connection loss after a POST is ambiguous. Never retry automatically.
    return "unknown";
  } finally {
    window.clearTimeout(timer);
  }
}

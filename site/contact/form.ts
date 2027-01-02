import { topics, type Message } from "./topics";
import { deliver, deliveryBlock, responses } from "./delivery";
const form = document.querySelector<HTMLFormElement>("#contact")!;
const submit = form.querySelector("button")!;
const caption = submit.querySelector("span")!;
const statusBox = form.querySelector<HTMLElement>('[role="status"]')!;
const errorBox = form.querySelector<HTMLElement>('[role="alert"]')!;
const control = (id: string) =>
  form.elements.namedItem(id) as HTMLInputElement | HTMLTextAreaElement;
const fields = ["name", "email", "subject", "details", "message"] as const;
const additional = control("details");
let busy = false;
let current = "";
const val = (key: string) => control(key).value.trim();
function error(field: HTMLInputElement | HTMLTextAreaElement, copy: string) {
  document.getElementById(field.id + "-error")!.textContent = copy;
  if (copy) field.setAttribute("aria-invalid", "true");
  else field.removeAttribute("aria-invalid");
}
function topic() {
  const key = new FormData(form).get("topic");
  const option = topics.find(([id]) => id === key) ?? topics[0];
  if (current && current !== option[0]) additional.value = "";
  current = option[0];
  control("message").placeholder = option[2];
  additional.labels![0].textContent = option[3];
  additional.disabled = !option[3];
  additional.required = !!option[3];
  additional.parentElement!.hidden = !option[3];
  error(additional, "");
  return option[0];
}
function initial() {
  if (busy) return;
  const row = topics.find(([id]) => location.hash === "#" + id);
  if (row) form.querySelector<HTMLInputElement>('input[value="' + row[0] + '"]')!.checked = true;
  topic();
}
initial();
window.addEventListener("hashchange", initial);
form.addEventListener("input", (e) => {
  const field = e.target;
  if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) return;
  if (field.name === "topic") topic();
  else if (field.id) error(field, "");
  if (!busy) {
    statusBox.textContent = "";
    errorBox.textContent = "";
  }
});
function pending(on: boolean) {
  busy = on;
  submit.disabled = on;
  caption.textContent = on ? "Sending..." : "Send message";
  submit.setAttribute("aria-busy", String(on));
  form.querySelector("fieldset")!.disabled = on;
  for (const key of fields) control(key).readOnly = on;
}
function show(box: HTMLElement, text: string) {
  box.textContent = text;
  box.scrollIntoView({ block: "nearest" });
}
submit.disabled = false;
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (busy || control("_gotcha").value) return;
  statusBox.textContent = "";
  errorBox.textContent = "";
  const data: Message = {
    topic: topic(),
    name: val("name"),
    email: val("email"),
    subject: val("subject"),
    details: additional.disabled ? "" : val("details"),
    message: val("message"),
  };
  let first: HTMLInputElement | HTMLTextAreaElement | undefined;
  const missing = {
    name: "Enter your name.",
    email: "Enter your email address.",
    subject: "Add a subject.",
    details: "Add the requested details.",
    message: "Write a message.",
  };
  for (const key of fields) {
    const field = control(key);
    if (field.disabled) continue;
    const message =
      field.required && !data[key]
        ? missing[key]
        : !field.validity.valid || data[key].length > field.maxLength
          ? key === "email"
            ? "Enter a valid email address."
            : "Shorten this field."
          : "";
    error(field, message);
    if (message) first ??= field;
  }
  if (first) {
    first.focus();
    errorBox.textContent = "Check the highlighted fields.";
    return;
  }
  const block = deliveryBlock();
  if (block) {
    show(errorBox, responses[block]);
    return;
  }
  pending(true);
  const wait = window.setTimeout(() => {
    statusBox.textContent = "Sending your message...";
  }, 650);
  try {
    const result = await deliver(data, form.action);
    statusBox.textContent = "";
    if (result === "accepted") {
      for (const key of fields) control(key).value = "";
      show(statusBox, responses.accepted);
    } else show(errorBox, responses[result]);
  } finally {
    window.clearTimeout(wait);
    pending(false);
  }
});

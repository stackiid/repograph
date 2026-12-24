import { topics, type Message, type Outcome } from "./topics";
import { preview, responses } from "./delivery";
const form = document.querySelector<HTMLFormElement>("#contact")!;
const submit = form.querySelector("button")!;
const statusBox = form.querySelector<HTMLElement>('[role="status"]')!;
const errorBox = form.querySelector<HTMLElement>('[role="alert"]')!;
const control = (id: string) =>
  form.elements.namedItem(id) as HTMLInputElement | HTMLTextAreaElement;
const additional = control("details");
let busy = false;
const value = (key: string) => String(new FormData(form).get(key) ?? "").trim();
function topic() {
  const option = topics.find(([id]) => id === value("topic")) ?? topics[0];
  form.querySelector("label[for=message]")!.textContent = option[2];
  additional.labels![0].textContent = option[3];
  additional.disabled = !option[3];
  additional.required = !!option[3];
  additional.parentElement!.hidden = !option[3];
  return option[0];
}
function initial() {
  const row = topics.find(([id]) => location.hash === "#" + id);
  if (row) form.querySelector<HTMLInputElement>('input[value="' + row[0] + '"]')!.checked = true;
  topic();
}
initial();
window.addEventListener("hashchange", initial);
function error(field: HTMLInputElement | HTMLTextAreaElement, copy: string) {
  document.getElementById(field.id + "-error")!.textContent = copy;
  if (copy) field.setAttribute("aria-invalid", "true");
  else field.removeAttribute("aria-invalid");
}
form.addEventListener("input", (e) => {
  const field = e.target;
  if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) return;
  if (field.name === "topic") {
    topic();
    error(additional, "");
  } else if (field.id) error(field, "");
  if (!busy) {
    errorBox.textContent = "";
    statusBox.textContent = "";
  }
});
submit.disabled = false;
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (busy || value("_gotcha")) return;
  const data: Message = {
    topic: topic(),
    name: value("name"),
    email: value("email"),
    subject: value("subject"),
    details: value("details"),
    message: value("message"),
  };
  let first: HTMLInputElement | HTMLTextAreaElement | undefined;
  for (const key of ["name", "email", "subject", "details", "message"] as const) {
    const field = control(key);
    if (field.disabled) continue;
    const message =
      field.required && !data[key]
        ? "Complete this field."
        : !field.validity.valid || data[key].length > field.maxLength
          ? key === "email"
            ? "Enter a valid reply email."
            : "Check the length of this field."
          : "";
    error(field, message);
    if (message && !first) first = field;
  }
  if (first) {
    first.focus();
    errorBox.textContent = "Check the highlighted fields.";
    return;
  }
  busy = true;
  submit.disabled = true;
  submit.setAttribute("aria-busy", "true");
  errorBox.textContent = "";
  statusBox.textContent = "Testing locally...";
  const indicator = document.querySelector("#opening-import .node-loader")?.cloneNode(true) as
    | HTMLElement
    | undefined;
  if (indicator) {
    indicator.classList.remove("node-loader-large");
    submit.prepend(indicator);
  }
  const wait = window.setTimeout(() => {
    statusBox.textContent = "Still waiting for the simulated reply.";
  }, 400);
  try {
    const result = await preview(data, value("outcome") as Outcome);
    statusBox.textContent = "";
    (result === "accepted" ? statusBox : errorBox).textContent = responses[result];
  } finally {
    indicator?.remove();
    window.clearTimeout(wait);
    busy = false;
    submit.disabled = false;
    submit.removeAttribute("aria-busy");
  }
});

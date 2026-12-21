import { useId, useState, type ComponentPropsWithRef } from "react";

type Field = HTMLInputElement | HTMLTextAreaElement;
export function Form({ children, onSubmit, onInput, ...props }: ComponentPropsWithRef<"form">) {
  const errorId = useId();
  const [invalid, mark] = useState<Field | null>(null);
  function reset(el: Field) {
    el.removeAttribute("aria-invalid");
    const ids = (el.getAttribute("aria-describedby") || "")
      .split(" ")
      .filter((id) => id && id !== errorId);
    if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
    else el.removeAttribute("aria-describedby");
    mark(null);
  }
  return (
    <form
      {...props}
      noValidate
      onInput={(e) => {
        if (invalid === e.target) reset(invalid);
        onInput?.(e);
      }}
      onSubmit={(e) => {
        if (invalid) reset(invalid);
        const target = Array.from(e.currentTarget.elements).find(
          (f): f is Field =>
            (f instanceof HTMLInputElement || f instanceof HTMLTextAreaElement) &&
            f.willValidate &&
            (!f.validity.valid || (f.required && !f.value.trim())),
        );
        if (!target) {
          onSubmit?.(e);
          return;
        }
        e.preventDefault();
        target.setAttribute("aria-invalid", "true");
        target.setAttribute(
          "aria-describedby",
          [target.getAttribute("aria-describedby"), errorId].filter(Boolean).join(" "),
        );
        mark(target);
        target.focus();
      }}
    >
      {children}
      {invalid && (
        <p role="alert" id={errorId} className="ui-validation">
          {invalid.value.trim()
            ? "Check the value and its allowed range."
            : "Complete the highlighted field before continuing."}
        </p>
      )}
    </form>
  );
}

import { useLayoutEffect, useRef, type ComponentProps } from "react";
import { TextArea } from "@/shared/ui/controls/TextArea";

// Measure soft wraps again when the dialog resizes or its font changes.
export function ExclusionsInput(props: ComponentProps<typeof TextArea>) {
  const field = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    const fit = () => {
      el.style.height = "auto";
      el.style.height = el.scrollHeight + el.offsetHeight - el.clientHeight + "px";
    };
    fit();
    let width = el.clientWidth;
    const observer = new ResizeObserver(() => {
      if (width === el.clientWidth) return;
      width = el.clientWidth;
      fit();
    });
    observer.observe(el);
    document.fonts?.addEventListener("loadingdone", fit);
    return () => {
      observer.disconnect();
      document.fonts?.removeEventListener("loadingdone", fit);
    };
  }, [props.value]);
  return <TextArea {...props} ref={field} rows={5} />;
}

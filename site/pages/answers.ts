// Keep the native disclosure, including keyboard activation and the no-script fallback.
for (const details of document.querySelectorAll<HTMLDetailsElement>(".answers details")) {
  const summary = details.querySelector("summary");
  const body = details.querySelector<HTMLElement>(".answer-content");
  if (!summary || !body || typeof body.animate !== "function") continue;

  let motion: Animation | undefined;
  summary.addEventListener("click", (event) => {
    if (event.defaultPrevented) return;
    const style = getComputedStyle(details);
    const duration = parseFloat(style.getPropertyValue("--panel-time"));
    if (!motion && !duration) return;
    event.preventDefault();

    // Reverse from the currently painted height if the reader taps twice.
    const expanding = !details.open || details.classList.contains("closing");
    const height = details.open ? body.getBoundingClientRect().height : 0;
    const opacity = details.open ? Number(getComputedStyle(body).opacity) : 0;
    motion?.cancel();
    motion = undefined;
    details.classList.remove("closing");
    if (!duration) {
      details.open = expanding;
      return;
    }

    // Keep content present until the last frame of a collapse.
    details.open = true;
    details.classList.toggle("closing", !expanding);
    const target = expanding ? body.scrollHeight : 0;
    const animation = body.animate(
      [
        { height: `${height}px`, opacity },
        { height: `${target}px`, opacity: expanding ? 1 : 0 },
      ],
      { fill: "both", duration: duration * (expanding ? 1.3 : 1.05), easing: style.getPropertyValue("--ease").trim() },
    );
    motion = animation;
    animation.onfinish = () => {
      if (motion !== animation) return;
      details.open = expanding;
      details.classList.remove("closing");
      motion = undefined;
      animation.cancel();
    };
  });
}
export {};

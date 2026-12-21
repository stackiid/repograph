const examples = [...document.querySelectorAll<HTMLElement>("[data-example]")];
if (examples.length) {
  let index = 0;
  function show(n: number) {
    index = (n + examples.length) % examples.length;
    examples.forEach((example, i) => (example.hidden = i !== index));
    document.getElementById("count")!.textContent = String(index + 1);
  }
  document.querySelector<HTMLElement>(".steps")!.hidden = false;
  document.getElementById("next")!.addEventListener("click", () => show(index + 1));
  document.getElementById("previous")!.addEventListener("click", () => show(index - 1));
}
export {};

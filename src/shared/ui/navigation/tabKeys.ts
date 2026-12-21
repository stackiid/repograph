export function nextTab(key: string, current: number, total: number) {
  if (total <= 0 || current < 0 || current >= total) return null;
  switch (key) {
    case "ArrowLeft":
      return (current + total - 1) % total;
    case "ArrowRight":
      return (current + 1) % total;
    case "Home":
      return 0;
    case "End":
      return total - 1;
    default:
      return null;
  }
}

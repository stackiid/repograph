import "./navigation";
import "../pages/example";
const sketch = document.querySelector(".diptych");
if (sketch && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(([item]) => {
    if (item.isIntersecting) {
      sketch.classList.add("visible");
      observer.disconnect();
    }
  });
  observer.observe(sketch);
}

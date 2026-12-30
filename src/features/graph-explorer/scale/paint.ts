import { languageProfile } from "@/core/languages/catalog";
import { isActive, type Trace, type Scene, type Focus } from "./scene";
import type { extent } from "./camera";

export function colors(el: HTMLElement) {
  const css = getComputedStyle(el);
  const color = (v: string) => css.getPropertyValue("--" + v).trim();
  return {
    paper: color("paper"),
    card: color("surface"),
    line: color("connector"),
    ink: color("ink"),
    accent: color("action"),
    warn: color("warning"),
    quiet: color("quiet"),
    gold: color("gold"),
  };
}
type Palette = ReturnType<typeof colors>;
type Context = CanvasRenderingContext2D;
type Box = ReturnType<typeof extent>;

export function reset(canvas: HTMLCanvasElement, width: number, height: number) {
  const ratio = Math.min(
    devicePixelRatio || 1,
    2,
    Math.sqrt(5500000 / (width * height)),
    8192 / width,
    8192 / height,
  );
  const w = Math.ceil(width * ratio),
    h = Math.ceil(height * ratio);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const g = canvas.getContext("2d")!;
  g.resetTransform();
  g.clearRect(0, 0, w, h);
  g.scale(ratio, ratio);
  return g;
}
function line(
  g: Context,
  t: Trace,
  p: Palette,
  f: Focus,
  front: boolean,
  active: boolean,
  labels: boolean,
  z: number,
) {
  const { junction, label } = t.geometry(),
    end = t.pipe.points.at(-1)!;
  const color = active
    ? t.e.target === f.node
      ? p.warn
      : p.accent
    : t.e.inCycle
      ? p.warn
      : p.line;
  g.globalAlpha = active ? 1 : front ? 0.12 : 0.68;
  const path = t.shape(active);
  // A paper-colored casing distinguishes crossings from actual junction dots.
  g.strokeStyle = p.paper;
  g.lineWidth = (active ? 5 : 4) / Math.max(0.68, z);
  if (!front || active) g.stroke(path);
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = (active ? 2.6 : 1.65) / Math.max(0.7, z);
  if (t.dashed) g.setLineDash([6, 4]);
  g.stroke(path);
  if (t.dashed) g.setLineDash([]);
  if (junction) {
    g.beginPath();
    g.arc(junction.x, junction.y, 3.8, 0, Math.PI * 2);
    g.fill();
  }
  g.beginPath();
  g.moveTo(end.x - 1, end.y);
  g.lineTo(end.x - 10, end.y - 4);
  g.lineTo(end.x - 10, end.y + 4);
  g.closePath();
  g.fill();
  if (label && (labels || t.e.id === f.edge || f.path.has(t.e.id)) && z >= 0.78) {
    const w = t.title.length * 7.5 + 9;
    g.fillStyle = p.card;
    g.fillRect(label.x - w / 2, label.y - 8, w, 16);
    g.fillStyle = color;
    g.font = "bold 11px monospace";
    g.textAlign = "center";
    g.fillText(t.title, label.x, label.y + 4);
  }
}
export function detail(
  g: Context,
  scene: Scene,
  p: Palette,
  f: Focus,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  labels: boolean,
) {
  const left = -x / z - 20,
    right = (w - x) / z + 20,
    top = -y / z - 20,
    bottom = (h - y) / z + 20;
  const front = Boolean(f.node || f.edge || f.path.size);
  g.translate(x, y);
  g.scale(z, z);
  g.lineCap = "round";
  g.lineJoin = "round";
  const active: Trace[] = [];
  const moving: Trace[] = [];
  let remaining = 64,
    priority = 32;
  for (const t of scene.traces) {
    if (t.left > right || t.right < left || t.top > bottom || t.bottom < top) continue;
    const ps = t.pipe.points;
    let hit = !!(t.pipe.stem && t.pipe.owner && ps[1].x >= left && ps[1].x <= right);
    for (let i = 1; !hit && i < ps.length; i++) {
      const a = ps[i - 1],
        b = ps[i];
      hit =
        Math.min(a.x, b.x) <= right &&
        Math.max(a.x, b.x) >= left &&
        Math.min(a.y, b.y) <= bottom &&
        Math.max(a.y, b.y) >= top;
    }
    if (!hit) continue;
    if (isActive(t, f)) {
      active.push(t);
      continue;
    }
    line(g, t, p, f, front, false, labels && remaining-- > 0, z);
    if (!front && moving.length < 10 && t.right - t.left < 1500 && t.bottom - t.top < 1500)
      moving.push(t);
  }
  for (const t of active) line(g, t, p, f, true, true, labels && priority-- > 0, z);
  return front ? active.slice(0, 12) : moving;
}

// Bound raster size by screen space, even for a 10,000-file long chain.
// Overview drawing is independent of camera motion and reused across pans.
export function overview(scene: Scene, box: Box, p: Palette, f: Focus, labels: boolean) {
  const canvas = document.createElement("canvas");
  const scale = Math.min(3000 / box.width, 2048 / box.height, 0.8);
  canvas.width = Math.ceil(box.width * scale);
  canvas.height = Math.ceil(box.height * scale);
  const g = canvas.getContext("2d")!;
  g.scale(scale, scale);
  g.translate(-box.left, -box.top);
  const focus = Boolean(f.node || f.edge || f.path.size);
  function lines(active: boolean) {
    g.beginPath();

    for (const t of scene.traces) {
      if (isActive(t, f) !== active) continue;
      const points = t.pipe.points;
      const start =
        !active && t.pipe.fork && !t.pipe.owner ? (points[1].x === points[2].x ? 2 : 1) : 0;
      g.moveTo(points[start].x, points[start].y);
      if (!active && t.pipe.owner && t.pipe.stem) {
        const x = points[1].x;
        g.lineTo(x, points[0].y);
        g.moveTo(x, t.pipe.stem[0]);
        g.lineTo(x, t.pipe.stem[1]);
        const join = points[1].x === points[2].x ? points[2] : points[1];
        g.moveTo(x, join.y);
        for (let i = join === points[2] ? 3 : 2; i < points.length; i++)
          g.lineTo(points[i].x, points[i].y);
        continue;
      }
      for (let i = start + 1; i < points.length; i++) g.lineTo(points[i].x, points[i].y);
    }
    g.strokeStyle = active ? p.accent : p.line;
    g.globalAlpha = active ? 1 : focus ? 0.16 : labels ? 0.48 : 0.35;
    g.lineWidth = Math.max(active ? 4 : 1.9, (active ? 2.5 : 0.8) / scale);
    g.stroke();
  }
  lines(false);
  if (focus) lines(true);
  g.lineWidth = Math.max(2, 1.25 / scale);
  g.textAlign = "center";
  g.font = "bold 20px monospace";
  for (const c of scene.cards) {
    const active = f.node === c.id || f.relevant.has(c.id);
    const ink = active
      ? p.accent
      : c.file.metrics.inCycle
        ? p.warn
        : c.file.metrics.isEntryCandidate
          ? p.accent
          : p.line;
    g.globalAlpha = 1;
    g.fillStyle = p.paper;
    g.fillRect(c.x - 3, c.y - 3, c.width + 6, c.height + 6);
    g.globalAlpha = focus && !active ? 0.45 : 1;
    const micro = !labels || scale < 0.13;
    g.fillStyle = micro || active ? ink : p.card;
    g.beginPath();
    g.roundRect(c.x, c.y, c.width, c.height, 10);
    g.fill();
    g.strokeStyle = ink;
    g.stroke();
    if (!micro) {
      g.fillStyle = active ? p.paper : p.ink;
      const tag = languageProfile(c.file.language)?.badge;
      const name = c.file.name;
      g.fillText(
        (tag ? tag + " · " : "") +
          (name.length > 18 ? name.slice(0, 14) + "…" + name.slice(-3) : name),
        c.x + 118,
        c.y + c.height / 2 + 7,
        218,
      );
    }
  }
  return canvas;
}

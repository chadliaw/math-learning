import { Plane, Controls, readout, fmt } from "./_kit.js";

// f(x, y) = x²/4 + y²，等高線為橢圓
export default function (stage) {
  const f = (x, y) => (x * x) / 4 + y * y, grad = (x, y) => [x / 2, 2 * y];
  const p = new Plane(stage, { x: [-4, 4], y: [-2.4, 2.4], equal: true, label: "等高線與梯度，可拖曳點 P" });
  const say = readout(stage);
  const P = [2, 0.8];
  const level = (k) => Array.from({ length: 121 }, (_, i) => {
    const t = (i * Math.PI) / 60, r = Math.sqrt(k);
    return [2 * r * Math.cos(t), r * Math.sin(t)];
  });
  const update = ({ th }) => {
    const g = grad(...P), size = Math.hypot(...g), rad = (th * Math.PI) / 180;
    const u = [Math.cos(rad), Math.sin(rad)], D = g[0] * u[0] + g[1] * u[1];
    p.draw(() => {
      for (let k = 0.25; k < 10; k += k < 2 ? 0.5 : 1) p.path(level(k), { color: "--rule-strong", width: 1 });
      p.path(level(f(...P)), { color: "--ink", width: 2 });
      p.arrow(P, [P[0] + g[0] * 0.6, P[1] + g[1] * 0.6], { color: "--a", width: 4 });
      p.arrow(P, [P[0] + u[0], P[1] + u[1]], { color: "--b" });
      p.dot(...P, "--ink", 7);
    });
    say([["P =", `(${fmt(P[0], 1)}, ${fmt(P[1], 1)})`], ["‖∇f‖ =", fmt(size), "--a"], ["沿 u 的變化率", fmt(D), "--b"]]);
  };
  const c = new Controls(stage, update).slider("th", "u 的角度", { min: 0, max: 360, step: 1, value: 150, digits: 0 });
  const canvas = p.canvas;
  canvas.style.cursor = "grab";
  canvas.addEventListener("pointerdown", (e) => {
    const [x, y] = p.at(e);
    if (Math.hypot(p.px(x) - p.px(P[0]), p.py(y) - p.py(P[1])) > 30) return;
    canvas.setPointerCapture(e.pointerId);
  });
  // 只有碰到 P 才攔截觸控，其餘位置仍可捲動頁面
  canvas.addEventListener("touchstart", (e) => {
    const [x, y] = p.at(e.touches[0]);
    if (Math.hypot(p.px(x) - p.px(P[0]), p.py(y) - p.py(P[1])) <= 30) e.preventDefault();
  }, { passive: false });
  canvas.addEventListener("pointermove", (e) => {
    if (!canvas.hasPointerCapture(e.pointerId)) return;
    const [x, y] = p.at(e);
    P[0] = Math.max(-3.8, Math.min(3.8, x));
    P[1] = Math.max(-2.2, Math.min(2.2, y));
    update(c.v);
  });
  update(c.v);
}

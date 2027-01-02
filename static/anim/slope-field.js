import { Plane, Controls, readout, fmt } from "./_kit.js";

const EQUATIONS = {
  "y′ = y": (t, y) => y,
  "y′ = −t/2": (t) => -t / 2,
  "y′ = y(1 − y/2)": (t, y) => y * (1 - y / 2),
  "y′ = sin t − y": (t, y) => Math.sin(t) - y,
};

/** 四階龍格—庫塔，從 (t, y) 走到畫面邊緣；離開上下範圍太遠就停 */
function solve(f, t, y, h, end) {
  const out = [[t, y]];
  while ((end - t) * h > 1e-9 && Math.abs(y) < 9) {
    const k1 = f(t, y), k2 = f(t + h / 2, y + (h / 2) * k1), k3 = f(t + h / 2, y + (h / 2) * k2), k4 = f(t + h, y + h * k3);
    y += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    t += h;
    out.push([t, y]);
  }
  return out;
}

export default function (stage) {
  const p = new Plane(stage, { x: [-4, 4], y: [-3, 3], ratio: 0.62, label: "方向場與通過起點的解" });
  const say = readout(stage);
  const update = ({ name, t0, y0 }) => {
    const f = EQUATIONS[name];
    p.draw(() => {
      p.axes({ ticks: 1 });
      const unit = (p.x[1] - p.x[0]) / p.w, tall = (p.y[1] - p.y[0]) / p.h; // 一個像素等於多少座標
      for (let t = -3.75; t < 4; t += 0.5)
        for (let y = -2.75; y < 3; y += 0.5) {
          const dx = 1 / unit, dy = f(t, y) / tall, r = Math.min(9, 0.19 / unit) / Math.hypot(dx, dy);
          p.path([[t - r, y - r * f(t, y)], [t + r, y + r * f(t, y)]], { color: "--muted", width: 1.5 });
        }
      p.path(solve(f, t0, y0, 0.02, 4.2), { color: "--a", width: 3 });
      p.path(solve(f, t0, y0, -0.02, -4.2), { color: "--a", width: 3 });
      p.dot(t0, y0, "--b", 6);
    });
    say([["起點", `(${fmt(t0)}, ${fmt(y0)})`, "--b"], ["該點的斜率", fmt(f(t0, y0))]]);
  };
  const c = new Controls(stage, update)
    .choice("name", Object.keys(EQUATIONS))
    .slider("t0", "起點的 t", { min: -3.5, max: 3.5, value: -1 })
    .slider("y0", "起點的 y", { min: -2.8, max: 2.8, value: 0.5 });
  p.canvas.addEventListener("click", (e) => {
    const [t, y] = p.at(e);
    c.set("t0", Math.max(-3.5, Math.min(3.5, t)));
    c.set("y0", Math.max(-2.8, Math.min(2.8, y)));
  });
  update(c.v);
}

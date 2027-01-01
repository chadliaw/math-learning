import { Plane, Controls, readout, fmt } from "./_kit.js";

// f(z) = z³ − z + 0.6 與它的三個根
const f = ([x, y]) => [x * x * x - 3 * x * y * y - x + 0.6, 3 * x * x * y - y * y * y - y];
const ROOTS = (() => {
  let x = -1.3;
  for (let i = 0; i < 40; i++) x -= (x ** 3 - x + 0.6) / (3 * x * x - 1);
  return [[x, 0], ...[1, -1].map((s) => [-x / 2, s * Math.sqrt(x * x - 1 - (x * x) / 4)])];
})();
const at = (r, t) => [r * Math.cos(t), r * Math.sin(t)];

export default function (stage) {
  const p = new Plane(stage, { x: [-4.6, 4.6], y: [-2.1, 2.1], equal: true, label: "圓的像繞原點的圈數" });
  const say = readout(stage);
  const L = -2.4, R = 2.3;
  const update = ({ r, t }) => {
    const inside = ROOTS.filter(([x, y]) => Math.hypot(x, y) < r).length;
    let scale = 0;
    for (let i = 0; i < 240; i++) scale = Math.max(scale, Math.hypot(...f(at(r, (i * Math.PI) / 120))));
    const image = (a) => { const [u, v] = f(at(r, a)), m = Math.hypot(u, v), k = (1.9 * Math.sqrt(m / scale)) / (m || 1); return [R + u * k, v * k]; };
    const steps = Math.max(2, Math.round(t * 100));
    let turn = 0, last = null;
    for (let i = 0; i <= steps; i++) {
      const [u, v] = f(at(r, (t * i) / steps)), a = Math.atan2(v, u);
      if (last !== null) turn += Math.atan2(Math.sin(a - last), Math.cos(a - last));
      last = a;
    }
    p.draw(() => {
      for (const c of [L, R]) {
        p.path([[c - 2, 0], [c + 2, 0]], { color: "--rule-strong", width: 1 });
        p.path([[c, -2], [c, 2]], { color: "--rule-strong", width: 1 });
      }
      const arc = Array.from({ length: 401 }, (_, i) => (i * t) / 400);
      p.path(Array.from({ length: 121 }, (_, i) => { const [x, y] = at(r, (i * Math.PI) / 60); return [L + x, y]; }), { color: "--rule-strong", width: 1.5 });
      p.path(arc.map((a) => { const [x, y] = at(r, a); return [L + x, y]; }), { color: "--a", width: 2.5 });
      p.path(arc.map(image), { color: "--b", width: 2.5 });
      for (const [x, y] of ROOTS) p.dot(L + x, y, "--ink", 4);
      p.dot(R, 0, "--ink", 4);
      const [x, y] = at(r, t); p.dot(L + x, y, "--a"); p.dot(...image(t), "--b");
      p.text("z", L - 1.9, 1.75, { italic: true, size: 16 }); p.text("f(z)", R - 1.8, 1.75, { italic: true, size: 16 });
    });
    say([["圓內的根", inside, "--a"], ["已繞原點", `${fmt(turn / (2 * Math.PI))} 圈`, "--b"]]);
  };
  const c = new Controls(stage, update)
    .slider("r", "半徑", { min: 0.3, max: 1.9, value: 1 })
    .slider("t", "走過的角度", { min: 0, max: 6.28, value: 6.28 })
    .play("t", { from: 0, to: 2 * Math.PI, seconds: 7 });
  update({ ...c.v, t: 2 * Math.PI });
}

import { Plane, Controls, readout, fmt, sample } from "./_kit.js";

/** x'' + 2ζx' + x = 0，x(0) = 1，x'(0) = 0 */
function motion(z) {
  if (Math.abs(z - 1) < 1e-6) return (t) => (1 + t) * Math.exp(-t);
  if (z < 1) {
    const w = Math.sqrt(1 - z * z);
    return (t) => Math.exp(-z * t) * (Math.cos(w * t) + (z / w) * Math.sin(w * t));
  }
  const s = Math.sqrt(z * z - 1), a = -z + s, b = -z - s;
  return (t) => (a * Math.exp(b * t) - b * Math.exp(a * t)) / (a - b);
}

export default function (stage) {
  const p = new Plane(stage, { x: [-5.5, 25], y: [-1.25, 1.35], ratio: 0.5, label: "阻尼振動的位移與時間" });
  const say = readout(stage);
  const update = ({ z, t }) => {
    const x = motion(z);
    p.draw(() => {
      p.path([[0, 0], [25, 0]], { color: "--rule-strong", width: 1 });
      p.path([[0, -1.2], [0, 1.2]], { color: "--rule-strong", width: 1 });
      p.text("時間", 24.6, 0, { dy: 18, size: 12, color: "--muted", align: "right" });
      if (z > 0 && z < 1)
        for (const s of [1, -1]) p.path(sample(0, 25, (u) => (s * Math.exp(-z * u)) / Math.sqrt(1 - z * z)), { color: "--muted", width: 1, dash: [4, 4] });
      p.path(sample(0, 25, motion(1)), { color: "--rule-strong", width: 1.5 });
      p.path(sample(0, 25, x, 600), { color: "--a", width: 1.5, alpha: 0.45 });
      p.path(sample(0, t, x, 600), { color: "--a", width: 3 });
      // 彈簧掛著重物
      const y = x(t), top = 1.3, coil = Array.from({ length: 21 }, (_, i) => [-3 + (i % 20 ? (i % 2 ? 0.5 : -0.5) : 0), top + ((y + 0.12 - top) * i) / 20]);
      p.path(coil, { color: "--muted", width: 1.5 });
      p.path([[-4, y - 0.12], [-2, y - 0.12], [-2, y + 0.12], [-4, y + 0.12]], { fill: "--a", color: "--a", width: 1, close: true });
      p.path([[-2, y], [t, y]], { color: "--rule-strong", width: 1, dash: [3, 5] });
      p.dot(t, y, "--a", 5);
    });
    const kind = Math.abs(z - 1) < 1e-6 ? "臨界阻尼" : z < 1 ? (z ? "次阻尼" : "沒有阻尼") : "過阻尼";
    say([["類型", kind, "--a"], ["位移", fmt(x(t))], ["灰線", "臨界阻尼"]]);
  };
  const c = new Controls(stage, update)
    .slider("z", "阻尼比 ζ", { min: 0, max: 3, step: 0.05, value: 0.15 })
    .slider("t", "時間", { min: 0, max: 25, step: 0.05, value: 6, digits: 1 })
    .play("t", { from: 0, to: 25, seconds: 10 });
  update(c.v);
}

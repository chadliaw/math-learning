import { Plane, Controls, readout, fmt, sample } from "./_kit.js";

const W1 = 1, W2 = Math.sqrt(3); // 兩個相同質點、三條相同彈簧

export default function (stage) {
  const p = new Plane(stage, { x: [0, 30], y: [-5.2, 3.2], ratio: 0.58, label: "兩個質點的耦合振動" });
  const say = readout(stage);
  const update = ({ a, b, t }) => {
    const x1 = (u) => a * Math.cos(W1 * u) + b * Math.cos(W2 * u);
    const x2 = (u) => a * Math.cos(W1 * u) - b * Math.cos(W2 * u);
    const A = 10 + 2.4 * x1(t), B = 20 + 2.4 * x2(t);
    p.draw(() => {
      const spring = (from, to) => p.path(Array.from({ length: 25 }, (_, i) =>
        [from + ((to - from) * i) / 24, 2 + (i % 24 ? (i % 2 ? 0.28 : -0.28) : 0)]), { color: "--muted", width: 1.5 });
      for (const x of [0.15, 29.85]) p.path([[x, 1.2], [x, 2.8]], { color: "--ink", width: 4 });
      spring(0.15, A - 0.8); spring(A + 0.8, B - 0.8); spring(B + 0.8, 29.85);
      for (const x of [10, 20]) p.path([[x, 1.1], [x, 1.35]], { color: "--rule-strong", width: 1.5 });
      for (const [x, color] of [[A, "--a"], [B, "--b"]])
        p.path([[x - 0.8, 1.5], [x + 0.8, 1.5], [x + 0.8, 2.5], [x - 0.8, 2.5]], { color, fill: color, width: 1, close: true });
      for (const [f, base, color] of [[x1, -0.9, "--a"], [x2, -3.6, "--b"]]) {
        p.path([[0, base], [30, base]], { color: "--rule-strong", width: 1 });
        p.path(sample(0, 30, (u) => base + 0.75 * f(u), 600), { color, width: 1.5, alpha: 0.4 });
        p.path(sample(0, t, (u) => base + 0.75 * f(u), 600), { color, width: 2.5 });
        p.dot(t, base + 0.75 * f(t), color, 4);
      }
    });
    say([["左邊的位移", fmt(x1(t)), "--a"], ["右邊的位移", fmt(x2(t)), "--b"]]);
  };
  const c = new Controls(stage, update)
    .slider("a", "同向模態 (1, 1)", { min: 0, max: 0.75, value: 0.6 })
    .slider("b", "反向模態 (1, −1)", { min: 0, max: 0.75, value: 0.4 })
    .slider("t", "時間", { min: 0, max: 30, step: 0.05, value: 8, digits: 1 })
    .play("t", { from: 0, to: 30, seconds: 14 });
  update(c.v);
}

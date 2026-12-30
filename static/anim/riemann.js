import { Plane, Controls, readout, fmt } from "./_kit.js";

export default function (stage) {
  const f = (x) => 0.25 * x * x + 0.5, F = (x) => (x * x * x) / 12 + x / 2, A = 0, B = 4;
  const shift = { 左端點: 0, 中點: 0.5, 右端點: 1 };
  const p = new Plane(stage, { x: [-0.3, 4.4], y: [-0.65, 5], label: "黎曼和" });
  const say = readout(stage);
  const update = ({ n, pick }) => {
    n = Math.round(n);
    const w = (B - A) / n;
    let sum = 0;
    const bars = Array.from({ length: n }, (_, i) => {
      const y = f(A + (i + shift[pick]) * w);
      sum += y * w;
      return [A + i * w, y];
    });
    p.draw(() => {
      for (const [x, y] of bars) {
        const box = [[x, 0], [x, y], [x + w, y], [x + w, 0]];
        p.path(box, { fill: "--a", width: 0, alpha: 0.22, close: true });
        p.path(box, { color: "--a", width: n > 40 ? 0.5 : 1.2, close: true });
      }
      p.axes({ ticks: 1 });
      p.path(Array.from({ length: 101 }, (_, i) => [i / 25, f(i / 25)]), { width: 2.5 });
    });
    say([["n =", n], ["黎曼和", fmt(sum, 3), "--a"], ["積分值", fmt(F(B) - F(A), 3)], ["誤差", fmt(sum - F(B) + F(A), 3)]]);
  };
  const c = new Controls(stage, update)
    .slider("n", "n", { min: 1, max: 80, step: 1, value: 6, digits: 0 })
    .choice("pick", Object.keys(shift))
    .play("n", { from: 1, to: 80, seconds: 6 });
  update(c.v);
}

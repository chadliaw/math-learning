import { Plane, Controls, readout, fmt, sample } from "./_kit.js";

const waves = {
  方波: { f: (x) => (x % 1 < 0.5 ? 1 : -1), b: (n) => (n % 2 ? 4 / (Math.PI * n) : 0) },
  鋸齒波: { f: (x) => 1 - 2 * (x % 1), b: (n) => 2 / (Math.PI * n) },
  三角波: { f: (x) => 1 - 4 * Math.abs(((x + 0.25) % 1) - 0.5), b: (n) => (n % 2 ? (8 * (n % 4 === 1 ? 1 : -1)) / (Math.PI * n) ** 2 : 0) },
};

export default function (stage) {
  const p = new Plane(stage, { x: [-0.05, 2.05], y: [-1.45, 1.45], label: "傅立葉級數的部分和" });
  const say = readout(stage);
  const update = ({ wave, n }) => {
    const { f, b } = waves[wave], N = Math.round(n);
    const S = (x) => { let s = 0; for (let k = 1; k <= N; k++) s += b(k) * Math.sin(2 * Math.PI * k * x); return s; };
    const points = sample(0, 2, S, 1600);
    p.draw(() => {
      p.axes();
      for (let k = 1; k <= Math.min(N, 5); k++) if (b(k)) p.path(sample(0, 2, (x) => b(k) * Math.sin(2 * Math.PI * k * x)), { color: "--b", width: 1, alpha: 0.55 });
      const target = sample(0, 1.9999, f, 1600).map(([x, y], i, all) => [x, i && Math.abs(y - all[i - 1][1]) > 0.5 ? NaN : y]);
      p.path(target, { color: "--muted", width: 2, dash: [5, 4] });
      p.path(points, { color: "--a", width: 2.5 });
    });
    say([["項數 N =", N], ["部分和的最大值 =", fmt(Math.max(...points.map((q) => q[1])), 3), "--a"], ["原來的最大值 =", "1"]]);
  };
  const c = new Controls(stage, update)
    .choice("wave", Object.keys(waves))
    .slider("n", "N", { min: 1, max: 60, step: 1, value: 5, digits: 0 })
    .play("n", { from: 1, to: 60, seconds: 9 });
  update(c.v);
}

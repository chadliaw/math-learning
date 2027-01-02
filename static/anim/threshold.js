import { Plane, Controls, readout, fmt } from "./_kit.js";

const MEAN = 0.25;
// 標準常態的累積分布（誤差小於 1e-7）
const normal = (z) => {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const q = Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z > 0 ? 1 - q : q;
};

export default function (stage) {
  const p = new Plane(stage, { x: [-0.17, 1.08], y: [-0.13, 1.06], ratio: 0.8, label: "門檻分布與連鎖反應" });
  const say = readout(stage);
  const update = ({ s }) => {
    const F = (x) => normal((x - MEAN) / s);
    const steps = [[0, 0]];
    let x = 0;
    for (let i = 0; i < 20000; i++) {
      const y = F(x);
      if (i < 400) steps.push([x, y], [y, y]);
      if (Math.abs(y - x) < 1e-9) break;
      x = y;
    }
    p.draw(() => {
      p.path([[0, 0], [1, 0]], { color: "--rule-strong", width: 1 });
      p.path([[0, 0], [0, 1]], { color: "--rule-strong", width: 1 });
      for (const t of [0.5, 1]) {
        p.text(`${t * 100}%`, t, 0, { dy: 16, color: "--muted", size: 12 });
        p.text(`${t * 100}%`, 0, t, { dx: -6, dy: 4, align: "right", color: "--muted", size: 12 });
      }
      p.path([[0, 0], [1, 1]], { color: "--muted", width: 1.5, dash: [5, 5] });
      p.path(Array.from({ length: 301 }, (_, i) => [i / 300, F(i / 300)]), { color: "--a", width: 2.5 });
      p.path(steps, { color: "--b", width: 1.5 });
      p.dot(x, x, "--b", 6);
    });
    say([["第一批", `${fmt(F(0) * 100, 1)}%`], ["最後加入", `${fmt(x * 100, 1)}%`, "--b"]]);
  };
  const c = new Controls(stage, update)
    .slider("s", "門檻的標準差", { min: 0.05, max: 0.25, step: 0.0005, value: 0.12, digits: 4 })
    .play("s", { from: 0.05, to: 0.25, seconds: 10 });
  update(c.v);
}

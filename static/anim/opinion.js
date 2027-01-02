import { Plane, Controls, readout } from "./_kit.js";

const N = 60, ROUNDS = 14;
let seed = 5;
const rand = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
const START = Array.from({ length: N }, rand).sort((a, b) => a - b);

export default function (stage) {
  const p = new Plane(stage, { x: [-1, ROUNDS + 0.4], y: [-0.12, 1.05], ratio: 0.66, label: "有限信任模型的意見變化" });
  const say = readout(stage);
  const update = ({ e }) => {
    const rows = [START];
    for (let t = 0; t < 200; t++) {
      const x = rows[t];
      rows.push(x.map((v) => { const near = x.filter((w) => Math.abs(w - v) <= e); return near.reduce((a, b) => a + b) / near.length; }));
    }
    const end = rows.at(-1), groups = end.filter((v, i) => !i || v - end[i - 1] > 1e-3).length;
    p.draw(() => {
      p.path([[0, 0], [ROUNDS, 0]], { color: "--rule-strong", width: 1 });
      for (let t = 0; t <= 12; t += 4) p.text(t ? `第 ${t} 輪` : "開始", t, 0, { dy: 16, color: "--muted", size: 12 });
      p.path([[-0.5, 0.5 - e / 2], [-0.5, 0.5 + e / 2]], { color: "--b", width: 4 });
      for (let i = 0; i < N; i++) p.path(rows.slice(0, ROUNDS + 1).map((r, t) => [t, r[i]]), { color: "--a", width: 1.5, alpha: 0.55 });
      end.forEach((v) => p.dot(ROUNDS, rows[ROUNDS][end.indexOf(v)], "--a", 3.5));
    });
    say([["信任的範圍", "橘色長條", "--b"], ["最後分成", `${groups} 群`, "--a"]]);
  };
  const c = new Controls(stage, update)
    .slider("e", "信任的範圍 ε", { min: 0.03, max: 0.4, step: 0.005, value: 0.12, digits: 3 })
    .play("e", { from: 0.03, to: 0.4, seconds: 12 });
  update(c.v);
}

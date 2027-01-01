import { Plane, Controls, readout, fmt } from "./_kit.js";

export default function (stage) {
  const p = new Plane(stage, { x: [-0.06, 1.06], y: [0.5, 1.06], ratio: 0.5, label: "射手的策略與進球率" });
  const say = readout(stage);
  const update = ({ p: q, ll }) => {
    const left = (t) => ll * t + 0.9 * (1 - t), right = (t) => t + 0.7 * (1 - t);
    // 進球率：踢左撲左 ll、踢左撲右 1、踢右撲左 0.9、踢右撲右 0.7
    const best = Math.min(1, Math.max(0, 0.2 / (1.2 - ll)));
    const low = (t) => Math.min(left(t), right(t));
    p.draw(() => {
      for (let v = 0.6; v < 1.01; v += 0.1) {
        p.path([[0, v], [1, v]], { color: "--rule-strong", width: 1, alpha: 0.5 });
        p.text(fmt(v, 1), 0, v, { dx: -16, dy: 4, size: 12, color: "--muted" });
      }
      p.path([[0, left(0)], [1, left(1)]], { color: "--a", width: 2, alpha: 0.6 });
      p.path([[0, right(0)], [1, right(1)]], { color: "--b", width: 2, alpha: 0.6 });
      p.path([[0, low(0)], [best, low(best)], [1, low(1)]], { width: 3.5 });
      p.path([[best, 0.53], [best, low(best)]], { color: "--muted", width: 1, dash: [4, 4] });
      p.dot(q, left(q), "--a", 4); p.dot(q, right(q), "--b", 4); p.dot(q, low(q));
      p.text("只踢右", 0, 0.5, { dy: -6, size: 12, color: "--muted", align: "left" });
      p.text("只踢左", 1, 0.5, { dy: -6, size: 12, color: "--muted", align: "right" });
    });
    say([["撲左時", fmt(left(q)), "--a"], ["撲右時", fmt(right(q)), "--b"], ["能保證", fmt(low(q))], ["最佳 p =", fmt(best)]]);
  };
  const c = new Controls(stage, update)
    .slider("p", "踢左的機率 p", { min: 0, max: 1, value: 0.7 })
    .slider("ll", "踢左又撲左的進球率", { min: 0.5, max: 0.9, value: 0.6 })
    .play("p", { from: 0, to: 1, seconds: 5 });
  update(c.v);
}

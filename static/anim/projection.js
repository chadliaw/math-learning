import { Plane, Controls, readout, fmt } from "./_kit.js";

const Y = [1.5, 3], W = [3, 1];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const best = dot(Y, W) / dot(W, W);

export default function (stage) {
  const p = new Plane(stage, { x: [-3.5, 5.5], y: [-1.4, 3.8], equal: true, label: "向量 y 到直線 span(w) 的正交投影" });
  const say = readout(stage);
  const update = ({ c }) => {
    const q = W.map((w) => c * w), z = [Y[0] - q[0], Y[1] - q[1]];
    const right = Math.abs(c - best) < 0.006;
    p.draw(() => {
      p.axes();
      p.path([[-9, -3], [9, 3]], { color: "--rule-strong", width: 2 });
      p.path([q, Y], { color: right ? "--good" : "--b", width: 3, dash: right ? [] : [6, 5] });
      if (right) {
        const u = W.map((w) => (0.22 * w) / Math.hypot(...W)), v = [-u[1], u[0]];
        p.path([[q[0] + u[0], q[1] + u[1]], [q[0] + u[0] + v[0], q[1] + u[1] + v[1]], [q[0] + v[0], q[1] + v[1]]], { color: "--good", width: 1.5 });
      }
      p.arrow([0, 0], Y, { color: "--ink" });
      p.arrow([0, 0], q, { color: "--a", width: 4 });
      p.text("y", ...Y, { dy: -10, italic: true, size: 18 });
      p.text("cw", ...q, { dy: 24, italic: true, size: 18, color: "--a" });
    });
    say([["距離 ‖y − cw‖ =", fmt(Math.hypot(...z), 3), right ? "--good" : "--b"], ["內積 ⟨y − cw, w⟩ =", fmt(dot(z, W))]]);
  };
  const c = new Controls(stage, update)
    .slider("c", "c", { min: -1, max: 1.6, step: 0.01, value: 0.2 })
    .play("c", { from: -0.6, to: best, seconds: 3 });
  update(c.v);
}

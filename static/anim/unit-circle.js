import { Plane, Controls, readout, fmt } from "./_kit.js";

export default function (stage) {
  const p = new Plane(stage, { x: [-1.4, 7.8], y: [-1.45, 1.45], equal: true, label: "單位圓與正弦波" });
  const say = readout(stage);
  const X0 = 1.35; // 右側波形的 θ = 0 位置
  const update = ({ t }) => {
    const c = Math.cos(t), s = Math.sin(t);
    p.draw(() => {
      p.path(Array.from({ length: 91 }, (_, i) => [Math.cos((i * Math.PI) / 45), Math.sin((i * Math.PI) / 45)]), { color: "--rule-strong", width: 1.5 });
      p.path([[-1.25, 0], [7.75, 0]], { color: "--rule-strong", width: 1 });
      p.path([[X0, -1.2], [X0, 1.2]], { color: "--rule-strong", width: 1 });
      ["π/2", "π", "3π/2", "2π"].forEach((l, i) => p.text(l, X0 + ((i + 1) * Math.PI) / 2, 0, { dy: 16, size: 12, color: "--muted" }));
      p.path([[0, 0], [c, s]], { width: 2 });
      p.path([[0, 0], [c, 0]], { color: "--b", width: 3 });
      p.path([[c, 0], [c, s]], { color: "--a", width: 3 });
      p.path([[c, s], [X0 + t, s]], { color: "--a", width: 1, dash: [4, 4] });
      p.path(Array.from({ length: 201 }, (_, i) => [X0 + (t * i) / 200, Math.sin((t * i) / 200)]), { color: "--a", width: 2.5 });
      p.dot(c, s); p.dot(X0 + t, s, "--a");
    });
    say([["θ =", fmt(t)], ["sin θ =", fmt(s), "--a"], ["cos θ =", fmt(c), "--b"]]);
  };
  const c = new Controls(stage, update)
    .slider("t", "θ", { min: 0, max: 6.28, value: 0.9 })
    .play("t", { from: 0, to: 2 * Math.PI, seconds: 6, loop: true });
  update(c.v);
}

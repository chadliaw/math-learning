import { Plane, Controls, readout, fmt, sample } from "./_kit.js";

export default function (stage) {
  const p = new Plane(stage, { x: [-0.02, 1.02], y: [-1.35, 1.35], ratio: 0.45, label: "取樣與混疊" });
  const say = readout(stage);
  const update = ({ f, r }) => {
    const F = Math.round(r), alias = f - F * Math.round(f / F); // 取樣後看起來的頻率
    const ok = F > 2 * f;
    p.draw(() => {
      p.axes();
      p.fn((x) => Math.cos(2 * Math.PI * f * x), { color: "--muted", width: 1.5 });
      p.path(sample(0, 1, (x) => Math.cos(2 * Math.PI * alias * x), 600), { color: "--b", width: 2.5, dash: ok ? [6, 4] : [] });
      for (let k = 0; k <= F; k++) p.dot(k / F, Math.cos((2 * Math.PI * f * k) / F), "--a", 4);
    });
    say([["訊號", `${fmt(f, 1)} Hz`], ["取樣率", `${F} Hz`, "--a"], ["看起來是", `${fmt(Math.abs(alias), 1)} Hz`, "--b"], ["", ok ? "可以還原" : "取樣不足"]]);
  };
  const c = new Controls(stage, update)
    .slider("f", "訊號頻率", { min: 1, max: 20, step: 0.5, value: 9, digits: 1 })
    .slider("r", "取樣率", { min: 4, max: 50, step: 1, value: 10, digits: 0 })
    .play("r", { from: 50, to: 4, seconds: 10 });
  update(c.v);
}

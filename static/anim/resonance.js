import { Plane, Controls, readout, fmt, sample } from "./_kit.js";

const gain = (r, z) => 1 / Math.hypot(1 - r * r, 2 * z * r);

export default function (stage) {
  const p = new Plane(stage, { x: [-0.12, 2.6], y: [-0.8, 10.6], ratio: 0.58, label: "外力頻率與放大倍率" });
  const say = readout(stage);
  const update = ({ z, r }) => {
    p.draw(() => {
      p.path([[0, 0], [2.6, 0]], { color: "--rule-strong", width: 1 });
      p.path([[0, 0], [0, 10.4]], { color: "--rule-strong", width: 1 });
      for (const x of [0.5, 1, 1.5, 2, 2.5]) p.text(String(x), x, 0, { dy: 16, size: 12, color: "--muted" });
      for (const y of [1, 5, 10]) {
        p.path([[0, y], [2.6, y]], { color: "--rule", width: 1 });
        p.text(`${y} 倍`, 0.03, y, { dy: -5, size: 12, color: "--muted", align: "left" });
      }
      p.path([[1, 0], [1, 10.4]], { color: "--muted", width: 1, dash: [4, 4] });
      for (const s of [0.05, 0.1, 0.2, 0.5, 1]) p.path(sample(0, 2.6, (x) => gain(x, s), 500), { color: "--rule-strong", width: 1.2 });
      p.path(sample(0, 2.6, (x) => gain(x, z), 700), { color: "--a", width: 3 });
      p.dot(r, gain(r, z), "--b", 6);
    });
    const peak = z < Math.SQRT1_2 ? 1 / (2 * z * Math.sqrt(1 - z * z)) : 1;
    say([["目前的倍率", fmt(gain(r, z)), "--b"], ["共振峰", z < Math.SQRT1_2 ? `${fmt(peak)} 倍` : "沒有峰"], ["相位落後", `${fmt((Math.atan2(2 * z * r, 1 - r * r) * 180) / Math.PI, 0)}°`]]);
  };
  const c = new Controls(stage, update)
    .slider("r", "外力頻率 ÷ 自然頻率", { min: 0, max: 2.5, value: 0.6 })
    .slider("z", "阻尼比 ζ", { min: 0.05, max: 1, value: 0.08 })
    .play("r", { from: 0, to: 2.5, seconds: 7 });
  update(c.v);
}

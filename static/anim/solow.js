import { Plane, Controls, readout, fmt, sample } from "./_kit.js";

const D = 0.1, ALPHA = 0.5;

export default function (stage) {
  const p = new Plane(stage, { x: [-1, 21], y: [-0.25, 2.3], ratio: 0.58, label: "投資、損耗與資本" });
  const say = readout(stage);
  const update = ({ s, k0, years }) => {
    const star = (s / D) ** (1 / (1 - ALPHA));
    const ks = [k0];
    for (let t = 0; t < Math.round(years); t++) ks.push((1 - D) * ks[t] + s * ks[t] ** ALPHA);
    const k = ks.at(-1);
    p.draw(() => {
      p.path([[0, 0], [20.5, 0]], { color: "--rule-strong", width: 1 });
      for (const x of [5, 10, 15, 20]) p.text(String(x), x, 0, { dy: 16, size: 12, color: "--muted" });
      p.path(sample(0, 20.5, (x) => s * x ** ALPHA, 300), { color: "--a", width: 2.5 });
      p.path([[0, 0], [20.5, 20.5 * D]], { color: "--b", width: 2 });
      p.path([[star, 0], [star, star * D]], { color: "--muted", width: 1, dash: [4, 4] });
      p.path([[k, D * k], [k, s * k ** ALPHA]], { color: "--good", width: 3 });
      ks.forEach((x) => p.dot(x, 0, "--muted", 3));
      p.dot(k, 0);
      p.text("投資", 20, s * 20 ** ALPHA, { dy: -10, size: 13, color: "--a", align: "right" });
      p.text("損耗", 20, 2, { dy: -12, size: 13, color: "--b", align: "right" });
    });
    say([["資本", fmt(k)], ["穩定狀態", fmt(star)], ["今年淨增加", fmt(s * k ** ALPHA - D * k, 3), "--good"]]);
  };
  const c = new Controls(stage, update)
    .slider("years", "經過的年數", { min: 0, max: 80, step: 1, value: 10, digits: 0 })
    .slider("s", "儲蓄率", { min: 0.1, max: 0.42, value: 0.3 })
    .slider("k0", "起始的資本", { min: 0.5, max: 20, value: 1, digits: 1 })
    .play("years", { from: 0, to: 80, seconds: 8 });
  update(c.v);
}

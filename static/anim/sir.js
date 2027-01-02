import { Plane, Controls, readout, fmt } from "./_kit.js";

const DAYS = 200, RECOVER = 1 / 7, START = 1e-3, H = 0.1;

export default function (stage) {
  const p = new Plane(stage, { x: [-32, DAYS + 4], y: [-0.13, 1.06], ratio: 0.6, label: "SIR 模型的疫情曲線" });
  const say = readout(stage);
  const update = ({ R, v }) => {
    let s = (1 - v) * (1 - START), i = (1 - v) * START, peak = i;
    const first = s + i, S = [], I = [], f = (a, b) => [-R * RECOVER * a * b, (R * a - 1) * RECOVER * b];
    for (let k = 0; k <= 30000; k++) { // 圖只畫前 200 天，總人數算到結束為止
      if (k <= DAYS / H && k % 5 === 0) { S.push([k * H, s]); I.push([k * H, i]); }
      const [a1, b1] = f(s, i), [a2, b2] = f(s + (H * a1) / 2, i + (H * b1) / 2);
      s += H * a2; i += H * b2; peak = Math.max(peak, i);
    }
    p.draw(() => {
      p.path([[0, 0], [DAYS, 0]], { color: "--rule-strong", width: 1 });
      p.path([[0, 0], [0, 1]], { color: "--rule-strong", width: 1 });
      for (const t of [50, 100, 150]) p.text(`${t} 天`, t, 0, { dy: 16, color: "--muted", size: 12 });
      for (const t of [0.5, 1]) p.text(`${t * 100}%`, 0, t, { dx: -5, dy: 4, align: "right", color: "--muted", size: 12 });
      p.path([[0, 1 / R], [DAYS, 1 / R]], { color: "--muted", width: 1.5, dash: [5, 5] });
      p.text("門檻 1/R₀", DAYS, 1 / R, { dy: -6, align: "right", color: "--muted", size: 12 });
      p.path([[0, 0], ...I, [DAYS, 0]], { fill: "--b", width: 0, alpha: 0.25 });
      p.path(I, { color: "--b", width: 2.5 });
      p.path(S, { color: "--a", width: 2.5 });
    });
    say([["可能被感染", "藍線", "--a"], ["同時感染最多", `${fmt(peak * 100, 1)}%`, "--b"], ["最後感染過", `${fmt((first - s) * 100, 1)}%`]]);
  };
  const c = new Controls(stage, update)
    .slider("R", "基本再生數 R₀", { min: 1, max: 6, step: 0.05, value: 2.5 })
    .slider("v", "事先免疫的比例", { min: 0, max: 0.95, value: 0 })
    .play("v", { from: 0, to: 0.95, seconds: 10 });
  update(c.v);
}

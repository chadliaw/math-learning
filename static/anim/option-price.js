import { Plane, Controls, readout, fmt, sample } from "./_kit.js";

// 標準常態累積分布（Abramowitz–Stegun 7.1.26，誤差小於 1.5e-7）
export function N(x) {
  const z = Math.abs(x) / Math.SQRT2, t = 1 / (1 + 0.3275911 * z);
  const erf = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z);
  return x < 0 ? (1 - erf) / 2 : (1 + erf) / 2;
}
const K = 100, R = 0.03;
export function call(S, T, v) {
  if (T < 1e-6) return [Math.max(S - K, 0), S > K ? 1 : 0];
  const s = v * Math.sqrt(T), d = (Math.log(S / K) + (R + (v * v) / 2) * T) / s;
  return [S * N(d) - K * Math.exp(-R * T) * N(d - s), N(d)];
}

export default function (stage) {
  const p = new Plane(stage, { x: [44, 166], y: [-8, 72], label: "選擇權價格與股價" });
  const say = readout(stage);
  const update = ({ type, S, T, v }) => {
    const put = type === "賣權";
    const value = (x, t) => { const [c] = call(x, t, v); return put ? c - x + K * Math.exp(-R * t) : c; };
    const delta = call(S, T, v)[1] - (put ? 1 : 0), now = value(S, T);
    p.draw(() => {
      p.path([[50, 0], [160, 0]], { color: "--rule-strong", width: 1 });
      [60, 80, 100, 120, 140, 160].forEach((x) => p.text(String(x), x, 0, { dy: 16, size: 12, color: "--muted" }));
      p.path(sample(50, 160, (x) => value(x, 0), 220), { color: "--muted", width: 2, dash: [6, 4] });
      p.path(sample(50, 160, (x) => value(x, T), 220), { color: "--a", width: 2.5 });
      p.path([[S - 18, now - 18 * delta], [S + 18, now + 18 * delta]], { color: "--b", width: 2 });
      p.dot(S, now, "--a");
    });
    say([["價格", fmt(now), "--a"], ["切線斜率 Δ", fmt(delta), "--b"], ["履約價", K], ["利率", "3%"]]);
  };
  const c = new Controls(stage, update)
    .choice("type", ["買權", "賣權"])
    .slider("S", "股價", { min: 60, max: 150, step: 1, value: 100, digits: 0 })
    .slider("T", "剩餘時間（年）", { min: 0, max: 2, value: 1 })
    .slider("v", "波動率 σ", { min: 0.05, max: 0.8, value: 0.3 })
    .play("T", { from: 2, to: 0, seconds: 6 });
  update(c.v);
}

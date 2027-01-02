import { Plane, Controls, readout, fmt } from "./_kit.js";

const PRESETS = { 螺線: [-0.5, 1.5], 節點: [-2.5, 1], 中心: [0, 1.5], 鞍點: [0, -1], 不穩定螺線: [0.5, 1.5] };
const STARTS = [[3, 0], [-3, 0], [0, 2.4], [0, -2.4], [2.5, 2], [-2.5, -2], [2.5, -2], [-2.5, 2]];

function kind(T, D) {
  const d = T * T - 4 * D, flow = T < 0 ? "流向原點" : "流離原點";
  if (Math.abs(D) < 1e-9) return "退化（行列式為 0）";
  if (D < 0) return "鞍點";
  if (Math.abs(T) < 1e-9) return "中心";
  if (Math.abs(d) < 1e-9) return `退化節點，${flow}`;
  return `${d > 0 ? "節點" : "螺線"}，${flow}`;
}

export default function (stage) {
  const p = new Plane(stage, { x: [-4, 4], y: [-2.9, 2.9], equal: true, label: "線性系統的相平面" });
  const say = readout(stage);
  let extra = [];
  const draw = ({ T, D }) => {
    // x' = y，y' = −Dx + Ty：跡是 T，行列式是 D
    const f = ([x, y]) => [y, -D * x + T * y];
    const trace = (start, h) => {
      const out = [start];
      let s = start;
      for (let i = 0; i < 900 && Math.hypot(...s) < 9 && Math.hypot(...s) > 0.01; i++) {
        const mid = f(s), m = [s[0] + (h / 2) * mid[0], s[1] + (h / 2) * mid[1]], k = f(m);
        s = [s[0] + h * k[0], s[1] + h * k[1]];
        out.push(s);
      }
      return out;
    };
    p.draw(() => {
      p.axes({ ticks: 1 });
      for (const [list, color] of [[STARTS, "--a"], [extra, "--b"]])
        for (const s of list) {
          p.path(trace(s, -0.02), { color, width: 1.8 });
          p.path(trace(s, 0.02), { color, width: 1.8 });
          const v = f(s), n = Math.hypot(...v);
          if (n > 1e-6) p.arrow(s, [s[0] + (0.28 * v[0]) / n, s[1] + (0.28 * v[1]) / n], { color, width: 2 });
        }
      const d = T * T - 4 * D;
      if (d > 1e-9) for (const s of [1, -1]) { // 特徵向量 (1, λ)
        const l = (T + s * Math.sqrt(d)) / 2;
        p.path([[-9, -9 * l], [9, 9 * l]], { color: "--ink", width: 1.5, dash: [6, 5] });
      }
      p.dot(0, 0, "--ink", 5);
    });
    const d = T * T - 4 * D;
    say([["類型", kind(T, D)], ["特徵值", d >= 0
      ? `${fmt((T + Math.sqrt(d)) / 2)}、${fmt((T - Math.sqrt(d)) / 2)}` : `${fmt(T / 2)} ± ${fmt(Math.sqrt(-d) / 2)}i`]]);
  };
  const c = new Controls(stage, (v, key) => {
    extra = [];
    if (key === "name") { [v.T, v.D] = PRESETS[v.name]; c.sync.T(); c.sync.D(); }
    draw(v);
  })
    .choice("name", Object.keys(PRESETS))
    .slider("T", "跡 τ", { min: -3, max: 3, step: 0.05, value: -0.5 })
    .slider("D", "行列式 Δ", { min: -2, max: 3, step: 0.05, value: 1.5 });
  p.canvas.addEventListener("click", (e) => { extra = [...extra.slice(-4), p.at(e)]; draw(c.v); });
  draw(c.v);
}

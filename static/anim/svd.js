import { Plane, Controls, readout, fmt } from "./_kit.js";

const PRESETS = { 一般: [[1.5, 0], [2, 2.5]].map((r) => r.map((x) => x * 0.8)), 推移: [[1, 1], [0, 1]], 對稱: [[2, 1], [1, 2]], 壓扁: [[1, 2], [0.5, 1]] };

/** 2×2 奇異值與右奇異向量：AᵀA 的特徵值與特徵方向 */
function svd([[a, b], [c, d]]) {
  const p = a * a + c * c, q = a * b + c * d, r = b * b + d * d;
  const th = Math.atan2(2 * q, p - r) / 2, mid = (p + r) / 2, half = Math.hypot((p - r) / 2, q);
  return { s: [Math.sqrt(mid + half), Math.sqrt(Math.max(0, mid - half))], v: [[Math.cos(th), Math.sin(th)], [-Math.sin(th), Math.cos(th)]] };
}

export default function (stage) {
  const p = new Plane(stage, { x: [-5.2, 5.2], y: [-3.3, 3.3], equal: true, label: "矩陣把單位圓變成橢圓" });
  const say = readout(stage);
  const circle = Array.from({ length: 181 }, (_, i) => [Math.cos((i * Math.PI) / 90), Math.sin((i * Math.PI) / 90)]);
  const update = ({ t, name }) => {
    const M = PRESETS[name], { s, v } = svd(M);
    const A = M.map((row, i) => row.map((m, j) => (i === j ? 1 - t : 0) + m * t));
    const T = ([x, y]) => [A[0][0] * x + A[0][1] * y, A[1][0] * x + A[1][1] * y];
    p.draw(() => {
      p.axes();
      p.path(circle, { color: "--rule-strong", width: 1.5, dash: [5, 5] });
      p.path(circle.map(T), { color: "--ink", width: 2.5 });
      p.arrow([0, 0], T(v[0]), { color: "--a", width: 4 });
      p.arrow([0, 0], T(v[1]), { color: "--b", width: 4 });
    });
    say([["σ₁ =", fmt(s[0]), "--a"], ["σ₂ =", fmt(s[1]), "--b"],
      ["v₁ =", `(${v[0].map((x) => fmt(x)).join(", ")})`, "--a"], ["v₂ =", `(${v[1].map((x) => fmt(x)).join(", ")})`, "--b"]]);
  };
  const c = new Controls(stage, (v, key) => {
    if (key === "name") { v.t = 1; c.sync.t(); }
    update(v);
  })
    .slider("t", "變換進度", { min: 0, max: 1, value: 1 })
    .choice("name", Object.keys(PRESETS))
    .play("t", { from: 0, to: 1, seconds: 2.5 });
  update(c.v);
}

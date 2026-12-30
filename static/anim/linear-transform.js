import { Plane, Controls, readout, fmt } from "./_kit.js";

const PRESETS = {
  旋轉: [[0, -1], [1, 0]],
  推移: [[1, 1], [0, 1]],
  縮放: [[2, 0], [0, 0.5]],
  對稱: [[2, 1], [1, 2]],
  翻面: [[0, 1], [1, 0]],
  壓扁: [[1, 0.5], [1, 0.5]],
};

/** 實特徵對（單位特徵向量）；沒有實特徵值時回傳空陣列 */
function eigen([[a, b], [c, d]]) {
  const mid = (a + d) / 2, disc = mid * mid - (a * d - b * c);
  if (disc < -1e-9) return [];
  const r = Math.sqrt(Math.max(0, disc));
  return (r < 1e-9 ? [mid] : [mid + r, mid - r]).map((l) => {
    let v = Math.abs(b) > 1e-9 ? [b, l - a] : Math.abs(c) > 1e-9 ? [l - d, c] : Math.abs(l - a) < 1e-9 ? [1, 0] : [0, 1];
    const n = Math.hypot(...v);
    return { value: l, v: v.map((x) => x / n) };
  });
}

export default function (stage, { show = "", preset = "旋轉" }) {
  const p = new Plane(stage, { x: [-5, 5], y: [-3.2, 3.2], equal: true, label: "線性變換作用在格線上" });
  const say = readout(stage);
  const update = ({ t, name }) => {
    const M = PRESETS[name];
    let A;
    if (name === "旋轉") { // 沿圓弧轉，而非逐項內插，中途才不會縮小
      const th = (t * Math.PI) / 2;
      A = [[Math.cos(th), -Math.sin(th)], [Math.sin(th), Math.cos(th)]];
    } else A = M.map((row, i) => row.map((m, j) => (i === j ? 1 : 0) * (1 - t) + m * t));
    const T = ([x, y]) => [A[0][0] * x + A[0][1] * y, A[1][0] * x + A[1][1] * y];
    const det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
    const pairs = show === "eigen" ? eigen(M) : [];
    p.draw(() => {
      for (let k = -10; k <= 10; k++) {
        p.path([[k, -10], [k, 10]], { color: "--rule", width: 1 });
        p.path([[-10, k], [10, k]], { color: "--rule", width: 1 });
      }
      for (let k = -10; k <= 10; k++) {
        const o = { color: "--rule-strong", width: k ? 1 : 2 };
        p.path([T([k, -10]), T([k, 10])], o);
        p.path([T([-10, k]), T([10, k])], o);
      }
      if (show === "det")
        p.path([[0, 0], [1, 0], [1, 1], [0, 1]].map(T), { fill: det < 0 ? "--bad" : "--ink", color: "--ink", width: 1.5, alpha: 0.3, close: true });
      if (show === "eigen") {
        for (let i = 0; i < 12; i++) { // 一圈普通向量，對照誰轉了向
          const th = (i * Math.PI) / 6 + 0.1;
          p.arrow([0, 0], T([Math.cos(th), Math.sin(th)]), { color: "--muted", width: 1 });
        }
        for (const { v } of pairs) {
          p.path([[-9 * v[0], -9 * v[1]], [9 * v[0], 9 * v[1]]], { color: "--ink", width: 1.5, dash: [6, 5] });
          p.arrow([0, 0], T(v), { color: "--ink", width: 4 });
        }
      } else {
        p.arrow([0, 0], T([1, 0]), { color: "--a", width: 4 });
        p.arrow([0, 0], T([0, 1]), { color: "--b", width: 4 });
      }
    });
    const items = [];
    if (show !== "eigen") items.push(
      ["第一行", `(${fmt(A[0][0])}, ${fmt(A[1][0])})`, "--a"],
      ["第二行", `(${fmt(A[0][1])}, ${fmt(A[1][1])})`, "--b"]);
    if (show === "det") items.push(["det =", fmt(det)]);
    if (show === "eigen") items.push(pairs.length
      ? ["特徵值", pairs.map((e) => fmt(e.value)).join("、")]
      : ["沒有實數特徵值，", "每個方向都轉了"]);
    say(items);
  };
  const c = new Controls(stage, (v, key) => {
    if (key === "name") { v.t = 1; c.sync.t(); }
    update(v);
  })
    .slider("t", "變換進度", { min: 0, max: 1, value: 1 })
    .choice("name", Object.keys(PRESETS), preset)
    .play("t", { from: 0, to: 1, seconds: 2.5 });
  update(c.v);
}

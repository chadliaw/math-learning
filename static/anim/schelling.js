import { Plane, Controls, readout } from "./_kit.js";

const M = 20, N = M * M;
const near = Array.from({ length: N }, (_, i) => {
  const r = Math.floor(i / M), c = i % M, out = [];
  for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1])
    if (a || b) out.push(((r + a + M) % M) * M + ((c + b + M) % M));
  return out;
});

/** 從同一個隨機狀態開始，記錄每一次互換 */
function simulate(need) {
  let seed = 2024;
  const rand = (n) => { seed = (seed * 48271) % 2147483647; return Math.floor((seed / 2147483647) * n); };
  const type = Array.from({ length: N }, (_, i) => i % 2);
  for (let i = N - 1; i > 0; i--) { const j = rand(i + 1); [type[i], type[j]] = [type[j], type[i]]; }
  const start = [...type], swaps = [];
  for (;;) {
    const sad = [[], []];
    type.forEach((t, i) => { if (near[i].filter((j) => type[j] === t).length < need) sad[t].push(i); });
    if (!sad[0].length || !sad[1].length) return { start, swaps };
    const x = sad[0][rand(sad[0].length)], y = sad[1][rand(sad[1].length)];
    [type[x], type[y]] = [type[y], type[x]];
    swaps.push([x, y]);
  }
}

export default function (stage) {
  const p = new Plane(stage, { x: [-6, M + 6], y: [-0.5, M + 0.5], equal: true, label: "棋盤上的謝林模型" });
  const say = readout(stage);
  const runs = {};
  const update = ({ need, t }) => {
    const r = parseInt(need, 10), run = (runs[r] ??= simulate(r));
    const type = [...run.start], step = Math.round(t * run.swaps.length);
    run.swaps.slice(0, step).forEach(([x, y]) => { [type[x], type[y]] = [type[y], type[x]]; });
    const same = type.map((v, i) => near[i].filter((j) => type[j] === v).length);
    p.draw(() => type.forEach((v, i) => {
      const x = i % M, y = Math.floor(i / M), color = v ? "--a" : "--b";
      p.path([[x + 0.06, y + 0.06], [x + 0.94, y + 0.06], [x + 0.94, y + 0.94], [x + 0.06, y + 0.94]], { fill: color, width: 0, close: true });
      if (same[i] < r) p.dot(x + 0.5, y + 0.5, "--paper", Math.max(2, p.w / 190));
    }));
    say([["已搬家", `${step} 次`], ["同類鄰居", `${Math.round((same.reduce((a, b) => a + b) / (8 * N)) * 100)}%`],
      ["不滿意（有圓點）", `${same.filter((s) => s < r).length} 戶`]]);
  };
  const c = new Controls(stage, update)
    .choice("need", ["2 位", "3 位", "4 位"], "3 位")
    .slider("t", "進度", { min: 0, max: 1, value: 0 })
    .play("t", { from: 0, to: 1, seconds: 8 });
  update(c.v);
}

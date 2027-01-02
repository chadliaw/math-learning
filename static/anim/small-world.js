import { Plane, Controls, readout, fmt } from "./_kit.js";

const N = 100, K = 3; // 環狀格子：每點與左右各 K 個相連
let seed = 11;
const rand = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
// 每條邊事先抽好：改接的門檻與新對象，滑桿移動時結果才會連續
const edges = [];
for (let d = 1; d <= K; d++) for (let i = 0; i < N; i++)
  edges.push({ a: i, b: (i + d) % N, when: rand(), to: (i + K + 1 + Math.floor(rand() * (N - 2 * K - 1))) % N });

function build(q) {
  const near = Array.from({ length: N }, () => new Set());
  const join = (a, b) => { near[a].add(b); near[b].add(a); };
  const list = edges.map(({ a, b, when, to }) => ({ a, b: when < q ? to : b, far: when < q }));
  list.forEach((e) => join(e.a, e.b));
  let cluster = 0, total = 0, pairs = 0;
  near.forEach((set, v) => {
    const f = [...set];
    let c = 0;
    f.forEach((x, i) => f.slice(i + 1).forEach((y) => { c += near[x].has(y); }));
    if (f.length > 1) cluster += c / ((f.length * (f.length - 1)) / 2);
    const dist = new Map([[v, 0]]), queue = [v];
    for (const u of queue) for (const w of near[u]) if (!dist.has(w)) { dist.set(w, dist.get(u) + 1); queue.push(w); }
    dist.forEach((d) => { total += d; });
    pairs += dist.size - 1;
  });
  return { list, cluster: cluster / N, distance: total / pairs };
}

export default function (stage) {
  const p = new Plane(stage, { x: [-1.9, 1.9], y: [-1.1, 1.1], equal: true, label: "環狀格子逐漸改接成小世界網路" });
  const say = readout(stage);
  const at = (i, r = 1) => [r * Math.sin((2 * Math.PI * i) / N), r * Math.cos((2 * Math.PI * i) / N)];
  const base = build(0);
  const update = ({ q }) => {
    const g = build(q);
    p.draw(() => {
      for (const e of g.list) if (!e.far) p.path([at(e.a), at(e.b)], { color: "--rule-strong", width: 1 });
      for (const e of g.list) if (e.far) p.path([at(e.a), at(e.b)], { color: "--b", width: 1 });
      for (let i = 0; i < N; i++) p.dot(...at(i), "--a", 2.5);
    });
    say([["平均距離", `${fmt(g.distance, 1)}（原本 ${fmt(base.distance, 1)}）`, "--b"],
      ["聚集係數", `${fmt(g.cluster)}（原本 ${fmt(base.cluster)}）`, "--a"]]);
  };
  const c = new Controls(stage, update)
    .slider("q", "改接的機率", { min: 0, max: 1, value: 0.03 })
    .play("q", { from: 0, to: 1, seconds: 12 });
  update(c.v);
}

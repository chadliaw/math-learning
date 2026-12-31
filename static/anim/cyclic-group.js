import { Plane, Controls, readout } from "./_kit.js";

const COLORS = ["--a", "--b", "--good", "--bad", "--linalg", "--algebra"];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

// Z_n 的循環子群 <k>；show: cosets 時以顏色標出它的陪集
export default function (stage, { show = "" }) {
  const p = new Plane(stage, { x: [-2.4, 2.4], y: [-1.35, 1.35], equal: true, label: "Zₙ 中由 k 生成的子群" });
  const say = readout(stage);
  const cosets = show === "cosets";
  const update = ({ n, k, step }) => {
    const d = gcd(n, k), order = n / d;
    const at = (i, r = 1) => [r * Math.sin((2 * Math.PI * i) / n), r * Math.cos((2 * Math.PI * i) / n)];
    const done = cosets ? order : Math.min(Math.round(step), order);
    const visited = new Set(Array.from({ length: done + 1 }, (_, i) => (i * k) % n));
    p.draw(() => {
      p.path(Array.from({ length: 121 }, (_, i) => [Math.cos((i * Math.PI) / 60), Math.sin((i * Math.PI) / 60)]), { color: "--rule", width: 1 });
      for (let c = 0; c < (cosets ? d : 1); c++)
        for (let i = 0; i < done; i++) {
          const from = at((c + i * k) % n), to = at((c + (i + 1) * k) % n);
          if (cosets) p.path([from, to], { color: COLORS[c], width: 1.5 });
          else p.arrow(from, from.map((v, j) => v + (to[j] - v) * 0.93), { color: "--a", width: 2 });
        }
      for (let i = 0; i < n; i++) {
        const on = cosets || visited.has(i);
        p.dot(...at(i), cosets ? COLORS[i % d] : on ? "--a" : "--rule-strong", on ? 8 : 5);
        const [x, y] = at(i, 1.2);
        p.text(String(i), x, y, { dy: 5, color: on ? "--ink" : "--muted" });
      }
    });
    const set = (c) => `{${Array.from({ length: order }, (_, i) => c + i * d).join(", ")}}`;
    say(cosets
      ? [["⟨k⟩ =", set(0), "--a"], ["每個陪集", `${order} 個元素`], ["陪集", `${d} 個`]]
      : [["⟨k⟩ =", set(0), "--a"], ["k 的階", order], [order === n ? "k 是生成元" : "k 不是生成元", ""]]);
  };
  const c = new Controls(stage, (v, key) => {
    if (v.k >= v.n) { v.k = v.n - 1; c.sync.k(); }
    if (!cosets && key !== "step") { v.step = 12; c.sync.step(); }
    update(v);
  })
    .slider("n", "n", { min: 2, max: 12, step: 1, value: 12, digits: 0 })
    .slider("k", "k", { min: 1, max: 11, step: 1, value: cosets ? 4 : 5, digits: 0 });
  if (!cosets) c.slider("step", "步數", { min: 0, max: 12, step: 1, value: 12, digits: 0 }).play("step", { from: 0, to: 12, seconds: 7 });
  update(c.v);
}

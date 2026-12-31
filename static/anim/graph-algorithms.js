import { Plane, Controls, readout } from "./_kit.js";

const NODES = { A: [0, 2], B: [2.4, 3.6], C: [2.4, 0.4], D: [4.8, 2], E: [7.2, 3.6], F: [7.2, 0.4], G: [9.6, 2] };
const EDGES = [["A", "B", 4], ["A", "C", 1], ["B", "C", 2], ["B", "D", 5], ["C", "D", 8], ["B", "E", 10], ["D", "E", 3], ["D", "F", 6], ["C", "F", 12], ["E", "G", 7], ["F", "G", 9]];
const id = (u, v) => [u, v].sort().join("");
const near = (u) => EDGES.flatMap(([a, b, w]) => (a === u ? [[b, w]] : b === u ? [[a, w]] : [])).sort((p, q) => (p[0] < q[0] ? -1 : 1));

/** 每個步驟：done 已確定的頂點、seen 已發現的頂點、now 目前的頂點、label 頂點旁的數字、tree/reject/look 邊 */
export const RUN = {
  廣度優先() {
    const d = { A: 0 }, from = {}, done = [], queue = ["A"], out = [];
    const snap = (now, note) => out.push({
      now, note, done: [...done], seen: Object.keys(d), label: { ...d }, tree: Object.entries(from).map(([v, u]) => id(u, v)), reject: [],
      info: [["佇列", queue.join(" ") || "空"]],
    });
    snap(null, "起點 A 放進佇列");
    while (queue.length) {
      const u = queue.shift(), fresh = near(u).map(([v]) => v).filter((v) => !(v in d));
      for (const v of fresh) { d[v] = d[u] + 1; from[v] = u; queue.push(v); }
      done.push(u);
      snap(u, fresh.length ? `取出 ${u}，發現 ${fresh.join("、")}` : `取出 ${u}，沒有新的鄰居`);
    }
    return out;
  },
  戴克斯特拉() {
    const d = Object.fromEntries(Object.keys(NODES).map((v) => [v, Infinity])), from = {}, done = [], out = [];
    d.A = 0;
    const snap = (now, note) => out.push({
      now, note, done: [...done], seen: Object.keys(d).filter((v) => d[v] < Infinity),
      label: Object.fromEntries(Object.entries(d).map(([v, x]) => [v, x < Infinity ? x : "∞"])),
      tree: Object.entries(from).map(([v, u]) => id(u, v)), reject: [], info: [["已確定", done.join(" ") || "無"]],
    });
    snap(null, "起點 A 的距離是 0，其餘未知");
    while (done.length < Object.keys(NODES).length) {
      const u = Object.keys(d).filter((v) => !done.includes(v)).reduce((a, b) => (d[b] < d[a] ? b : a));
      done.push(u);
      const better = near(u).filter(([v, w]) => !done.includes(v) && d[u] + w < d[v]);
      for (const [v, w] of better) { d[v] = d[u] + w; from[v] = u; }
      snap(u, `確定 ${u}` + (better.length ? `，更新 ${better.map(([v]) => v).join("、")}` : "，沒有需要更新的"));
    }
    return out;
  },
  克魯斯克爾() {
    const root = Object.fromEntries(Object.keys(NODES).map((v) => [v, v])), tree = [], reject = [], out = [];
    let total = 0;
    const snap = (look, note) => out.push({
      look, note, done: [...new Set(tree.flatMap((e) => [...e]))], seen: [], label: {}, tree: [...tree], reject: [...reject], info: [["總權重", total]],
    });
    snap(null, "還沒選任何邊");
    for (const [u, v, w] of [...EDGES].sort((a, b) => a[2] - b[2])) {
      const [x, y] = [root[u], root[v]];
      if (x === y) reject.push(id(u, v));
      else { for (const k in root) if (root[k] === y) root[k] = x; tree.push(id(u, v)); total += w; }
      snap(id(u, v), `邊 ${u}${v}（權重 ${w}）${x === y ? "會形成環，不選" : "選用"}`);
      if (tree.length === Object.keys(NODES).length - 1) break;
    }
    return out;
  },
};

export default function (stage, { algorithm }) {
  const steps = RUN[algorithm](), weighted = algorithm !== "廣度優先";
  const p = new Plane(stage, { x: [-0.8, 10.4], y: [-0.7, 4.7], equal: true, label: `${algorithm}的執行步驟` });
  const say = readout(stage);
  const update = ({ step }) => {
    const s = steps[Math.round(step)];
    p.draw(() => {
      for (const [u, v, w] of EDGES) {
        const e = id(u, v), on = s.tree.includes(e), no = s.reject.includes(e);
        p.path([NODES[u], NODES[v]], { color: on ? "--a" : "--rule-strong", width: on ? 4.5 : e === s.look ? 3.5 : 1.8, dash: no ? [5, 5] : [] });
        if (weighted) p.text(String(w), (NODES[u][0] + NODES[v][0]) / 2, (NODES[u][1] + NODES[v][1]) / 2, { dy: 5, size: 13, color: on ? "--a" : "--muted" });
      }
      const r = Math.max(10, Math.min(17, p.w / 36)), c = p.ctx;
      for (const [v, [x, y]] of Object.entries(NODES)) {
        const color = v === s.now ? "--b" : s.done.includes(v) ? "--a" : s.seen.includes(v) ? "--ink" : "--rule-strong", full = v === s.now || s.done.includes(v);
        p.dot(x, y, color, r);
        if (!full) p.dot(x, y, "--paper", r - 2.5);
        Object.assign(c, { font: `600 ${Math.round(r)}px sans-serif`, textAlign: "center" });
        c.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(full ? "--paper" : "--ink");
        c.fillText(v, p.px(x), p.py(y) + r * 0.36);
        if (v in s.label) p.text(String(s.label[v]), x, y, { dy: y > 1 ? -r - 6 : r + 16, size: 14, color: v === s.now ? "--b" : "--ink" });
      }
    });
    say([["", s.note, s.now ? "--b" : null], ...s.info]);
  };
  const c = new Controls(stage, update)
    .slider("step", "步驟", { min: 0, max: steps.length - 1, step: 1, value: Math.min(3, steps.length - 1), digits: 0 })
    .play("step", { from: 0, to: steps.length - 1, seconds: steps.length * 1.1 });
  update(c.v);
}

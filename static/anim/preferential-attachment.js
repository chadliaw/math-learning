import { Plane, Controls, readout, fmt } from "./_kit.js";

const MAX = 20000;
function grow(pick) {
  let seed = 7;
  const rand = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  const ends = [0, 1], target = [0, 0]; // target[v]：頂點 v 加入時連到誰
  for (let v = 2; v < MAX; v++) {
    const u = pick === "degree" ? ends[Math.floor(rand() * ends.length)] : Math.floor(rand() * v);
    target.push(u);
    ends.push(u, v);
  }
  return target;
}
const RUNS = { "--a": grow("degree"), "--b": grow("uniform") };

function tail(target, n) {
  const degree = new Int32Array(n).fill(1);
  for (let v = 2; v < n; v++) degree[target[v]]++;
  const top = degree.reduce((a, b) => Math.max(a, b)), count = new Array(top + 2).fill(0);
  degree.forEach((d) => count[d]++);
  const points = [];
  for (let k = top, sum = 0; k >= 1; k--) if (count[k]) { sum += count[k]; points.unshift([Math.log10(k), Math.log10(sum / n)]); }
  return { top, points };
}

export default function (stage) {
  const p = new Plane(stage, { x: [-0.55, 3], y: [-4.7, 0.35], ratio: 0.66, label: "度數分布的雙對數圖" });
  const say = readout(stage);
  const update = ({ e }) => {
    const n = Math.round(10 ** e);
    const runs = Object.entries(RUNS).map(([color, target]) => [color, tail(target, n)]);
    p.draw(() => {
      for (let i = 0; i <= 2; i++) {
        p.path([[i, 0], [i, -4.35]], { color: "--rule", width: 1 });
        p.text(String(10 ** i), i, -4.35, { dy: 15, color: "--muted", size: 12 });
      }
      ["100%", "10%", "1%", "0.1%", "0.01%"].forEach((s, i) => {
        p.path([[0, -i], [3, -i]], { color: "--rule", width: 1 });
        p.text(s, 0, -i, { dx: -6, dy: 4, align: "right", color: "--muted", size: 12 });
      });
      p.path([[1, Math.log10(2 / 110)], [2.15, Math.log10(2) - 4.3]], { color: "--muted", width: 1.5, dash: [5, 5] });
      for (const [color, { points }] of runs) {
        p.path(points, { color, width: 1.5, alpha: 0.5 });
        points.forEach(([x, y]) => p.dot(x, y, color, 2.5));
      }
      p.text("斜率 −2", 1.75, -2.6, { color: "--muted", size: 12, align: "left" });
    });
    say([["人數", n.toLocaleString("en-US")], ["偏好依附，最多", `${runs[0][1].top} 人`, "--a"], ["均勻選擇，最多", `${runs[1][1].top} 人`, "--b"]]);
  };
  const c = new Controls(stage, update)
    .slider("e", "人數（10 的幾次方）", { min: 1, max: Math.log10(MAX), value: 4 })
    .play("e", { from: 1, to: Math.log10(MAX), seconds: 8 });
  update(c.v);
}

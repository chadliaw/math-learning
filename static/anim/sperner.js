import { Plane, Controls, readout } from "./_kit.js";

const H = Math.sqrt(3) / 2;
const COLORS = ["--a", "--b", "--bad"];

// 可重現的亂數：同一個 seed 與格點永遠得到同樣的標號
const random = (seed, i, j) => {
  let h = (seed * 374761393 + i * 668265263 + j * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

export default function (stage) {
  const p = new Plane(stage, { x: [-0.25, 1.25], y: [-0.08, 0.95], equal: true, label: "三角形的施佩納標號" });
  const say = readout(stage);
  const update = ({ n, seed }) => {
    const N = Math.round(n), s = Math.round(seed);
    const at = (i, j) => [(i + j / 2) / N, (j / N) * H];
    const label = (i, j) => { // 重心座標 (N−i−j, i, j) 為正的標號才能用
      const allowed = [N - i - j, i, j].map((c, k) => (c > 0 ? k : -1)).filter((k) => k >= 0);
      return allowed[Math.floor(random(s, i, j) * allowed.length)];
    };
    const cells = [];
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N - j; i++) {
        cells.push([[i, j], [i + 1, j], [i, j + 1]]);
        if (i + j < N - 1) cells.push([[i + 1, j], [i + 1, j + 1], [i, j + 1]]);
      }
    const full = cells.filter((c) => new Set(c.map(([i, j]) => label(i, j))).size === 3);
    p.draw(() => {
      for (const c of cells) p.path(c.map(([i, j]) => at(i, j)), { color: "--rule-strong", width: 1, close: true });
      for (const c of full) p.path(c.map(([i, j]) => at(i, j)), { color: "--ink", width: 3, close: true });
      for (let j = 0; j <= N; j++) for (let i = 0; i <= N - j; i++) p.dot(...at(i, j), COLORS[label(i, j)], N > 10 ? 4 : 6);
    });
    say([["三色都有的小三角形", `${full.length} 個`]]);
  };
  const c = new Controls(stage, update)
    .slider("n", "分割", { min: 2, max: 16, step: 1, value: 7, digits: 0 })
    .slider("seed", "換一種標法", { min: 1, max: 50, step: 1, value: 3, digits: 0 });
  update(c.v);
}

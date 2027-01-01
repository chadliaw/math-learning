import { Plane, Controls, readout } from "./_kit.js";

// 每個函數：左邊的格子範圍，右邊的顯示比例
const MAPS = {
  "z²": { f: (x, y) => [x * x - y * y, 2 * x * y], box: [0, 1.1, 0, 1.1], k: 0.8, note: "在 0 角度變成兩倍" },
  "eᶻ": { f: (x, y) => [Math.exp(x) * Math.cos(y), Math.exp(x) * Math.sin(y)], box: [-1.5, 0.6, -Math.PI / 2, Math.PI / 2], k: 1, note: "直線變成射線與圓弧" },
  "1/z": { f: (x, y) => { const m = x * x + y * y; return [x / m, -y / m]; }, box: [0.5, 1.7, -1.2, 1.2], k: 0.9, note: "直線變成通過 0 的圓" },
  "(z−1)/(z+1)": { f: (x, y) => { const m = (x + 1) ** 2 + y * y; return [(x * x + y * y - 1) / m, (2 * y) / m]; }, box: [0, 1.9, -1.9, 1.9], k: 1.8, note: "史密斯圖：右半平面變成圓盤" },
};

export default function (stage) {
  const p = new Plane(stage, { x: [-4.6, 4.6], y: [-2.1, 2.1], equal: true, label: "共形映射下的格線" });
  const say = readout(stage);
  const L = -2.5, R = 2.4, N = 10;
  const update = ({ map, t }) => {
    const { f, box: [x0, x1, y0, y1], k, note } = MAPS[map];
    const left = (x, y) => [L + x, y];
    const right = (x, y) => { const [u, v] = f(x, y); return [R + k * (x + (u - x) * t), k * (y + (v - y) * t)]; };
    p.draw(() => {
      for (const c of [L, R]) {
        p.path([[c - 2, 0], [c + 2, 0]], { color: "--rule-strong", width: 1 });
        p.path([[c, -2], [c, 2]], { color: "--rule-strong", width: 1 });
      }
      for (const go of [left, right])
        for (let i = 0; i <= N; i++) {
          const a = x0 + ((x1 - x0) * i) / N, b = y0 + ((y1 - y0) * i) / N;
          p.path(Array.from({ length: 81 }, (_, j) => go(a, y0 + ((y1 - y0) * j) / 80)), { color: "--a", width: 1.5 });
          p.path(Array.from({ length: 81 }, (_, j) => go(x0 + ((x1 - x0) * j) / 80, b)), { color: "--b", width: 1.5 });
        }
      p.text("z", L - 1.9, 1.75, { italic: true, size: 16 }); p.text("f(z)", R - 1.7, 1.75, { italic: true, size: 16 });
    });
    say([["f(z) =", map], ["", note]]);
  };
  const c = new Controls(stage, update)
    .choice("map", Object.keys(MAPS))
    .slider("t", "變形", { min: 0, max: 1, value: 1 })
    .play("t", { from: 0, to: 1, seconds: 4 });
  update(c.v);
}

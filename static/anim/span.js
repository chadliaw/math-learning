import { Plane, Controls, readout, fmt } from "./_kit.js";

const PAIRS = { 不平行: [[2, 1], [-1, 1.5]], 平行: [[2, 1], [-1, -0.5]] };

export default function (stage) {
  const p = new Plane(stage, { x: [-6, 6], y: [-3.6, 3.6], equal: true, label: "兩個向量的線性組合" });
  const say = readout(stage);
  const update = ({ a, b, pair }) => {
    const [v, w] = PAIRS[pair];
    const av = [a * v[0], a * v[1]], end = [av[0] + b * w[0], av[1] + b * w[1]];
    p.draw(() => {
      if (pair === "平行") p.path([[-8, -4], [8, 4]], { color: "--a", width: 10, alpha: 0.18 });
      else p.path([[-6, -3.6], [6, -3.6], [6, 3.6], [-6, 3.6]], { fill: "--a", width: 0, alpha: 0.08, close: true });
      for (let k = -8; k <= 8 && pair === "不平行"; k++) {
        p.path([[k * v[0] - 9 * w[0], k * v[1] - 9 * w[1]], [k * v[0] + 9 * w[0], k * v[1] + 9 * w[1]]], { color: "--rule", width: 1 });
        p.path([[k * w[0] - 9 * v[0], k * w[1] - 9 * v[1]], [k * w[0] + 9 * v[0], k * w[1] + 9 * v[1]]], { color: "--rule", width: 1 });
      }
      p.axes();
      p.arrow([0, 0], v, { color: "--rule-strong", width: 6 });
      p.arrow([0, 0], w, { color: "--rule-strong", width: 6 });
      p.arrow([0, 0], av, { color: "--a" });
      p.arrow(av, end, { color: "--b" });
      p.arrow([0, 0], end, { color: "--ink", width: 2 });
      p.dot(...end);
    });
    say([["a =", fmt(a, 1), "--a"], ["b =", fmt(b, 1), "--b"], ["終點", `(${fmt(end[0], 1)}, ${fmt(end[1], 1)})`]]);
  };
  const c = new Controls(stage, update)
    .slider("a", "a", { min: -2, max: 2, step: 0.1, value: 1.3, digits: 1 })
    .slider("b", "b", { min: -2, max: 2, step: 0.1, value: 0.9, digits: 1 })
    .choice("pair", Object.keys(PAIRS));
  update(c.v);
}

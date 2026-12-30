import { Plane, Controls, readout, fmt } from "./_kit.js";

// f(x) = x²/2 + 1/2 在 x → 1，極限為 1
export default function (stage) {
  const f = (x) => (x * x + 1) / 2, a = 1, L = 1;
  const p = new Plane(stage, { x: [-0.3, 2.3], y: [-0.4, 2.3], label: "epsilon-delta 極限定義" });
  const say = readout(stage);
  const update = ({ e, d }) => {
    // f 在 a 附近遞增，最大的合格 δ 由右側決定
    const best = Math.sqrt(1 + 2 * e) - 1, ok = d <= best + 1e-9;
    p.draw(() => {
      p.path([[p.x[0], L - e], [p.x[1], L - e], [p.x[1], L + e], [p.x[0], L + e]], { fill: "--b", width: 0, alpha: 0.18, close: true });
      p.path([[a - d, p.y[0]], [a + d, p.y[0]], [a + d, p.y[1]], [a - d, p.y[1]]], { fill: ok ? "--a" : "--bad", width: 0, alpha: 0.18, close: true });
      p.axes();
      p.fn(f, { width: 2, color: "--rule-strong" });
      const xs = Array.from({ length: 81 }, (_, i) => a - d + (2 * d * i) / 80);
      p.path(xs.map((x) => [x, f(x)]), { color: ok ? "--a" : "--bad", width: 4 });
      p.dot(a, L, "--ink"); p.dot(a, L, "--paper", 3);
      p.text("a", a, 0, { dy: 17, italic: true }); p.text("L", 0, L, { dx: -12, dy: 5, italic: true });
    });
    say([["ε =", fmt(e), "--b"], ["δ =", fmt(d), ok ? "--a" : "--bad"], [ok ? "這個 δ 合格" : "δ 太大，曲線跑出橫條", ""]]);
  };
  const c = new Controls(stage, update)
    .slider("e", "ε", { min: 0.05, max: 0.8, value: 0.5 })
    .slider("d", "δ", { min: 0.02, max: 0.8, value: 0.6 });
  update(c.v);
}

import { Plane, Controls, readout, fmt, sample } from "./_kit.js";

export default function (stage) {
  const f = (t) => 1.2 * Math.cos(t) + 0.4, A = (x) => 1.2 * Math.sin(x) + 0.4 * x;
  const top = new Plane(stage, { x: [-0.3, 6.6], y: [-1.2, 2.5], ratio: 0.33, label: "函數 f 與累積面積" });
  const bottom = new Plane(stage, { x: [-0.3, 6.6], y: [-0.7, 3], ratio: 0.32, label: "面積函數 A" });
  const say = readout(stage);
  const area = (x0, x1, pick) => [[x0, 0], ...sample(x0, x1, (t) => pick(f(t), 0)), [x1, 0]];
  const update = ({ x }) => {
    top.draw((p) => {
      p.path(area(0, x, Math.max), { fill: "--a", width: 0, alpha: 0.3, close: true });
      p.path(area(0, x, Math.min), { fill: "--bad", width: 0, alpha: 0.3, close: true });
      p.axes();
      p.path(sample(0, 6.5, f), { width: 2.5 });
      p.path([[x, 0], [x, f(x)]], { color: "--b", width: 3 });
      p.dot(x, f(x), "--b");
      p.text("f", 0.25, 1.75, { dx: 14, italic: true, size: 16 });
    });
    bottom.draw((p) => {
      p.axes();
      p.path(sample(0, 6.5, A), { color: "--rule-strong", width: 1.5 });
      p.path(sample(0, x, A), { color: "--a", width: 3 });
      p.path([[x - 0.7, A(x) - 0.7 * f(x)], [x + 0.7, A(x) + 0.7 * f(x)]], { color: "--b", width: 2.5 });
      p.dot(x, A(x), "--a");
      p.text("A", 0.25, 2.5, { dx: 14, italic: true, size: 16 });
    });
    say([["x =", fmt(x)], ["面積 A(x) =", fmt(A(x)), "--a"], ["f(x) = A 的斜率 =", fmt(f(x)), "--b"]]);
  };
  const c = new Controls(stage, update)
    .slider("x", "x", { min: 0, max: 6.28, value: 1.2 })
    .play("x", { from: 0, to: 6.28, seconds: 7 });
  update(c.v);
}

import { Plane, Controls, readout, fmt } from "./_kit.js";

export default function (stage) {
  const f = (x) => 0.35 * x * x + 0.4, a = 1, slope = 0.7 * a;
  const p = new Plane(stage, { x: [-0.4, 4], y: [-0.4, 4.4], label: "割線趨近切線" });
  const say = readout(stage);
  const update = ({ h }) => {
    const m = (f(a + h) - f(a)) / h;
    p.draw(() => {
      p.axes();
      p.fn(f, { width: 2.5 });
      p.fn((x) => f(a) + slope * (x - a), { color: "--b", width: 2 });
      p.fn((x) => f(a) + m * (x - a), { color: "--a", width: 2, dash: [7, 5] });
      p.path([[a, f(a)], [a + h, f(a)], [a + h, f(a + h)]], { color: "--muted", width: 1 });
      p.dot(a, f(a)); p.dot(a + h, f(a + h), "--a");
      if (h > 0.35) p.text("h", a + h / 2, f(a), { dy: 17, italic: true });
    });
    say([["h =", fmt(h)], ["割線斜率", fmt(m, 3), "--a"], ["切線斜率", fmt(slope, 3), "--b"]]);
  };
  const c = new Controls(stage, update)
    .slider("h", "h", { min: 0.01, max: 2.3, value: 2 })
    .play("h", { from: 2.3, to: 0.01, seconds: 4 });
  update(c.v);
}

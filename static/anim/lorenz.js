import { Plane, Controls, readout, fmt, sample } from "./_kit.js";

export default function (stage) {
  const p = new Plane(stage, { x: [-0.14, 1.06], y: [-0.13, 1.06], ratio: 0.85, label: "羅倫茲曲線" });
  const say = readout(stage);
  const update = ({ a, tax }) => {
    const before = (x) => 1 - (1 - x) ** (1 - 1 / a), after = (x) => (1 - tax) * before(x) + tax * x;
    const line = (f) => [...sample(0, 0.9, f, 120), ...sample(0.9, 1, f, 200)], curve = line(after);
    p.draw(() => {
      p.path([...curve, [0, 0]], { fill: "--a", width: 0, alpha: 0.18 });
      p.path([[0, 0], [1, 0], [1, 1]], { color: "--rule-strong", width: 1 });
      p.path([[0, 0], [1, 1]], { color: "--muted", width: 1.5, dash: [5, 5] });
      if (tax) p.path(line(before), { color: "--muted", width: 1.5 });
      p.path(curve, { color: "--a", width: 2.5 });
      p.dot(0.8, after(0.8), "--b", 5);
      for (const t of [0.2, 0.4, 0.6, 0.8, 1]) p.text(`${Math.round(t * 100)}%`, t, 0, { dy: 16, color: "--muted", size: 12 });
      for (const t of [0.5, 1]) p.text(`${t * 100}%`, 0, t, { dx: -6, dy: 4, align: "right", color: "--muted", size: 12 });
    });
    say([["吉尼係數", fmt((1 - tax) / (2 * a - 1)), "--a"], ["最富的兩成擁有", `${fmt((1 - after(0.8)) * 100, 0)}%`, "--b"],
      ["最窮的一半擁有", `${fmt(after(0.5) * 100, 0)}%`]]);
  };
  const c = new Controls(stage, update)
    .slider("a", "冪律的指數 α", { min: 1.05, max: 4, value: 1.16 })
    .slider("tax", "稅率", { min: 0, max: 1, value: 0 })
    .play("a", { from: 1.05, to: 4, seconds: 8 });
  update(c.v);
}

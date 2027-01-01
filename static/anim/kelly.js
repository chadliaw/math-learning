import { Plane, Controls, readout, fmt, sample } from "./_kit.js";

export default function (stage) {
  const p = new Plane(stage, { x: [-0.08, 1.04], y: [-0.17, 0.13], ratio: 0.6, label: "押注比例與成長率" });
  const say = readout(stage);
  const update = ({ f, win }) => {
    const g = (x) => win * Math.log(1 + x) + (1 - win) * Math.log(1 - x);
    const best = Math.max(0, 2 * win - 1);
    p.draw(() => {
      p.path([[0, 0], [1, 0]], { color: "--rule-strong", width: 1 });
      for (const x of [0.2, 0.4, 0.6, 0.8, 1]) p.text(`${Math.round(x * 100)}%`, x, 0, { dy: 16, size: 12, color: "--muted" });
      for (const y of [-0.1, 0.1]) p.text(fmt(y, 1), 0, y, { dx: -20, dy: 4, size: 12, color: "--muted" });
      p.path(sample(0, 0.985, g, 240).filter(([, y]) => y > -0.17), { color: "--a", width: 2.5 });
      p.path([[best, 0], [best, g(best)]], { color: "--good", width: 1.5, dash: [4, 4] });
      p.dot(best, g(best), "--good", 5);
      if (g(f) > -0.17) p.dot(f, g(f), g(f) < 0 ? "--bad" : "--b");
    });
    say([["成長率", fmt(g(f), 3), g(f) < 0 ? "--bad" : "--b"], ["典型的財富，100 次後", `${fmt(Math.exp(100 * g(f)), 2)} 倍`], ["最佳比例", `${fmt(best * 100, 0)}%`, "--good"]]);
  };
  const c = new Controls(stage, update)
    .slider("f", "每次押注的比例", { min: 0, max: 0.95, value: 0.5 })
    .slider("win", "贏的機率", { min: 0.4, max: 0.75, value: 0.6 })
    .play("f", { from: 0, to: 0.8, seconds: 6 });
  update(c.v);
}

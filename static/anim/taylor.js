import { Plane, Controls, readout, fmt } from "./_kit.js";

const fact = (n) => (n < 2 ? 1 : n * fact(n - 1));
const FUNCTIONS = {
  "sin x": [Math.sin, (k) => (k % 2 ? (k % 4 === 1 ? 1 : -1) / fact(k) : 0)],
  "eˣ": [Math.exp, (k) => 1 / fact(k)],
  "ln(1+x)": [(x) => (x > -1 ? Math.log(1 + x) : NaN), (k) => (k ? (k % 2 ? 1 : -1) / k : 0)],
};

export default function (stage) {
  const p = new Plane(stage, { x: [-7, 7], y: [-3.6, 3.6], ratio: 0.5, label: "泰勒多項式逼近" });
  const say = readout(stage);
  const update = ({ n, name }) => {
    n = Math.round(n);
    const [f, coef] = FUNCTIONS[name];
    const cs = Array.from({ length: n + 1 }, (_, k) => coef(k));
    const P = (x) => cs.reduceRight((acc, c) => acc * x + c, 0);
    p.draw(() => {
      p.axes({ ticks: 2 });
      p.fn(f, { width: 5, color: "--rule-strong" });
      p.fn(P, { color: "--a", width: 2.5 });
      p.dot(0, f(0));
    });
    say([["階數 n =", n, "--a"], ["在 x = 2 的誤差", fmt(Math.abs(P(2) - f(2)), 4)]]);
  };
  const c = new Controls(stage, update)
    .slider("n", "n", { min: 0, max: 17, step: 1, value: 3, digits: 0 })
    .choice("name", Object.keys(FUNCTIONS))
    .play("n", { from: 0, to: 17, seconds: 7 });
  update(c.v);
}

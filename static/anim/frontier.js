import { Plane, Controls, readout, fmt } from "./_kit.js";

const A = { s: 0.1, m: 0.04 }, B = { s: 0.25, m: 0.1 }; // 標準差、平均報酬

export default function (stage) {
  const p = new Plane(stage, { x: [-0.03, 0.31], y: [0, 0.12], ratio: 0.62, label: "兩種資產的風險與報酬" });
  const say = readout(stage);
  const update = ({ w, rho }) => {
    const at = (t) => [Math.sqrt(Math.max(0, ((1 - t) * A.s) ** 2 + (t * B.s) ** 2 + 2 * t * (1 - t) * rho * A.s * B.s)), (1 - t) * A.m + t * B.m];
    const curve = Array.from({ length: 201 }, (_, i) => at(i / 200));
    const low = curve.reduce((a, b) => (b[0] < a[0] ? b : a)), here = at(w);
    p.draw(() => {
      p.path([[0, 0.02], [0.3, 0.02]], { color: "--rule-strong", width: 1 });
      p.path([[0, 0.02], [0, 0.115]], { color: "--rule-strong", width: 1 });
      for (const s of [0.1, 0.2, 0.3]) p.text(`${s * 100}%`, s, 0.02, { dy: 16, size: 12, color: "--muted" });
      for (const m of [0.04, 0.06, 0.08, 0.1]) p.text(`${Math.round(m * 100)}%`, 0, m, { dx: -18, dy: 4, size: 12, color: "--muted" });
      p.path([[A.s, A.m], [B.s, B.m]], { color: "--muted", width: 1, dash: [4, 4] });
      p.path(curve, { color: "--a", width: 2.5 });
      p.dot(A.s, A.m, "--muted"); p.dot(B.s, B.m, "--muted");
      p.text("甲", A.s, A.m, { dx: 16, dy: 5, size: 14 }); p.text("乙", B.s, B.m, { dx: 16, dy: 5, size: 14 });
      p.dot(...low, "--good", 5); p.dot(...here, "--b");
    });
    say([["風險", `${fmt(here[0] * 100, 1)}%`, "--b"], ["平均報酬", `${fmt(here[1] * 100, 1)}%`, "--b"], ["最低風險", `${fmt(low[0] * 100, 1)}%`, "--good"]]);
  };
  const c = new Controls(stage, update)
    .slider("w", "乙的比例", { min: 0, max: 1, value: 0.3 })
    .slider("rho", "相關係數", { min: -1, max: 1, value: 0 })
    .play("w", { from: 0, to: 1, seconds: 5 });
  update(c.v);
}

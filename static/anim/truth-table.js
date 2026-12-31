import { Controls } from "./_kit.js";

const EXPR = {
  and: ["P \\land Q", (p, q) => p && q],
  or: ["P \\lor Q", (p, q) => p || q],
  nand: ["\\lnot(P \\land Q)", (p, q) => !(p && q)],
  demorgan1: ["\\lnot P \\lor \\lnot Q", (p, q) => !p || !q],
  nor: ["\\lnot(P \\lor Q)", (p, q) => !(p || q)],
  demorgan2: ["\\lnot P \\land \\lnot Q", (p, q) => !p && !q],
  implies: ["P \\to Q", (p, q) => !p || q],
  converse: ["Q \\to P", (p, q) => !q || p],
  contrapositive: ["\\lnot Q \\to \\lnot P", (p, q) => q || !p],
  iff: ["P \\leftrightarrow Q", (p, q) => p === q],
};

// 可切換 P、Q 的真值表；exprs 列出要顯示的欄位（EXPR 的鍵）
export default function (stage, { exprs }) {
  const cols = [["P", (p) => p], ["Q", (_, q) => q], ...exprs.map((k) => EXPR[k])];
  const cell = (tag, text, cls = "") => Object.assign(document.createElement(tag), { textContent: text, className: cls });
  const wrap = Object.assign(document.createElement("div"), { className: "truth-scroll" });
  const table = Object.assign(document.createElement("table"), { className: "truth" });
  const head = table.createTHead().insertRow();
  for (const [tex] of cols) {
    const th = cell("th", "");
    window.katex.render(tex, th);
    head.append(th);
  }
  const body = table.createTBody();
  const rows = [[true, true], [true, false], [false, true], [false, false]].map(([p, q]) => {
    const row = body.insertRow();
    for (const [, f] of cols) row.append(cell("td", f(p, q) ? "真" : "假", f(p, q) ? "true" : "false"));
    return { row, p, q };
  });
  wrap.append(table);
  stage.append(wrap);
  const update = (v) => {
    for (const { row, p, q } of rows) {
      const on = p === (v.P === "P 真") && q === (v.Q === "Q 真");
      row.classList.toggle("on", on);
      on ? row.setAttribute("aria-current", "true") : row.removeAttribute("aria-current");
    }
  };
  const c = new Controls(stage, update).choice("P", ["P 真", "P 假"]).choice("Q", ["Q 真", "Q 假"]);
  update(c.v);
}

import { el } from "./graph.js";
import { RATINGS } from "./review.js";

const button = (textContent, className, onclick) => el("button", { type: "button", textContent, className, onclick });
function note(text) {
  const area = el("textarea", { rows: 3 });
  return el("label", { className: "recall-note" }, text, area);
}
export const prompt = (kind, name) => (kind.startsWith("定義") ? `「${name}」是什麼意思？` : `「${name}」說了什麼？`);

/** 先回想、再翻開、再自評。answer 是內容節點，onRate("again" | "hard" | "good") */
export function recallCard({ heading, context, answer, onRate }) {
  const title = el("h2", { tabIndex: -1, textContent: heading });
  const back = el("div", { className: "recall-answer", tabIndex: -1, hidden: true }, answer,
    el("p", { className: "recall-ask", textContent: "和你想的一樣嗎？" }),
    el("div", { className: "actions" }, ...Object.entries(RATINGS).map(([key, label]) => button(label, "button quiet", () => onRate(key)))));
  const flip = button("翻開對照", "button", () => { flip.hidden = true; back.hidden = false; back.focus({ preventScroll: true }); });
  return el("section", { className: "recall" },
    el("p", { className: "muted", textContent: context }), title, note("先寫下你記得的內容（選填，不會儲存）"), flip, back);
}

/** 沒有定義或定理的小節：用自己的話說出重點 */
export function summaryCard({ context, onDone }) {
  return el("section", { className: "recall" },
    el("p", { className: "muted", textContent: context }),
    el("h2", { tabIndex: -1, textContent: "這一節的重點是什麼？" }),
    note("用自己的話說一次（選填，不會儲存）"), button("說完了，繼續", "button", onDone));
}

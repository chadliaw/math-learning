import { el } from "./graph.js";

export function typeset(scope = document) {
  for (const node of scope.querySelectorAll(".math:not([data-done])")) {
    node.dataset.done = "";
    const display = node.classList.contains("block") || node.tagName === "DIV";
    window.katex?.render(node.textContent, node, { displayMode: display, throwOnError: false, strict: false });
  }
}

const shuffled = (n) => {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/**
 * 一道選擇題。onAnswer(選項索引；「我還不會」為 -1)。
 * reveal=true 時作答後立刻顯示對錯與解析，並允許重選。
 */
export function questionView(q, { onAnswer = () => {}, reveal = true, skip = false } = {}) {
  const prompt = el("div", { className: "prompt", html: q.prompt });
  const options = el("div", { className: "options" });
  const feedback = el("div", { className: "feedback" });
  feedback.setAttribute("role", "status");
  const pick = (index, button) => {
    if (reveal) {
      const ok = index === q.answer;
      button.classList.add(ok ? "right" : "wrong");
      if (ok) {
        for (const b of options.children) b.disabled = true;
        feedback.replaceChildren(el("p", {}, el("strong", { textContent: "答對了" })), el("div", { html: q.explanation }));
      } else {
        button.disabled = true;
        const show = el("button", { type: "button", className: "link", textContent: "看解析" });
        show.onclick = () => { show.replaceWith(el("div", { html: q.explanation })); typeset(feedback); };
        feedback.replaceChildren(el("p", {}, el("strong", { textContent: "不對，再試一次。" }), " ", show));
      }
      typeset(feedback);
    }
    onAnswer(index);
  };
  for (const i of shuffled(q.options.length)) {
    const b = el("button", { type: "button", html: q.options[i] });
    b.onclick = () => pick(i, b);
    options.append(b);
  }
  if (skip) {
    const b = el("button", { type: "button", className: "skip-question", textContent: "我還不會" });
    b.onclick = () => pick(-1, b);
    options.append(b);
  }
  const view = el("div", { className: "question" }, prompt, options, feedback);
  typeset(view);
  return view;
}

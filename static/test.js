import { graph, bySlug, ancestors, descendants, loadKnown, saveKnown, readyList, articleLink, card, el, root } from "./graph.js";
import { questionView, typeset } from "./question.js";
import { createDiagnosis } from "./diagnosis.js";

const box = document.querySelector("#test");
const questions = await fetch(`${root}questions.json`).then((r) => r.json());

document.querySelector("#scope").addEventListener("submit", (e) => {
  e.preventDefault();
  const goal = new FormData(e.target).get("scope");
  // 目標主題的文章（包含分在別的主題、但同時相關的），加上它們的所有先備
  const wanted = new Set();
  for (const n of graph) if (!goal || n.themes.includes(goal)) [n.slug, ...ancestors(n.slug)].forEach((s) => wanted.add(s));
  const scope = graph.map((n) => n.slug).filter((s) => wanted.has(s));
  ask(createDiagnosis({ scope, ancestors, descendants, questions }), scope);
});

function ask(diagnosis, scope) {
  const item = diagnosis.next();
  if (!item) return finish(diagnosis, scope);
  const bar = el("progress", { max: 1, value: diagnosis.progress() });
  bar.setAttribute("aria-label", "測驗進度");
  const heading = el("h1", { tabIndex: -1, textContent: `第 ${diagnosis.log.length + 1} 題` });
  box.replaceChildren(bar, heading, questionView(item.question, {
    reveal: false, skip: true,
    onAnswer: (i) => { diagnosis.answer(i); ask(diagnosis, scope); },
  }));
  heading.focus({ preventScroll: true });
  scrollTo(0, 0);
}

function finish(diagnosis, scope) {
  const mastered = new Set(diagnosis.known());
  // 範圍外的進度保留，範圍內以這次結果為準
  saveKnown(new Set([...loadKnown()].filter((s) => !scope.includes(s)).concat([...mastered])));

  const start = readyList(mastered, scope).slice(0, 3);
  const path = scope.filter((s) => !mastered.has(s));
  const heading = el("h1", { tabIndex: -1, textContent: start.length ? "從這裡開始" : "這個範圍你都會了" });
  const right = diagnosis.log.filter((l) => l.correct).length;
  const review = diagnosis.log.map(({ slug, question: q, index, correct }) =>
    el("details", { className: "review" },
      el("summary", {}, el("span", { className: correct ? "ok" : "no", textContent: correct ? "答對" : index < 0 ? "還不會" : "答錯" }), ` ${bySlug.get(slug).title}`),
      el("div", { html: q.prompt }),
      ...(correct || index < 0 ? [] : [el("p", { html: `你的答案：${q.options[index]}` })]),
      el("p", { html: `正確答案：${q.options[q.answer]}` }), el("div", { html: q.explanation })));

  box.replaceChildren(
    heading,
    el("p", { textContent: `答了 ${diagnosis.log.length} 題，答對 ${right} 題。推估範圍內 ${scope.length} 篇文章中，你已經會 ${mastered.size} 篇。` }),
    ...(start.length ? [
      el("ul", { className: "cards" }, ...start.map(card)),
      el("h2", { textContent: "你的學習路徑" }),
      el("p", { textContent: "照這個順序讀，每一篇的先備都會在前面出現。" }),
      el("ol", { className: "path" }, ...path.map((s) => el("li", {}, articleLink(s)))),
    ] : [el("p", { textContent: "可以換一個範圍再測，或到知識圖挑一篇複習。" })]),
    el("p", { className: "actions" },
      el("a", { className: "button quiet", href: `${root}map/`, textContent: "在知識圖查看進度" }),
      el("a", { className: "button quiet", href: `${root}test/`, textContent: "重新測驗" })),
    el("h2", { textContent: "作答回顧" }), ...review);
  typeset(box);
  heading.focus({ preventScroll: true });
  scrollTo(0, 0);
}

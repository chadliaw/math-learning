import { loadKnown, saveKnown, stateOf, readyList, nextOf, prereqsOf, articleLink, card, el } from "./graph.js";
import { questionView, typeset } from "./question.js";
import { dueIds, bringForward } from "./review.js";
import { focusMode } from "./focus.js";

typeset();

const LABEL = { known: "已學會", ready: "可以開始讀", locked: "還缺先備" };
function paintProgress() {
  const known = loadKnown();
  for (const node of document.querySelectorAll("[data-slug]")) {
    const state = stateOf(node.dataset.slug, known);
    node.dataset.state = state;
    if (known.size) (node.closest("svg") ? node : node.querySelector("a"))?.setAttribute("aria-description", LABEL[state]);
  }
  document.body.classList.toggle("has-progress", known.size > 0);
  const due = dueIds().length, banner = document.querySelector("#due-today");
  document.querySelector("#due").textContent = due ? ` ${due}` : "";
  if (banner) { banner.hidden = !due; banner.querySelector("a").textContent = `複習 ${due} 項`; }
}
paintProgress();
document.addEventListener("progress", paintProgress);
addEventListener("storage", paintProgress);

// 首頁：接著讀
const next = document.querySelector("#next");
if (next) {
  const known = loadKnown();
  const list = known.size ? readyList(known).slice(0, 3) : [];
  next.hidden = !list.length;
  next.querySelector("ul").replaceChildren(...list.map(card));
}

// 課綱頁：進度與下一篇
const courseProgress = document.querySelector("#course-progress");
if (courseProgress) {
  const slugs = [...document.querySelectorAll(".prose li[data-slug]:not(.related li)")].map((n) => n.dataset.slug);
  const known = loadKnown(), done = slugs.filter((s) => known.has(s)).length;
  const upcoming = slugs.find((s) => !known.has(s));
  courseProgress.replaceChildren(`共 ${slugs.length} 篇，已學會 ${done} 篇。`, ...(upcoming ? [done ? "接著讀：" : "從這裡開始：", articleLink(upcoming)] : ["全部完成了。"]));
}

// 文章頁
const article = document.querySelector("[data-article]");
if (article) {
  const slug = article.dataset.article;
  const questions = JSON.parse(document.querySelector("#questions").textContent);
  for (const slot of article.querySelectorAll("[data-question]")) {
    const q = questions[slot.dataset.question];
    const view = questionView(q, { onAnswer: (i) => {
      const ids = [...article.querySelectorAll(".prose .item")].map((n) => n.id);
      if (i === q.answer || !ids.length) return;
      bringForward(ids);
      if (!view.querySelector(".scheduled")) view.append(el("p", { className: "scheduled muted", textContent: "這篇的定義與定理已排進明天的複習。" }));
    } });
    slot.replaceChildren(view);
  }

  const button = document.querySelector("#mark-known"), status = document.querySelector("#unlocked");
  const paint = () => {
    const known = loadKnown(), done = known.has(slug);
    button.setAttribute("aria-pressed", done);
    button.textContent = done ? "✓ 已學會（點擊取消）" : "我學會了";
    const ready = done ? nextOf(slug).filter((s) => stateOf(s, known) === "ready") : [];
    status.replaceChildren(...(ready.length ? ["現在可以讀：", ...ready.flatMap((s, i) => (i ? ["、", articleLink(s)] : [articleLink(s)]))] : []));
  };
  button.addEventListener("click", () => {
    const known = loadKnown();
    known.has(slug) ? known.delete(slug) : known.add(slug);
    saveKnown(known);
    paint();
  });
  paint();

  const known = loadKnown(), missing = prereqsOf(slug).filter((p) => !known.has(p));
  if (known.size && missing.length && !known.has(slug))
    article.querySelector("header").append(el("p", { className: "missing" },
      "建議先讀：", ...missing.flatMap((s, i) => (i ? ["、", articleLink(s)] : [articleLink(s)]))));
}

if (article) focusMode(article);

// 動畫：接近畫面才載入
const watcher = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    watcher.unobserve(target);
    const stage = target.querySelector(".anim-stage");
    import(`./anim/${target.dataset.anim}.js`)
      .then((m) => m.default(stage, JSON.parse(target.dataset.params)))
      .catch((err) => { console.error(err); stage.textContent = "動畫載入失敗，請重新整理頁面。"; });
  }
}, { rootMargin: "400px" });
document.querySelectorAll("[data-anim]").forEach((f) => watcher.observe(f));

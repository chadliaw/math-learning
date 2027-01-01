import { bySlug, loadKnown, saveKnown, el, root } from "./graph.js";
import { typeset } from "./question.js";
import { load, save, rate, dueIds, clean, merge, today } from "./review.js";
import { recallCard, prompt } from "./recall.js";

const BATCH = 20; // 一次的量固定，累積很多時才不會嚇跑人
const box = document.querySelector("#review"), status = document.querySelector("#backup-status");
const items = await fetch(`${root}items.json`).then((r) => r.json());

const button = (textContent, className, onclick) => el("button", { type: "button", textContent, className, onclick });
const show = (...nodes) => { box.replaceChildren(...nodes); typeset(box); box.querySelector("h2")?.focus({ preventScroll: true }); };
const day = (n) => (n <= 1 ? "明天" : `${n} 天後`);

function home() {
  const data = load(), known = Object.fromEntries(Object.entries(data).filter(([id]) => items[id])); // 略過已改名的項目
  const due = dueIds(known), total = Object.keys(known).length;
  if (due.length) {
    const n = Math.min(due.length, BATCH);
    show(el("h2", { tabIndex: -1, textContent: `今天有 ${due.length} 項要複習` }),
      el("p", { textContent: due.length > BATCH ? `一次先做 ${BATCH} 項，從拖最久的開始。` : "先回想，再翻開對照。" }),
      button(`開始複習 ${n} 項`, "button", () => session(due.slice(0, n))));
  } else if (total) {
    const next = Math.min(...Object.values(known).map((e) => e.due)) - today();
    show(el("h2", { tabIndex: -1, textContent: "今天沒有要複習的" }),
      el("p", { textContent: `複習清單共有 ${total} 項，下一次在${day(next)}。` }));
  } else {
    show(el("h2", { tabIndex: -1, textContent: "還沒有要複習的內容" }),
      el("p", { textContent: "用專注模式讀文章，回想過的定義與定理會自動排進來。" }),
      el("a", { className: "button", href: `${root}#articles`, textContent: "挑一篇文章" }));
  }
}

function session(ids) {
  const queue = [...ids], first = new Map(), total = ids.length;
  const next = () => {
    if (!queue.length) return finish(first);
    const id = queue.shift(), item = items[id], again = first.has(id);
    const answer = el("div", { className: `item f-${bySlug.get(item.slug).css}` },
      el("div", { html: item.html }), el("p", { className: "deps" }, el("a", { href: `${root}articles/${item.slug}/#${id}`, textContent: "在文章中閱讀" })));
    const card = recallCard({
      context: again ? `再試一次・${bySlug.get(item.slug).title}` : `第 ${first.size + 1} 項，共 ${total} 項・${bySlug.get(item.slug).title}`,
      heading: prompt(item.label, item.name), answer,
      onRate: (rating) => {
        if (!again) { first.set(id, rating); rate(id, rating); } // 排程只看第一次
        if (rating === "again") queue.push(id);
        next();
      },
    });
    show(card, el("p", {}, button("不再複習這一項", "link", () => {
      const data = load();
      delete data[id];
      save(data);
      if (!again) first.set(id, "removed");
      next();
    }), " ", button("先停在這裡", "link", home)));
    box.scrollIntoView({ block: "start" });
  };
  next();
}

function finish(first) {
  const count = (r) => [...first.values()].filter((x) => x === r).length, left = dueIds().filter((id) => items[id]).length;
  show(el("h2", { tabIndex: -1, textContent: "這一輪完成了" }),
    el("p", { textContent: `記得 ${count("good")} 項，模糊 ${count("hard")} 項，忘了 ${count("again")} 項。忘了的明天會再出現。` }),
    left ? button(`還有 ${left} 項，再做一輪`, "button", home) : el("a", { className: "button", href: root, textContent: "繼續讀文章" }));
}

document.querySelector("#export").addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify({ app: "math-learning", known: [...loadKnown()], review: load() })], { type: "application/json" }));
  el("a", { href: url, download: "math-learning-progress.json" }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1e4);
  status.textContent = "已匯出進度檔。";
});
document.querySelector("#import").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (data?.app !== "math-learning" || !Array.isArray(data.known)) throw new Error("格式不符");
    saveKnown(new Set([...loadKnown(), ...data.known.filter((s) => bySlug.has(s))]));
    save(merge(load(), clean(data.review)));
    status.textContent = "已匯入，並與這個瀏覽器原有的進度合併。";
    home();
  } catch {
    status.textContent = "無法匯入：這不是本站匯出的進度檔。";
  }
});
home();

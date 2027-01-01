// 專注模式：一次只顯示一節，讀完先遮住內容回想，才展開下一節。
import { loadKnown, el } from "./graph.js";
import { rate } from "./review.js";
import { recallCard, summaryCard, prompt } from "./recall.js";

const KEY = "math-reading"; // { "*": "all" 一律顯示全文, 文章: 已展開的節數或 "all" }
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } };
const save = (change) => { try { localStorage.setItem(KEY, JSON.stringify({ ...load(), ...change })); } catch { /* 只影響本頁 */ } };
const button = (textContent, className, onclick) => el("button", { type: "button", textContent, className, onclick });

export function focusMode(article) {
  const slug = article.dataset.article, prose = article.querySelector(".prose"), footer = article.querySelector("footer");

  // 依二級標題分節；開頭的引言併入第一節
  const parts = [el("div", { className: "part" })];
  let headings = 0;
  for (const node of [...prose.childNodes]) {
    if (node.nodeName === "H2" && headings++) parts.push(el("div", { className: "part" }));
    parts.at(-1).append(node);
  }
  prose.append(...parts);
  if (parts.length < 2) return;

  const bar = el("p", { className: "focus-bar" }), gate = el("div", { className: "gate" });
  article.querySelector("header").append(bar);
  prose.after(gate);

  const saved = load();
  const target = () => location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  let open = saved[slug] === "all" || saved["*"] === "all" || loadKnown().has(slug) || target()
    ? parts.length : Math.min(Math.max(Number(saved[slug]) || 1, 1), parts.length);

  function paint() {
    const full = open >= parts.length;
    parts.forEach((p, i) => { p.hidden = i >= open; });
    prose.hidden = false;
    footer.hidden = !full;
    gate.replaceChildren();
    if (full) {
      bar.replaceChildren("已顯示全文。", button("從頭用專注模式讀", "link", () => {
        save({ "*": undefined, [slug]: 1 });
        open = 1;
        paint();
      }));
      if (load()["*"] !== "all") bar.append(button("以後都直接顯示全文", "link", () => { save({ "*": "all" }); paint(); }));
      return;
    }
    bar.replaceChildren(`專注模式：第 ${open} 節，共 ${parts.length} 節。`, button("顯示全文", "link", showAll));
    const items = [...parts[open - 1].querySelectorAll(".item")];
    gate.append(el("div", { className: "actions" },
      button(items.length ? `讀完了，遮住內容來回想（${items.length} 項）` : "讀完了，遮住內容來回想", "button", () => recall(items)),
      button("跳過回想，繼續讀", "button quiet", advance)));
  }
  function showAll() {
    save({ [slug]: "all" });
    open = parts.length;
    paint();
  }
  function advance() {
    open += 1;
    save({ [slug]: open });
    paint();
    const heading = parts[open - 1].querySelector("h2");
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: "start" });
  }
  function recall(items, index = 0) {
    prose.hidden = true;
    let card;
    if (!items.length) card = summaryCard({ context: "回想", onDone: advance });
    else {
      const item = items[index], answer = item.cloneNode(true);
      answer.removeAttribute("id");
      answer.querySelectorAll(".deps").forEach((d) => d.remove());
      card = recallCard({
        context: `回想第 ${index + 1} 項，共 ${items.length} 項`,
        heading: prompt(item.querySelector(".kind").textContent, item.querySelector(".item-title a").textContent),
        answer,
        onRate: (rating) => { rate(item.id, rating); index + 1 < items.length ? recall(items, index + 1) : advance(); },
      });
    }
    gate.replaceChildren(card, el("p", {}, button("回去再看一次", "link", () => { paint(); gate.scrollIntoView({ block: "end" }); }),
      " ", button("跳過回想，繼續讀", "link", advance)));
    gate.querySelector("h2").focus({ preventScroll: true });
    gate.scrollIntoView({ block: "start" });
  }

  paint();
  const reveal = () => {
    const node = target();
    if (!node) return;
    if (!node.getClientRects().length) { open = parts.length; paint(); } // 只有這次顯示全文，不改變紀錄
    node.scrollIntoView();
  };
  addEventListener("hashchange", reveal);
  if (location.hash) reveal();
}

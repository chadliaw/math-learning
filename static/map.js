import { graph, bySlug, ancestors, descendants, loadKnown, saveKnown, stateOf, articleLink, el } from "./graph.js";

const svg = document.querySelector(".map"), detail = document.querySelector("#detail");
let selected = null;

function select(slug) {
  selected = slug;
  const up = slug && ancestors(slug), down = slug && descendants(slug);
  const on = (s) => s === slug || up.has(s);
  svg.classList.toggle("focused", !!slug);
  for (const n of svg.querySelectorAll(".node")) {
    n.classList.toggle("on", !!slug && on(n.dataset.slug));
    n.classList.toggle("after", !!slug && down.has(n.dataset.slug));
    n.classList.toggle("selected", n.dataset.slug === slug);
  }
  for (const e of svg.querySelectorAll(".edge")) e.classList.toggle("on", !!slug && on(e.dataset.from) && on(e.dataset.to));
  if (!slug) return detail.replaceChildren(el("p", { className: "muted", textContent: "尚未選擇文章。" }));

  const known = loadKnown(), n = bySlug.get(slug);
  detail.className = `f-${n.css}`;
  const path = graph.map((g) => g.slug).filter((s) => up.has(s) && !known.has(s));
  const read = Object.assign(articleLink(slug, "閱讀這篇"), { className: "button" });
  detail.replaceChildren(
    el("p", { className: "field-name", textContent: n.field }), el("h2", { textContent: n.title }), el("p", { textContent: n.summary }),
    ...(path.length
      ? [el("h3", { textContent: `之前還要讀 ${path.length} 篇` }), el("ol", {}, ...path.map((s) => el("li", {}, articleLink(s))))]
      : [el("p", { textContent: stateOf(slug, known) === "known" ? "你已經學會這篇。" : "先備都已具備，可以直接開始。" })]),
    el("p", {}, read));
}

svg.addEventListener("click", (e) => {
  const node = e.target.closest(".node");
  if (node && (e.ctrlKey || e.metaKey || e.shiftKey)) return; // 保留開新分頁
  e.preventDefault();
  const slug = node?.dataset.slug ?? null;
  history.replaceState(null, "", slug ? `#${slug}` : location.pathname);
  select(slug);
  if (slug && matchMedia("(max-width: 60rem)").matches) detail.scrollIntoView({ block: "nearest" });
});

const reset = document.querySelector("#reset");
reset.addEventListener("click", () => {
  if (!confirm("確定要清除所有學習進度與複習紀錄嗎？這個動作無法復原。")) return;
  for (const key of ["math-review", "math-reading"]) localStorage.removeItem(key);
  saveKnown(new Set());
  select(selected);
});

const box = svg.parentElement;
box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2; // 圖比畫面寬時，從中間開始看

const fromHash = () => {
  const slug = location.hash.slice(1);
  if (!bySlug.has(slug)) return;
  select(slug);
  svg.querySelector(`[data-slug="${slug}"]`).scrollIntoView({ block: "center", inline: "center" });
};
addEventListener("hashchange", fromHash);
fromHash();

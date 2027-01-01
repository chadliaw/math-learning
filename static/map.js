import { graph, bySlug, ancestors, descendants, loadKnown, saveKnown, stateOf, articleLink, el } from "./graph.js";

const svg = document.querySelector(".map"), detail = document.querySelector("#detail");
const box = svg.parentElement;
let selected = null;

const buttons = [...document.querySelectorAll(".themes button")];
function showTheme(theme) { // null 表示取消
  select(null);
  for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.theme === theme));
  if (!theme) return;
  const member = (s) => bySlug.get(s).themes.includes(theme);
  svg.classList.add("focused");
  for (const n of svg.querySelectorAll(".node")) n.classList.toggle("on", member(n.dataset.slug));
  for (const e of svg.querySelectorAll(".edge")) e.classList.toggle("on", member(e.dataset.from) && member(e.dataset.to));
  const all = graph.filter((n) => n.themes.includes(theme)), home = all.filter((n) => n.themes[0] === theme);
  detail.className = `f-${home[0].css}`;
  detail.replaceChildren(el("h2", { textContent: theme }),
    el("p", { textContent: `共 ${all.length} 篇，其中 ${all.length - home.length} 篇分在別的主題：` }),
    el("ul", { className: "related" }, ...all.filter((n) => !home.includes(n)).map((n) => el("li", { className: `f-${n.css}` }, articleLink(n.slug)))));
  const xs = home.map((n) => svg.querySelector(`[data-slug="${n.slug}"]`).getBoundingClientRect().left).sort((a, b) => a - b);
  box.scrollLeft += xs[xs.length >> 1] - box.getBoundingClientRect().left - box.clientWidth / 2;
}
for (const b of buttons) b.addEventListener("click", () => {
  history.replaceState(null, "", location.pathname);
  showTheme(b.getAttribute("aria-pressed") === "true" ? null : b.dataset.theme);
});

function select(slug) {
  selected = slug;
  for (const b of buttons) b.setAttribute("aria-pressed", "false");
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
    el("p", { className: "field-name", textContent: n.themes.join("・") }), el("h2", { textContent: n.title }), el("p", { textContent: n.summary }),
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

box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2; // 圖比畫面寬時，從中間開始看

const fromHash = () => {
  const slug = location.hash.slice(1);
  if (!bySlug.has(slug)) return;
  select(slug);
  svg.querySelector(`[data-slug="${slug}"]`).scrollIntoView({ block: "center", inline: "center" });
};
addEventListener("hashchange", fromHash);
fromHash();

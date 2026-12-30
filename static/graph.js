// 知識圖資料與學習進度（存在瀏覽器的 localStorage）
export const root = document.body.dataset.root;
export const graph = await fetch(`${root}graph.json`).then((r) => r.json()); // 已是拓撲排序
export const bySlug = new Map(graph.map((n) => [n.slug, n]));

const reach = (slug, step, seen = new Set()) => {
  for (const s of step(slug)) if (!seen.has(s)) { seen.add(s); reach(s, step, seen); }
  return seen;
};
export const prereqsOf = (slug) => bySlug.get(slug).prereqs;
export const nextOf = (slug) => graph.filter((n) => n.prereqs.includes(slug)).map((n) => n.slug);
export const ancestors = (slug) => reach(slug, prereqsOf);
export const descendants = (slug) => reach(slug, nextOf);

const KEY = "math-known";
export function loadKnown() {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEY) ?? "[]").filter((s) => bySlug.has(s)));
  } catch { return new Set(); }
}
export function saveKnown(known) {
  try { localStorage.setItem(KEY, JSON.stringify([...known])); } catch { /* 無痕模式等情況：進度只留在本頁 */ }
  document.dispatchEvent(new Event("progress"));
}
export const stateOf = (slug, known) =>
  known.has(slug) ? "known" : prereqsOf(slug).every((p) => known.has(p)) ? "ready" : "locked";

/** 可以開始讀的文章；能解鎖越多後續文章的排越前面 */
export function readyList(known, within = graph.map((n) => n.slug)) {
  const gain = (s) => [...descendants(s)].filter((d) => within.includes(d) && !known.has(d)).length;
  return within.filter((s) => stateOf(s, known) === "ready").sort((a, b) => gain(b) - gain(a));
}

export function el(tag, props = {}, ...children) {
  const { html, ...rest } = props;
  const node = Object.assign(document.createElement(tag), rest);
  if (html !== undefined) node.innerHTML = html;
  node.append(...children);
  return node;
}
export const articleLink = (slug, text = bySlug.get(slug).title) =>
  el("a", { href: `${root}articles/${slug}/`, textContent: text });
export const FIELD_CLASS = { 基礎: "f-base", 微積分: "f-calc", 線性代數: "f-linalg" };
export function card(slug) {
  const n = bySlug.get(slug);
  return el("li", { className: FIELD_CLASS[n.field] ?? "f-base" },
    el("span", { className: "field-name", textContent: n.field }), articleLink(slug), el("p", { textContent: n.summary }));
}

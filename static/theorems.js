import { el } from "./graph.js";
import { typeset } from "./question.js";

// [{id, name, slug, deps}]，依推導順序排列：依據永遠排在前面
const items = JSON.parse(document.querySelector("#items").textContent);
const byId = new Map(items.map((i) => [i.id, i]));
const uses = new Map(items.map((i) => [i.id, []]));
for (const i of items) for (const d of i.deps) uses.get(d).push(i.id);

const link = (id) => el("a", { href: `#${id}`, textContent: byId.get(id).name });
const joined = (ids) => ids.flatMap((id, k) => (k ? ["、", link(id)] : [link(id)]));

function origins(id) {
  const seen = new Set(), stack = [...byId.get(id).deps];
  while (stack.length) {
    const d = stack.pop();
    if (!seen.has(d)) { seen.add(d); stack.push(...byId.get(d).deps); }
  }
  return items.filter((i) => seen.has(i.id));
}

function fill(row) {
  if (row.dataset.filled) return;
  row.dataset.filled = "yes";
  const item = byId.get(row.id), body = el("div", { className: "index-body" });
  body.append(row.querySelector("template").content.cloneNode(true));
  if (item.deps.length) body.append(el("p", { className: "deps" }, el("b", { textContent: "依據" }), " ", ...joined(item.deps)));
  if (uses.get(item.id).length) body.append(el("p", { className: "deps" }, el("b", { textContent: "用於" }), " ", ...joined(uses.get(item.id))));
  const chain = origins(item.id);
  if (chain.length > item.deps.length) {
    const list = el("ol");
    for (const c of chain) list.append(el("li", {}, link(c.id)));
    body.append(el("details", { className: "deps" }, el("summary", { textContent: `從起點推導到這裡（${chain.length} 項）` }), list));
  }
  body.append(el("p", {}, el("a", { href: `../articles/${item.slug}/#${item.id}`, textContent: "在文章中閱讀" })));
  row.append(body);
  typeset(body);
}
const rows = [...document.querySelectorAll("details[data-kind]")];
for (const row of rows) row.addEventListener("toggle", () => row.open && fill(row));

const find = document.querySelector("#find"), count = document.querySelector("#count"), form = document.querySelector(".finder");
function filter() {
  const text = find.value.trim().toLowerCase(), kind = form.elements.kind.value;
  let shown = 0;
  for (const row of rows) {
    const isDefinition = row.dataset.kind === "definition";
    row.hidden = !(row.dataset.name.toLowerCase().includes(text) && (!kind || isDefinition === (kind === "definition")));
    shown += !row.hidden;
  }
  for (const g of document.querySelectorAll("[data-group]")) g.hidden = !g.querySelector("details[data-kind]:not([hidden])");
  count.textContent = shown ? `共 ${shown} 項` : "沒有符合的項目，換個關鍵字試試。";
}
form.addEventListener("input", filter);
form.addEventListener("submit", (e) => e.preventDefault());

function openTarget() {
  const row = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (!row?.dataset.kind) return;
  if (row.hidden) { form.reset(); filter(); }
  row.open = true;
  fill(row);
  row.scrollIntoView({ block: "start" });
}
addEventListener("hashchange", openTarget);
filter();
openTarget();

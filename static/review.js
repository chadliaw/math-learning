// 間隔複習：每個定義或定理記錄 { step 第幾階, due 到期日, last 上次評分日 }，日期是當地的第幾天。
const KEY = "math-review";
export const INTERVALS = [1, 3, 7, 21, 60]; // 天
export const RATINGS = { again: "忘了", hard: "模糊", good: "記得" };
export const today = (now = new Date()) => Math.floor((now.getTime() - now.getTimezoneOffset() * 6e4) / 864e5);

/** 評分後的新狀態。還沒到期就重看時，答得出來不會提早升階，忘了則照樣重來。 */
export function grade(entry, rating, day = today()) {
  if (entry && entry.due > day && rating !== "again") return entry;
  const step = entry?.step ?? 0;
  const next = rating === "good" ? Math.min(step + 1, INTERVALS.length - 1) : rating === "hard" ? Math.max(step - 1, 0) : 0;
  return { step: next, due: day + INTERVALS[next], last: day };
}

const valid = (e) => e && Number.isInteger(e.step) && e.step >= 0 && e.step < INTERVALS.length && Number.isInteger(e.due) && Number.isInteger(e.last);
export const clean = (data) => Object.fromEntries(Object.entries(data && typeof data === "object" ? data : {}).filter(([, e]) => valid(e)));

export function load() {
  try { return clean(JSON.parse(localStorage.getItem(KEY) ?? "{}")); } catch { return {}; }
}
export function save(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* 無法儲存時，這次的評分只影響本頁 */ }
  document.dispatchEvent(new Event("progress"));
}
export function rate(id, rating) {
  const data = load();
  data[id] = grade(data[id], rating);
  save(data);
}
/** 測驗答錯：這些項目最晚明天複習 */
export function bringForward(ids, day = today()) {
  const data = load();
  for (const id of ids) data[id] = { step: 0, last: day, due: Math.min(data[id]?.due ?? Infinity, day + 1) };
  save(data);
}
/** 到期的項目，拖最久的排前面 */
export const dueIds = (data = load(), day = today()) =>
  Object.keys(data).filter((id) => data[id].due <= day).sort((a, b) => data[a].due - data[b].due);
/** 合併兩份紀錄，同一項保留較新的 */
export function merge(a, b) {
  const out = { ...a };
  for (const [id, e] of Object.entries(b)) if (!out[id] || e.last > out[id].last) out[id] = e;
  return out;
}

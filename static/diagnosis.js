// 適性診斷：在有向圖上做二分搜尋。
// 會某篇 ⇒ 它的先備也都會；不會某篇 ⇒ 依賴它的文章也都不會。

export function createDiagnosis({ scope, ancestors, descendants, questions, random = Math.random }) {
  const status = new Map(scope.map((s) => [s, null])); // null 未知、true 會、false 不會
  const log = [];
  let current = null, remaining = [];

  const open = () => scope.filter((s) => status.get(s) === null);
  const settle = (slug, value) => {
    for (const s of [slug, ...(value ? ancestors(slug) : descendants(slug))])
      if (status.get(s) === null) status.set(s, value);
  };

  /** 挑最能平分未知文章的一篇：不論答對答錯，都能排除夠多 */
  function choose() {
    const count = (set) => [...set].filter((s) => status.get(s) === null).length;
    let best = null, bestScore = -1;
    for (const s of open()) {
      if (!questions[s]?.length) continue;
      const a = count(ancestors(s)), d = count(descendants(s));
      const score = Math.min(a, d) + (a + d) / 1000;
      if (score > bestScore) [best, bestScore] = [s, score];
    }
    return best;
  }

  return {
    log,
    progress: () => 1 - open().length / scope.length,
    /** 下一題 { slug, question }，結束時回傳 null */
    next() {
      if (current === null) {
        current = choose();
        if (current === null) {
          for (const s of open()) status.set(s, false); // 沒有題目可判斷的文章保守視為未學
          return null;
        }
        remaining = [...questions[current]].sort(() => random() - 0.5).slice(0, 2);
      }
      return { slug: current, question: remaining[0] };
    },
    /** 答錯一題即判定不會；連續答對（最多兩題）才判定會，降低猜中的影響 */
    answer(index) {
      const question = remaining.shift(), correct = index === question.answer;
      log.push({ slug: current, question, index, correct });
      if (correct && remaining.length) return;
      settle(current, correct);
      current = null;
    },
    known: () => scope.filter((s) => status.get(s) === true),
  };
}

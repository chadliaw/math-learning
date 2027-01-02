---
slug: np-complete-problems
chapter: 3. 難到什麼程度
subject: 計算機科學
tags:
  - 決策與市場
summary: 排班、裝箱、選路線、選特徵，看似無關的難題其實是同一個。認出它們，能省下好幾年的時間。
prerequisites:
  - "[[庫克—列文定理]]"
  - "[[著色與平面圖]]"
  - "[[歐拉與漢米爾頓]]"
  - "[[貪婪法與動態規劃]]"
  - "[[線性規劃與對偶]]"
---

主管要你寫一個程式，永遠都能快速排出最好的班表。你可以回答「我做不到」，也可以回答「全世界都還做不到，這是證明」。

## 從邏輯到圖

> [!theorem] 團、獨立集與頂點覆蓋是 NP 完全的
> 判斷圖有沒有 $k$ 個頂點的團、$k$ 個頂點的獨立集、$k$ 個頂點的頂點覆蓋，都是 NP 完全的。
>
> 依據：[[庫克—列文定理#^thm-3sat|3-SAT 是 NP 完全的]]、[[歸約與 NP 完全#^thm-clique-is-vc|三個問題互相歸約]]、[[歸約與 NP 完全#^thm-npc-collapse|NP 完全問題的關鍵性質]]

^thm-clique-npc

> [!proof]- 證明
> 三者都屬於 NP，憑證就是那組頂點。由[[歸約與 NP 完全#^thm-clique-is-vc|三個問題互相歸約]]，只要證明獨立集是 NP 完全的。
>
> 把 3-SAT 歸約到獨立集。設有 $m$ 個子句，為每個子句的三個文字各畫一個頂點，彼此連成三角形。再把所有互相矛盾的文字（$x$ 與 $\lnot x$）連起來，問有沒有 $m$ 個頂點的獨立集。
>
> - 若式子可滿足，從每個子句選一個為真的文字，共 $m$ 個。它們在不同的三角形，也不會互相矛盾，所以是獨立集
> - 若有 $m$ 個頂點的獨立集，每個三角形至多選一個，所以恰好各選一個。選到的文字沒有矛盾，可以全部設為真，其他變數任意，每個子句都成立

> [!theorem] 三著色是 NP 完全的
> 判斷圖能不能用 $3$ 種顏色著色，是 NP 完全的。
>
> 依據：[[庫克—列文定理#^thm-3sat|3-SAT 是 NP 完全的]]、[[著色與平面圖#^def-coloring|著色]]、[[歸約與 NP 完全#^thm-npc-collapse|NP 完全問題的關鍵性質]]

^thm-3color-npc

> [!proof]- 證明
> 屬於 NP，憑證是著色方式。把 3-SAT 歸約過去。先畫一個三角形，三個頂點稱為「真」「假」「底」，三種顏色也用這些名稱。為每個變數畫出 $x$ 與 $\lnot x$，兩者相連，也都連到「底」，所以它們一個是真色，一個是假色。
>
> 再為每個子句 $a \lor b \lor c$ 加上「或」的裝置。兩個輸入 $a$、$b$ 的裝置有三個新頂點 $p$、$q$、$r$，彼此連成三角形，$p$ 連到 $a$，$q$ 連到 $b$，$r$ 是輸出。
>
> - 若 $a$、$b$ 都是假色，$p$、$q$ 只能是真色與底色，所以 $r$ 必為假色
> - 若 $a$、$b$ 有一個是真色，則 $r$ 可以著成真色：例如 $a$ 為真色時，$p$ 用假色、$q$ 用底色
>
> 把 $r$ 也連到「底」，使它只能是真色或假色，再把 $r$ 與 $c$ 接到另一個相同的裝置。最後的輸出連到「假」與「底」，強迫它是真色。於是這個子句的裝置能著色，若且唯若 $a$、$b$、$c$ 至少有一個是真色。整個圖能三著色，若且唯若式子可滿足。

## 從邏輯到數字

> [!theorem] 子集和與背包是 NP 完全的
> 給定正整數 $a_1, \dots, a_n$ 與 $t$，判斷有沒有總和恰為 $t$ 的子集，是 NP 完全的。因此背包問題的判定版本（有沒有總重不超過 $W$、總價值至少 $V$ 的選法）也是。
>
> 依據：[[庫克—列文定理#^thm-3sat|3-SAT 是 NP 完全的]]、[[歸約與 NP 完全#^thm-npc-collapse|NP 完全問題的關鍵性質]]、[[貪婪法與動態規劃#^thm-knapsack-dp|背包問題的動態規劃]]

^thm-subset-sum-npc

> [!proof]- 證明
> 屬於 NP，憑證是選了哪些。把有 $n$ 個變數、$m$ 個子句的 3-SAT 歸約過去，可以先把文字完全相同的重複部分去掉，所以每個子句有 $1$ 到 $3$ 個相異文字。造出一些 $n + m$ 位的十進位數：
>
> - 每個變數 $x_i$ 有兩個數，分別代表 $x_i$ 與 $\lnot x_i$。兩者在第 $i$ 位都是 $1$；在代表子句 $j$ 的位上，文字出現在子句 $j$ 就是 $1$；其餘是 $0$
> - 每個子句 $j$ 有兩個補充的數，只在代表子句 $j$ 的位上分別是 $1$ 與 $2$
>
> 目標 $t$ 在前 $n$ 位都是 $1$，在後 $m$ 位都是 $4$。每一位的總和至多是 $3 + 1 + 2 = 6$，不會進位，所以可以逐位考慮。前 $n$ 位要求每個變數恰好選一個，也就是一種指定。子句 $j$ 的位上，為真的文字有 $s$ 個，$0 \le s \le 3$，補充的數能加 $0$、$1$、$2$ 或 $3$，所以能湊到 $4$，若且唯若 $s \ge 1$。
>
> 背包：取重量與價值都是 $a_i$，$W = V = t$。

這些數有 $n + m$ 位，數值非常大，所以與[[貪婪法與動態規劃#^thm-knapsack-dp|背包問題的動態規劃]]的 $O(nW)$ 演算法沒有衝突。

> [!theorem] 整數線性規劃是 NP 困難的
> 判斷 $Ax \le b$ 有沒有整數解，是 NP 困難的。
>
> 依據：[[庫克—列文定理#^thm-3sat|3-SAT 是 NP 完全的]]、[[線性規劃與對偶#^def-linear-program|線性規劃]]

^thm-ilp-npc

> [!proof]- 證明
> 把 3-SAT 歸約過去。每個變數限制 $0 \le x_i \le 1$。子句 $x_1 \lor \lnot x_2 \lor x_3$ 寫成 $x_1 + (1 - x_2) + x_3 \ge 1$，其他子句同理。

## 路線問題

> [!theorem] 漢米爾頓環是 NP 完全的
> 判斷圖有沒有漢米爾頓環，是 NP 完全的。
>
> 依據：[[庫克—列文定理#^thm-3sat|3-SAT 是 NP 完全的]]、[[歐拉與漢米爾頓#^def-hamilton-cycle|漢米爾頓環]]

^thm-hamilton-npc

它的歸約需要較複雜的裝置，在此只引用結果。由它可以得到最有名的一個：

> [!corollary] 旅行推銷員問題是 NP 完全的
> 給定每兩個城市之間的整數距離與 $k$，判斷有沒有走過每個城市一次再回到起點、總長不超過 $k$ 的路線，是 NP 完全的。
>
> 依據：[[#^thm-hamilton-npc|漢米爾頓環是 NP 完全的]]、[[歸約與 NP 完全#^thm-npc-collapse|NP 完全問題的關鍵性質]]

^cor-tsp-npc

> [!proof]- 證明
> 屬於 NP，憑證是路線。給定 $n$ 個頂點的圖，有邊的兩點距離設為 $1$，沒有邊的設為 $2$，問有沒有總長不超過 $n$ 的路線。這樣的路線只能使用距離為 $1$ 的邊，恰好就是漢米爾頓環。

## 容易與困難的界線

| 容易（屬於 P） | 困難（NP 完全） |
|---|---|
| 2-SAT | 3-SAT |
| 二著色 | 三著色 |
| 歐拉迴路 | 漢米爾頓環 |
| 最短路徑 | 最長路徑 |
| 最小生成樹 | 旅行推銷員 |
| 二分圖的匹配（兩方配對） | 三方配對 |
| 線性規劃 | 整數線性規劃 |
| 最小切割 | 最大切割 |

> [!example] 工作中會遇到的
> - **排班與排課**：著色的推廣
> - **裝箱與雲端虛擬機配置**：子集和的推廣
> - **物流與外送路線**：旅行推銷員的推廣
> - **晶片布線、選擇感測器位置、挑選特徵子集**：各種覆蓋問題
>
> 遇到新問題時，先判斷它像左邊還是右邊。只要多一個條件，就可能從左邊跳到右邊。

> [!warning] NP 完全是最壞情況
> 它表示沒有已知方法能**快速、精確**地解決**所有**輸入。你手上的輸入可能很小，或者有特殊結構，也可能不需要最佳解。下一篇[[近似演算法]]就是一種出路。

## 自我檢測

> [!quiz] 你的問題可以歸約成 2-SAT。可以得到什麼結論？
> - [x] 它屬於 P
> - [ ] 它是 NP 完全的
> - [ ] 它不屬於 NP
> - [ ] 沒有任何結論
>
> > [!success]- 解析
> > 2-SAT 屬於 P，歸約到容易的問題，表示原問題也容易。

> [!quiz] 把旅行推銷員問題改成「可以重複經過城市，只要走過每條**道路**至少一次，總長最短」。難度會如何？
> - [ ] 仍然是 NP 完全的
> - [x] 變成多項式時間可解
> - [ ] 變成不可判定
> - [ ] 變成無解
>
> > [!success]- 解析
> > 這是中國郵差問題：找出奇數度數的頂點，用最短路徑與最小權重匹配配對，再走歐拉迴路，全部都在多項式時間內。

## 參考資料

**維基百科**

- [NP-completeness](https://en.wikipedia.org/wiki/NP-completeness)（[中文：NP完全](https://zh.wikipedia.org/zh-tw/NP完全)）
- [Karp's 21 NP-complete problems](https://en.wikipedia.org/wiki/Karp's_21_NP-complete_problems)（[中文：卡普的二十一個NP-完全問題](https://zh.wikipedia.org/zh-tw/卡普的二十一個NP-完全問題)）
- [Graph coloring](https://en.wikipedia.org/wiki/Graph_coloring)（[中文：圖著色問題](https://zh.wikipedia.org/zh-tw/图着色问题)）
- [Subset sum problem](https://en.wikipedia.org/wiki/Subset_sum_problem)（[中文：子集和問題](https://zh.wikipedia.org/zh-tw/子集和問題)）
- [Hamiltonian path problem](https://en.wikipedia.org/wiki/Hamiltonian_path_problem)（[中文：哈密頓路徑問題](https://zh.wikipedia.org/zh-tw/哈密顿路径问题)）
- [Travelling salesman problem](https://en.wikipedia.org/wiki/Travelling_salesman_problem)（[中文：旅行推銷員問題](https://zh.wikipedia.org/zh-tw/旅行推销员问题)）

**文獻與教科書**

- R. M. Karp（1972）。[Reducibility among Combinatorial Problems](https://doi.org/10.1007/978-1-4684-2001-2_9)。*Complexity of Computer Computations*，85–103。
- T. H. Cormen、C. E. Leiserson、R. L. Rivest、C. Stein（2022）。*Introduction to Algorithms*，第 34 章。第 4 版，MIT Press，ISBN 978-0-262-04630-5。
- M. Sipser（2013）。*Introduction to the Theory of Computation*，第 7 章。第 3 版，Cengage，ISBN 978-1-133-18779-0。

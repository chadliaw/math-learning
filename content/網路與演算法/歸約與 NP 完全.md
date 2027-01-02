---
slug: np-completeness
chapter: 3. 難到什麼程度
subject: 計算機科學
tags:
  - 推理與證明
summary: 用一個問題解決另一個問題。由此找出 NP 裡最難的那些，只要攻破一個，就全部攻破。
prerequisites:
  - "[[P 與 NP]]"
---

有幾千個實際問題，大家都找不到快速的方法。它們是各自困難，還是其實是同一個困難？

## 多項式時間歸約

> [!definition] 多項式時間歸約
> 設 $A$、$B$ 是語言。若存在多項式時間能計算的函數 $f$，使得對所有 $x$，$x \in A$ 若且唯若 $f(x) \in B$，就說 $A$ **歸約到** $B$，記作 $A \le_p B$。
>
> 依據：[[P 與 NP#^def-p|P]]

^def-poly-reduction

意思是：把 $A$ 的問題翻譯成 $B$ 的問題，答案不變。所以「$B$ 至少和 $A$ 一樣難」。

> [!theorem] 歸約的性質
> 1. 若 $A \le_p B$ 而且 $B \in \text P$，則 $A \in \text P$
> 2. 若 $A \le_p B$ 而且 $B \le_p C$，則 $A \le_p C$
>
> 依據：[[#^def-poly-reduction|多項式時間歸約]]

^thm-reduction-properties

> [!proof]- 證明
> 設 $f$ 的計算時間不超過 $n^k$（$n \ge 2$），則 $|f(x)| \le |x| + |x|^k$，仍是多項式。第 1 點：先算 $f(x)$，再用 $B$ 的演算法判斷，總時間是多項式的合成，仍是多項式。第 2 點：把兩個函數合成，同理。

> [!warning] 方向不能弄反
> 要證明 $B$ 很難，必須把**已知很難的** $A$ 翻譯成 $B$。把 $B$ 翻譯成很難的問題，只說明那是一種繞遠路的解法，不表示 $B$ 難。

## 三個相同的問題

> [!definition] 團、獨立集與頂點覆蓋
> 設 $G$ 是圖，$S$ 是一組頂點。
>
> - **團**：$S$ 中任兩點都相鄰
> - **獨立集**：$S$ 中任兩點都不相鄰
> - **頂點覆蓋**：每條邊至少有一端在 $S$ 中
>
> 三個判定問題分別問：有沒有至少 $k$ 個頂點的團、至少 $k$ 個頂點的獨立集、至多 $k$ 個頂點的頂點覆蓋。
>
> 依據：[[圖的基本概念#^def-graph|圖]]

^def-clique-is-vc

> [!theorem] 三個問題互相歸約
> 令 $\bar G$ 是把 $G$ 的「相鄰」與「不相鄰」互換所得的圖，$n$ 是頂點數。以下等價：
>
> 1. $S$ 是 $G$ 的獨立集
> 2. $S$ 是 $\bar G$ 的團
> 3. $V \setminus S$ 是 $G$ 的頂點覆蓋
>
> 所以三個判定問題能互相歸約。
>
> 依據：[[#^def-clique-is-vc|團、獨立集與頂點覆蓋]]、[[#^def-poly-reduction|多項式時間歸約]]

^thm-clique-is-vc

> [!proof]- 證明
> 1 與 2 只是把定義換個說法。$V \setminus S$ 是頂點覆蓋，表示沒有邊的兩端都在 $S$ 中，正是 $S$ 為獨立集。所以 $G$ 有至少 $k$ 點的獨立集，若且唯若 $\bar G$ 有至少 $k$ 點的團，若且唯若 $G$ 有至多 $n - k$ 點的頂點覆蓋。這些轉換都只要多項式時間。

## NP 完全

> [!definition] NP 困難與 NP 完全
> 若**每個** $A \in \text{NP}$ 都滿足 $A \le_p B$，就說 $B$ 是 **NP 困難**的。若 $B$ 又屬於 NP，就說 $B$ 是 **NP 完全**的。
>
> 依據：[[P 與 NP#^def-np|NP]]、[[#^def-poly-reduction|多項式時間歸約]]

^def-np-complete

> [!theorem] NP 完全問題的關鍵性質
> 設 $B$ 是 NP 完全的。
>
> 1. $B \in \text P$，若且唯若 $\text P = \text{NP}$
> 2. 若 $C \in \text{NP}$ 而且 $B \le_p C$，則 $C$ 也是 NP 完全的
>
> 依據：[[#^def-np-complete|NP 困難與 NP 完全]]、[[#^thm-reduction-properties|歸約的性質]]

^thm-npc-collapse

> [!proof]- 證明
> 第 1 點：若 $B \in \text P$，每個 $A \in \text{NP}$ 都滿足 $A \le_p B$，由[[#^thm-reduction-properties|歸約的性質]]，$A \in \text P$。反過來，$B \in \text{NP} = \text P$。
>
> 第 2 點：每個 $A \in \text{NP}$ 都滿足 $A \le_p B \le_p C$，由遞移性，$A \le_p C$。

第 1 點說明，所有 NP 完全問題**同進退**：只要有一個能快速解決，全部都能；只要有一個被證明不能，全部都不能。

第 2 點提供了證明的方法，但需要第一個 NP 完全問題當作起點。它必須直接從定義證明：「**所有** NP 問題都能歸約到它」。這就是[[庫克—列文定理]]。

## 自我檢測

> [!quiz] 你想證明新問題 $X$ 是 NP 困難的。應該怎麼做？
> - [x] 把已知的 NP 困難問題歸約到 $X$
> - [ ] 把 $X$ 歸約到已知的 NP 困難問題
> - [ ] 證明 $X$ 屬於 NP
> - [ ] 找出 $X$ 的指數時間演算法
>
> > [!success]- 解析
> > 這樣 $X$ 若能快速解決，已知的困難問題也能。反方向只說明 $X$ 不會更難。

> [!quiz] $10$ 個頂點的圖，最大獨立集有 $6$ 個頂點。最小頂點覆蓋有幾個頂點？
> - [ ] $3$
> - [x] $4$
> - [ ] $6$
> - [ ] $10$
>
> > [!success]- 解析
> > 獨立集的補集是頂點覆蓋，所以最小覆蓋是 $10 - 6 = 4$。

## 參考資料

**維基百科**

- [NP-completeness](https://en.wikipedia.org/wiki/NP-completeness)（[中文：NP完全](https://zh.wikipedia.org/zh-tw/NP完全)）
- [Polynomial-time reduction](https://en.wikipedia.org/wiki/Polynomial-time_reduction)（[中文：多項式時間歸約](https://zh.wikipedia.org/zh-tw/多项式时间归约)）
- [NP-hardness](https://en.wikipedia.org/wiki/NP-hardness)（[中文：NP困難](https://zh.wikipedia.org/zh-tw/NP困难)）
- [Clique problem](https://en.wikipedia.org/wiki/Clique_problem)（[中文：分團問題](https://zh.wikipedia.org/zh-tw/分團問題)）
- [Vertex cover](https://en.wikipedia.org/wiki/Vertex_cover)

**文獻與教科書**

- R. M. Karp（1972）。[Reducibility among Combinatorial Problems](https://doi.org/10.1007/978-1-4684-2001-2_9)。*Complexity of Computer Computations*，85–103。
- T. H. Cormen、C. E. Leiserson、R. L. Rivest、C. Stein（2022）。*Introduction to Algorithms*，第 34 章。第 4 版，MIT Press，ISBN 978-0-262-04630-5。

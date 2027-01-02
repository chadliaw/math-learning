---
slug: sylow-theorems
chapter: 3. 對稱的結構
subject: 抽象代數
summary: 只知道群的階，就能推出它一定有哪些子群，有時甚至能完全決定這個群。
prerequisites:
  - "[[群作用]]"
  - "[[第一同構定理]]"
---

[[陪集與拉格朗日定理#拉格朗日定理|拉格朗日定理]]說子群的階必須整除群的階，但反過來不成立。Sylow 定理指出，對質數的次方來說，反過來是成立的。

以下設 $|G| = p^nm$，其中 $p$ 是質數、$n \ge 1$，且 $p \nmid m$。

## 三個定理

> [!theorem] 第一 Sylow 定理
> 對每個 $1 \le i \le n$，$G$ 都有 $p^i$ 階子群。而且每個 $p^i$ 階子群（$i < n$）都是某個 $p^{i+1}$ 階子群的正規子群。
>
> 依據：[[群作用#^thm-p-group|p-群的不動點]]、[[陪集與拉格朗日定理#^thm-lagrange|拉格朗日定理]]

^thm-sylow-1

階為最大次方 $p^n$ 的子群，稱為 **Sylow $p$-子群**。

> [!theorem] 第二 Sylow 定理
> 任兩個 Sylow $p$-子群 $P_1$、$P_2$ 都共軛：存在 $g \in G$ 使 $P_2 = gP_1g^{-1}$。
>
> 依據：[[#^thm-sylow-1|第一 Sylow 定理]]、[[群作用#^thm-p-group|p-群的不動點]]

^thm-sylow-2

> [!theorem] 第三 Sylow 定理
> Sylow $p$-子群的個數 $n_p$ 滿足
> $$
> n_p \equiv 1 \pmod p, \qquad n_p \mid m.
> $$
>
> 依據：[[#^thm-sylow-2|第二 Sylow 定理]]、[[群作用#^thm-p-group|p-群的不動點]]

^thm-sylow-3

> [!corollary] 柯西定理
> 若質數 $p$ 整除 $|G|$，則 $G$ 有 $p$ 階元素。
>
> 依據：[[#^thm-sylow-1|第一 Sylow 定理]]

^cor-cauchy

這是第一定理在 $i = 1$ 的情形：$p$ 階子群必為循環群，它的生成元就是 $p$ 階元素。

> [!note] 第二定理的證明想法
> 讓 $P_2$ 以左乘作用在 $P_1$ 的左陪集上。陪集共有 $m$ 個，不是 $p$ 的倍數，由[[群作用#p-群|不動點的同餘式]]，至少有一個陪集 $gP_1$ 不被移動。這表示 $g^{-1}P_2g \subseteq P_1$，兩者的階相同，所以相等。

## 個數為一就是正規

> [!corollary] Sylow 子群何時正規
> $$
> n_p = 1 \iff \text{Sylow } p\text{-子群是正規子群}.
> $$
>
> 依據：[[#^thm-sylow-2|第二 Sylow 定理]]、[[正規子群與商群#^def-normal-subgroup|正規子群]]

^cor-sylow-normal

理由是共軛只會把 Sylow $p$-子群送到 Sylow $p$-子群，而第二定理說它們全都共軛。

這是最常用的結論。只要算出 $n_p$ 只能是 $1$，就找到了一個正規子群。

> [!example] $15$ 階的群必為循環群
> $15 = 3 \cdot 5$。
> - $n_3 \mid 5$ 且 $n_3 \equiv 1 \pmod 3$，只能是 $1$
> - $n_5 \mid 3$ 且 $n_5 \equiv 1 \pmod 5$，只能是 $1$
>
> 所以有正規子群 $H \cong \mathbb Z_3$ 與 $K \cong \mathbb Z_5$。$H \cap K$ 的階同時整除 $3$ 與 $5$，所以是 $\{e\}$。對 $h \in H$、$k \in K$，$hkh^{-1}k^{-1}$ 同時屬於 $H$ 和 $K$，因此等於 $e$，即 $hk = kh$。由此得 $G \cong H \times K \cong \mathbb Z_3 \times \mathbb Z_5 \cong \mathbb Z_{15}$。

> [!example] 沒有 $20$ 階的單群
> $n_5 \mid 4$ 且 $n_5 \equiv 1 \pmod 5$，所以 $n_5 = 1$，Sylow $5$-子群是正規的。

## 看看 $S_3$

$6 = 2 \cdot 3$。Sylow $3$-子群只有 $A_3$，$n_3 = 1$。Sylow $2$-子群有三個，分別由 $(1\ 2)$、$(1\ 3)$、$(2\ 3)$ 生成，$n_2 = 3 \equiv 1 \pmod 2$，而且彼此共軛，與定理相符。

## 自我檢測

> [!quiz] $S_4$ 有幾個 Sylow $3$-子群？
> - [ ] $1$
> - [ ] $2$
> - [x] $4$
> - [ ] $8$
>
> > [!success]- 解析
> > $24 = 3 \cdot 8$，$n_3$ 整除 $8$ 且除以 $3$ 餘 $1$，只可能是 $1$ 或 $4$。$S_4$ 有 $8$ 個 $3$-循環，每個子群含兩個，所以是 $4$。

> [!quiz] 關於 $35$ 階的群，何者正確？
> - [ ] 可能有 $7$ 個 Sylow $5$-子群
> - [x] 必為循環群
> - [ ] 可能是單群
> - [ ] 可能不可交換
>
> > [!success]- 解析
> > $n_5$ 整除 $7$ 且除以 $5$ 餘 $1$，只能是 $1$（$7$ 除以 $5$ 餘 $2$）。$n_7$ 整除 $5$ 且除以 $7$ 餘 $1$，也是 $1$。與 $15$ 階的論證相同，得 $G \cong \mathbb Z_{35}$。

## 參考資料

**維基百科**

- [Sylow theorems](https://en.wikipedia.org/wiki/Sylow_theorems)（[中文：西羅定理](https://zh.wikipedia.org/zh-tw/西羅定理)）
- [Cauchy's theorem (group theory)](https://en.wikipedia.org/wiki/Cauchy's_theorem_%28group_theory%29)（[中文：柯西定理 (群論)](https://zh.wikipedia.org/zh-tw/柯西定理_%28群論%29)）

**文獻與教科書**

- J. B. Fraleigh（2003）。*A First Course in Abstract Algebra*，§36。第 7 版，Addison-Wesley，ISBN 978-0-201-76390-4。
- [Sylow theorems](https://encyclopediaofmath.org/wiki/Sylow_theorems)。*Encyclopedia of Mathematics*。

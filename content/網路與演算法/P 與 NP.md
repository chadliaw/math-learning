---
slug: p-and-np
chapter: 3. 難到什麼程度
subject: 計算機科學
tags:
  - 推理與證明
summary: 找出答案，和檢查別人給的答案，哪一個比較難？直覺很明顯，卻沒有人能證明。
prerequisites:
  - "[[停機問題]]"
  - "[[圖的走訪]]"
---

填好的數獨，一分鐘就能檢查對不對；自己解出來則可能要一小時。所有「容易檢查」的問題，是不是其實也都「容易解決」？

## P：能快速解決

> [!definition] P
> 能由執行時間為 $O(n^k)$（$k$ 是某個常數）的演算法判定的語言，組成的集合記作 **P**。這樣的演算法稱為**多項式時間**演算法。
>
> 依據：[[圖靈機與計算模型#^def-running-time|執行時間]]

^def-p

為什麼以多項式為界？多項式的和、乘積與合成仍是多項式，所以把快速的步驟組合起來仍然快速，而且由[[圖靈機與計算模型#^thm-model-equivalence|模型的等價]]，換一種電腦也不影響。指數時間則如[[漸近記號]]的表格所示，很快就無法完成。

> [!example] 屬於 P 的問題
> - 圖是否連通、兩點之間有沒有長度不超過 $k$ 的路徑
> - 線性方程組是否有解
> - 二分圖有沒有完美匹配
> - 整數是否為質數（$2002$ 年由 Agrawal、Kayal 與 Saxena 證明）

## NP：能快速檢查

> [!definition] NP
> 設 $L$ 是語言。若存在多項式時間的演算法 $V$（**驗證器**）與多項式 $q$，使得
>
> - $x \in L$ 時，存在長度不超過 $q(|x|)$ 的字串 $c$，使 $V(x, c)$ 接受
> - $x \notin L$ 時，不論 $c$ 是什麼，$V(x, c)$ 都拒絕
>
> 則 $L$ 屬於 **NP**，$c$ 稱為 $x$ 的**憑證**。
>
> 依據：[[#^def-p|P]]

^def-np

> [!example] 憑證是什麼
> | 問題 | 憑證 | 怎麼檢查 |
> |---|---|---|
> | 圖有漢米爾頓環嗎 | 頂點的順序 | 相鄰兩點都有邊，沒有重複 |
> | $N$ 有小於 $k$ 的非平凡因數嗎 | 那個因數 | 做一次除法 |
> | 有總和為 $t$ 的子集嗎 | 選了哪些數 | 加起來 |

> [!warning] NP 不是「非多項式」
> NP 的意思是 nondeterministic polynomial（非確定性多項式）：想像一台能「猜對」憑證的機器。P 中的問題都屬於 NP，所以說「這個問題很難，它是 NP」並不正確。

## 包含關係

> [!theorem] P、NP 與指數時間
> 以 **EXP** 表示能在 $2^{O(n^k)}$ 時間內判定的語言（$k$ 是某個常數）。則 $\text{P} \subseteq \text{NP} \subseteq \text{EXP}$。
>
> 依據：[[#^def-np|NP]]、[[計數原理#^cor-subset-count|子集的個數]]

^thm-p-np-exp

> [!proof]- 證明
> **P ⊆ NP**：驗證器忽略憑證，直接自己解決。
>
> **NP ⊆ EXP**：長度不超過 $q(n)$ 的字串少於 $2^{q(n)+1}$ 個，全部試過，每個用多項式時間檢查，總時間是 $2^{O(q(n))}$ 乘上多項式。

所以 NP 中的問題都能用暴力法解決，問題在於能不能**快很多**。

> [!definition] P 對 NP 問題
> $\text P = \text{NP}$ 是否成立？
>
> 依據：[[#^def-np|NP]]

^def-p-vs-np

這個問題在 $1971$ 年明確提出，至今沒有答案。它是克雷數學研究所的七個千禧年大獎難題之一，獎金一百萬美元。大多數專家相信 $\text P \ne \text{NP}$，但相信不是證明。

> [!theorem] 時間階層定理的推論
> $\text P \ne \text{EXP}$。
>
> 依據：[[#^def-p|P]]、[[停機問題#^thm-halting|停機問題不可判定]]

^thm-time-hierarchy

> [!proof]- 證明的想法
> 使用與[[停機問題#^thm-halting|停機問題不可判定]]相同的對角線法。考慮語言「程式 $M$ 輸入 $\langle M \rangle$ 時，在 $2^n$ 步之內接受」，$n = |\langle M \rangle|$。直接模擬就能在指數時間內判定它。若它屬於 P，則存在多項式時間的程式 $D$，結果恰好相反：$D$ 接受 $\langle M \rangle$，若且唯若 $M$ 沒有在 $2^n$ 步之內接受 $\langle M \rangle$。在程式碼中加入無用的內容，使 $n$ 夠大，$D$ 執行自己時就會在 $2^n$ 步之內結束，於是「$D$ 接受自己」等價於「$D$ 不接受自己」，矛盾。

因此 $\text P \ne \text{NP}$ 與 $\text{NP} \ne \text{EXP}$ 至少有一個成立，只是不知道是哪一個。確實存在不能快速解決的問題，例如推廣到任意大小棋盤的西洋棋，就已經證明不屬於 P。

## 否定的答案

> [!definition] coNP
> 若 $L$ 的補集屬於 NP，則 $L$ 屬於 **coNP**。也就是說，答案為「否」時有容易檢查的憑證。
>
> 依據：[[#^def-np|NP]]

^def-conp

要說服別人「這個圖有漢米爾頓環」，畫出來就好；要說服別人「沒有」，似乎沒有簡短的理由。一般相信 $\text{NP} \ne \text{coNP}$。若 $\text P = \text{NP}$，因為 P 的補集仍在 P 中，就會有 $\text{NP} = \text{coNP}$。

線性規劃與最大流則兩邊都有憑證：由[[線性規劃與對偶|對偶]]與最小切割，能夠簡短地證明「不可能更好」。

## 自我檢測

> [!quiz] 某個問題屬於 NP。可以確定什麼？
> - [ ] 它沒有多項式時間的演算法
> - [ ] 它一定很難
> - [x] 答案為「是」時，有能快速檢查的憑證
> - [ ] 答案為「否」時，有能快速檢查的憑證
>
> > [!success]- 解析
> > NP 只保證「是」的憑證。P 的問題也都屬於 NP，所以不一定難。

> [!quiz] 下列哪一句目前**已經證明**？
> - [ ] $\text P \ne \text{NP}$
> - [ ] $\text{NP} \ne \text{EXP}$
> - [ ] $\text{NP} = \text{coNP}$
> - [x] $\text P \ne \text{EXP}$
>
> > [!success]- 解析
> > 由時間階層定理。其他三句都還沒有人能證明或否定。

## 參考資料

**維基百科**

- [P versus NP problem](https://en.wikipedia.org/wiki/P_versus_NP_problem)（[中文：P/NP問題](https://zh.wikipedia.org/zh-tw/P/NP问题)）
- [P (complexity)](https://en.wikipedia.org/wiki/P_%28complexity%29)（[中文：P (複雜度)](https://zh.wikipedia.org/zh-tw/P_%28複雜度%29)）
- [NP (complexity)](https://en.wikipedia.org/wiki/NP_%28complexity%29)（[中文：NP (複雜度)](https://zh.wikipedia.org/zh-tw/NP_%28複雜度%29)）
- [Co-NP](https://en.wikipedia.org/wiki/Co-NP)（[中文：反NP](https://zh.wikipedia.org/zh-tw/反NP)）
- [Time hierarchy theorem](https://en.wikipedia.org/wiki/Time_hierarchy_theorem)（[中文：時間階層定理](https://zh.wikipedia.org/zh-tw/時間階層定理)）
- [Millennium Prize Problems](https://en.wikipedia.org/wiki/Millennium_Prize_Problems)（[中文：千禧年大獎難題](https://zh.wikipedia.org/zh-tw/千禧年大獎難題)）

**文獻與教科書**

- Clay Mathematics Institute。[P vs NP](https://www.claymath.org/millennium/p-vs-np/)。
- M. Agrawal、N. Kayal、N. Saxena（2004）。[PRIMES is in P](https://doi.org/10.4007/annals.2004.160.781)。*Annals of Mathematics* 160(2)，781–793。
- M. Sipser（2013）。*Introduction to the Theory of Computation*，第 7 章。第 3 版，Cengage，ISBN 978-1-133-18779-0。

---
slug: determinants-n
chapter: 2. 解出未知數
subject: 線性代數
summary: 用較小的行列式定義較大的行列式，再用列運算有效率地算出來。
prerequisites:
  - "[[基本矩陣]]"
---

[[行列式]]已經處理過二階與三階。要推廣到任意大小，就讓 $n$ 階行列式由 $n - 1$ 階的來定義。

## 定義

> [!definition] 餘因子
> 對 $n \times n$ 矩陣 $A$，刪去第 $i$ 列與第 $j$ 行所得的矩陣記作 $\tilde A_{ij}$。$c_{ij} = (-1)^{i+j}\det(\tilde A_{ij})$ 稱為 $(i, j)$ 位置的**餘因子**。
>
> 依據：[[行列式#^def-det3|三階行列式]]

^def-cofactor

> [!definition] 行列式
> $1 \times 1$ 時 $\det(A) = A_{11}$。$n \ge 2$ 時，沿第一列展開：
> $$
> \det(A) = \sum_{j=1}^n (-1)^{1+j}A_{1j}\det(\tilde A_{1j}).
> $$
>
> 依據：[[#^def-cofactor|餘因子]]

^def-determinant

## 基本性質

> [!theorem] 行列式對每一列線性
> 固定其他各列時，行列式是任一列的線性函數。若第 $r$ 列等於 $u + kv$，則
> $$
> \det(\dots, u + kv, \dots) = \det(\dots, u, \dots) + k\det(\dots, v, \dots).
> $$
>
> 依據：[[#^def-determinant|行列式]]

^thm-det-multilinear

> [!proof]- 證明
> 對 $n$ 歸納，$n = 1$ 顯然。設 $n \ge 2$，第 $r$ 列是 $u + kv$。
>
> - $r = 1$：展開式中 $A_{1j} = u_j + kv_j$，而 $\tilde A_{1j}$ 與第一列無關，所以可以直接拆開
> - $r > 1$：$A_{1j}$ 不變，而每個 $\tilde A_{1j}$ 有一列是 $u$ 與 $v$ 各刪去第 $j$ 個分量後的 $u' + kv'$。由歸納假設，$\det(\tilde A_{1j})$ 可以拆開，代回展開式即可

> [!warning] 不是對整個矩陣線性
> 一般而言 $\det(A + B) \ne \det A + \det B$，而 $\det(kA) = k^n\det A$。

> [!theorem] 餘因子展開
> 對任意 $i$，$\displaystyle\det(A) = \sum_{j=1}^n (-1)^{i+j}A_{ij}\det(\tilde A_{ij})$。
>
> 依據：[[#^def-determinant|行列式]]、[[#^thm-det-multilinear|行列式對每一列線性]]

^thm-det-expansion

> [!proof]- 證明
> **先證特例**：若 $B$ 的第 $i$ 列是 $e_k$（第 $k$ 個分量為 $1$，其餘為 $0$），則 $\det(B) = (-1)^{i+k}\det(\tilde B_{ik})$。
>
> 對 $n$ 歸納。$i = 1$ 時就是定義，$n = 1$ 也包含在內。設 $i > 1$，沿第一列展開。$\tilde B_{1k}$ 有一列全為 $0$，由[[#^thm-det-multilinear|行列式對每一列線性]]，行列式是 $0$。對 $j \ne k$，$\tilde B_{1j}$ 的第 $i - 1$ 列只有一個 $1$，$j < k$ 時在第 $k - 1$ 個位置，$j > k$ 時在第 $k$ 個位置。設 $C_j$ 是從 $B$ 刪去第 $1$、$i$ 列與第 $j$、$k$ 行的矩陣（$n = 2$ 時約定 $\det C_j = 1$），由歸納假設
> $$
> \det(B) = (-1)^{i+k}\Big[\sum_{j<k}(-1)^{1+j}B_{1j}\det(C_j) + \sum_{j>k}(-1)^{j}B_{1j}\det(C_j)\Big].
> $$
> 括號內正是 $\tilde B_{ik}$ 沿第一列的展開，因為刪去第 $k$ 行之後，$j > k$ 的行變成第 $j - 1$ 行。特例得證。
>
> **一般情形**：$A$ 的第 $i$ 列是 $\sum_j A_{ij}e_j$。由對第 $i$ 列的線性，$\det(A) = \sum_j A_{ij}\det(B_j)$，其中 $B_j$ 是把第 $i$ 列換成 $e_j$ 的矩陣。由特例，$\det(B_j) = (-1)^{i+j}\det(\tilde A_{ij})$。

> [!corollary] 兩列相同時行列式為零
> 若 $A$ 有兩列相同，則 $\det(A) = 0$。
>
> 依據：[[#^thm-det-expansion|餘因子展開]]

^cor-det-equal-rows

> [!proof]- 證明
> 對 $n$ 歸納。$n = 2$ 直接計算。$n \ge 3$ 時，沿另外的某一列展開，每個 $\tilde A_{ij}$ 仍有兩列相同，由歸納假設都是 $0$。

## 列運算的影響

> [!theorem] 列運算與行列式
> - 交換兩列：行列式變號
> - 某列乘以 $k$：行列式乘以 $k$
> - 某列加上另一列的倍數：行列式不變
>
> 依據：[[#^cor-det-equal-rows|兩列相同時行列式為零]]、[[#^thm-det-multilinear|行列式對每一列線性]]、[[基本矩陣#^def-elementary-operation|基本運算]]

^thm-det-row-operations

> [!proof]- 證明
> 只寫出有關的兩列 $u$、$v$，其他列固定。
>
> **交換**：由[[#^cor-det-equal-rows|兩列相同時行列式為零]]與線性，
> $$
> 0 = \det(u + v, u + v) = \det(u, u) + \det(u, v) + \det(v, u) + \det(v, v) = \det(u, v) + \det(v, u).
> $$
>
> **倍數**：由線性，$\det(ku, v) = k\det(u, v)$。
>
> **相加**：$\det(u, v + ku) = \det(u, v) + k\det(u, u) = \det(u, v)$。

> [!theorem] 三角矩陣的行列式
> 上三角或下三角矩陣的行列式，等於對角線元素的乘積。
>
> 依據：[[#^def-determinant|行列式]]、[[#^thm-det-expansion|餘因子展開]]

^thm-det-triangular

> [!proof]- 證明
> 下三角矩陣的第一列只有 $A_{11}$ 可能不為 $0$，所以 $\det(A) = A_{11}\det(\tilde A_{11})$，而 $\tilde A_{11}$ 仍是下三角矩陣，由歸納即得。上三角矩陣則由[[#^thm-det-expansion|餘因子展開]]沿最後一列展開，只剩 $(-1)^{n+n}A_{nn}\det(\tilde A_{nn})$，同樣歸納。

沿列展開 $n$ 階行列式需要大約 $n!$ 次乘法。先用列運算化成三角形，只需要大約 $\frac{n^3}{3}$ 次。$n = 20$ 時，前者約 $2 \times 10^{18}$，後者不到三千。

> [!example] 用列運算計算
> $$
> \begin{vmatrix}1&2&3\\0&1&4\\5&6&0\end{vmatrix}
> = \begin{vmatrix}1&2&3\\0&1&4\\0&-4&-15\end{vmatrix}
> = \begin{vmatrix}1&2&3\\0&1&4\\0&0&1\end{vmatrix} = 1.
> $$
> 兩步都是第三型運算，不改變行列式。

## 自我檢測

> [!quiz] $A$ 是 $4 \times 4$ 矩陣，$\det A = 3$。交換兩列，再把某一列乘以 $2$，新的行列式是多少？
> - [ ] $6$
> - [x] $-6$
> - [ ] $-48$
> - [ ] $48$
>
> > [!success]- 解析
> > 交換變號，得 $-3$；一列乘以 $2$，得 $-6$。$48 = 2^4 \cdot 3$ 是把四列都乘以 $2$ 的結果。

> [!quiz] $\begin{vmatrix}1&2&3\\4&5&6\\7&8&9\end{vmatrix}$ 等於多少？
> - [x] $0$
> - [ ] $1$
> - [ ] $-9$
> - [ ] $15$
>
> > [!success]- 解析
> > $R_2 - R_1 = (3,3,3)$、$R_3 - R_2 = (3,3,3)$。用第三型運算能得到兩個相同的列，所以行列式是 $0$。

## 參考資料

**維基百科**

- [Determinant](https://en.wikipedia.org/wiki/Determinant)（[中文：行列式](https://zh.wikipedia.org/zh-tw/行列式)）
- [Laplace expansion](https://en.wikipedia.org/wiki/Laplace_expansion)（[中文：拉普拉斯展開](https://zh.wikipedia.org/zh-tw/拉普拉斯展开)）
- [Minor (linear algebra)](https://en.wikipedia.org/wiki/Minor_%28linear_algebra%29)（[中文：子式和餘子式](https://zh.wikipedia.org/zh-tw/子式和余子式)）

**文獻與教科書**

- S. H. Friedberg、A. J. Insel、L. E. Spence（2019）。[Linear Algebra](https://www.pearson.com/en-us/subject-catalog/p/linear-algebra/P200000006185/9780134876979)，§4.2。第 5 版，Pearson。
- D. Margalit、J. Rabinoff。[Cofactor Expansions](https://textbooks.math.gatech.edu/ila/determinants-cofactors.html)。*Interactive Linear Algebra*，Georgia Tech，免費線上教科書。

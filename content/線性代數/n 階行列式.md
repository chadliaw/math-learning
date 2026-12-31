---
slug: determinants-n
chapter: 4. 行列式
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

> [!warning] 不是對整個矩陣線性
> 一般而言 $\det(A + B) \ne \det A + \det B$，而 $\det(kA) = k^n\det A$。

> [!theorem] 餘因子展開
> 對任意 $i$，$\displaystyle\det(A) = \sum_{j=1}^n (-1)^{i+j}A_{ij}\det(\tilde A_{ij})$。
>
> 依據：[[#^def-determinant|行列式]]、[[#^thm-det-multilinear|行列式對每一列線性]]

^thm-det-expansion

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

> [!theorem] 三角矩陣的行列式
> 上三角或下三角矩陣的行列式，等於對角線元素的乘積。
>
> 依據：[[#^def-determinant|行列式]]

^thm-det-triangular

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

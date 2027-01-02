---
slug: lu-decomposition
chapter: 2. 解出未知數
subject: 線性代數
tags:
  - 網路與演算法
summary: 把消去法的步驟記錄下來，換一組右邊就不必重算。全世界超級電腦的排名，比的就是它。
prerequisites:
  - "[[行列式的性質]]"
---

同一座橋要檢查一千種載重，每一種都是同一個矩陣 $A$、不同的右邊 $\mathbf b$。難道要做一千次消去法？

## 把消去法存起來

> [!definition] LU 分解
> 把方陣寫成 $A = LU$，$L$ 是對角線為 $1$ 的下三角矩陣，$U$ 是上三角矩陣，稱為 $A$ 的 **LU 分解**。
>
> 依據：[[矩陣乘法#^def-matrix-product|矩陣乘積]]、[[基本矩陣#^def-elementary-matrix|基本矩陣]]

^def-lu

有了分解，$A\mathbf x = \mathbf b$ 就變成兩個三角形的方程組：先由上往下解 $L\mathbf y = \mathbf b$，再由下往上解 $U\mathbf x = \mathbf y$。

> [!example] 消去的倍數就是 $L$
> $A = \begin{pmatrix}2&1&1\\4&3&3\\8&7&9\end{pmatrix}$。第二列減去 $2$ 倍的第一列，第三列減去 $4$ 倍的第一列，再減去 $3$ 倍的新的第二列：
> $$
> L = \begin{pmatrix}1&0&0\\2&1&0\\4&3&1\end{pmatrix}, \qquad U = \begin{pmatrix}2&1&1\\0&1&1\\0&0&2\end{pmatrix}.
> $$
> 行列式也順便得到：$\det A = 2 \cdot 1 \cdot 2 = 4$。

> [!theorem] LU 分解的存在與唯一
> 設 $A$ 可逆，$A_k$ 是左上角的 $k \times k$ 部分。$A$ 有 LU 分解，若且唯若 $\det A_k \ne 0$，$k = 1, \dots, n$。此時分解是唯一的。
>
> 依據：[[#^def-lu|LU 分解]]、[[行列式的性質#^thm-det-product|乘積的行列式]]、[[n 階行列式#^thm-det-triangular|三角矩陣的行列式]]、[[行列式的性質#^cor-det-invertible|用行列式判斷可逆]]

^thm-lu-existence

> [!proof]- 證明
> **必要**：若 $A = LU$，由分塊相乘，$A_k = L_kU_k$。$A$ 可逆，所以 $U$ 的對角線都不為 $0$，由[[行列式的性質#^thm-det-product|乘積的行列式]]與[[n 階行列式#^thm-det-triangular|三角矩陣的行列式]]，$\det A_k = \det U_k \ne 0$。
>
> **充分**：對 $n$ 用歸納法。設 $A_{n-1} = L'U'$，兩者都可逆。令
> $$
> A = \begin{pmatrix}A_{n-1}&\mathbf b\\\mathbf c^T&d\end{pmatrix} = \begin{pmatrix}L'&\mathbf 0\\\mathbf l^T&1\end{pmatrix}\begin{pmatrix}U'&\mathbf u\\\mathbf 0^T&e\end{pmatrix},
> $$
> 只要取 $\mathbf u = L'^{-1}\mathbf b$、$\mathbf l^T = \mathbf c^TU'^{-1}$、$e = d - \mathbf l^T\mathbf u$。
>
> **唯一**：若 $L_1U_1 = L_2U_2$，則 $L_2^{-1}L_1 = U_2U_1^{-1}$，左邊是對角線為 $1$ 的下三角矩陣，右邊是上三角矩陣，所以都是 $I$。

## 換列是必要的

> [!theorem] 帶換列的 LU 分解
> 任何可逆矩陣 $A$，都可以先重新排列各列，使 $PA = LU$，$P$ 是**置換矩陣**（$I$ 重新排列各列）。
>
> 依據：[[#^def-lu|LU 分解]]、[[基本矩陣#^def-elementary-matrix|基本矩陣]]

^thm-plu

> [!proof]- 證明
> 對 $n$ 用歸納法。$A$ 可逆，第一行不全為 $0$，換列使左上角 $a \ne 0$，再用第一列消去：
> $$
> P_1A = \begin{pmatrix}a&\mathbf r^T\\\mathbf c&D\end{pmatrix} = \begin{pmatrix}1&\mathbf 0^T\\\mathbf c/a&I\end{pmatrix}\begin{pmatrix}a&\mathbf r^T\\\mathbf 0&S\end{pmatrix}, \qquad S = D - \frac{\mathbf c\mathbf r^T}a.
> $$
> $S$ 可逆，由歸納假設 $P'S = L'U'$。對下面 $n - 1$ 列再做 $P'$ 的排列，
> $$
> \begin{pmatrix}1&\\&P'\end{pmatrix}P_1A = \begin{pmatrix}1&\mathbf 0^T\\P'\mathbf c/a&L'\end{pmatrix}\begin{pmatrix}a&\mathbf r^T\\\mathbf 0&U'\end{pmatrix}.
> $$

> [!example] 不換列，答案可能全錯
> $\begin{pmatrix}10^{-20}&1\\1&1\end{pmatrix}\mathbf x = \begin{pmatrix}1\\2\end{pmatrix}$，正確答案非常接近 $(1, 1)$。電腦只保留約 $16$ 位數，直接消去時 $1 - 10^{20}$ 與 $2 - 10^{20}$ 都變成 $-10^{20}$，得到 $x_2 = 1$、$x_1 = 0$，錯得離譜。先交換兩列就完全正常。所以軟體每一步都選絕對值最大的元素當樞軸，稱為**部分選主元**。

## 為什麼值得

> [!theorem] LU 分解的計算量
> $n$ 階矩陣的 LU 分解約需要 $\frac23n^3$ 次加減乘除。分解之後，每換一個 $\mathbf b$ 只需要約 $2n^2$ 次。
>
> 依據：[[#^def-lu|LU 分解]]

^thm-lu-cost

> [!proof]- 證明
> 消去第 $k$ 行時，要更新 $(n - k) \times (n - k)$ 個元素，每個一次乘法與一次減法，總和 $2\sum_{k=1}^{n-1}(n - k)^2 \approx \frac23n^3$。解一個三角形方程組，第 $i$ 個未知數約需要 $2i$ 次運算，總和約 $n^2$，共有兩個。

$n = 10000$ 時，分解約 $6.7 \times 10^{11}$ 次運算，之後每一種載重只要 $2 \times 10^8$ 次，快了三千倍。這也說明了為什麼**不要先算 $A^{-1}$**：求反矩陣約需要三倍的計算量，而且通常比較不準。

> [!theorem] 楚列斯基分解
> 設 $A$ 是實對稱矩陣，而且 $\mathbf x \ne \mathbf 0$ 時 $\mathbf x^TA\mathbf x > 0$。則恰有一個對角線為正的下三角矩陣 $G$，使 $A = GG^T$。
>
> 依據：[[#^thm-lu-existence|LU 分解的存在與唯一]]、[[行列式的性質#^cor-det-invertible|用行列式判斷可逆]]

^thm-cholesky

> [!proof]- 證明
> 對 $n$ 用歸納法。$n = 1$ 時取平方根。令 $A = \begin{pmatrix}A'&\mathbf b\\\mathbf b^T&d\end{pmatrix}$，取最後一個分量為 $0$ 的向量，可知 $A'$ 也符合條件，$A' = G'G'^T$。$A = GG^T$ 的最後一列必須是 $(\mathbf g^T, e)$，$\mathbf g = G'^{-1}\mathbf b$，$e^2 = d - \mathbf g^T\mathbf g$。
>
> 取 $\mathbf x = (-\mathbf y, 1)$，$\mathbf y = A'^{-1}\mathbf b$，則 $\mathbf x^TA\mathbf x = d - \mathbf b^TA'^{-1}\mathbf b = d - \mathbf g^T\mathbf g > 0$，所以恰有一個正的 $e$。

計算量只有 LU 的一半，也不需要換列。有限元素法、迴歸分析與產生互相關聯的隨機數（例如模擬一籃子股票）都用它。

> [!example] 超級電腦的考題
> TOP500 排行榜用 Linpack 測試替全世界的超級電腦排名，內容就是以帶換列的 LU 分解，解一個數百萬甚至上千萬階的隨機方程組。電路模擬、飛機結構與氣象的核心計算，也都是反覆求解線性方程組。

## 自我檢測

> [!quiz] $A = LU$ 已經算好，要解 $A\mathbf x = \mathbf b$，正確的順序是什麼？
> - [ ] 先解 $U\mathbf y = \mathbf b$，再解 $L\mathbf x = \mathbf y$
> - [x] 先解 $L\mathbf y = \mathbf b$，再解 $U\mathbf x = \mathbf y$
> - [ ] 先算 $L^{-1}$ 與 $U^{-1}$，再相加
> - [ ] 先算 $\det A$，再用克拉瑪法則
>
> > [!success]- 解析
> > $L(U\mathbf x) = \mathbf b$，所以先求出 $\mathbf y = U\mathbf x$。

> [!quiz] 下列哪一個可逆矩陣，不換列就沒有 LU 分解？
> - [ ] $\begin{pmatrix}1&2\\3&4\end{pmatrix}$
> - [ ] $\begin{pmatrix}2&0\\0&3\end{pmatrix}$
> - [x] $\begin{pmatrix}0&1\\1&0\end{pmatrix}$
> - [ ] $\begin{pmatrix}1&0\\5&1\end{pmatrix}$
>
> > [!success]- 解析
> > 左上角是 $0$，$\det A_1 = 0$，第一步就無法消去。

## 參考資料

**維基百科**

- [LU decomposition](https://en.wikipedia.org/wiki/LU_decomposition)（[中文：LU分解](https://zh.wikipedia.org/zh-tw/LU分解)）
- [Pivot element](https://en.wikipedia.org/wiki/Pivot_element)（[中文：主元](https://zh.wikipedia.org/zh-tw/主元)）
- [Cholesky decomposition](https://en.wikipedia.org/wiki/Cholesky_decomposition)（[中文：科列斯基分解](https://zh.wikipedia.org/zh-tw/科列斯基分解)）
- [Permutation matrix](https://en.wikipedia.org/wiki/Permutation_matrix)（[中文：置換矩陣](https://zh.wikipedia.org/zh-tw/置换矩阵)）
- [LINPACK benchmarks](https://en.wikipedia.org/wiki/LINPACK_benchmarks)

**文獻與教科書**

- J. J. Dongarra、P. Luszczek、A. Petitet（2003）。[The LINPACK Benchmark: past, present and future](https://doi.org/10.1002/cpe.728)。*Concurrency and Computation: Practice and Experience* 15(9)，803–820。
- N. J. Higham（2002）。[Accuracy and Stability of Numerical Algorithms](https://doi.org/10.1137/1.9780898718027)。*第 2 版，SIAM*。

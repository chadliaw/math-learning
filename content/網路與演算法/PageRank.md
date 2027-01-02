---
slug: pagerank
chapter: 1. 把關係畫成圖
subject: 計算機科學
tags:
  - 資料與空間
  - 系統與長期
  - 機率與風險
summary: 重要的網頁，就是被重要的網頁連結的網頁。這個循環定義有唯一解，Google 由此起家。
prerequisites:
  - "[[圖的基本概念]]"
  - "[[矩陣極限與馬可夫鏈]]"
---

搜尋「線性代數」會找到幾百萬個網頁。哪一個該排在最前面？計算關鍵字出現的次數，很容易被作弊。

## 隨機瀏覽者

想像一個人隨機點選網頁上的連結。長久下來，他停留在哪些網頁的時間較多，那些網頁就比較重要。

> [!definition] PageRank
> 網頁是頂點，連結是有向邊，共 $n$ 頁。令 $S$ 是 $n$ 階方陣：網頁 $j$ 有 $k > 0$ 個連結時，$j$ 連到 $i$ 則 $S_{ij} = \frac1k$，否則為 $0$；網頁 $j$ 沒有任何連結時，整行都是 $\frac1n$。取 $0 < d < 1$（常用 $0.85$），令
> $$
> G = dS + \frac{1-d}nJ,
> $$
> $J$ 是元素全為 $1$ 的方陣。滿足 $Gr = r$ 的機率向量 $r$，稱為 **PageRank**。
>
> 依據：[[圖的基本概念#^def-graph|圖]]、[[矩陣極限與馬可夫鏈#^def-transition-matrix|轉移矩陣與機率向量]]

^def-pagerank

也就是說，瀏覽者每次以機率 $d$ 點選連結，以機率 $1 - d$ 跳到任意的網頁。寫成分量是
$$
r_i = \frac{1-d}n + d\sum_{j}S_{ij}r_j,
$$
每個網頁把自己的分數平分給它連結的網頁。

## 為什麼有答案

> [!theorem] PageRank 的存在、唯一與計算
> PageRank 向量 $r$ 存在而且唯一。從任何機率向量 $x_0$ 開始，反覆計算 $x_{m+1} = Gx_m$，都會收斂到 $r$，而且誤差滿足
> $$
> \|x_m - r\|_1 \le d^m\|x_0 - r\|_1, \qquad \|y\|_1 = \sum_i |y_i|.
> $$
>
> 依據：[[#^def-pagerank|PageRank]]、[[矩陣極限與馬可夫鏈#^thm-regular-limit|正則馬可夫鏈的極限]]

^thm-pagerank

> [!proof]- 證明
> $S$ 的每行都是機率向量，$\frac1nJ$ 也是，所以 $G$ 是轉移矩陣，而且每個元素至少是 $\frac{1-d}n > 0$，因此是正則的。由[[矩陣極限與馬可夫鏈#^thm-regular-limit|正則馬可夫鏈的極限]]，$r$ 存在且唯一，$x_m \to r$。
>
> 誤差：$y = x_m - r$ 的分量總和是 $0$，所以 $Jy = 0$，$Gy = dSy$。又
> $$
> \|Sy\|_1 \le \sum_i\sum_j S_{ij}|y_j| = \sum_j |y_j| = \|y\|_1,
> $$
> 因為 $S$ 的每行總和是 $1$。所以 $\|x_{m+1} - r\|_1 = \|G(x_m - r)\|_1 \le d\|x_m - r\|_1$，反覆使用即得。

如果沒有隨機跳躍（$d = 1$），可能有好幾個解，或者反覆計算永遠不收斂。加上 $1 - d$ 這一小部分，就保證了一切。

> [!example] 規模
> $d = 0.85$ 時，$0.85^{50} \approx 0.0003$，所以約 $50$ 次就有足夠的精確度，**與網頁數量無關**。每次只要處理所有的連結一次，即使有數十億個網頁也做得到。直接用高斯消去法解方程組需要 $\Theta(n^3)$，完全不可行。

> [!example] 三個網頁
> A 連到 B 與 C，B 連到 C，C 連到 A。取 $d = 0.85$，解得 $r_A \approx 0.388$、$r_B \approx 0.215$、$r_C \approx 0.397$。C 有兩個連結指向它，分數最高；A 只有一個，但來自重要的 C，所以也很高。

同樣的想法也用來評估學術期刊的影響力、社群網路的重要人物，以及推薦系統中「與你相近」的商品。現代的搜尋引擎綜合數百種訊號，PageRank 只是其中之一。

## 自我檢測

> [!quiz] 為什麼要加入 $\frac{1-d}nJ$ 這一項？
> - [ ] 讓計算更快完成
> - [ ] 讓每個網頁的分數相等
> - [x] 讓矩陣的每個元素都是正的，保證解唯一而且會收斂
> - [ ] 去除沒有連結的網頁
>
> > [!success]- 解析
> > 元素全為正的轉移矩陣是正則的，才能使用正則馬可夫鏈的極限定理。

> [!quiz] $d = 0.5$ 時，反覆計算 $10$ 次之後，誤差至多變成原來的幾分之一？
> - [ ] $\frac1{10}$
> - [ ] $\frac1{20}$
> - [ ] $\frac1{100}$
> - [x] $\frac1{1024}$
>
> > [!success]- 解析
> > $d^{10} = 2^{-10} = \frac1{1024}$。$d$ 越小收斂越快，但連結結構的影響也越小。

## 參考資料

**維基百科**

- [PageRank](https://en.wikipedia.org/wiki/PageRank)（[中文：PageRank](https://zh.wikipedia.org/zh-tw/PageRank)）

**文獻與教科書**

- S. Brin、L. Page（1998）。[The anatomy of a large-scale hypertextual Web search engine](https://doi.org/10.1016/S0169-7552%2898%2900110-X)。*Computer Networks and ISDN Systems* 30(1-7)，107–117。
- K. Bryan、T. Leise（2006）。[The \$25,000,000,000 Eigenvector: The Linear Algebra behind Google](https://doi.org/10.1137/050623280)。*SIAM Review* 48(3)，569–581。

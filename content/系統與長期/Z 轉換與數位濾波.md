---
slug: z-transform
chapter: 4. 讓系統穩定
subject: 複變分析
tags:
  - 訊號與波動
summary: 數位世界裡沒有微分，只有前一步與這一步。穩定的條件從左半平面變成單位圓。
prerequisites:
  - "[[轉移函數與穩定性]]"
---

耳機降噪、手機穩定拍照、股價的移動平均，都由「這次的輸入」與「上次的輸出」算出這次的輸出。它們會不會越算越大？

## Z 轉換

> [!definition] Z 轉換
> 數列 $x_0, x_1, x_2, \dots$ 滿足 $|x_n| \le MR^n$ 時，對 $|z| > R$，
> $$
> X(z) = \sum_{n=0}^\infty x_nz^{-n}
> $$
> 稱為它的 **Z 轉換**。它是 $z^{-1}$ 的冪級數，所以絕對收斂，而且係數由 $X$ 唯一決定。
>
> 依據：[[一致收斂與冪級數#^thm-radius-convergence|收斂半徑]]、[[複數#^def-complex-number|複數]]

^def-z-transform

> [!theorem] Z 轉換的規則
> 1. **延遲**：規定 $x_{-1} = 0$，則 $x_{n-1}$ 的轉換是 $z^{-1}X(z)$
> 2. $p^n$ 的轉換是 $\dfrac1{1 - pz^{-1}} = \dfrac z{z - p}$，$|z| > |p|$
> 3. 對正整數 $l$，$\dfrac1{(1 - pz^{-1})^l}$ 是數列 $q(n)p^n$ 的轉換，$q$ 是 $l - 1$ 次多項式
>
> 依據：[[#^def-z-transform|Z 轉換]]、[[無窮級數#^thm-geometric-series|等比級數]]、[[複指數函數#^thm-power-series-holomorphic|冪級數是全純函數]]

^thm-z-rules

> [!proof]- 證明
> 第 1 點把足標移一位。第 2 點是等比級數。第 3 點：令 $w = z^{-1}$，$\frac1{1 - pw} = \sum p^nw^n$ 對 $w$ 微分 $l - 1$ 次，由[[複指數函數#^thm-power-series-holomorphic|冪級數是全純函數]]可以逐項進行，左邊得 $\frac{(l-1)!\,p^{l-1}}{(1 - pw)^l}$，右邊第 $n$ 項的係數是 $(n + l - 1)\cdots(n + 1)p^{n+l-1}$，是 $n$ 的 $l - 1$ 次多項式乘以 $p^n$。$p = 0$ 時轉換是 $1$，只有第 $0$ 項。

連續系統中 $s$ 代表微分，離散系統中 $z^{-1}$ 代表**延遲一步**。

## 數位濾波器

> [!definition] 數位濾波器
> 由遞迴式
> $$
> y_n = b_0x_n + \cdots + b_mx_{n-m} - a_1y_{n-1} - \cdots - a_ky_{n-k}
> $$
> 從輸入 $x$ 算出輸出 $y$，負足標的值都是 $0$，係數是實數。由延遲的規則，$Y(z) = H(z)X(z)$，
> $$
> H(z) = \frac{b_0 + b_1z^{-1} + \cdots + b_mz^{-m}}{1 + a_1z^{-1} + \cdots + a_kz^{-k}}.
> $$
> 約分後，不為 $0$ 的極點稱為濾波器的**極點**。輸入為 $1, 0, 0, \dots$ 時的輸出 $h_n$ 稱為**脈衝響應**，$H(z) = \sum h_nz^{-n}$，$y_n = \sum_{j=0}^nh_jx_{n-j}$。
>
> 依據：[[#^thm-z-rules|Z 轉換的規則]]

^def-digital-filter

> [!theorem] 數位濾波器的穩定性
> 下列敘述等價：
>
> 1. 輸入有界時，輸出必有界
> 2. $\sum|h_n|$ 收斂
> 3. 每個極點都滿足 $|p| < 1$
>
> 依據：[[#^def-digital-filter|數位濾波器]]、[[洛朗級數與留數#^thm-partial-fractions|部分分式分解]]、[[無窮級數#^thm-ratio-test|比值審斂法]]、[[洛朗級數與留數#^def-singularity|孤立奇異點]]

^thm-filter-stability

> [!proof]- 證明
> (2 ⇒ 1) $|x_n| \le M$ 時，$|y_n| \le M\sum|h_j|$。
>
> (1 ⇒ 2) 若 $\sum|h_n|$ 發散，對每個 $N$，取 $x_j$ 是 $h_{N-j}$ 的正負號，則 $y_N = \sum_{j \le N}|h_j|$，可以任意大。把這樣的有限段輸入一段一段接起來，每段選得夠長，使新的貢獻遠大於先前各段的影響（先前只有有限個輸入，而 $h$ 有界時其影響有界；$h$ 無界時，輸入 $1, 0, 0, \dots$ 就已經有無界的輸出），得到一個有界輸入，輸出卻無界。
>
> (3 ⇒ 2) 以 $w = z^{-1}$ 做[[洛朗級數與留數#^thm-partial-fractions|部分分式分解]]（必要時先除出多項式），$h_n$ 在有限項之後是若干個 $q(n)p^n$ 的和，$|p| < 1$ 時由[[無窮級數#^thm-ratio-test|比值審斂法]]絕對收斂。
>
> (2 ⇒ 3) $|z| \ge 1$ 時 $|H(z)| \le \sum|h_n|$ 有界，但靠近極點時 $|H| \to \infty$，所以極點不可能在 $|z| \ge 1$。

> [!example] 指數移動平均
> $y_n = (1 - \alpha)y_{n-1} + \alpha x_n$，$0 < \alpha < 1$，極點是 $1 - \alpha$，所以穩定。它只需要記住一個數，就能平滑雜訊，用在溫度計、網路延遲的估計與股價分析。訓練神經網路的動量法與 Adam，也用它平滑每一步的梯度。

## 頻率響應

> [!theorem] 頻率響應
> 濾波器穩定時，輸入 $x_n = e^{i\omega n}$（$n \ge 0$），輸出與 $H(e^{i\omega})e^{i\omega n}$ 的差趨近 $0$。
>
> 依據：[[#^thm-filter-stability|數位濾波器的穩定性]]、[[複指數函數#^thm-euler-exponential|複指數的歐拉公式]]

^thm-frequency-response

> [!proof]- 證明
> $y_n = \sum_{j=0}^nh_je^{i\omega(n-j)} = e^{i\omega n}\sum_{j=0}^nh_je^{-i\omega j}$，而 $\sum_{j=0}^nh_je^{-i\omega j} \to H(e^{i\omega})$。

所以單位圓就是所有頻率：$z = 1$ 是直流，$z = -1$ 是最高頻率。把零點放在單位圓上，就完全消除那個頻率；把極點放在圓內靠近的位置，就放大附近的頻率。

> [!example] 消除電源干擾
> 取樣率 $500$ 赫茲的心電圖要去除 $60$ 赫茲的干擾，$\omega_0 = 2\pi \cdot \frac{60}{500}$。取零點 $e^{\pm i\omega_0}$、極點 $0.95e^{\pm i\omega_0}$，
> $$
> H(z) = \frac{1 - 2\cos\omega_0\,z^{-1} + z^{-2}}{1 - 1.9\cos\omega_0\,z^{-1} + 0.9025z^{-2}}.
> $$
> 每個取樣點只要幾次乘法，智慧手錶也能即時計算。

## 自我檢測

> [!quiz] $y_n = 1.1y_{n-1} + x_n$ 穩定嗎？
> - [ ] 穩定，因為係數都是正的
> - [x] 不穩定，極點是 $1.1$
> - [ ] 穩定，極點是 $\frac1{1.1}$
> - [ ] 取決於輸入的頻率
>
> > [!success]- 解析
> > $H(z) = \frac1{1 - 1.1z^{-1}}$，極點在單位圓外，$h_n = 1.1^n$ 越來越大。

> [!quiz] $y_n = \frac12(x_n + x_{n-1})$ 完全消除哪一個頻率？
> - [ ] 直流，$z = 1$
> - [x] 最高頻率，$z = -1$
> - [ ] $z = i$
> - [ ] 沒有任何頻率
>
> > [!success]- 解析
> > $H(z) = \frac12(1 + z^{-1})$，在 $z = -1$ 為 $0$。一正一負交替的訊號，相鄰兩點的平均是 $0$，所以它是低通濾波器。

## 參考資料

**維基百科**

- [Z-transform](https://en.wikipedia.org/wiki/Z-transform)（[中文：Z轉換](https://zh.wikipedia.org/zh-tw/Z轉換)）
- [Digital filter](https://en.wikipedia.org/wiki/Digital_filter)（[中文：數字濾波器](https://zh.wikipedia.org/zh-tw/数字滤波器)）
- [Infinite impulse response](https://en.wikipedia.org/wiki/Infinite_impulse_response)（[中文：無限衝激響應](https://zh.wikipedia.org/zh-tw/无限冲激响应)）
- [Frequency response](https://en.wikipedia.org/wiki/Frequency_response)（[中文：頻率響應](https://zh.wikipedia.org/zh-tw/频率响应)）

**文獻與教科書**

- A. V. Oppenheim、R. W. Schafer（2010）。*Discrete-Time Signal Processing*，第 3、5、6 章。第 3 版，Pearson，ISBN 978-0-13-198842-2。

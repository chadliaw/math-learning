---
slug: capm
chapter: 3. 面對風險
subject: 賽局、經濟與金融
tags:
  - 資料與空間
  - 決策與市場
summary: 市場不會因為你承擔了可以分散掉的風險而付錢給你。值得補償的只有一種風險。
prerequisites:
  - "[[投資組合理論]]"
---

一家研發新藥的小公司，股價起伏很大。投資它，就應該得到更高的平均報酬嗎？

## 貝塔

> [!definition] 貝塔
> 以 $R_M$ 表示整個市場的報酬率，變異數不是 $0$。資產 $i$ 的**貝塔**是
> $$
> \beta_i = \frac{\operatorname{Cov}(R_i, R_M)}{\operatorname{Var}(R_M)}.
> $$
>
> 依據：[[共變異數與相關#^def-covariance|共變異數與相關係數]]

^def-beta

市場的貝塔是 $1$。$\beta = 1.5$ 表示市場上漲 $1\%$ 時，平均跟著上漲 $1.5\%$。組合的貝塔是各資產的加權平均。

> [!theorem] 風險的拆解
> 令 $\varepsilon_i = R_i - \beta_iR_M - E[R_i - \beta_iR_M]$，則 $E[\varepsilon_i] = 0$，$\operatorname{Cov}(\varepsilon_i, R_M) = 0$，而且
> $$
> \operatorname{Var}(R_i) = \beta_i^2\operatorname{Var}(R_M) + \operatorname{Var}(\varepsilon_i).
> $$
>
> 依據：[[#^def-beta|貝塔]]、[[共變異數與相關#^thm-covariance-matrix|共變異數矩陣]]

^thm-risk-decomposition

> [!proof]- 證明
> $\operatorname{Cov}(R_i - \beta_iR_M, R_M) = \operatorname{Cov}(R_i, R_M) - \beta_i\operatorname{Var}(R_M) = 0$。交叉項是 $0$，所以變異數相加。

前一項是**系統風險**，後一項是**個別風險**。這就是畢氏定理：把 $R_i$ 投影到市場的方向。由[[投資組合理論#^thm-diversification|分散的極限]]，個別風險能夠分散掉。

## 風險的價格

> [!theorem] 資本資產定價模型
> 設 $\Sigma$ 可逆，市場組合 $w_M$ 的夏普比率最大而且為正，則每種資產都滿足
> $$
> E[R_i] - r = \beta_i\big(E[R_M] - r\big).
> $$
>
> 依據：[[#^def-beta|貝塔]]、[[投資組合理論#^thm-tangency|最佳風險組合]]

^thm-capm

> [!proof]- 證明
> 由[[投資組合理論#^thm-tangency|最佳風險組合]]，$w_M = c\,\Sigma^{-1}m$，$c > 0$，所以 $\Sigma w_M = cm$。於是
> $$
> \operatorname{Cov}(R_i, R_M) = (\Sigma w_M)_i = cm_i, \qquad \operatorname{Var}(R_M) = w_M^{\mathsf T}\Sigma w_M = c\,w_M^{\mathsf T}m = c\big(E[R_M] - r\big).
> $$
> 相除得 $\beta_i = \dfrac{m_i}{E[R_M] - r}$。

假設從何而來？若每個人都依照投資組合理論，對 $\mu$、$\Sigma$ 的看法也相同，大家就持有相同比例的風險資產，加總起來就是市場。結論是：**平均報酬只取決於貝塔**，與個別風險無關。新藥的成敗與景氣無關，貝塔可能不高，平均報酬也就不必高。

> [!example] 怎麼使用
> - **資金成本**：無風險利率 $2\%$、市場超額報酬 $5\%$、$\beta = 1.2$，投資案至少要有 $2\% + 1.2 \times 5\% = 8\%$ 的報酬，這就是計算[[現值與利率#^def-present-value|現值]]時常用的折現率
> - **評估經理人**：實際平均報酬超過公式的部分稱為**阿爾法**。大漲時賺得多，可能只是貝塔高，用低成本的指數基金加上借款也能做到

> [!warning] 實際的資料並不完全符合
> 長期資料中，低貝塔股票的報酬比公式預測的高，小型股與價值股也有公式無法解釋的超額報酬，因此有了法馬與法蘭奇的多因子模型。此外，真正的「市場」應該包含房地產與人力資本，無法直接觀察，所以這個理論很難徹底檢驗。

## 自我檢測

> [!quiz] 兩支股票的貝塔都是 $1$，甲的標準差是 $20\%$，乙是 $60\%$。依照 CAPM，誰的平均報酬較高？
> - [ ] 甲
> - [ ] 乙
> - [x] 一樣
> - [ ] 無法判斷
>
> > [!success]- 解析
> > 只有系統風險得到補償。乙多出來的是個別風險，可以分散掉。

> [!quiz] $r = 2\%$，$E[R_M] = 8\%$，$\beta = 0.5$。依照 CAPM，平均報酬是多少？
> - [ ] $4\%$
> - [x] $5\%$
> - [ ] $3\%$
> - [ ] $6\%$
>
> > [!success]- 解析
> > $2\% + 0.5 \times 6\% = 5\%$。

## 參考資料

**維基百科**

- [Capital asset pricing model](https://en.wikipedia.org/wiki/Capital_asset_pricing_model)（[中文：資本資產定價模型](https://zh.wikipedia.org/zh-tw/资本资产定价模型)）
- [Beta (finance)](https://en.wikipedia.org/wiki/Beta_%28finance%29)（[中文：Beta係數](https://zh.wikipedia.org/zh-tw/Beta系数)）
- [Systematic risk](https://en.wikipedia.org/wiki/Systematic_risk)
- [Alpha (finance)](https://en.wikipedia.org/wiki/Alpha_%28finance%29)

**文獻與教科書**

- W. F. Sharpe（1964）。[Capital Asset Prices: A Theory of Market Equilibrium under Conditions of Risk](https://doi.org/10.1111/j.1540-6261.1964.tb02865.x)。*The Journal of Finance* 19(3)，425–442。
- E. F. Fama、K. R. French（2004）。[The Capital Asset Pricing Model: Theory and Evidence](https://doi.org/10.1257/0895330042162430)。*Journal of Economic Perspectives* 18(3)，25–46。

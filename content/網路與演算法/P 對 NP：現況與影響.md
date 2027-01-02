---
slug: p-vs-np-today
chapter: 3. 難到什麼程度
subject: 計算機科學
tags:
  - 對稱與密碼
  - 決策與市場
summary: 如果 P 等於 NP，密碼學會崩潰，數學家會失業。如果不等於，我們又為什麼證明不出來？
prerequisites:
  - "[[近似演算法]]"
  - "[[公鑰密碼]]"
---

前面的定理都帶著一個條件：「若 $\text P \ne \text{NP}$」。這個條件是真是假，會怎樣改變世界？

## 如果 P 等於 NP

> [!theorem] 判斷容易，找出來也容易
> 若 $\text P = \text{NP}$，則對每個 NP 問題，都能在多項式時間內**找出**憑證，不只是判斷它存不存在。
>
> 依據：[[庫克—列文定理#^thm-cook-levin|庫克—列文定理]]

^thm-search-to-decision

> [!proof]- 證明
> 先看 SAT。設能在多項式時間內判斷可滿足性。給定可滿足的式子，令 $x_1 = 1$，若剩下的仍可滿足就保留，否則改為 $x_1 = 0$；再依序決定 $x_2, x_3, \dots$，共 $n$ 次判斷就得到完整的指定。由[[庫克—列文定理#^thm-cook-levin|庫克—列文定理]]的證明，任何 NP 問題都能翻譯成 SAT，而且從滿足的指定能讀出憑證。

所以只要能快速檢查，就能快速找到：最好的班表、最短的線路，以及任何數學命題的簡短證明（如果存在）。

> [!definition] 單向函數
> 若函數 $f$ 能在多項式時間內計算，但對任何多項式時間的（隨機）演算法，隨機選取 $x$ 並給出 $f(x)$ 時，能找到某個 $x'$ 使 $f(x') = f(x)$ 的機率，都隨輸入長度比任何多項式的倒數更快趨近 $0$，就稱為**單向函數**。（$f$ 的輸出長度與輸入長度是多項式關係。）
>
> 依據：[[P 與 NP#^def-p|P]]、[[離散機率#^def-conditional-probability|條件機率與獨立]]

^def-one-way-function

> [!theorem] 密碼學需要 P 不等於 NP
> 若 $\text P = \text{NP}$，則單向函數不存在。因此分解質因數、離散對數、對稱式加密的金鑰與雜湊函數的原像，都能在多項式時間內破解。
>
> 依據：[[#^def-one-way-function|單向函數]]、[[#^thm-search-to-decision|判斷容易，找出來也容易]]

^thm-crypto-needs-p-np

> [!proof]- 證明
> 給定 $y = f(x)$，「找出長度為 $n$ 的 $x'$ 使 $f(x') = y$」的答案容易檢查，是 NP 的搜尋問題。由[[#^thm-search-to-decision|判斷容易，找出來也容易]]，能在多項式時間內找到。後面的每一項，都是「正確答案容易檢查」的問題。

> [!warning] 反過來不成立
> $\text P \ne \text{NP}$ **不能**保證密碼學安全。NP 完全只說最壞情況很難，密碼學需要**隨機產生的**問題幾乎都很難。目前沒有任何加密系統的安全性，能只由 $\text P \ne \text{NP}$ 證明。

## 中間地帶

> [!theorem] 拉德納定理
> 若 $\text P \ne \text{NP}$，則存在屬於 NP、不屬於 P，也不是 NP 完全的問題。
>
> 依據：[[歸約與 NP 完全#^def-np-complete|NP 困難與 NP 完全]]

^thm-ladner

這裡只敘述，不證明。質因數分解是最著名的候選：

> [!theorem] 質因數分解屬於 NP 與 coNP
> 「$N$ 有沒有大於 $1$、小於 $k$ 的因數」這個判定問題，同時屬於 NP 與 coNP。因此若它是 NP 完全的，則 $\text{NP} = \text{coNP}$。
>
> 依據：[[P 與 NP#^def-conp|coNP]]、[[整除與輾轉相除法#^thm-fundamental-arithmetic|算術基本定理]]

^thm-factoring-np-conp

> [!proof]- 證明
> 憑證都是 $N$ 的完整質因數分解。由[[整除與輾轉相除法#^thm-fundamental-arithmetic|算術基本定理]]，分解是唯一的，檢查每個因數是質數（質數判定屬於 P）、乘積是 $N$，再看最小的質因數是否小於 $k$，「是」與「否」都能確認。
>
> 若它是 NP 完全的，則每個 NP 問題都歸約到它，因此也屬於 coNP，即 $\text{NP} \subseteq \text{coNP}$，由對稱性兩者相等。

一般不相信 $\text{NP} = \text{coNP}$，所以質因數分解應該**不是** NP 完全的。這也解釋了為什麼量子電腦能快速分解質因數，卻沒有人知道怎麼用它快速解決 NP 完全問題。一般相信後者做不到。

## 為什麼這麼難證明

要證明 $\text P \ne \text{NP}$，必須排除**所有**可能的演算法，包括還沒有人想到的。已經有定理說明，幾類常用的方法不會成功：

- **相對化**（$1975$ 年）：對角線法這類只把程式當作黑盒子的證明，不能解決這個問題
- **自然證明**（$1994$ 年）：若密碼學中的偽隨機函數存在，則一大類尋找「困難函數的共同特徵」的電路下界證明都行不通
- **代數化**（$2008$ 年）：再加上把布林式變成多項式的技巧，仍然不夠

$2019$ 年對複雜度研究者的調查中，約 $88\%$ 相信 $\text P \ne \text{NP}$。

## 遇到 NP 困難的問題怎麼辦

這是本單元對實際工作最重要的結論。

| 情況 | 做法 |
|---|---|
| 輸入很小 | 直接用指數時間的方法，$n \le 20$ 通常沒問題 |
| 輸入有特殊結構 | 尋找多項式時間的特例，例如樹、二分圖、平面圖 |
| 數字不大 | 偽多項式演算法，見[[貪婪法與動態規劃]] |
| 需要精確解 | 翻譯成 SAT 或整數線性規劃，交給成熟的求解器 |
| 可以接受誤差 | 有保證的[[近似演算法]] |
| 只要夠好就行 | 局部搜尋、模擬退火等啟發式方法，沒有保證但常常有效 |

> [!example] 旅行推銷員的實況
> 理論上它是 NP 完全的，一般情形甚至無法近似。但結合線性規劃與分支搜尋的程式，已經找出 $85900$ 個點的實際問題的最佳路線，並**證明**它最佳。最壞情況的理論告訴你不要期待萬能的方法，卻不阻止你解決眼前的問題。

## 常見的誤解

- 「NP 完全問題不能用電腦解決」：能，只是沒有已知的方法保證對所有輸入都快速
- 「$\text P = \text{NP}$ 的話，所有問題都能立刻解決」：多項式可能是 $n^{100}$，證明也可能不提供實際的演算法
- 「量子電腦能解決 NP 完全問題」：目前只知道能把暴力搜尋的時間從 $2^n$ 降到約 $2^{n/2}$，仍是指數
- 「停機問題是 NP 完全的」：它是 NP 困難的，但根本不可判定，不屬於 NP

## 自我檢測

> [!quiz] 有人證明了 $\text P \ne \text{NP}$。下列何者正確？
> - [ ] RSA 已經被證明安全
> - [x] 沒有演算法能在多項式時間內解決所有的 3-SAT 輸入
> - [ ] 質因數分解被證明不屬於 P
> - [ ] 所有 NP 問題都沒有多項式時間的演算法
>
> > [!success]- 解析
> > 3-SAT 是 NP 完全的，所以不屬於 P。質因數分解不確定是否為 NP 完全，RSA 還需要更強的假設，而 P 中的問題本來就屬於 NP。

> [!quiz] 公司要為 $15$ 台送貨車各自規劃當天 $12$ 個站點的順序，要最短的路線。最務實的做法是什麼？
> - [ ] 放棄，因為這是 NP 完全問題
> - [ ] 等待量子電腦
> - [x] 直接用精確的方法計算，因為每台車的站點很少
> - [ ] 只能使用沒有保證的啟發式方法
>
> > [!success]- 解析
> > $12$ 個站點用動態規劃約需要 $12^2 \cdot 2^{12} \approx 59$ 萬步，瞬間完成。NP 完全描述的是規模變大時的行為。

## 參考資料

**維基百科**

- [P versus NP problem](https://en.wikipedia.org/wiki/P_versus_NP_problem)（[中文：P/NP問題](https://zh.wikipedia.org/zh-tw/P/NP问题)）
- [One-way function](https://en.wikipedia.org/wiki/One-way_function)（[中文：單向函數](https://zh.wikipedia.org/zh-tw/單向函數)）
- [NP-intermediate](https://en.wikipedia.org/wiki/NP-intermediate)
- [Natural proof](https://en.wikipedia.org/wiki/Natural_proof)

**文獻與教科書**

- Clay Mathematics Institute。[P vs NP](https://www.claymath.org/millennium/p-vs-np/)。
- R. E. Ladner（1975）。[On the Structure of Polynomial Time Reducibility](https://doi.org/10.1145/321864.321877)。*Journal of the ACM* 22(1)，155–171。
- T. Baker、J. Gill、R. Solovay（1975）。[Relativizations of the P =? NP Question](https://doi.org/10.1137/0204037)。*SIAM Journal on Computing* 4(4)，431–442。
- A. A. Razborov、S. Rudich（1997）。[Natural Proofs](https://doi.org/10.1006/jcss.1997.1494)。*Journal of Computer and System Sciences* 55(1)，24–35。
- S. Aaronson、A. Wigderson（2009）。[Algebrization](https://doi.org/10.1145/1490270.1490272)。*ACM Transactions on Computation Theory* 1(1)，1–54。
- W. I. Gasarch（2019）。[Guest Column: The Third P=?NP Poll](https://doi.org/10.1145/3319627.3319636)。*ACM SIGACT News* 50(1)，38–59。

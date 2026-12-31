# 先備：從邏輯到計算機科學的數學自學網站

`content/` 是一個 Obsidian vault，也是網站唯一的內容來源。`build.py` 把它編譯成 `dist/` 靜態網站。

## 本機預覽

```powershell
py -3.12 -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python build.py --serve
```

開啟 http://localhost:4321 。存檔後會自動重建，重新整理瀏覽器即可。

## 新增文章

1. 用 Obsidian 開啟 `content/` 資料夾。
2. 複製 `文章模板.md` 到 `基礎數學/`、`函數基礎/`、`微積分/`、`線性代數/`、`抽象代數/` 或 `計算機科學/`。檔名就是標題，`slug` 是網址。
3. 在 `prerequisites` 寫下先備文章。
4. （選填）`chapter: 1. 章名` 會讓首頁把同一領域的文章依章分組。

要新增領域，建立一個資料夾，並在 `build.py` 開頭的 `FIELDS`、`MAP_COLUMN`、`FIELD_CLASS` 與 `static/style.css` 的顏色各加一項。

### 兩種連結

| 寫在哪裡 | 意義 |
|:--|:--|
| frontmatter 的 `prerequisites` | 先備關係。`文章1` 列出 `"[[文章2]]"`，圖上就是 文章2 → 文章1 |
| 內文的 `[[文章]]` | 一般參照，只產生連結與「也提到這篇」，不影響學習順序 |

只需列出直接先備，間接的會自動推得。循環、指向不存在文章的連結、答案數量不對的測驗題都會讓建置失敗，並指出是哪個檔案。

Obsidian 的圖譜也讀得到 `prerequisites`，但箭頭由「寫連結的筆記」指向「被連結的筆記」，方向與本站相反。

### 支援的語法

- 公式：`$...$`、`$$...$$`（KaTeX）
- 連結：`[[文章]]`、`[[文章#標題]]`、`[[文章|顯示文字]]`、`![[圖片.png]]`
- Callout：`> [!example] 標題`，加 `-` 預設摺疊
- 定義與定理：見下一節
- 測驗題：`> [!quiz]`，格式見模板。文章末的練習與程度測驗共用同一批題目，每篇至少兩題
- 動畫：` ```anim ` 區塊。在 Obsidian 會顯示為程式碼區塊

### 定義與定理的結構

`> [!definition]`、`[!theorem]`、`[!lemma]`、`[!corollary]` 是有結構的區塊，格式見模板：

- 區塊後空一行寫 `^id`，全站不可重複。這是 Obsidian 原生的區塊 id
- 最後一行 `依據：[[文章#^id|名稱]]、…` 寫出直接用到的定義與定理
- 編號、「用於」以及「定義與定理」總表都自動產生

依據只能是同篇前面的項目，或先備文章裡的項目，否則建置失敗。這保證不會循環論證，也會抓出漏列的先備文章。

### 新增動畫

建立 `static/anim/<名稱>.js`，`export default function (stage, params)`，繪圖與控制項用 `_kit.js`。文章裡寫 `name: <名稱>` 與 `caption:`，其他欄位會傳入 `params`。

## 程度測驗

會某篇就推定會它的先備，不會某篇就推定不會依賴它的文章。每次挑最能平分未知範圍的一篇來問，連續答對兩題才算會。邏輯在 `static/diagnosis.js`。進度只存在讀者自己的瀏覽器。

## 部署到 GitHub Pages

1. 把專案推到 GitHub 的 `main` 分支。
2. 在 repo 的 Settings → Pages，將 Source 設為 **GitHub Actions**。
3. 之後每次推送 `main` 都會自動建置並發佈。

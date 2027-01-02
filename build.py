"""把 content/（一個 Obsidian vault）編譯成 dist/ 靜態網站。

    python build.py            建置
    python build.py --serve    建置、開本機伺服器，並在檔案變更時自動重建
"""
from __future__ import annotations

import argparse
import html
import json
import re
import sys
import threading
import time
from collections import defaultdict
from dataclasses import dataclass, field
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import yaml
from jinja2 import Environment, FileSystemLoader, StrictUndefined, TemplateError
from markdown_it import MarkdownIt
from markdown_it.token import Token
from mdit_py_plugins.dollarmath import dollarmath_plugin

ROOT = Path(__file__).parent
CONTENT, STATIC, TEMPLATES, DIST = (ROOT / d for d in ("content", "static", "templates", "dist"))

# 主題 = content/ 底下的第一層資料夾，以真實世界的問題劃分，不以學科劃分。
# 文章住在一個主題裡，frontmatter 的 tags 列出同時相關的其他主題。
# 順序就是首頁順序；css 對應 style.css 的顏色；column 是知識圖由左到右的欄位（可共用）。
THEMES = {
    "推理與證明": {"css": "reason", "column": 0, "question": "怎麼確定一件事是真的？有沒有永遠無法確定的事？"},
    "變化與累積": {"css": "change", "column": 1, "question": "它變得多快？一點一點加起來，總共是多少？"},
    "資料與空間": {"css": "space", "column": 2, "question": "一大堆數字裡藏著什麼結構？怎麼找出最接近的答案？"},
    "訊號與波動": {"css": "signal", "column": 3, "question": "聲音、影像與電波，怎麼拆開、壓縮，再還原？"},
    "對稱與密碼": {"css": "symmetry", "column": 4, "question": "什麼東西怎麼變都不變？怎麼用它保護祕密？"},
    "網路與演算法": {"css": "network", "column": 5, "question": "關係怎麼畫成圖？電腦多快能算完，又有什麼算不完？"},
    "系統與長期": {"css": "system", "column": 6, "question": "同樣的規則一再重複，最後會走到哪裡？"},
    "機率與風險": {"css": "risk", "column": 7, "question": "事情還沒發生，該怎麼判斷、怎麼準備、怎麼定價？"},
    "決策與市場": {"css": "market", "column": 8, "question": "資源有限，別人也在做選擇，該怎麼辦？"},
    "人群與社會": {"css": "crowd", "column": 9, "question": "每個人只做自己的小決定，整個社會為什麼變成這樣？"},
}
# 有結構的區塊：> [!theorem] 名稱 … 最後一行「依據：[[文章#^id|名稱]]」，區塊後接 ^id
ITEM_KINDS = {"definition": "定義", "theorem": "定理", "lemma": "引理", "corollary": "推論"}
IMAGE_SUFFIXES = {".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp"}

ITEM = re.compile(rf"^> \[!({'|'.join(ITEM_KINDS)})\][+-]?[ ]*(.*)\n((?:>.*\n)*)\n*(?:\^([\w-]+)[ ]*$)?", re.M)
WIKILINK = re.compile(r"(!?)\[\[([^\[\]|#]*)(?:#([^\[\]|]+))?(?:\|([^\[\]]+))?\]\]")


class BuildError(Exception):
    """內容有錯，訊息直接顯示給作者看。"""


@dataclass
class Item:
    """一個定義、定理、引理或推論。"""
    id: str
    kind: str
    name: str
    number: int  # 同一篇文章裡，同一種類的第幾個
    slug: str
    text: str
    dep_links: list[tuple[str, str]]  # (文章名，空字串表示本篇；id)
    deps: list[str] = field(default_factory=list)
    uses: list[str] = field(default_factory=list)
    html: str = ""

    @property
    def label(self) -> str:
        return f"{ITEM_KINDS[self.kind]} {self.number}"


@dataclass
class Article:
    title: str
    slug: str
    themes: list[str]  # 第一個是所在資料夾，其餘來自 tags
    subject: str  # 選填；課本裡的科目，只用來查找
    summary: str
    chapter: str  # 選填；同主題的文章在首頁依此分組
    prereq_names: list[str]
    body: str
    path: Path
    references: str = ""  # 「## 參考資料」之後的內容，轉換後放在頁尾
    prereqs: list[str] = field(default_factory=list)  # slugs
    next: list[str] = field(default_factory=list)
    mentions: set[str] = field(default_factory=set)
    questions: list[dict] = field(default_factory=list)
    items: list[Item] = field(default_factory=list)
    html: str = ""

    @property
    def css(self) -> str:
        return THEMES[self.theme]["css"]

    @property
    def theme(self) -> str:
        return self.themes[0]


@dataclass
class Course:
    """課綱對照頁：vault 根目錄裡，frontmatter 有 course 的筆記。"""
    title: str
    slug: str
    summary: str
    path: Path
    body: str
    slugs: list[str] = field(default_factory=list)  # 清單項目開頭連到的文章，依出現順序
    html: str = ""


# ---------- 讀取 ----------

def split_note(path: Path) -> tuple[dict, str]:
    """把一篇筆記拆成 frontmatter 與內文。"""
    rel = path.relative_to(CONTENT)
    match = re.match(r"---\r?\n(.*?)\r?\n---\r?\n(.*)", path.read_text("utf-8-sig"), re.S)
    if not match:
        raise BuildError(f"{rel}：缺少 frontmatter")
    try:
        meta = yaml.safe_load(match[1]) or {}
    except yaml.YAMLError as err:
        raise BuildError(f"{rel}：frontmatter 不是合法的 YAML\n{err}") from err
    return meta, re.sub(r"%%.*?%%", "", match[2].replace("\r\n", "\n"), flags=re.S)  # 去掉 Obsidian 註解


def load_courses() -> list[Course]:
    courses = []
    for path in sorted(CONTENT.glob("*.md")):
        if not path.read_text("utf-8-sig").startswith("---"):
            continue
        meta, body = split_note(path)
        if slug := str(meta.get("course") or ""):
            if not re.fullmatch(r"[a-z0-9-]+", slug) or slug in {c.slug for c in courses}:
                raise BuildError(f"{path.name}：course 只能用小寫英數與連字號，而且不可重複")
            courses.append(Course(path.stem, slug, meta.get("summary") or "", path.relative_to(CONTENT), body))
    return courses


def load_articles() -> dict[str, Article]:
    articles: dict[str, Article] = {}
    for path in sorted(CONTENT.rglob("*.md")):
        rel = path.relative_to(CONTENT)
        if any(part.startswith(".") for part in rel.parts) or len(rel.parts) < 2:
            continue  # vault 根目錄的筆記（說明、模板）不發佈
        meta, body = split_note(path)
        if meta.get("draft"):
            continue
        themes = [rel.parts[0], *(meta.get("tags") or [])]
        if unknown := [t for t in themes if t not in THEMES]:
            raise BuildError(f"{rel}：沒有「{unknown[0]}」這個主題，可用的有：{'、'.join(THEMES)}")
        if len(set(themes)) < len(themes):
            raise BuildError(f"{rel}：tags 重複，或列出了文章所在的主題")
        slug = str(meta.get("slug") or "")
        if not re.fullmatch(r"[a-z0-9-]+", slug):
            raise BuildError(f"{rel}：slug 必填，且只能用小寫英數與連字號")
        if slug in articles:
            raise BuildError(f"{rel}：slug「{slug}」與 {articles[slug].path.name} 重複")
        prereqs = []
        for raw in meta.get("prerequisites") or []:
            link = WIKILINK.fullmatch(str(raw).strip())
            if not link:
                raise BuildError(f'{rel}：prerequisites 要寫成 "[[文章名]]"（含引號），讀到的是 {raw!r}')
            prereqs.append(link[2].strip())
        # 「參考資料」必須是最後一節，另外放在頁尾
        body, _, references = body.partition("\n## 參考資料\n")
        if re.search(r"^## |^> \[!", references, re.M):
            raise BuildError(f"{rel}：「## 參考資料」要放在文章的最後")
        articles[slug] = Article(
            title=path.stem, slug=slug, themes=themes, subject=str(meta.get("subject") or ""), summary=meta.get("summary") or "",
            chapter=str(meta.get("chapter") or ""),
            prereq_names=prereqs, path=rel,
            body=body, references=references,
        )
    if not articles:
        raise BuildError("content/ 裡沒有文章")
    return articles


# ---------- 有向圖 ----------

def link_graph(articles: dict[str, Article]) -> tuple[dict[str, str], list[str]]:
    """解析 prerequisites，回傳（名稱 → slug）與拓撲排序；有環或斷鏈就報錯。"""
    names: dict[str, str] = {}
    for a in articles.values():
        if a.title in names:
            raise BuildError(f"{a.path}：文章名稱「{a.title}」重複")
        names[a.title] = a.slug

    for a in articles.values():
        for name in a.prereq_names:
            if name not in names:
                raise BuildError(f"{a.path}：先備文章 [[{name}]] 不存在")
            a.prereqs.append(names[name])
            articles[names[name]].next.append(a.slug)

    order: list[str] = []
    state: dict[str, int] = {}

    def visit(slug: str, trail: list[str]) -> None:
        if state.get(slug) == 2:
            return
        if state.get(slug) == 1:
            cycle = trail[trail.index(slug):] + [slug]
            raise BuildError("先備關係形成循環：" + " 需要 ".join(articles[s].title for s in cycle))
        state[slug] = 1
        for p in articles[slug].prereqs:
            visit(p, trail + [slug])
        state[slug] = 2
        order.append(slug)

    for slug in articles:
        visit(slug, [])
    return names, order


def ancestors(articles: dict[str, Article], order: list[str]) -> dict[str, set[str]]:
    result: dict[str, set[str]] = {}
    for s in order:
        result[s] = set(articles[s].prereqs).union(*(result[p] for p in articles[s].prereqs))
    return result


def layout_map(articles: dict[str, Article], order: list[str]) -> dict:
    """分層排版：層 = 最長先備鏈的長度，跨層的邊用虛擬節點繞開文章。"""
    W, H, GAP_X, GAP_Y = 138, 44, 16, 54
    anc = ancestors(articles, order)
    edges = []
    for s in order:
        ps = articles[s].prereqs
        for p in ps:
            if any(p in anc[q] for q in ps if q != p):
                print(f"  提示：{articles[s].title} 的先備 [[{articles[p].title}]] 已由其他先備涵蓋，圖上省略這條邊")
            else:
                edges.append((p, s))

    level: dict = {}
    for s in order:
        level[s] = max((level[p] + 1 for p in articles[s].prereqs), default=0)
    side = {s: THEMES[articles[s].theme]["column"] for s in order}
    chains, links = {}, []
    for p, s in edges:
        chain = [p]
        for lv in range(level[p] + 1, level[s]):
            d = (p, s, lv)
            level[d], side[d] = lv, side[s]
            chain.append(d)
        chain.append(s)
        chains[p, s] = chain
        links += zip(chain, chain[1:])
    up, down = defaultdict(list), defaultdict(list)
    for u, v in links:
        up[v].append(u)
        down[u].append(v)
    rows: list[list] = [[] for _ in range(max(level.values()) + 1)]
    for n in level:
        rows[level[n]].append(n)
    width = {n: (W if isinstance(n, str) else 14) for n in level}

    def spread(row, want):
        """在保持順序與間距下，讓每個節點盡量靠近期望位置。"""
        x = {}
        blocks: list[list] = []  # [節點…, 左緣總和, 個數, 寬]
        for n in row:
            block = [[n], want[n] - width[n] / 2, width[n]]
            while blocks and blocks[-1][1] + blocks[-1][2] + GAP_X > block[1]:
                prev = blocks.pop()
                offset = prev[2] + GAP_X
                k, m = len(prev[0]), len(block[0])
                left = (prev[1] * k + (block[1] - offset) * m) / (k + m)
                block = [prev[0] + block[0], left, offset + block[2]]
            blocks.append(block)
        for nodes, left, _ in blocks:
            for n in nodes:
                x[n] = left + width[n] / 2
                left += width[n] + GAP_X
        return x

    x: dict = {}
    for row in rows:
        row.sort(key=lambda n: side[n])
        x.update(spread(row, {n: side[n] * 300 for n in row}))
    for sweep in range(24):
        near = up if sweep % 2 == 0 else down
        for row in rows if near is up else reversed(rows):
            want = {n: (sum(x[m] for m in near[n]) / len(near[n]) if near[n] else x[n]) for n in row}
            row.sort(key=lambda n: (side[n] if sweep < 12 else 0, want[n]))
            x.update(spread(row, want))

    pad = 12
    left = min(x[n] - width[n] / 2 for n in x) - pad
    y = {n: level[n] * (H + GAP_Y) + pad for n in level}
    paths = []
    for (p, s), chain in chains.items():
        d = f"M{x[p] - left:.1f} {y[p] + H}"
        for u, v in zip(chain, chain[1:]):
            y0, y1 = y[u] + H, y[v] - (7 if v == s else 0)
            mid = (y0 + y1) / 2
            d += f"C{x[u] - left:.1f} {mid:.1f} {x[v] - left:.1f} {mid:.1f} {x[v] - left:.1f} {y1}"
            if v != s:
                d += f"V{y[v] + H}"
        paths.append({"from": p, "to": s, "d": d})
    return {
        "width": round(max(x[n] + width[n] / 2 for n in x) - left + pad),
        "height": max(y.values()) + H + pad, "w": W, "h": H, "edges": paths,
        "nodes": [{"slug": s, "x": round(x[s] - left - W / 2, 1), "y": y[s]} for s in order],
    }


def load_items(articles: dict[str, Article], names: dict[str, str], order: list[str]) -> dict[str, Item]:
    """收集定義與定理並檢查依據：只能引用本篇前面的，或先備文章裡的，所以不會循環論證。"""
    items: dict[str, Item] = {}
    anc = ancestors(articles, order)
    for slug in order:
        a = articles[slug]
        counts: dict[str, int] = defaultdict(int)
        for m in ITEM.finditer(a.body):
            kind, name, text, item_id = m.groups()
            if not name.strip() or not item_id:
                raise BuildError(f"{a.path}：「{ITEM_KINDS[kind]} {name}」需要名稱，並在區塊後空一行寫上 ^id")
            if item_id in items:
                raise BuildError(f"{a.path}：^{item_id} 與 {articles[items[item_id].slug].path} 重複")
            lines = dequote(text).rstrip("\n").split("\n")
            links = []
            if lines[-1].startswith("依據："):
                links = [((link[2] or "").strip(), (link[3] or "").strip()) for link in WIKILINK.finditer(lines.pop())]
                if not links:
                    raise BuildError(f"{a.path}：^{item_id} 的依據要寫成 [[文章#^id|名稱]]")
            counts[kind] += 1
            item = Item(item_id, kind, name.strip(), counts[kind], slug, "\n".join(lines), links)
            for title, anchor in links:
                dep = items.get(anchor.removeprefix("^"))
                where = names.get(title) if title else slug
                if not anchor.startswith("^") or not dep or dep.slug != where:
                    raise BuildError(f"{a.path}：^{item_id} 的依據 [[{title}#{anchor}]] 不存在，或寫在它後面")
                if where != slug and where not in anc[slug]:
                    raise BuildError(f"{a.path}：^{item_id} 依據了 [[{title}]]，但它不是這篇的先備文章")
                item.deps.append(dep.id)
                dep.uses.append(item_id)
            items[item_id] = item
            a.items.append(item)
    return items


# ---------- Markdown ----------

def heading_id(text: str) -> str:
    return re.sub(r"\s+", "-", re.sub(r"[$\\{}]", "", text).strip())


def dequote(text: str) -> str:
    return re.sub(r"^>[ ]?", "", text, flags=re.M)


class Renderer:
    def __init__(self, articles: dict[str, Article], names: dict[str, str], items: dict[str, Item]):
        self.articles, self.names, self.items = articles, names, items
        self.files = {p.name: p.relative_to(CONTENT).as_posix() for p in CONTENT.rglob("*")
                      if p.suffix.lower() in IMAGE_SUFFIXES}
        self.used_files: set[str] = set()
        self.current: Article
        md = MarkdownIt("commonmark", {"html": True}).enable(["table", "strikethrough"])
        md.use(dollarmath_plugin, double_inline=True)
        md.inline.ruler.before("link", "wikilink", self._wikilink)
        md.core.ruler.after("block", "callout", self._callout)
        md.core.ruler.push("heading_ids", self._heading_ids)
        md.renderer.rules["fence"] = self._fence  # add_render_rule 會改綁 self
        self.md = md

    def fail(self, message: str):
        raise BuildError(f"{self.current.path}：{message}")

    def _wikilink(self, state, silent: bool) -> bool:
        match = WIKILINK.match(state.src, state.pos)
        if not match:
            return False
        if not silent:
            embed, name, anchor, label = match.groups()
            name = name.strip()
            token = state.push("html_inline", "", 0)
            if embed:
                if name not in self.files:
                    self.fail(f"找不到圖片 ![[{name}]]")
                self.used_files.add(self.files[name])
                size = f' width="{label}"' if label and label.isdigit() else ""
                alt = "" if size else html.escape(label or "")
                token.content = f'<img src="../../files/{html.escape(self.files[name])}" alt="{alt}"{size}>'
            else:
                text = html.escape(label or (f"{name} › {anchor}" if name and anchor else name or anchor or ""))
                if anchor and anchor.startswith("^"):
                    item = self.items.get(anchor[1:])
                    if not item or item.slug != (self.names.get(name) if name else self.current.slug):
                        self.fail(f"連結 [[{name}#{anchor}]] 指向不存在的定義或定理")
                    text, anchor = html.escape(label or item.name), anchor[1:]
                href = f"#{html.escape(heading_id(anchor))}" if anchor else ""
                if name:
                    if name not in self.names:
                        self.fail(f"連結 [[{name}]] 指向不存在的文章")
                    slug = self.names[name]
                    if slug != self.current.slug and not (match[3] or "").startswith("^"):  # 證明裡的引用不算「也提到」
                        self.current.mentions.add(slug)
                    href = f"../{slug}/{href}"
                token.content = f'<a class="wikilink" href="{href}">{text}</a>'
        state.pos = match.end()
        return True

    def _callout(self, state) -> None:
        """Obsidian callout：> [!type]± 標題"""
        tokens, i = state.tokens, 0
        while i < len(tokens):
            head = None
            if tokens[i].type == "blockquote_open" and i + 2 < len(tokens) and tokens[i + 2].type == "inline":
                head = re.match(r"\[!(\w+)\]([+-]?)[ ]*([^\n]*)\n?", tokens[i + 2].content)
            if not head:
                i += 1
                continue
            level = tokens[i].level
            close = next(j for j in range(i + 1, len(tokens))
                         if tokens[j].type == "blockquote_close" and tokens[j].level == level)
            kind, fold, title = head[1].lower(), head[2], head[3]
            tag, title_tag = ("details", "summary") if fold else ("div", "p")
            is_open = " open" if fold == "+" else ""
            tokens[close] = Token("html_block", "", 0, content=f"</{tag}>\n")
            tokens[i] = Token("html_block", "", 0, content=f'<{tag} class="callout callout-{kind}"{is_open}>\n')
            tokens[i + 2].content = tokens[i + 2].content[head.end():]
            if not tokens[i + 2].content:
                del tokens[i + 1:i + 4]
            default = {"note": "說明", "example": "例題", "warning": "注意", "tip": "提示",
                       "success": "解答", "info": "補充", "proof": "證明"}.get(kind, kind)
            tokens[i + 1:i + 1] = [
                Token("html_block", "", 0, content=f'<{title_tag} class="callout-title">'),
                Token("inline", "", 0, content=title or default, children=[]),
                Token("html_block", "", 0, content=f"</{title_tag}>\n"),
            ]
            i += 1

    @staticmethod
    def _heading_ids(state) -> None:
        for i, token in enumerate(state.tokens):
            if token.type == "heading_open":
                token.attrSet("id", heading_id(state.tokens[i + 1].content))

    def _fence(self, tokens, idx, _options, _env) -> str:
        token = tokens[idx]
        if token.info.strip() != "anim":
            return f"<pre><code>{html.escape(token.content)}</code></pre>\n"
        try:
            params = yaml.safe_load(token.content)
            name, caption = params.pop("name"), params.pop("caption")
        except (yaml.YAMLError, AttributeError, KeyError):
            self.fail("anim 區塊需要 name 與 caption 兩個欄位")
        if not (STATIC / "anim" / f"{name}.js").exists():
            self.fail(f"找不到動畫 static/anim/{name}.js")
        data = html.escape(json.dumps(params, ensure_ascii=False))
        return (f'<figure class="anim" data-anim="{name}" data-params="{data}">'
                f'<div class="anim-stage"></div><figcaption>{self.md.renderInline(caption)}</figcaption></figure>\n')

    def _question(self, block: str) -> str:
        """> [!quiz] 題目 + 核取清單（[x] 為正解）+ 巢狀的解析 callout"""
        text = dequote(block)
        lines = text.split("\n")
        options = [(i, m) for i, line in enumerate(lines) if (m := re.match(r"- \[([ xX])\] (.+)", line))]
        prompt = re.sub(r"^\[!quiz\][+-]?\s*", "", "\n".join(lines[: options[0][0]] if options else lines))
        correct = [k for k, (_, m) in enumerate(options) if m[1] != " "]
        if len(options) < 2 or len(correct) != 1:
            self.fail(f"測驗題需要至少兩個選項且恰好一個 [x]：「{prompt.strip()[:30]}」")
        rest = dequote("\n".join(lines[options[-1][0] + 1:]).strip())
        explanation = re.sub(r"^\[!\w+\][+-]?[^\n]*\n?", "", rest)
        number = len(self.current.questions)
        self.current.questions.append({
            "prompt": self.md.render(prompt), "options": [self.md.renderInline(m[2]) for _, m in options],
            "answer": correct[0], "explanation": self.md.render(explanation),
        })
        return f'\n<div class="quiz" data-question="{number}"></div>\n'

    def item_link(self, item_id: str, here: str) -> str:
        item = self.items[item_id]
        page = "" if item.slug == here else f"../{item.slug}/"
        return f'<a href="{page}#{item_id}">{html.escape(item.name)}</a>'

    def _item(self, item: Item) -> str:
        item.html = self.md.render(item.text)
        links = {key: "、".join(self.item_link(i, item.slug) for i in ids) for key, ids in (("依據", item.deps), ("用於", item.uses))}
        deps = f'<p class="deps"><b>依據</b> {links["依據"]}</p>\n' if item.deps else ""
        if item.uses:
            deps += f'<details class="deps"><summary>用於 {len(item.uses)} 項</summary>{links["用於"]}</details>\n'
        # 內容可能含空行，不能直接放回 Markdown；先放佔位標記，算完再換回來
        self.blocks.append(
            f'<section class="item {item.kind}" id="{item.id}">\n<p class="item-title"><span class="kind">{item.label}</span> '
            f'<a href="../../theorems/#{item.id}">{html.escape(item.name)}</a></p>\n{item.html}{deps}</section>')
        return f"\n<!--item:{len(self.blocks) - 1}-->\n"

    def render(self, article: Article) -> None:
        self.current = article
        self.blocks: list[str] = []
        body = ITEM.sub(lambda m: self._item(self.items[m[4]]), article.body)
        body = re.sub(r"^> \[!quiz\].*\n(?:>.*(?:\n|\Z))*", lambda m: self._question(m[0]), body, flags=re.M)
        article.html = re.sub(r"<!--item:(\d+)-->", lambda m: self.blocks[int(m[1])], self.md.render(body))
        article.references = self.md.render(article.references)
        if not article.references:
            print(f"  提示：{article.title} 沒有參考資料")
        if not article.questions:
            print(f"  提示：{article.title} 沒有測驗題，程度測驗無法直接判斷這篇")


    def render_course(self, course: Course) -> None:
        self.current = Article(course.title, "", [], "", "", "", [], course.body, course.path)
        page = self.md.render(course.body).replace('href="../', 'href="../../articles/')

        def entry(m: re.Match) -> str:
            course.slugs.append(m[2])
            return f'<li data-slug="{m[2]}">{m[1]}'
        course.html = re.sub(r'<li>(<a class="wikilink" href="../../articles/([a-z0-9-]+)/">)', entry, page)
        if repeated := {s for s in course.slugs if course.slugs.count(s) > 1}:
            self.fail(f"[[{self.articles[repeated.pop()].title}]] 在課綱裡列了兩次")


# ---------- 輸出 ----------

def build() -> None:
    started = time.time()
    articles = load_articles()
    names, order = link_graph(articles)
    items = load_items(articles, names, order)
    renderer = Renderer(articles, names, items)
    for slug in order:
        renderer.render(articles[slug])
    courses = load_courses()
    for c in courses:
        renderer.render_course(c)

    env = Environment(loader=FileSystemLoader(TEMPLATES), autoescape=True, undefined=StrictUndefined,
                      trim_blocks=True, lstrip_blocks=True)
    env.tests["contains"] = lambda seq, value: value in seq
    themes = {t: info for t, info in THEMES.items() if any(t in a.themes for a in articles.values())}
    common = {"articles": articles, "order": order, "ordered": [articles[s] for s in order], "themes": themes, "courses": courses}
    out: dict[str, bytes] = {".nojekyll": b""}

    def page(path: str, template: str, **ctx) -> None:
        root = "../" * path.count("/") or "./"
        out[path] = env.get_template(template).render(root=root, **common, **ctx).encode()

    page("index.html", "index.html")
    page("test/index.html", "test.html")
    page("map/index.html", "map.html", map=layout_map(articles, order))
    page("theorems/index.html", "theorems.html", items=items, item_graph=[
        {"id": i.id, "name": i.name, "slug": i.slug, "deps": i.deps} for i in items.values()])
    page("review/index.html", "review.html")
    anc = ancestors(articles, order)
    for c in courses:
        needed = set().union(*(anc[s] for s in c.slugs)) - set(c.slugs)
        page(f"courses/{c.slug}/index.html", "course.html", c=c, outside=[s for s in order if s in needed])
    out["items.json"] = json.dumps({i.id: {  # 複習頁用；連結改成從 review/ 出發
        "name": i.name, "label": i.label, "slug": i.slug,
        "html": i.html.replace('href="../', 'href="../articles/').replace('href="#', f'href="../articles/{i.slug}/#')}
        for i in items.values()}, ensure_ascii=False).encode()
    # 404 會在任意深度的網址出現，相對路徑不可靠，所以做成不依賴資源的單頁
    page("404.html", "404.html")
    for a in articles.values():
        mentioned_by = [b for b in articles.values()
                        if a.slug in b.mentions and b.slug not in a.next and b.slug not in a.prereqs]
        page(f"articles/{a.slug}/index.html", "article.html", a=a, mentioned_by=mentioned_by)

    # order 為拓撲排序，前端的推薦路徑直接沿用
    out["graph.json"] = json.dumps(
        [{"slug": s, "title": articles[s].title, "themes": articles[s].themes, "css": articles[s].css, "summary": articles[s].summary,
          "prereqs": articles[s].prereqs} for s in order], ensure_ascii=False).encode()
    out["questions.json"] = json.dumps({s: articles[s].questions for s in order}, ensure_ascii=False).encode()
    for path in STATIC.rglob("*"):
        if path.is_file():
            out["static/" + path.relative_to(STATIC).as_posix()] = path.read_bytes()
    for rel in renderer.used_files:
        out["files/" + rel] = (CONTENT / rel).read_bytes()

    for old in list(DIST.rglob("*")):
        if old.is_file() and old.relative_to(DIST).as_posix() not in out:
            old.unlink()
    for rel, data in out.items():
        target = DIST / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        if not target.exists() or target.read_bytes() != data:
            target.write_bytes(data)
    edges = sum(len(a.prereqs) for a in articles.values())
    print(f"完成：{len(articles)} 篇文章、{edges} 條先備關係、{len(items)} 個定義與定理、"
          f"{sum(len(a.questions) for a in articles.values())} 題（{time.time() - started:.1f}s）")


class Handler(SimpleHTTPRequestHandler):
    # Windows 登錄檔可能把 .js 對應成 text/plain，會讓 ES module 無法載入
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml"}

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


def snapshot() -> dict[Path, float]:
    return {p: p.stat().st_mtime for d in (CONTENT, STATIC, TEMPLATES) for p in d.rglob("*")
            if p.is_file() and ".obsidian" not in p.parts}


def try_build() -> bool:
    try:
        build()
        return True
    except (BuildError, TemplateError) as err:
        print(f"建置失敗\n  {err}", file=sys.stderr)
        return False


def main() -> None:
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8", line_buffering=True)
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--serve", action="store_true")
    parser.add_argument("--port", type=int, default=4321)
    args = parser.parse_args()
    ok = try_build()
    if not args.serve:
        sys.exit(0 if ok else 1)
    DIST.mkdir(exist_ok=True)
    server = ThreadingHTTPServer(("127.0.0.1", args.port), partial(Handler, directory=str(DIST)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    print(f"http://localhost:{args.port}（Ctrl+C 結束，存檔後自動重建）")
    seen = snapshot()
    try:
        while True:
            time.sleep(0.7)
            try:
                now = snapshot()
            except FileNotFoundError:
                continue  # 編輯器正在換檔
            if now != seen:
                seen = now
                try_build()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()

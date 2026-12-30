// 動畫共用工具：座標平面、控制項、播放。
// 新動畫：建立 static/anim/<name>.js，export default function (stage, params) { ... }

export const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
export const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const fmt = (x, digits = 2) => {
  const s = x.toFixed(digits);
  return (Number(s) === 0 ? (0).toFixed(digits) : s).replace("-", "−");
};
export const sample = (a, b, f, n = 300) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const x = a + ((b - a) * i) / n;
    return [x, f(x)];
  });

export class Plane {
  /** opts: x:[min,max], y:[min,max], ratio（高/寬）；equal:true 時忽略 ratio，讓兩軸等比例 */
  constructor(stage, { x, y, ratio = 0.56, equal = false, label = "互動圖形" }) {
    Object.assign(this, { x, y, ratio: equal ? (y[1] - y[0]) / (x[1] - x[0]) : ratio });
    this.canvas = document.createElement("canvas");
    this.canvas.setAttribute("role", "img");
    this.canvas.setAttribute("aria-label", label);
    stage.append(this.canvas);
    this.ctx = this.canvas.getContext("2d");
    this.paint = () => {};
    new ResizeObserver(() => this.resize()).observe(this.canvas);
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => this.render());
  }
  resize() {
    const w = this.canvas.clientWidth;
    if (!w) return;
    const dpr = devicePixelRatio || 1;
    this.w = w;
    this.h = Math.round(w * this.ratio);
    this.canvas.style.height = `${this.h}px`;
    this.canvas.width = w * dpr;
    this.canvas.height = this.h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.render();
  }
  draw(paint) {
    this.paint = paint;
    this.render();
  }
  render() {
    if (!this.w) return;
    this.ctx.clearRect(0, 0, this.w, this.h);
    this.paint(this);
  }
  px(x) { return ((x - this.x[0]) / (this.x[1] - this.x[0])) * this.w; }
  py(y) { return this.h - ((y - this.y[0]) / (this.y[1] - this.y[0])) * this.h; }
  /** 指標事件 → 數學座標 */
  at(event) {
    const r = this.canvas.getBoundingClientRect();
    return [
      this.x[0] + ((event.clientX - r.left) / r.width) * (this.x[1] - this.x[0]),
      this.y[1] - ((event.clientY - r.top) / r.height) * (this.y[1] - this.y[0]),
    ];
  }
  path(points, { color = "--ink", width = 2, dash = [], fill, alpha = 1, close = false } = {}) {
    const c = this.ctx;
    c.save();
    c.globalAlpha = alpha;
    c.beginPath();
    let pen = false;
    for (const [x, y] of points) {
      if (!Number.isFinite(y)) { pen = false; continue; }
      const Y = Math.max(-1e4, Math.min(1e4, this.py(y)));
      pen ? c.lineTo(this.px(x), Y) : c.moveTo(this.px(x), Y);
      pen = true;
    }
    if (close) c.closePath();
    if (fill) { c.fillStyle = css(fill); c.fill(); }
    if (width) {
      c.strokeStyle = css(color); c.lineWidth = width; c.lineJoin = "round"; c.setLineDash(dash); c.stroke();
    }
    c.restore();
  }
  fn(f, opts) { this.path(sample(...this.x, f), opts); }
  axes({ ticks = 0 } = {}) {
    this.path([[this.x[0], 0], [this.x[1], 0]], { color: "--rule-strong", width: 1 });
    this.path([[0, this.y[0]], [0, this.y[1]]], { color: "--rule-strong", width: 1 });
    if (!ticks) return;
    for (let t = Math.ceil(this.x[0] / ticks) * ticks; t < this.x[1]; t += ticks)
      if (t) this.text(String(t).replace("-", "−"), t, 0, { dy: 15, color: "--muted", size: 12 });
  }
  dot(x, y, color = "--ink", r = 5) {
    const c = this.ctx;
    c.beginPath(); c.arc(this.px(x), this.py(y), r, 0, 7);
    c.fillStyle = css(color); c.fill();
  }
  arrow([x0, y0], [x1, y1], { color = "--ink", width = 3 } = {}) {
    const [a, b, c, d] = [this.px(x0), this.py(y0), this.px(x1), this.py(y1)];
    const len = Math.hypot(c - a, d - b);
    if (len < 2) return this.dot(x1, y1, color, 3);
    const head = Math.min(11, len), ux = (c - a) / len, uy = (d - b) / len, g = this.ctx;
    g.strokeStyle = g.fillStyle = css(color);
    g.lineWidth = width;
    g.beginPath(); g.moveTo(a, b); g.lineTo(c - ux * head * 0.8, d - uy * head * 0.8); g.stroke();
    g.beginPath(); g.moveTo(c, d);
    g.lineTo(c - ux * head - uy * head * 0.5, d - uy * head + ux * head * 0.5);
    g.lineTo(c - ux * head + uy * head * 0.5, d - uy * head - ux * head * 0.5);
    g.fill();
  }
  text(s, x, y, { color = "--ink", dx = 0, dy = 0, align = "center", size = 14, italic = false } = {}) {
    const c = this.ctx;
    c.font = `${italic ? "italic " : ""}${size}px ${italic ? "KaTeX_Main, serif" : css("--font")}`;
    c.textAlign = align;
    const X = this.px(x) + dx, Y = this.py(y) + dy;
    c.lineWidth = 4; c.lineJoin = "round"; c.strokeStyle = css("--paper"); c.strokeText(s, X, Y);
    c.fillStyle = css(color); c.fillText(s, X, Y);
  }
}

export class Controls {
  constructor(stage, onChange) {
    this.row = document.createElement("div");
    this.row.className = "anim-controls";
    stage.append(this.row);
    this.onChange = onChange;
    this.v = {};
    this.sync = {};
  }
  slider(key, label, { min, max, step = 0.01, value, digits = 2 }) {
    const el = document.createElement("label");
    el.className = "anim-slider";
    const name = document.createElement("span");
    name.innerHTML = label;
    const input = Object.assign(document.createElement("input"), { type: "range", min, max, step });
    const out = document.createElement("output");
    el.append(name, input, out);
    this.row.append(el);
    this.sync[key] = () => { input.value = this.v[key]; out.textContent = fmt(this.v[key], digits); };
    this.v[key] = value;
    this.sync[key]();
    input.addEventListener("input", () => { this.stop(); this.set(key, Number(input.value)); });
    return this;
  }
  choice(key, options, value = options[0]) {
    const box = document.createElement("div");
    box.className = "anim-choice";
    const buttons = options.map((o) => {
      const b = Object.assign(document.createElement("button"), { type: "button", textContent: o });
      b.addEventListener("click", () => { this.stop(); this.set(key, o); });
      box.append(b);
      return b;
    });
    this.row.append(box);
    this.sync[key] = () => buttons.forEach((b) => b.setAttribute("aria-pressed", b.textContent === this.v[key]));
    this.v[key] = value;
    this.sync[key]();
    return this;
  }
  /** 讓 key 在 seconds 秒內由 from 走到 to；loop 時持續循環 */
  play(key, { from, to, seconds = 4, loop = false, label = "播放" }) {
    const b = Object.assign(document.createElement("button"), { type: "button", className: "anim-play", textContent: label });
    this.row.prepend(b);
    let frame = 0;
    this.stop = () => { cancelAnimationFrame(frame); frame = 0; b.textContent = label; };
    b.addEventListener("click", () => {
      if (frame) return this.stop();
      if (calm) return this.set(key, to); // 減少動態：直接跳到結果，仍可用滑桿觀察
      b.textContent = "暫停";
      const near = Math.abs(this.v[key] - to) < Math.abs(to - from) * 0.02;
      let progress = near ? 0 : (this.v[key] - from) / (to - from);
      let last = performance.now();
      const tick = (now) => {
        progress += (now - last) / 1000 / seconds;
        last = now;
        if (progress >= 1 && !loop) { this.set(key, to); return this.stop(); }
        this.set(key, from + (to - from) * (progress % 1));
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    return this;
  }
  stop() {}
  set(key, value) {
    this.v[key] = value;
    this.sync[key]();
    this.onChange(this.v, key);
  }
}

export function readout(stage) {
  const p = document.createElement("p");
  p.className = "anim-readout";
  stage.append(p);
  return (items) => {
    p.replaceChildren(...items.map(([label, value, color]) => {
      const s = document.createElement("span");
      s.innerHTML = `${label} <b>${value}</b>`;
      if (color) s.style.color = `var(${color})`;
      return s;
    }));
  };
}

// ---------------------------------------------------------------- colors, pictures, shapes
class Color {
  constructor(r, g, b, a) { this.red = r; this.green = g; this.blue = b; this.alpha = a; this.index = 0; }
  get rgbaPixel() { return (this.alpha << 24 | this.blue << 16 | this.green << 8 | this.red) >>> 0; }
  hsv() {
    const r = this.red / 255, g = this.green / 255, b = this.blue / 255, v = Math.max(r, g, b), d = v - Math.min(r, g, b);
    let h = 0;
    if (d > 0) h = v === r ? (g - b) / d : v === g ? 2 + (b - r) / d : 4 + (r - g) / d;
    return [(h * 60 + 360) % 360, v ? d / v : 0, v];
  }
  get hsvHue() { return this.hsv()[0]; }
  get hsvSaturation() { return this.hsv()[1]; }
  get hsvValue() { return this.hsv()[2]; }
}
const fromPixel = p => new Color(p & 255, p >>> 8 & 255, p >>> 16 & 255, p >>> 24);
const byte = v => Math.max(0, Math.min(255, Math.round(v || 0)));
function makeColor(t, g, b, a) {
  if (t instanceof Color) return new Color(t.red, t.green, t.blue, t.alpha);
  if (typeof t === "number") return g === undefined ? fromPixel(t) : new Color(t, g, b, a === undefined ? 255 : a);
  const alpha = t.alpha !== undefined ? t.alpha : t.a !== undefined ? t.a : 255;
  if (t.index !== undefined) { const c = host.paletteColor(t.index); c.index = t.index; return c; }
  const hue = t.hue !== undefined ? t.hue : t.h;
  if (hue !== undefined) {
    const s = t.saturation !== undefined ? t.saturation : t.s, v = t.value !== undefined ? t.value : t.v;
    const f = n => { const k = (n + hue / 60) % 6; return byte(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))); };
    return new Color(f(5), f(3), f(1), alpha);
  }
  return new Color(byte(t.r !== undefined ? t.r : t.red), byte(t.g !== undefined ? t.g : t.green), byte(t.b !== undefined ? t.b : t.blue), byte(alpha));
}
const pixelOf = c => c instanceof Color ? c.rgbaPixel : typeof c === "number" ? c >>> 0 : makeColor(c).rgbaPixel;

const Point = (x, y) => ({ x: x || 0, y: y || 0 });
function Rectangle(x, y, w, h) {
  if (typeof x === "object") return { x: x.x, y: x.y, width: x.width !== undefined ? x.width : x.w, height: x.height !== undefined ? x.height : x.h };
  return { x: x || 0, y: y || 0, width: w || 0, height: h || 0 };
}

// src over dst, both 0xAABBGGRR
function over(d, s, alpha) {
  const a = alpha === undefined ? s >>> 24 : Math.round((s >>> 24) * alpha / 255);
  if (a === 255) return s;
  if (a === 0) return d;
  const da = d >>> 24, out = a + da * (255 - a) / 255, k = a / out;
  const m = sh => { const x = d >>> sh & 255, y = s >>> sh & 255; return Math.round(x + (y - x) * k); };
  return (Math.round(out) << 24 | m(16) << 16 | m(8) << 8 | m(0)) >>> 0;
}

class Img {
  constructor(w, h, px) { this.width = w; this.height = h; this.px = px || new Uint32Array(w * h); this.colorMode = 0; this.solid = false; this.runs = null; }
  get spec() { return { transparentColor: 0, width: this.width, height: this.height, colorMode: 0 }; }
  get rowStride() { return this.width * 4; }
  get bytes() {
    const b = new Uint8Array(this.px.buffer, this.px.byteOffset, this.width * this.height * 4), out = [];
    for (let i = 0; i < b.length; i += 4096) out.push(String.fromCharCode.apply(null, b.subarray(i, i + 4096)));
    return out.join("");
  }
  set bytes(v) {
    this.touch();
    if (v instanceof Uint32Array) { this.px = v; return; }
    const b = new Uint8Array(this.px.buffer, this.px.byteOffset, this.px.length * 4), n = Math.min(b.length, v.length);
    for (let i = 0; i < n; i++) b[i] = v.charCodeAt(i);
  }
  touch() { this.runs = null; this.solid = false; }
  getPixel(x, y) { return x >= 0 && y >= 0 && x < this.width && y < this.height ? this.px[y * this.width + x] : 0; }
  drawPixel(x, y, c) { if (x >= 0 && y >= 0 && x < this.width && y < this.height) { this.px[y * this.width + x] = pixelOf(c); if (this.runs || this.solid) this.touch(); } }
  clear(c) { this.touch(); this.px.fill(c === undefined ? 0 : pixelOf(c)); }
  clone() { return new Img(this.width, this.height, this.px.slice()); }
  isEmpty() { for (const p of this.px) if (p >>> 24) return false; return true; }
  resize(w, h) {
    if (typeof w === "object") { h = w.height; w = w.width; }
    const px = new Uint32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px[y * w + x] = this.px[Math.floor(y * this.height / h) * this.width + Math.floor(x * this.width / w)];
    this.width = w; this.height = h; this.px = px; this.touch();
  }
  drawImage(src, p, alpha) {
    this.touch();
    const x0 = p ? p.x : 0, y0 = p ? p.y : 0, sw = src.width, w = this.width;
    const from = Math.max(0, -x0), to = Math.min(sw, w - x0);
    for (let y = Math.max(0, -y0); y < src.height && y + y0 < this.height; y++) {
      let d = (y + y0) * w + x0 + from;
      for (let i = y * sw + from, e = y * sw + to; i < e; i++, d++) { const c = src.px[i]; if (c >>> 24) this.px[d] = over(this.px[d], c, alpha); }
    }
  }
  drawSprite(spr, frame, p) { this.drawImage(spr.flat(typeof frame === "object" ? frame.frameNumber : frame || 1), p); }
  pixels() {
    let i = -1;
    return () => {
      if (++i >= this.px.length) return undefined;
      const k = i, it = v => { if (v === undefined) return this.px[k]; this.touch(); this.px[k] = pixelOf(v); };
      it.x = k % this.width; it.y = Math.floor(k / this.width);
      return it;
    };
  }
  saveAs(path) { files.write(typeof path === "string" ? path : path.filename, png(this.width, this.height, this.px)); return true; }
  // opaque runs [from, to] of every row, copying those is much faster than looking at each pixel
  spans() {
    if (this.runs) return this.runs;
    const w = this.width, px = this.px, all = [], lo = this.lo, hi = this.hi;
    for (let y = 0; y < this.height; y++) {
      const row = y * w, e = row + (hi ? hi[y] + 1 : w), out = [];
      let i = row + (lo ? lo[y] : 0);
      while (i < e) {
        if (px[i] === 0) { i++; continue; }
        let j = px.indexOf(0, i);
        if (j < 0 || j > e) j = e;
        out.push(i - row, j - row);
        i = j;
      }
      all.push(out);
    }
    return this.runs = all;
  }
}
function Image(a, b, c) {
  if (typeof a === "number") return new Img(a, b);
  if (a instanceof Img) {
    if (!b) return a.clone();
    const out = new Img(b.width, b.height);
    out.drawImage(a, { x: -b.x, y: -b.y });
    return out;
  }
  if (a.fromFile) return host.openPicture(a.fromFile);
  return new Img(a.width, a.height);
}

// ---------------------------------------------------------------- text
const glyphs = new Map();
for (const line of $FONT.split("\n")) {
  const c = String.fromCodePoint(line.codePointAt(0)), at = c.length, rows = [];
  for (let y = 0; y < 12; y++) {
    const bits = parseInt(line.substr(at + 1 + y * 3, 3), 16);
    for (let x = 0; bits && x < 12; x++) if (bits & 0x800 >> x) rows.push(x, y - 2);
  }
  glyphs.set(c, { w: parseInt(line[at], 16), dots: rows });
}
const widths = new Map();
function textWidth(s) {
  let w = widths.get(s);
  if (w !== undefined) return w;
  w = 0;
  for (const c of utf8text(s)) { const g = glyphs.get(c) || glyphs.get("?"); w += g.w; }
  if (widths.size > 4000) widths.clear();
  widths.set(s, w);
  return w;
}

const THEME = {
  window_face: [44, 44, 48], button_normal_text: [192, 192, 192], button_selected_text: [255, 255, 255], link_text: [122, 162, 247], workspace: [32, 33, 37],
  menuitem_normal_text: [192, 192, 192], menuitem_hot_face: [65, 68, 74], menuitem_hot_text: [255, 255, 255],
};
const themeColors = {};
for (const k in THEME) themeColors[k] = new Color(...THEME[k], 255);

// ---------------------------------------------------------------- the canvas
class Canvas {
  constructor(w, h) { this.width = w; this.height = h; this.fb = new Uint8Array(w * h * 4); this.px = new Uint32Array(this.fb.buffer); this.stack = []; this.reset(); }
  reset() { this.c = 0xff000000; this.color_ = new Color(0, 0, 0, 255); this.strokeWidth = 1; this.antialias = false; this.opacity = 255; this.x0 = 0; this.y0 = 0; this.x1 = this.width; this.y1 = this.height; this.path = []; this.stack.length = 0; }
  get color() { return this.color_; }
  set color(c) { this.color_ = c; this.c = pixelOf(c); }
  save() { this.stack.push([this.x0, this.y0, this.x1, this.y1]); }
  restore() { const s = this.stack.pop(); if (s) [this.x0, this.y0, this.x1, this.y1] = s; }
  clip() {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const s of this.path) for (const [x, y] of s.p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    this.x0 = Math.max(this.x0, Math.floor(x0)); this.y0 = Math.max(this.y0, Math.floor(y0)); this.x1 = Math.min(this.x1, Math.ceil(x1)); this.y1 = Math.min(this.y1, Math.ceil(y1));
    this.path = [];
  }
  span(x0, x1, y) { // one row with the color
    if (y < this.y0 || y >= this.y1) return;
    if (x0 < this.x0) x0 = this.x0;
    if (x1 > this.x1) x1 = this.x1;
    if (x0 >= x1) return;
    const c = this.c, px = this.px;
    let i = y * this.width + x0;
    const e = i + x1 - x0;
    if (c >>> 24 === 255) { px.fill(c, i, e); return; }
    const a = c >>> 24, n = 255 - a, r = (c & 255) * a, g = (c >>> 8 & 255) * a, b = (c >>> 16 & 255) * a;
    for (; i < e; i++) { const d = px[i]; px[i] = 0xff000000 | (b + (d >>> 16 & 255) * n) / 255 << 16 | (g + (d >>> 8 & 255) * n) / 255 << 8 | (r + (d & 255) * n) / 255; }
  }
  fillRect(r) {
    const x0 = Math.round(r.x), y0 = Math.round(r.y), x1 = Math.round(r.x + r.width), y1 = Math.round(r.y + r.height);
    if (!(this.c >>> 24)) return;
    const top = Math.max(y0, this.y0), end = Math.min(y1, this.y1);
    if (this.c >>> 24 < 255) { for (let y = top; y < end; y++) this.span(x0, x1, y); return; }
    const l = Math.max(x0, this.x0), m = Math.min(x1, this.x1), w = this.width, px = this.px, c = this.c;
    if (l < m) for (let i = top * w, e = end * w; i < e; i += w) px.fill(c, i + l, i + m);
  }
  strokeRect(r) {
    const x0 = Math.floor(r.x), y0 = Math.floor(r.y), x1 = Math.floor(r.x + r.width), y1 = Math.floor(r.y + r.height), k = Math.max(1, Math.round(this.strokeWidth));
    for (let i = 0; i < k; i++) { this.span(x0, x1 + 1, y0 + i); if (y1 > y0) this.span(x0, x1 + 1, y1 + i); }
    for (let y = y0 + k; y < y1; y++) { this.span(x0, x0 + k, y); this.span(x1, x1 + k, y); }
  }
  dot(x, y) { if (x >= this.x0 && x < this.x1 && y >= this.y0 && y < this.y1) { const i = y * this.width + x, c = this.c; this.px[i] = c >>> 24 === 255 ? c : over(this.px[i], c); } }
  line(ax, ay, bx, by, wide) {
    // cut to the clip first, a line can end far outside
    let t0 = 0, t1 = 1;
    const dx = bx - ax, dy = by - ay;
    for (const [p, q] of [[-dx, ax - this.x0 + 2], [dx, this.x1 + 2 - ax], [-dy, ay - this.y0 + 2], [dy, this.y1 + 2 - ay]]) {
      if (p === 0) { if (q < 0) return; } else { const t = q / p; if (p < 0) { if (t > t0) t0 = t; } else if (t < t1) t1 = t; }
    }
    if (!(t0 <= t1)) return;
    let x = ax + dx * t0, y = ay + dy * t0;
    const X = ax + dx * t1, Y = ay + dy * t1;
    const steep = Math.abs(Y - y) > Math.abs(X - x), n = Math.max(1, Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y))));
    const sx = (X - x) / n, sy = (Y - y) / n, k = Math.max(1, Math.round(wide)), o = k >> 1;
    let lx = NaN, ly = NaN;
    for (let i = 0; i <= n; i++, x += sx, y += sy) {
      const qx = Math.floor(x), qy = Math.floor(y);
      if (qx === lx && qy === ly) continue;
      lx = qx; ly = qy;
      if (k === 1) this.dot(qx, qy); else for (let j = 0; j < k; j++) steep ? this.dot(qx - o + j, qy) : this.dot(qx, qy - o + j);
    }
  }
  beginPath() { this.path = []; }
  moveTo(x, y) { this.path.push({ p: [[x, y]], closed: false }); }
  lineTo(x, y) { const s = this.path[this.path.length - 1]; if (s) s.p.push([x, y]); else this.moveTo(x, y); }
  closePath() { const s = this.path[this.path.length - 1]; if (s) s.closed = true; }
  rect(r) { this.path.push({ p: [[r.x, r.y], [r.x + r.width, r.y], [r.x + r.width, r.y + r.height], [r.x, r.y + r.height]], closed: true }); }
  stroke() {
    if (!(this.c >>> 24)) return;
    for (const { p, closed } of this.path) {
      for (let i = 1; i < p.length; i++) this.line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], this.strokeWidth);
      if (closed && p.length > 2) this.line(p[p.length - 1][0], p[p.length - 1][1], p[0][0], p[0][1], this.strokeWidth);
    }
  }
  fill() {
    if (!(this.c >>> 24)) return;
    const edges = [];
    let lo = Infinity, hi = -Infinity;
    for (const { p } of this.path) for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      if (a[1] === b[1]) continue;
      const d = a[1] < b[1] ? 1 : -1, [x0, y0, x1, y1] = d > 0 ? [a[0], a[1], b[0], b[1]] : [b[0], b[1], a[0], a[1]];
      edges.push([x0, y0, (x1 - x0) / (y1 - y0), y1, d]);
      lo = Math.min(lo, y0); hi = Math.max(hi, y1);
    }
    for (let y = Math.max(this.y0, Math.floor(lo)), e = Math.min(this.y1, Math.ceil(hi)); y < e; y++) {
      const c = y + 0.5, hits = [];
      for (const q of edges) if (c >= q[1] && c < q[3]) hits.push([q[0] + (c - q[1]) * q[2], q[4]]);
      hits.sort((a, b) => a[0] - b[0]);
      for (let i = 0, n = 0; i < hits.length - 1; i++) { n += hits[i][1]; if (n) this.span(Math.ceil(hits[i][0] - 0.5), Math.ceil(hits[i + 1][0] - 0.5), y); }
    }
  }
  measureText(s) { return { width: textWidth(tostring(s)), height: 7 }; }
  fillText(s, x, y) {
    x = Math.round(x); y = Math.round(y);
    const c = this.c, w = this.width, solid = c >>> 24 === 255 && y - 2 >= this.y0 && y + 10 <= this.y1;
    for (const ch of utf8text(tostring(s))) {
      const g = glyphs.get(ch) || glyphs.get("?"), d = g.dots;
      if (solid && x >= this.x0 && x + 12 <= this.x1) { const at = y * w + x, px = this.px; for (let i = 0; i < d.length; i += 2) px[at + d[i + 1] * w + d[i]] = c; }
      else for (let i = 0; i < d.length; i += 2) this.dot(x + d[i], y + d[i + 1]);
      x += g.w;
    }
  }
  // (image, x, y) or (image, source, target, alpha)
  drawImage(img, a, b, alpha) {
    if (typeof a === "number") { a = { x: a, y: b }; b = undefined; }
    let sx = 0, sy = 0, sw = img.width, sh = img.height, x, y, w, h;
    if (b) { sx = a.x; sy = a.y; sw = a.width; sh = a.height; x = Math.round(b.x); y = Math.round(b.y); w = Math.round(b.width); h = Math.round(b.height); } else { x = a ? Math.round(a.x) : 0; y = a ? Math.round(a.y) : 0; w = sw; h = sh; }
    if (w <= 0 || h <= 0) return;
    const { x0, y0, x1, y1, px, width } = this, src = img.px, iw = img.width;
    const fx = Math.max(x0, x), tx = Math.min(x1, x + w), fy = Math.max(y0, y), ty = Math.min(y1, y + h);
    if (fx >= tx || fy >= ty) return;
    const k = w / sw, same = k === 1 && h === sh, blend = alpha !== undefined && alpha < 255;
    if (!blend && (w * h > 400) && Number.isInteger(k) && h === sh * k && sx === 0 && sy === 0) {
      const runs = img.solid ? null : img.spans();
      for (let q = Math.floor((fy - y) / k); q < sh; q++) {
        const from = y + q * k;
        if (from >= ty) break;
        const top = Math.max(from, fy), end = Math.min(from + k, ty), row = q * iw, r = runs ? runs[q] : [0, sw];
        for (let i = 0; i < r.length; i += 2) {
          const l = Math.max(fx, x + r[i] * k), m = Math.min(tx, x + r[i + 1] * k);
          if (l >= m) continue;
          const d = top * width;
          if (same) px.set(src.subarray(row + l - x, row + m - x), d + l);
          else {
            for (let u = Math.floor((l - x) / k), c = l; c < m; u++) { const v = Math.min(m, x + (u + 1) * k); px.fill(src[row + u], d + c, d + v); c = v; }
            for (let t = top + 1; t < end; t++) px.copyWithin(t * width + l, d + l, d + m);
          }
        }
      }
      return;
    }
    const cols = new Int32Array(tx - fx);
    for (let c = fx; c < tx; c++) cols[c - fx] = sx + Math.floor((c - x + 0.5) * sw / w);
    for (let r = fy; r < ty; r++) {
      const row = (sy + Math.floor((r - y + 0.5) * sh / h)) * iw, d = r * width + fx;
      for (let i = 0; i < cols.length; i++) { const c = src[row + cols[i]]; if (c >>> 24) px[d + i] = blend || c >>> 24 < 255 ? over(px[d + i], c, alpha) : c; }
    }
  }
  box(x, y, w, h, c) { const old = this.c; this.c = c; this.fillRect({ x, y, width: w, height: h }); this.c = old; }
  drawThemeRect(part, r) {
    const x = Math.round(r.x), y = Math.round(r.y), w = Math.round(r.width), h = Math.round(r.height), BLACK = 0xff000000;
    if (part === "menu") { this.box(x, y, w, h, BLACK); this.box(x + 1, y + 1, w - 2, h - 2, 0xff302c2c); return; }
    const on = part === "buttonset_item_pushed", hot = part === "buttonset_item_hot";
    this.box(x + 1, y, w - 2, 1, BLACK); this.box(x, y + 1, w, h - 2, BLACK); this.box(x + 1, y + h - 1, w - 2, 1, 0xff161414);
    this.box(x + 1, y + 1, w - 2, h - 3, 0xff4a4441);
    this.box(x + 2, y + 2, w - 4, h - 5, on ? 0xff4a4441 : hot ? 0xff3c3735 : 0xff302b29);
  }
  drawThemeImage(name, p) {
    const icon = TOOL_ICONS[name];
    if (!icon) throw new Error("no picture " + name);
    this.drawImage(icon, p.x, p.y);
  }
}
const inks = { "#": 0xff000000, o: 0xffc0c0c0, w: 0xffffffff, "-": 0xff808080, r: 0xff6a6ae0, b: 0xffe0a060, y: 0xff60b8e8 };
const icon = rows => { const m = new Img(16, 16); rows.forEach((r, y) => [...r].forEach((c, x) => { if (inks[c]) m.px[y * 16 + x] = inks[c]; })); return m; };
const TOOL_ICONS = {
  tool_pencil: icon(["", "", "           ##", "          #rr#", "         #yrr#", "        #yyy#", "       #yyy#", "      #yyy#", "     #yyy#", "    #yyy#", "    #wy#", "    ###"]),
  tool_eraser: icon(["", "", "", "       ####", "      #ww-#", "     #ww--#", "    #ww--#", "   #rr--#", "  #rr--#", "  #rr-#", "  ####"]),
  tool_paint_bucket: icon(["", "       #", "      #o#", "     #ooo#", "    #ooooo#", "   #bbbbbbb#", "   b#bbbbb#", "   b #bbb#", "   b  #b#", "       #", "   b"]),
  tool_eyedropper: icon(["", "", "          ###", "         #oo#", "       ##ooo#", "        #oo#", "       #w##", "      #w#", "     #w#", "    #b#", "    ##"]),
};

// ---------------------------------------------------------------- files: png and gif
const crcTable = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
function crc(b) { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = crcTable[(c ^ b[i]) & 255] ^ c >>> 8; return (c ^ 0xffffffff) >>> 0; }
// deflate with fixed codes and the nearest earlier match, good enough for pixel art
function deflate(src) {
  const out = [0x78, 1], n = src.length, head = new Int32Array(65536).fill(-1);
  let bits = 0, count = 0;
  const put = (v, k) => { bits |= v << count; count += k; while (count >= 8) { out.push(bits & 255); bits >>>= 8; count -= 8; } };
  const code = (v, k) => { let r = 0; for (let i = 0; i < k; i++) r |= (v >> i & 1) << k - 1 - i; put(r, k); };
  const sym = s => s < 144 ? code(48 + s, 8) : s < 256 ? code(400 + s - 144, 9) : s < 280 ? code(s - 256, 7) : code(192 + s - 280, 8);
  const LEN = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DIST = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
  put(1, 1); put(1, 2);
  for (let i = 0; i < n;) {
    let len = 0, at = -1;
    if (i + 4 <= n) {
      const h = (Math.imul(src[i] | src[i + 1] << 8 | src[i + 2] << 16 | src[i + 3] << 24, 0x9e3779b1) >>> 16);
      at = head[h]; head[h] = i;
      if (at >= 0 && i - at <= 32768) while (len < 258 && i + len < n && src[at + len] === src[i + len]) len++;
    }
    if (len < 4) { sym(src[i++]); continue; }
    let l = 28; while (LEN[l] > len) l--;
    sym(257 + l); put(len - LEN[l], LX[l]);
    const dist = i - at;
    let d = 29; while (DIST[d] > dist) d--;
    code(d, 5); put(dist - DIST[d], d < 4 ? 0 : (d >> 1) - 1);
    i += len;
  }
  sym(256);
  if (count) put(0, 8 - count);
  let a = 1, b = 0;
  for (let i = 0; i < n; i++) { a = (a + src[i]) % 65521; b = (b + a) % 65521; }
  out.push(b >> 8, b & 255, a >> 8, a & 255);
  return out;
}
const be32 = v => [v >>> 24, v >>> 16 & 255, v >>> 8 & 255, v & 255];
const toBytes = a => { const out = []; for (let i = 0; i < a.length; i += 4096) out.push(String.fromCharCode.apply(null, a.slice(i, i + 4096))); return out.join(""); };
function png(w, h, px) {
  const raw = new Uint8Array((w * 4 + 1) * h), b = new Uint8Array(px.buffer, px.byteOffset, w * h * 4);
  for (let y = 0; y < h; y++) raw.set(b.subarray(y * w * 4, (y + 1) * w * 4), y * (w * 4 + 1) + 1);
  const chunk = (name, data) => { const body = [...name].map(c => c.charCodeAt(0)).concat(data); return toBytes(be32(data.length)) + toBytes(body) + toBytes(be32(crc(body))); };
  return "\x89PNG\r\n\x1a\n" + chunk("IHDR", [...be32(w), ...be32(h), 8, 6, 0, 0, 0]) + chunk("IDAT", deflate(raw)) + chunk("IEND", []);
}
function gif(w, h, frames) { // frames: [{ px, ms }]
  const count = new Map();
  let holes = false;
  for (const f of frames) for (const p of f.px) { if (p >>> 24 < 128) holes = true; else count.set(p | 0xff000000, (count.get(p | 0xff000000) || 0) + 1); }
  const room = holes ? 255 : 256;
  let pal = [...count.keys()];
  if (pal.length > room) {
    // split the box with the longest side until there are enough boxes
    const ch = (c, k) => c >>> k * 8 & 255;
    const box = l => { let best = 0, side = -1; for (let k = 0; k < 3; k++) { let a = 255, b = 0; for (const c of l) { const v = ch(c, k); if (v < a) a = v; if (v > b) b = v; } if (b - a > side) { side = b - a; best = k; } } return { l, k: best, side: l.length > 1 ? side : -1 }; };
    const boxes = [box(pal)];
    while (boxes.length < room) {
      let j = 0;
      boxes.forEach((b, i) => { if (b.side > boxes[j].side) j = i; });
      const b = boxes[j];
      if (b.side <= 0) break;
      b.l.sort((x, y) => ch(x, b.k) - ch(y, b.k));
      boxes.splice(j, 1, box(b.l.slice(0, b.l.length >> 1)), box(b.l.slice(b.l.length >> 1)));
    }
    pal = boxes.map(({ l }) => { let n = 0, s = [0, 0, 0]; for (const c of l) { const m = count.get(c); n += m; for (let k = 0; k < 3; k++) s[k] += ch(c, k) * m; } return (255 << 24 | s[2] / n << 16 | s[1] / n << 8 | s[0] / n) >>> 0; });
  }
  const index = new Map(pal.map((c, i) => [c >>> 0, i]));
  const find = c => {
    let i = index.get(c);
    if (i !== undefined) return i;
    let best = Infinity;
    pal.forEach((q, j) => { const r = (q & 255) - (c & 255), g = (q >>> 8 & 255) - (c >>> 8 & 255), b = (q >>> 16 & 255) - (c >>> 16 & 255), d = r * r + g * g + b * b; if (d < best) { best = d; i = j; } });
    index.set(c, i);
    return i;
  };
  const le = v => [v & 255, v >> 8 & 255], parts = [toBytes([71, 73, 70, 56, 57, 97, ...le(w), ...le(h), 0xf7, 0, 0])], table = [];
  for (let i = 0; i < 256; i++) { const c = pal[i] || 0; table.push(c & 255, c >>> 8 & 255, c >>> 16 & 255); }
  parts.push(toBytes(table), "\x21\xff\x0bNETSCAPE2.0\x03\x01\0\0\0");
  for (const f of frames) {
    parts.push(toBytes([0x21, 0xf9, 4, holes ? 9 : 4, ...le(Math.round(f.ms / 10)), holes ? 255 : 0, 0, 0x2c, 0, 0, 0, 0, ...le(w), ...le(h), 0, 8]));
    const out = [];
    let bits = 0, n = 0, size = 9, next = 258, dict = new Map();
    const put = v => { bits |= v << n; n += size; while (n >= 8) { out.push(bits & 255); bits >>>= 8; n -= 8; } };
    put(256);
    let cur = -1;
    for (let i = 0; i < f.px.length; i++) {
      const p = f.px[i], c = p >>> 24 < 128 ? 255 : find((p | 0xff000000) >>> 0);
      if (cur < 0) { cur = c; continue; }
      const key = cur << 8 | c, hit = dict.get(key);
      if (hit !== undefined) { cur = hit; continue; }
      put(cur);
      if (next < 4096) { if (next === 1 << size) size++; dict.set(key, next++); } else { put(256); dict = new Map(); next = 258; size = 9; }
      cur = c;
    }
    put(cur); put(257);
    if (n) out.push(bits & 255);
    for (let i = 0; i < out.length; i += 255) { const s = out.slice(i, i + 255); parts.push(String.fromCharCode(s.length), toBytes(s)); }
    parts.push("\0");
  }
  return parts.join("") + ";";
}

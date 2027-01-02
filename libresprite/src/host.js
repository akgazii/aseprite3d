// ---------------------------------------------------------------- files: only the LibreSprite folder is open to scripts
const baseName = p => p.replace(/^.*[\\/]/, "");
const splitName = p => { const b = baseName(p), m = /^(.*)\.([^.]*)$/.exec(b); return m ? [m[1], m[2]] : [b, "txt"]; };
const safe = s => s.replace(/[^\w .()-]/g, "_") || "model";
const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function base64(s) {
  const out = [];
  for (let i = 0; i < s.length; i += 3) {
    const a = s.charCodeAt(i), b = s.charCodeAt(i + 1), c = s.charCodeAt(i + 2);
    out.push(B64[a >> 2], B64[(a & 3) << 4 | b >> 4], i + 1 < s.length ? B64[(b & 15) << 2 | c >> 6] : "=", i + 2 < s.length ? B64[c & 63] : "=");
  }
  return out.join("");
}
const files = {
  written: new Map(), // path -> bytes, so that what was written can be read again
  write(path, bytes) {
    this.written.set(path, bytes);
    if (path.startsWith(TEMP)) return path;
    const [name, ext] = splitName(path), key = safe(ext), dom = safe(name);
    storage.set(base64(bytes), key, dom);
    storage.decodeBase64(key, dom);
    const real = storage.save(key, dom);
    storage.unload(key, dom);
    if (!real) return undefined;
    host.lastFolder = utf8bytes(real.replace(/[\\/][^\\/]*$/, ""));
    return real;
  },
  read(path) {
    if (this.written.has(path)) return this.written.get(path);
    const [name, ext] = splitName(path), key = safe(ext), dom = safe(name);
    if (!storage.load(key, dom)) return undefined;
    const s = storage.get(key, dom);
    storage.unload(key, dom);
    return s === null || s === undefined ? undefined : utf8bytes(s);
  },
};
const TEMP = "\\temp\\";

$L.io = {
  open(path, mode) {
    if ((mode || "r").startsWith("r")) {
      const s = files.read(path);
      if (s === undefined) return multi([undefined, "no such file"]);
      let at = 0;
      return multi([{
        read(what) {
          if (typeof what === "number") { const r = s.substr(at, what); at += what; return r; }
          if (String(what).replace("*", "")[0] === "a") { const r = s.slice(at); at = s.length; return r; }
          if (at >= s.length) return undefined;
          let e = s.indexOf("\n", at);
          if (e < 0) e = s.length;
          const r = s.slice(at, e); at = e + 1;
          return r;
        },
        lines() { return () => { $r = undefined; return this.read("l"); }; },
        close() {},
      }]);
    }
    const out = [];
    return multi([{ write(...a) { for (const v of a) out.push($str(v)); return this; }, close() { files.write(path, out.join("")); } }]);
  },
  lines(path) { const f = this.open(path); if (!f) throw new Error("no such file"); return f.lines(); },
};

// ---------------------------------------------------------------- the sprite that is open in LibreSprite
// LibreSprite only gives scripts the active one, so there is never more than one here.
const u32 = d => new Uint32Array(d.buffer, d.byteOffset, d.byteLength >> 2);
const props = new Map(); // sprite name -> { model }

class Layer {
  constructor(spr, i) { this.sprite = spr; this.at = i; this.isGroup = false; this.opacity = 255; }
  get raw() { return app.activeSprite.layer(this.at); }
  get name() { return utf8bytes(this.raw.name); }
  set name(v) { this.raw.name = utf8text(v); }
  get isImage() { return this.raw.isImage; }
  get isEditable() { return this.raw.isEditable; }
  get isVisible() { return this.raw.isVisible; }
  cel(f) {
    const n = typeof f === "object" ? f.frameNumber : f, c = this.raw.cel(n - 1);
    return c && c.image ? new Cel(this, n) : undefined;
  }
}
class Cel {
  constructor(layer, frame) { this.layer = layer; this.frame = frame; this.opacity = 255; this.next = null; }
  get raw() { return this.layer.raw.cel(this.frame - 1); }
  get position() { const c = this.raw; return { x: c.x, y: c.y }; }
  set position(p) { if (this.next) { const full = new Img(this.layer.sprite.width, this.layer.sprite.height); full.drawImage(this.next, p); this.next = null; this.layer.sprite.write(this.layer.at, this.frame, full.px); } }
  get image() { const c = this.raw.image; return new Img(c.width, c.height, host.rgba(c)); }
  // always a picture of the whole sprite here
  set image(img) { this.next = img; this.layer.sprite.write(this.layer.at, this.frame, img.width === this.layer.sprite.width && img.height === this.layer.sprite.height ? img.px : this.whole(img)); }
  whole(img) { const full = new Img(this.layer.sprite.width, this.layer.sprite.height), c = this.raw; full.drawImage(img, c ? { x: c.x, y: c.y } : undefined); return full.px; }
}
class Sprite {
  constructor(key) { this.key = key; this.handlers = []; this.frameCount = 1; this.palette = null; this.area = null; const me = this;
    this.events = { on(_, fn) { me.handlers.push(fn); return fn; }, off(fn) { me.handlers = me.handlers.filter(f => f !== fn); } };
    this.countFrames();
  }
  get open() { const s = app.activeSprite; return !!s && s.filename === this.key; }
  get width() { return this.open ? app.activeSprite.width : undefined; }
  get height() { return this.open ? app.activeSprite.height : undefined; }
  get colorMode() { return 0; }
  get filename() { return utf8bytes(this.key); }
  get spec() { return { transparentColor: 0 }; }
  get layers() { const out = []; for (let i = 0; i < app.activeSprite.layerCount; i++) { const l = app.activeSprite.layer(i); if (l && l.isImage) out.push(new Layer(this, i)); } return list(out); }
  get frames() { const out = []; for (let i = 1; i <= this.frameCount; i++) out.push({ frameNumber: i, duration: 0.1 }); return list(out); }
  get palettes() { return list([new Palette(host.palette())]); }
  get selection() {
    if (this.area) return this.area;
    const b = app.activeSprite.selection && app.activeSprite.selection.bounds;
    return makeSelection(b && b.width > 0 ? { x: b.x, y: b.y, width: b.width, height: b.height } : undefined);
  }
  set selection(s) { this.area = s && s.temporary ? s : null; }
  countFrames() {
    const s = app.activeSprite;
    let n = 1;
    if (s) for (let i = 0; i < s.layerCount; i++) { const l = s.layer(i); if (!l || !l.isImage) continue; let left = l.celCount; for (let f = 0; left > 0 && f < 999; f++) if (l.cel(f)) { left--; n = Math.max(n, f + 1); } }
    this.frameCount = n;
  }
  properties() { let p = props.get(this.key); if (!p) props.set(this.key, p = new Props(this)); return p; }
  flat(frame) { // all visible layers of a frame as one picture
    const s = app.activeSprite, w = s.width, h = s.height, out = new Img(w, h);
    for (let i = 0; i < s.layerCount; i++) {
      const l = s.layer(i);
      if (!l || !l.isImage || !l.isVisible) continue;
      const c = l.cel(frame - 1), m = c && c.image;
      if (m) out.drawImage({ width: m.width, height: m.height, px: host.rgba(m) }, { x: c.x, y: c.y });
    }
    return out;
  }
  pixels(at, frame) { // one layer as a picture of the whole sprite
    const s = app.activeSprite, c = s.layer(at).cel(frame - 1), out = new Img(s.width, s.height);
    if (c && c.image) out.drawImage({ width: c.image.width, height: c.image.height, px: host.rgba(c.image) }, { x: c.x, y: c.y });
    return out.px;
  }
  write(at, frame, px) {
    history.cel(this, at, frame);
    this.put(at, frame, px);
  }
  put(at, frame, px) {
    const s = app.activeSprite, w = s.width, h = s.height;
    let c = s.layer(at).cel(frame - 1);
    if (!c || !c.image || c.x > 0 || c.y > 0 || c.x + c.image.width < w || c.y + c.image.height < h) {
      // LibreSprite can't make a picture bigger from a script, but this makes one of the whole sprite
      if (app.activeLayerNumber === at) { app.command.BackgroundFromLayer(); app.command.LayerFromBackground(); c = s.layer(at).cel(frame - 1); }
      if (!c || !c.image) { host.note = "Draw something on this layer first"; return; }
    }
    const m = c.image, iw = m.width, ih = m.height;
    let part = px;
    if (c.x || c.y || iw !== w || ih !== h) { const t = new Img(iw, ih); t.drawImage({ width: w, height: h, px }, { x: -c.x, y: -c.y }); part = t.px; }
    host.store(m, part);
    host.seen = null;
  }
  newCel(layer, frame, img, pos) {
    const n = typeof frame === "object" ? frame.frameNumber : frame, full = new Img(this.width, this.height);
    if (img) full.drawImage(img, pos);
    if (img || !layer.cel(n)) this.write(layer.at, n, full.px);
    return layer.cel(n) || { image: full };
  }
  newLayer() { history.close(); app.command.NewLayer({ ask: "false", name: "Layer" }); return new Layer(this, app.activeLayerNumber); }
  newEmptyFrame() { const n = this.frameCount; app.command.GotoLastFrame(); app.command.NewFrame({ content: "frame" }); this.frameCount = n + 1; }
  crop(x, y, w, h) {
    history.size(this);
    app.activeSprite.resize(w, h);
  }
  setPalette(p) {
    const t = app.activeSprite.palette;
    t.length = p.list.length;
    p.list.forEach((c, i) => t.set(i, c.red, c.green, c.blue, 255));
  }
  changed() { for (const f of this.handlers.slice()) f(); }
  close() {}
}
class Props {
  constructor(spr) { this.key = spr.key; this.name = safe(splitName(spr.key)[0]); this.text = files.read(this.name + ".a3d"); }
  get model() { return this.text; }
  set model(v) {
    v = v instanceof T ? v.$.slice(1).join("") : v;
    history.model(this);
    this.text = v;
    this.late = true;
  }
  flush() { if (this.late) { this.late = false; files.write(this.name + ".a3d", this.text || ""); files.written.clear(); } }
}
const makeSelection = r => ({ r, temporary: true, get isEmpty() { return !this.r; }, add(o) { this.r = o.r || o; }, deselect() { this.r = undefined; }, get bounds() { return this.r || Rectangle(0, 0, 0, 0); } });

class Palette {
  constructor(list) { this.list = list; }
  get $len() { return this.list.length; }
  getColor(i) { return this.list[i] || new Color(0, 0, 0, 255); }
  setColor(i, c) { this.list[i] = makeColor(c); }
}

// ---------------------------------------------------------------- undo
const history = {
  done: [], undone: [], now: null, depth: 0,
  entry() { if (!this.now) { this.now = { cels: new Map() }; } return this.now; },
  cel(spr, at, frame) { const e = this.entry(), k = at + ":" + frame; if (!e.cels.has(k)) e.cels.set(k, { at, frame, before: spr.pixels(at, frame) }); },
  model(p) { const e = this.entry(); if (!e.props) { e.props = p; e.text = p.text; } },
  size(s) { const e = this.entry(); if (!e.size) e.size = [s.width, s.height]; },
  // called when a change is complete
  close() {
    const e = this.now;
    if (!e || this.depth) return;
    this.now = null;
    const spr = host.sprite;
    e.size2 = [spr.width, spr.height];
    if (e.props) e.text2 = e.props.text;
    for (const c of e.cels.values()) c.after = spr.pixels(c.at, c.frame);
    if (!e.cels.size && !e.size && e.text === e.text2) return;
    this.done.push(e); this.undone = [];
    if (this.done.length > 60) this.done.shift();
    // tells LibreSprite that the file has changed
    app.activeSprite.resize(...e.size2);
    host.seen = null;
  },
  go(back) {
    this.close();
    const e = (back ? this.done : this.undone).pop(), spr = host.sprite;
    if (!e) return;
    (back ? this.undone : this.done).push(e);
    if (e.size) app.activeSprite.resize(...(back ? e.size : e.size2));
    for (const c of e.cels.values()) {
      let px = back ? c.before : c.after;
      const w = spr.width, h = spr.height;
      if (px.length !== w * h) { const from = e.size && back ? e.size : e.size2, t = new Img(w, h); t.drawImage({ width: from[0], height: from[1], px }); px = t.px; }
      spr.put(c.at, c.frame, px);
    }
    if (e.props && e.text !== e.text2) { e.props.text = back ? e.text : e.text2; e.props.late = true; }
    host.seen = null;
    spr.changed();
  },
  clear() { this.done = []; this.undone = []; this.now = null; },
};

// ---------------------------------------------------------------- paint tools
const paint = { id: "pencil", size: 1, fg: new Color(200, 60, 60, 255), bg: new Color(0, 0, 0, 255) };
const brush = { get size() { return paint.size; }, set size(v) { paint.size = Math.max(1, Math.min(64, Math.round(v))); } };
function useTool(t) {
  const spr = host.sprite, layer = t.layer || host.layer(), frame = t.frame ? t.frame.frameNumber : 1;
  if (!layer) throw new Error("no layer");
  if (!layer.isEditable) throw new Error("the layer is locked");
  const id = typeof t.tool === "string" ? t.tool : t.tool.id, w = spr.width, h = spr.height, px = spr.pixels(layer.at, frame);
  const a = spr.area && spr.area.r || spr.selection.r, x0 = a ? Math.max(0, a.x) : 0, y0 = a ? Math.max(0, a.y) : 0, x1 = a ? Math.min(w, a.x + a.width) : w, y1 = a ? Math.min(h, a.y + a.height) : h;
  const c = pixelOf(t.color), pts = t.points.$.slice(1);
  if (id === "paint_bucket") {
    const { x, y } = pts[0], from = px[y * w + x];
    if (x < x0 || y < y0 || x >= x1 || y >= y1) return;
    const todo = [y * w + x], seen = new Uint8Array(w * h);
    while (todo.length) {
      const i = todo.pop(), u = i % w, v = (i - u) / w;
      if (seen[i] || px[i] !== from && (px[i] >>> 24 || from >>> 24)) continue;
      seen[i] = 1; px[i] = over(px[i], c);
      if (u > x0) todo.push(i - 1); if (u < x1 - 1) todo.push(i + 1); if (v > y0) todo.push(i - w); if (v < y1 - 1) todo.push(i + w);
    }
  } else {
    const k = paint.size, o = k >> 1, hit = new Set(), p = pts[0], q = pts[pts.length - 1];
    const n = Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y));
    for (let i = 0; i <= n; i++) {
      const cx = n ? Math.round(p.x + (q.x - p.x) * i / n) : p.x, cy = n ? Math.round(p.y + (q.y - p.y) * i / n) : p.y;
      for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) {
        if (k > 2 && Math.hypot(u + 0.5 - k / 2, v + 0.5 - k / 2) > k / 2) continue;
        const x = cx - o + u, y = cy - o + v;
        if (x >= x0 && y >= y0 && x < x1 && y < y1) hit.add(y * w + x);
      }
    }
    for (const i of hit) px[i] = id === "eraser" ? 0 : over(px[i], c);
  }
  spr.write(layer.at, frame, px);
}

// ---------------------------------------------------------------- the connection to LibreSprite
// Scripts can't ask how big LibreSprite's window is. Its settings have the size of the last time,
// and the first click tells if that is still right: the dot is in the middle of everything.
const screenSize = { w: 0, h: 0, ui: 2 };
(() => {
  const ini = files.read("libresprite.ini") || "", get = k => { const m = new RegExp("^" + k + " *= *(\\d+)", "m").exec(ini); return m ? +m[1] : 0; };
  const scale = get("screen_scale") || 1;
  screenSize.w = Math.floor(get("Width") / scale); screenSize.h = Math.floor(get("Height") / scale); screenSize.ui = get("ui_scale") || 2;
})();
// what the window needs around the picture, and above it
const frameOf = () => ({ w: 12 * screenSize.ui, h: 50 * screenSize.ui, top: 39 * screenSize.ui / 2 });
// width, height, size of a pixel. 0: the whole window, 1: the same with small pixels, 2: a small window
function windowSize(n) {
  const { w, h } = screenSize, f = frameOf();
  if (n === 2 || w < 500 || h < 400) return [780, 520, 1];
  const room = [w - f.w, h - f.h], z = n === 1 ? 1 : Math.max(1, Math.floor(Math.min(room[0] / 700, room[1] / 400)));
  return [Math.floor(room[0] / z), Math.floor(room[1] / z), z];
}
const host = {
  sprite: null, note: null, seen: null, lastFolder: "", view: null, dlg: null, origin: null, dirty: true, size: 0,
  log(s) { if (globalThis.aseprite3dLog) globalThis.aseprite3dLog(s); else console.log("Aseprite3D: " + s); },
  layer() {
    const s = app.activeSprite, n = app.activeLayerNumber, l = s && s.layer(n);
    return l ? new Layer(this.sprite, n) : undefined;
  },
  // pixels of a LibreSprite picture as rgba, in every color mode
  rgba(m) {
    const d = m.getImageData(), n = m.width * m.height, mode = app.activeSprite.colorMode;
    if (mode === 0) return u32(d).slice(0, n);
    const out = new Uint32Array(n), stride = d.length / m.height;
    if (mode === 1) { for (let i = 0; i < n; i++) { const v = d[i * 2]; out[i] = (d[i * 2 + 1] << 24 | v << 16 | v << 8 | v) >>> 0; } return out; }
    const pal = this.palette();
    for (let y = 0; y < m.height; y++) for (let x = 0; x < m.width; x++) { const k = d[y * stride + x]; out[y * m.width + x] = k && pal[k] ? pal[k].rgbaPixel : 0; }
    return out;
  },
  store(m, px) {
    const mode = app.activeSprite.colorMode, w = m.width, h = m.height;
    if (mode === 0) { m.putImageData(new Uint8Array(px.buffer, px.byteOffset, px.byteLength)); return; }
    const d = m.getImageData(), stride = d.length / h;
    if (mode === 1) for (let i = 0; i < w * h; i++) { const p = px[i]; d[i * 2] = ((p & 255) * 54 + (p >>> 8 & 255) * 183 + (p >>> 16 & 255) * 19) >> 8; d[i * 2 + 1] = p >>> 24; }
    else {
      const pal = this.palette(), near = new Map();
      for (let i = 0; i < w * h; i++) {
        const p = px[i];
        let k = p >>> 24 < 128 ? 0 : near.get(p);
        if (k === undefined) {
          let best = Infinity;
          pal.forEach((c, j) => { const r = c.red - (p & 255), g = c.green - (p >>> 8 & 255), b = c.blue - (p >>> 16 & 255), e = r * r + g * g + b * b; if (j && e < best) { best = e; k = j; } });
          near.set(p, k);
        }
        d[Math.floor(i / w) * stride + i % w] = k;
      }
    }
    m.putImageData(d);
  },
  palette() {
    const p = app.activeSprite && app.activeSprite.palette, out = [];
    if (p) for (let i = 0; i < p.length; i++) out.push(fromPixel(p.get(i) >>> 0));
    return out;
  },
  paletteColor(i) { return this.palette()[i] || new Color(0, 0, 0, 0); },
  openPicture(path) {
    const real = files.written.has(path) ? files.write(baseName(path), files.written.get(path)) : utf8text(path);
    const doc = app.open(real);
    if (!doc) throw new Error("could not open it");
    const out = new Sprite(app.activeSprite.filename).flat(1);
    app.activeDocument.close();
    return out;
  },
  // a new sprite: an empty png, opened
  newSprite(w, h) {
    const real = files.write("example.png", png(w, h, new Uint32Array(w * h)));
    if (!real || !app.open(real)) throw new Error("could not make a sprite");
    this.follow();
    props.set(this.sprite.key, Object.assign(new Props(this.sprite), { text: undefined }));
    return this.sprite;
  },
  // notices that another sprite is open or that somebody drew on this one, true if so
  follow() {
    const s = app.activeSprite, key = s ? s.filename : null, old = this.sprite;
    if ((old ? old.key : null) !== key) {
      if (old && key && s && old.seenSize === s.width + "x" + s.height && !/[\\/]/.test(old.key) && /[\\/]/.test(key)) {
        // the same sprite, saved for the first time
        const from = props.get(old.key), to = new Sprite(key).properties();
        if (from && from.text && !to.text) { to.text = from.text; to.late = true; }
      }
      for (const p of props.values()) p.flush();
      history.clear();
      this.sprite = key ? new Sprite(key) : null;
      this.seen = null;
      return true;
    }
    return false;
  },
  look() {
    const s = app.activeSprite, spr = this.sprite;
    if (!s || !spr) return false;
    spr.seenSize = s.width + "x" + s.height;
    const f = app.activeFrameNumber, img = spr.flat(f + 1).px, tag = s.width + "," + s.height + "," + f + "," + app.activeLayerNumber, old = this.seen;
    this.seen = { tag, img };
    if (!old) return false;
    if (old.tag !== tag) { spr.countFrames(); return true; }
    for (let i = 0; i < img.length; i++) if (img[i] !== old.img[i]) return true;
    return false;
  },
};

const events = { list: [] };
const fire = name => { for (const e of events.list.slice()) if (e.name === name) e.fn(); };
const app_ = {
  get sprite() { return host.sprite || undefined; }, set sprite(v) {},
  get activeSprite() { return host.sprite || undefined; },
  get sprites() { return list(host.sprite ? [host.sprite] : []); },
  get layer() { return host.layer(); }, get activeLayer() { return host.layer(); },
  get frame() { return { frameNumber: app.activeFrameNumber + 1 }; }, get activeFrame() { return this.frame; },
  set frame(f) { const n = f.frameNumber - 1; for (let i = 0; app.activeFrameNumber !== n && i < 999; i++) app.activeFrameNumber < n ? app.command.GotoNextFrame() : app.command.GotoPreviousFrame(); },
  get fgColor() { return paint.fg; }, set fgColor(c) { paint.fg = makeColor(c); fire("fgcolorchange"); },
  get bgColor() { return paint.bg; }, set bgColor(c) { paint.bg = makeColor(c); fire("bgcolorchange"); },
  get tool() { return { id: paint.id }; }, set tool(t) { paint.id = typeof t === "string" ? t : t.id; }, get activeTool() { return this.tool; },
  useTool, preferences: { tool: () => ({ brush }) },
  get defaultPalette() { return new Palette(DEFAULT_PALETTE); },
  transaction(label, fn) {
    if (typeof label === "function") fn = label;
    history.depth++;
    try { fn(); } finally { if (--history.depth === 0) history.close(); }
  },
  events: { on(name, fn) { events.list.push({ name, fn }); return fn; }, off(fn) { events.list = events.list.filter(e => e.fn !== fn); } },
  fs: {
    pathSeparator: "\\", tempPath: TEMP, joinPath: (...a) => a.join("\\").replace(/\\+/g, "\\"), fileName: baseName, fileTitle: p => splitName(p)[0],
    filePath: p => p.replace(/[\\/]?[^\\/]*$/, ""), isFile: p => files.written.has(p) || /[\\/]/.test(p) || files.read(p) !== undefined,
  },
  pixelColor: { rgba: (r, g, b, a) => ((a === undefined ? 255 : a) << 24 | b << 16 | g << 8 | r) >>> 0, rgbaR: p => p & 255, rgbaG: p => p >>> 8 & 255, rgbaB: p => p >>> 16 & 255, rgbaA: p => p >>> 24 },
  theme: { color: themeColors }, window: { width: 1, height: 1 }, os: { linux: false }, refresh() {},
  alert(t) {
    if (typeof t === "string") t = { text: t };
    const d = new Form({ title: t.title || "Aseprite3D" });
    for (const s of t.text instanceof T ? t.text.$.slice(1) : [t.text]) d.label({ text: s });
    const names = t.buttons ? t.buttons.$.slice(1) : ["OK"];
    names.forEach((text, i) => d.button({ id: "b" + (i + 1), text, focus: i === 0 }));
    if (!t.buttons) { tasks.run(d.show()); return 1; }
    return (function* () { yield* d.show(); for (let i = 1; i <= names.length; i++) if (d.data["b" + i]) return i; return 0; })();
  },
};
const DEFAULT_PALETTE = "000000 222034 45283c 663931 8f563b df7126 d9a066 eec39a fbf236 99e550 6abe30 37946e 4b692f 524b24 323c39 3f3f74 306082 5b6ee1 639bff 5fcde4 cbdbfc ffffff 9badb7 847e87 696a6a 595652 76428a ac3232 d95763 d77bba 8f974a 8a6f30"
  .split(" ").map(h => new Color(parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4), 16), 255));

// pictures that only exist to be saved as a .gif
class Film {
  constructor(w, h) { this.width = w; this.height = h; this.shots = [new Uint32Array(w * h)]; this.times = [{}]; this.layers = list([{}]); }
  get frames() { return list(this.times.slice()); }
  newEmptyFrame() { this.shots.push(new Uint32Array(this.width * this.height)); this.times.push({}); }
  newCel(_, n, img) { this.shots[n - 1] = img.px; }
  saveCopyAs(path) { return !!files.write(path, gif(this.width, this.height, this.shots.map((px, i) => ({ px, ms: (this.times[i].duration || 0.1) * 1000 })))); }
  close() {}
}

class Timer {
  constructor(t) { this.interval = t.interval; this.ontick = t.ontick; this.id = null; }
  get isRunning() { return this.id !== null; }
  start() { if (this.id === null) this.id = setInterval(() => { if (this.id !== null) guard(this.ontick); }, Math.max(1, Math.round(this.interval * 1000))); }
  stop() { if (this.id !== null) clearInterval(this.id); this.id = null; }
}
function guard(fn, ...a) { try { const v = fn(...a); if (isGen(v)) tasks.run(v); } catch (e) { trace(e); } }

Object.assign($L, {
  app: app_, Color: makeColor, Point, Rectangle, Image, Timer: t => new Timer(t),
  Palette: n => new Palette(Array.from({ length: n }, () => new Color(0, 0, 0, 255))),
  Selection: r => makeSelection(r),
  Sprite(a, b, mode) {
    if (typeof a === "number") return mode === undefined ? host.newSprite(a, b) : new Film(a, b);
    const img = host.openPicture(a.fromFile);
    return { width: img.width, height: img.height, flat: () => img, close() {} };
  },
  Dialog: t => t.onclose ? new MainWindow(t) : new Form(t),
  ColorMode: { RGB: 0, GRAY: 1, INDEXED: 2 }, MouseButton: { NONE: 0, LEFT: 1, RIGHT: 2, MIDDLE: 4 },
});

// ---------------------------------------------------------------- small windows, drawn into the picture
const tasks = {
  // runs an action that stops at every window until it is closed
  run(gen) {
    const step = () => {
      let r;
      try { r = gen.next(); } catch (e) { trace(e); app_.alert(messageOf(e)); return; }
      if (!r.done) { r.value.after = step; forms.push(r.value); }
      host.dirty = true;
      if (main) main.repaint();
    };
    step();
  },
};
const forms = [];
const ROW = 17;
class Form {
  constructor(t) { this.title = typeof t === "string" ? t : t.title; this.items = []; this.data = new T(); this.focus = null; this.pos = null; this.fresh = false; this.drop = null; }
  add(kind, t) { const it = { kind, ...t }; it.id = t.id; this.items.push(it); return it; }
  label(t) { this.add("label", t); return this; }
  entry(t) { const it = this.add("entry", t); it.value = $str(t.text || ""); if (!this.focus) { this.focus = it; this.fresh = true; } return this; }
  number(t) { const it = this.add("number", t); it.value = $str(t.text || ""); return this; }
  file(t) {
    const it = this.add("file", t);
    it.value = t.save && t.filename ? baseName(t.filename) : "";
    if (!this.focus) this.focus = it;
    this.label({ text: t.save ? "It is saved in the LibreSprite folder" : "Put it in the LibreSprite folder, or write the whole path of a picture" });
    return this;
  }
  check(t) { this.add("check", t).value = t.selected === true; return this; }
  combobox(t) { const it = this.add("combobox", t); it.list = t.options.$.slice(1); it.value = t.option || it.list[0]; return this; }
  slider(t) { this.add("slider", t); return this; }
  button(t) { this.add("button", t); return this; }
  newrow() { return this; }
  sync() { for (const it of this.items) if (it.id && it.kind !== "button") this.data[it.id] = it.kind === "number" ? tonumber(it.value) || 0 : it.value; }
  *show() { this.sync(); yield this; }
  close(id) {
    this.sync();
    if (id) this.data[id] = true;
    const i = forms.indexOf(this);
    if (i >= 0) forms.splice(i, 1);
    const f = this.after;
    this.after = null;
    if (f) f();
  }
  press(it) { if (it.onclick) guard(it.onclick); this.close(it.id); }
  changed(it) { this.sync(); if (it.onchange) guard(it.onchange); host.dirty = true; }
  layout(W, H) {
    const rows = this.items.filter(i => i.kind !== "button"), buttons = this.items.filter(i => i.kind === "button");
    let lw = 0, cw = 120;
    for (const it of rows) {
      if (it.label) lw = Math.max(lw, textWidth(it.label) + 8);
      if (it.kind === "label" || it.kind === "check") cw = Math.max(cw, textWidth(it.text || "") + 16);
      if (it.kind === "file") cw = Math.max(cw, 200);
      if (it.list) for (const s of it.list) cw = Math.max(cw, textWidth(s) + 24);
    }
    let bw = 0;
    for (const b of buttons) bw += Math.max(50, textWidth(b.text) + 16) + 4;
    const w = Math.min(W - 8, Math.max(lw + cw + 16, bw + 16, textWidth(this.title) + 30)), h = 15 + 8 + rows.length * ROW + 8 + 18 + 6;
    if (!this.pos) this.pos = [Math.round((W - w) / 2), Math.round((H - h) / 2)];
    const x = Math.max(0, Math.min(W - w, this.pos[0])), y = Math.max(0, Math.min(H - h, this.pos[1]));
    this.r = { x, y, w, h };
    let cy = y + 15 + 8;
    for (const it of rows) { const wide = it.kind === "label" && !it.label; it.r = { x: wide ? x + 8 : x + 8 + lw, y: cy, w: wide ? w - 16 : w - 16 - lw, h: ROW - 3 }; cy += ROW; }
    let bx = x + w - 8 - bw + 4;
    for (const b of buttons) { const k = Math.max(50, textWidth(b.text) + 16); b.r = { x: bx, y: y + h - 24, w: k, h: 17 }; bx += k + 4; }
  }
  draw(gc, mouse) {
    this.layout(gc.width, gc.height);
    const { x, y, w, h } = this.r, text = themeColors.button_normal_text, white = themeColors.button_selected_text;
    gc.drawThemeRect("menu", { x, y, width: w, height: h });
    gc.box(x + 1, y + 1, w - 2, 13, 0xff4a4441);
    gc.color = text; gc.fillText(this.title, x + 6, y + 4);
    for (const it of this.items) {
      const r = it.r, rc = { x: r.x, y: r.y, width: r.w, height: r.h }, hot = mouse && inside(r, mouse);
      gc.color = text;
      if (it.label) gc.fillText(it.label, x + 8, r.y + 4);
      if (it.kind === "label") gc.fillText(it.text || "", r.x, r.y + 4);
      else if (it.kind === "button") {
        gc.drawThemeRect(hot ? "buttonset_item_pushed" : it.focus ? "buttonset_item_hot" : "buttonset_item_normal", rc);
        gc.color = hot || it.focus ? white : text; gc.fillText(it.text, r.x + Math.round((r.w - textWidth(it.text)) / 2), r.y + 5);
      } else if (it.kind === "check") {
        gc.box(r.x, r.y + 2, 10, 10, 0xff000000); gc.box(r.x + 1, r.y + 3, 8, 8, 0xff4a4441);
        if (it.value) gc.box(r.x + 3, r.y + 5, 4, 4, 0xffffffff);
        gc.fillText(it.text || "", r.x + 15, r.y + 4);
      } else if (it.kind === "slider") {
        gc.box(r.x, r.y, r.w, r.h, 0xff000000); gc.box(r.x + 1, r.y + 1, r.w - 2, r.h - 2, 0xff302b29);
        gc.box(r.x + 1, r.y + 1, Math.round((r.w - 2) * (it.value - it.min) / (it.max - it.min)), r.h - 2, 0xffb57347);
        const s = numStr(it.value); gc.color = white; gc.fillText(s, r.x + Math.round((r.w - textWidth(s)) / 2), r.y + 4);
      } else {
        const on = this.focus === it;
        gc.box(r.x, r.y, r.w, r.h, on ? 0xffb57347 : 0xff000000); gc.box(r.x + 1, r.y + 1, r.w - 2, r.h - 2, 0xff252120);
        gc.save(); gc.x0 = Math.max(gc.x0, r.x + 2); gc.x1 = Math.min(gc.x1, r.x + r.w - 2);
        const over = it.kind === "combobox" ? 0 : Math.max(0, textWidth(it.value) + 8 - r.w);
        if (on && this.fresh && it.value) gc.box(r.x + 3, r.y + 2, textWidth(it.value) + 1, r.h - 4, 0xffb57347);
        gc.color = white; gc.fillText(it.value, r.x + 4 - over, r.y + 4);
        if (on && !this.fresh && it.kind !== "combobox") gc.box(r.x + 4 - over + textWidth(it.value), r.y + 2, 1, r.h - 4, 0xffffffff);
        gc.restore();
        if (it.kind === "combobox") { gc.color = text; gc.beginPath(); gc.moveTo(r.x + r.w - 12, r.y + 5); gc.lineTo(r.x + r.w - 5, r.y + 5); gc.lineTo(r.x + r.w - 8.5, r.y + 9); gc.fill(); }
      }
    }
    if (this.drop) {
      const { it } = this.drop, n = it.list.length, r = { x: it.r.x, y: Math.max(0, Math.min(gc.height - n * 13 - 4, it.r.y + it.r.h)), w: it.r.w, h: n * 13 + 4 };
      this.drop.r = r;
      gc.drawThemeRect("menu", { x: r.x, y: r.y, width: r.w, height: r.h });
      it.list.forEach((s, i) => {
        const hot = mouse && inside({ x: r.x, y: r.y + 2 + i * 13, w: r.w, h: 13 }, mouse);
        if (hot) gc.box(r.x + 2, r.y + 2 + i * 13, r.w - 4, 13, 0xff4a4441);
        gc.color = hot ? white : text; gc.fillText(s, r.x + 6, r.y + 5 + i * 13);
      });
    }
  }
  slide(x) { const it = this.held, v = Math.round(it.min + (it.max - it.min) * Math.max(0, Math.min(1, (x - it.r.x - 1) / (it.r.w - 2)))); if (v !== it.value) { it.value = v; this.changed(it); } }
  down(x, y) {
    if (!this.r) return;
    if (this.drop) {
      const { it, r } = this.drop, i = Math.floor((y - r.y - 2) / 13);
      this.drop = null;
      if (inside(r, [x, y]) && it.list[i] !== undefined) { it.value = it.list[i]; this.changed(it); }
      return;
    }
    for (const it of this.items) {
      if (!inside(it.r, [x, y])) continue;
      if (it.kind === "button") return this.press(it);
      if (it.kind === "check") { it.value = !it.value; return this.changed(it); }
      if (it.kind === "slider") { this.held = it; return this.slide(x); }
      if (it.kind === "combobox") { this.drop = { it }; return; }
      if (it.kind !== "label") { this.focus = it; this.fresh = false; return; }
    }
    if (inside({ ...this.r, h: 15 }, [x, y])) this.moving = [x - this.r.x, y - this.r.y];
  }
  move(x, y) { if (this.held) this.slide(x); else if (this.moving) this.pos = [x - this.moving[0], y - this.moving[1]]; }
  up() { this.held = null; this.moving = null; }
  key(code, char, mods) {
    const it = this.focus;
    if (code === "Escape") return this.close();
    if (code === "Enter" || code === "NumpadEnter") { const b = this.items.find(i => i.kind === "button" && i.focus) || this.items.find(i => i.kind === "button"); return b ? this.press(b) : this.close(); }
    const texts = this.items.filter(i => i.kind === "entry" || i.kind === "number" || i.kind === "file");
    if (code === "Tab") { this.focus = texts[(texts.indexOf(it) + 1) % texts.length] || null; this.fresh = true; return; }
    if (!it) return;
    if (code === "Backspace" || code === "Delete") { it.value = this.fresh ? "" : utf8bytes([...utf8text(it.value)].slice(0, -1).join("")); this.fresh = false; return this.changed(it); }
    if (char >= 32 && char !== 127 && !(mods & 6)) {
      const c = String.fromCodePoint(char);
      if (it.kind === "number" && !/[\d.-]/.test(c)) return;
      it.value = (this.fresh ? "" : it.value) + utf8bytes(c); this.fresh = false; this.changed(it);
    }
  }
}
const inside = (r, [x, y]) => r && x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;

// ---------------------------------------------------------------- the window
let main = null;
class MainWindow {
  constructor(t) { this.title = t.title; this.onclose = t.onclose; this.toggles = 0; }
  canvas(t) { this.c = t; return this; }
  repaint() { host.dirty = true; }
  show() { main = this; this.open(); }
  open() {
    const [w, h, zoom] = windowSize(host.size);
    host.gc = new Canvas(w, h); host.zoom = zoom;
    host.origin = null;
    const d = app.createDialog();
    d.title = this.title;
    host.dlg = d;
    host.view = d.addImageView("view");
    d.addBreak();
    // LibreSprite gives the keys to what has the focus. Without a text field that is a button, and Space would press it.
    host.sink = d.addEntry("", "keys");
    d.addButton("Undo", "undo");
    d.addButton("Redo", "redo");
    d.addButton("Window Size", "size");
    d.addButton("Help", "help");
    host.gc.px.fill(0xff302c2c);
    this.show_(); // the window takes its size from this picture
    host.dirty = true;
  }
  // the editor turns fullscreen on and off with this, here it is the next size
  get bounds() { return Rectangle(0, 0, host.gc.width, host.gc.height); }
  set bounds(_) { if (this.toggles++) this.resize(); }
  resize() {
    host.size = (host.size + 1) % 3;
    if (windowSize(0)[2] === 1 && host.size === 1) host.size = 2; // the same as 0 then
    prefs.windowMode = host.size;
    this.reopen();
  }
  reopen() {
    const old = host.dlg;
    host.dlg = null; host.closing = 1;
    try { old.close(); } catch (e) {}
    this.open();
  }
  // the click on the dot
  calibrate(mx, my) {
    const gc = host.gc, z = host.zoom, f = frameOf(), W = screenSize.w, H = screenSize.h;
    const dw = gc.width * z + f.w, dh = gc.height * z + f.h, dx = (gc.width >> 1) * z, dy = ((gc.height >> 1) + 7) * z;
    mouse.held = 0; host.dirty = true;
    const x = Math.floor(W / 2) - Math.floor(dw / 2) + 11 * screenSize.ui / 2, y = Math.floor(H / 2) - Math.floor(dh / 2) + f.top;
    const near = 8 * z + 2;
    if (Math.abs(mx - dx - x) <= near && Math.abs(my - dy - y) <= near) { host.origin = [x, y]; return; } // exact, a click never is
    host.origin = [mx - dx, my - dy];
    const w = mx * 2, h = Math.round((my - dy - f.top + dh / 2) * 2);
    if (this.asked || w < 300 || h < 200) return;
    // the window has another size than last time
    this.asked = true; screenSize.w = w - 8; screenSize.h = h - 8;
    if (host.size !== 2) this.reopen();
  }
  show_() {
    const gc = host.gc, w = gc.width, h = gc.height, z = host.zoom;
    if (z === 1) { host.view.putImageData(gc.fb, w, h); return; }
    if (!gc.big) gc.big = new Uint32Array(w * z * h * z);
    const px = gc.px, big = gc.big, W = w * z;
    for (let y = 0; y < h; y++) {
      const to = y * z * W;
      // neighbours are often the same, a fill does a whole run
      for (let x = 0, i = y * w; x < w;) { const c = px[i + x]; let n = 1; while (x + n < w && px[i + x + n] === c) n++; big.fill(c, to + x * z, to + (x + n) * z); x += n; }
      for (let k = 1; k < z; k++) big.copyWithin(to + k * W, to, to + W);
    }
    host.view.putImageData(new Uint8Array(big.buffer), W, h * z);
  }
  paint() {
    const gc = host.gc, t = Date.now();
    gc.reset();
    this.c.onpaint({ context: gc });
    const all = forms.slice();
    for (const f of all) f.draw(gc, f === all[all.length - 1] ? host.mouse : null);
    if (!host.origin) {
      const x = gc.width >> 1, y = gc.height >> 1, s = "Click the white dot to start", w = textWidth(s);
      gc.reset();
      gc.box(x - (w >> 1) - 8, y - 24, w + 16, 46, 0xf0181414);
      gc.color = themeColors.button_selected_text; gc.fillText(s, x - (w >> 1), y - 17);
      for (let k = -6; k <= 6; k++) { const r = Math.round(Math.sqrt(42 - k * k)); gc.box(x - r, y + k + 7, r * 2 + 1, 1, 0xffffffff); }
    }
    this.show_();
    host.cost = Date.now() - t;
  }
  close() {
    if (main !== this) return;
    main = null;
    forms.length = 0;
    for (const p of props.values()) p.flush();
    guard(this.onclose);
    if (host.dlg) { const d = host.dlg; host.dlg = null; try { d.close(); } catch (e) {} }
  }
}

// ---------------------------------------------------------------- mouse and keys
const CODES = (() => {
  const c = {};
  for (let i = 0; i < 26; i++) c[1 + i] = "Key" + String.fromCharCode(65 + i);
  for (let i = 0; i < 10; i++) { c[27 + i] = "Digit" + i; c[37 + i] = "Numpad" + i; }
  for (let i = 0; i < 12; i++) c[47 + i] = "F" + (i + 1);
  return Object.assign(c, { 59: "Escape", 61: "Minus", 63: "Backspace", 64: "Tab", 67: "Enter", 73: "Period", 75: "Space", 76: "Insert", 77: "Delete", 78: "Home", 79: "End", 80: "PageUp", 81: "PageDown",
    82: "ArrowLeft", 83: "ArrowRight", 84: "ArrowUp", 85: "ArrowDown", 88: "NumpadSubtract", 90: "NumpadDecimal", 91: "NumpadEnter" });
})();
const mouse = { held: 0, drags: null, button: 0 };
const modsOf = m => ({ shiftKey: !!(m & 1), ctrlKey: !!(m & 2), altKey: !!(m & 4) });
function release(x, y, mods) {
  const b = mouse.held;
  mouse.held = 0;
  if (forms.length) forms[forms.length - 1].up(); else guard(main.c.onmouseup, { x, y, button: b, ...modsOf(mods) });
  history.close();
  host.dirty = true;
}
function onEvent(name, ...a) {
  if (!main) return;
  if (name === "_close") { if (host.closing) { host.closing--; return; } main.close(); return; }
  if (name === "undo_click" || name === "redo_click") { history.go(name === "undo_click"); host.dirty = true; return; }
  if (name === "size_click") { main.resize(); return; }
  if (name === "help_click") { app_.alert({ title: "Aseprite3D", text: list(["All the keys are in the View menu, under Keyboard Shortcuts.", "They work while the mouse is over this window.", "LibreSprite also hears them: Undo here with the button or with Z.", "The model is saved by itself next to libresprite, as <sprite name>.a3d"]) }); return; }
  const key = name === "KeyDown" || name === "KeyUp";
  if (!key && !name.startsWith("Mouse")) return;
  const gc = host.gc, mods = a[0];
  if (key) {
    const code = CODES[a[2]];
    if (!host.origin || !host.mouse || mouse.drags) return;
    if (name === "KeyUp") { if (main.c.onkeyup) guard(main.c.onkeyup, { code, key: "", ...modsOf(mods) }); return; }
    if (forms.length) { forms[forms.length - 1].key(code, a[1], mods); host.dirty = true; return; }
    if (code === "KeyZ" && !(mods & 4) || code === "KeyY" && mods & 2) { history.go(code === "KeyZ" && !(mods & 1)); host.dirty = true; return; }
    const char = a[1] > 32 && a[1] !== 127 ? utf8bytes(String.fromCodePoint(a[1])) : "";
    guard(main.c.onkeydown, { code: code || "", key: char, stopPropagation() {}, ...modsOf(mods) });
    return;
  }
  const mx = a[1], my = a[2], button = a[3], z = host.zoom;
  if (!host.origin) {
    // only a click on the dot counts, that tells where the picture is on the screen
    if (name === "MouseDown" && button === 1) main.calibrate(mx, my);
    return;
  }
  const x = Math.floor((mx - host.origin[0]) / z), y = Math.floor((my - host.origin[1]) / z), over = x >= 0 && y >= 0 && x < gc.width && y < gc.height;
  // the release itself often doesn't get here, a move without a button tells it
  if (name === "MouseDown" || name === "MouseMove" && !button) { mouse.drags = null; if (mouse.held) release(x, y, mods); }
  if (name === "MouseMove" && mouse.drags) { host.origin[0] += mx - mouse.drags[0]; host.origin[1] += my - mouse.drags[1]; mouse.drags = [mx, my]; return; }
  host.mouse = over ? [x, y] : null;
  const ev = { x, y, button: button || 0, ...modsOf(mods) }, form = forms[forms.length - 1];
  if (name === "MouseDown") {
    if (over) { mouse.held = button; if (form) form.down(x, y); else guard(main.c.onmousedown, ev); host.dirty = true; }
    else if (button === 1 && y < 0 && y > -40 && x >= 0 && x < gc.width) mouse.drags = [mx, my];
  } else if (name === "MouseMove") {
    if (form) { form.move(x, y); host.dirty = true; } else if (over || mouse.held) guard(main.c.onmousemove, ev);
  } else if (name === "MouseUp") {
    mouse.drags = null;
    if (mouse.held) release(x, y, mods);
  } else if (name === "MouseWheel" && over && !form) { guard(main.c.onwheel, { ...ev, deltaX: a[4], deltaY: a[5] }); host.dirty = true; }
}

// ---------------------------------------------------------------- start
const prefs = new T();
(() => { try { const t = files.read("aseprite3d.settings"); if (t) $set(prefs, JSON.parse(t)); } catch (e) {} })();
let savedPrefs = JSON.stringify({ ...prefs, $: undefined });
host.size = prefs.windowMode || 0;
const loops = [];
function stop() {
  loops.forEach(clearInterval);
  if (main) main.close();
}
function poll() {
  if (!main) { stop(); return; }
  setEventHandler(onEvent); // another script may have taken it
  if (host.sink && host.sink.value) host.sink.value = "";
  if (mouse.held) return;
  history.close();
  if (host.follow()) fire("sitechange");
  else if (host.look() && host.sprite) host.sprite.changed();
  for (const p of props.values()) p.flush();
  const now = JSON.stringify({ ...prefs, $: undefined });
  if (now !== savedPrefs) { savedPrefs = now; files.write("aseprite3d.settings", now); }
  if (host.note) { const s = host.note; host.note = null; app_.alert(s); }
}
function start() {
  if (globalThis.aseprite3d) globalThis.aseprite3d.close();
  host.follow();
  let command;
  const plugin = { path: "", preferences: prefs, newCommand(t) { command = t; } };
  $MODULES.plugin();
  $L.init(plugin);
  // without a sprite there is nowhere to show the message, so ask for one in an own small window
  if (!host.sprite) { const d = app.createDialog(); d.title = "Aseprite3D"; d.addLabel("Open or make a sprite first, it is the texture. Then run this again."); return; }
  command.onclick();
  setEventHandler(onEvent);
  loops.push(setInterval(() => { if (main && host.dirty && host.view) { host.dirty = false; try { main.paint(); } catch (e) { trace(e); } } }, 16), setInterval(poll, 200));
  globalThis.aseprite3d = { event: onEvent, close: stop, test: { host, forms, history, paint, prefs, props, app: app_, png, files, R: () => $R, get main() { return main; } } };
}

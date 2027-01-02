// Aseprite3D 1.8.0 for LibreSprite. Made by build.py from the Lua code of the Aseprite extension, don't edit this file.
// Letters from Fusion Pixel Font, Copyright (c) 2022 TakWolf, SIL Open Font License 1.1 (see OFL.txt).
(() => {
"use strict";
// ---------------------------------------------------------------- lua in javascript
// see lua2js.py for how tables, nil and several results look here
let $r;
function T(a) { this.$ = a || [undefined]; this.$m = undefined; }
T.prototype = Object.create(null);
const $set = (t, o) => { for (const k in o) t[k] = o[k]; return t; };
const $tab = (t, list) => { for (const [k, v] of list) $S_(t, k, v); return t; };
const $X = v => $r !== undefined ? $r : [v];
const $mod = (a, b) => { const m = a % b; return m !== 0 && (m < 0) !== (b < 0) ? m + b : m; };
function $G(t, k) {
  if (typeof k === "number") {
    const a = t.$;
    if (a !== undefined) { const v = a[k]; if (v !== undefined) return v; }
    return t.$m !== undefined ? t.$m.get(k) : undefined;
  }
  if (typeof k === "string") return t[k];
  if (k === undefined) return undefined;
  return t.$m !== undefined ? t.$m.get(k) : undefined;
}
function $S_(t, k, v) {
  if (typeof k === "string") { if (v === undefined && t instanceof T) delete t[k]; else t[k] = v; return; }
  if (k === undefined) throw new Error("index is nil");
  const a = t.$;
  if (typeof k === "number" && k >= 1 && k === Math.floor(k) && a !== undefined) {
    const n = a.length;
    if (k < n) { a[k] = v; return; }
    if (k === n || k <= 64) {
      if (v === undefined && !(t.$m && t.$m.has(k))) return;
      for (let i = n; i < k; i++) a.push(undefined);
      a.push(v);
      const m = t.$m;
      if (m !== undefined) {
        m.delete(k);
        for (let i = k + 1; m.has(i); i++) { a.push(m.get(i)); m.delete(i); }
      }
      return;
    }
  }
  if (v === undefined) { if (t.$m) t.$m.delete(k); } else (t.$m || (t.$m = new Map())).set(k, v);
}
function $N(t) {
  if (typeof t === "string") return t.length;
  const a = t.$;
  if (a === undefined) return t.$len;
  let n = a.length;
  while (n > 1 && a[n - 1] === undefined) n--;
  if (n !== a.length) a.length = n;
  return n - 1;
}
function $P(t, v) { const n = $N(t); if (v !== undefined) { if (t.$m === undefined) t.$.push(v); else $S_(t, n + 1, v); } }
function $K(t) {
  const out = [], a = t.$;
  if (a !== undefined) for (let i = 1; i < a.length; i++) if (a[i] !== undefined) out.push(i);
  for (const k in t) if (k !== "$" && k !== "$m" && t[k] !== undefined) out.push(k);
  if (t.$m !== undefined) for (const k of t.$m.keys()) out.push(k);
  return out;
}
const list = a => { a.unshift(undefined); return new T(a); };

class LuaError extends Error { constructor(v) { super(typeof v === "string" ? v : "error"); this.value = v; } }
const messageOf = e => e instanceof LuaError ? e.value : utf8bytes(String(e && e.message || e));
let lastTrace = "";
function trace(e) { lastTrace = String(e && e.message || e) + "\n" + String(e && e.stack || ""); host.log(lastTrace); }

// numbers as lua prints them
function fmtG(v, p) {
  if (!isFinite(v)) return v !== v ? "nan" : v > 0 ? "inf" : "-inf";
  if (v === 0) return "0";
  p = p || 1;
  const [m, x] = v.toExponential(p - 1).split("e"), e = +x;
  if (e < -4 || e >= p) return (m.includes(".") ? m.replace(/\.?0+$/, "") : m) + (e < 0 ? "e-" : "e+") + String(Math.abs(e)).padStart(2, "0");
  const s = v.toFixed(Math.max(0, p - 1 - e));
  return s.includes(".") ? s.replace(/\.?0+$/, "") : s;
}
const numStr = v => Number.isInteger(v) && Math.abs(v) < 1e15 ? String(v) : fmtG(v, 14);
function $str(v) {
  if (typeof v === "string") return v;
  if (typeof v === "number") return numStr(v);
  throw new Error("can't join a " + luaType(v) + " value");
}
function luaType(v) {
  const t = typeof v;
  return t === "undefined" ? "nil" : t === "string" || t === "number" || t === "boolean" ? t : t === "function" ? "function" : v instanceof T ? "table" : "userdata";
}
function tostring(v) {
  const t = typeof v;
  return t === "string" ? v : t === "number" ? numStr(v) : t === "undefined" ? "nil" : t === "boolean" ? String(v) : luaType(v) + ": " + (v.name || "?");
}

// lua strings are bytes
function utf8bytes(s) {
  let out = "";
  for (const ch of s) {
    const c = ch.codePointAt(0);
    out += c < 128 ? ch : c < 2048 ? String.fromCharCode(192 | c >> 6, 128 | c & 63) : c < 65536 ? String.fromCharCode(224 | c >> 12, 128 | c >> 6 & 63, 128 | c & 63)
      : String.fromCharCode(240 | c >> 18, 128 | c >> 12 & 63, 128 | c >> 6 & 63, 128 | c & 63);
  }
  return out;
}
function utf8text(b) {
  let out = "";
  for (let i = 0; i < b.length;) {
    const c = b.charCodeAt(i), n = c < 128 ? 1 : c < 224 ? 2 : c < 240 ? 3 : 4;
    let v = n === 1 ? c : c & (255 >> n + 1);
    for (let k = 1; k < n; k++) v = v << 6 | b.charCodeAt(i + k) & 63;
    out += String.fromCodePoint(v > 0x10ffff || v !== v ? 63 : v);
    i += n;
  }
  return out;
}

// ---------------------------------------------------------------- lua patterns
const isClass = (c, k) => {
  const l = k | 32;
  let r;
  switch (l) {
    case 97: r = c >= 65 && c <= 90 || c >= 97 && c <= 122; break;             // a
    case 100: r = c >= 48 && c <= 57; break;                                    // d
    case 108: r = c >= 97 && c <= 122; break;                                   // l
    case 117: r = c >= 65 && c <= 90; break;                                    // u
    case 115: r = c === 32 || c >= 9 && c <= 13; break;                         // s
    case 119: r = c >= 48 && c <= 57 || c >= 65 && c <= 90 || c >= 97 && c <= 122; break; // w
    case 120: r = c >= 48 && c <= 57 || c >= 65 && c <= 70 || c >= 97 && c <= 102; break; // x
    case 112: r = c > 32 && c < 127 && !isClass(c, 119); break;                 // p
    case 99: r = c < 32 || c === 127; break;                                    // c
    case 103: r = c > 32 && c < 127; break;                                     // g
    default: return k === c;
  }
  return k === l ? r : !r;
};
function matcher(s, p) {
  const caps = [];
  let level = 0;
  const classEnd = i => {
    const c = p.charCodeAt(i++);
    if (c === 37) return i + 1;
    if (c === 91) {
      if (p.charCodeAt(i) === 94) i++;
      do { if (i >= p.length) throw new Error("bad pattern"); if (p.charCodeAt(i++) === 37) i++; } while (p.charCodeAt(i) !== 93);
      return i + 1;
    }
    return i;
  };
  const inSet = (c, i, end) => {
    let neg = false;
    i++;
    if (p.charCodeAt(i) === 94) { neg = true; i++; }
    for (; i < end; i++) {
      const k = p.charCodeAt(i);
      if (k === 37) { if (isClass(c, p.charCodeAt(++i))) return !neg; }
      else if (p.charCodeAt(i + 1) === 45 && i + 2 < end) { if (k <= c && c <= p.charCodeAt(i + 2)) return !neg; i += 2; }
      else if (k === c) return !neg;
    }
    return neg;
  };
  const single = (i, j, e) => {
    if (i >= s.length) return false;
    const c = s.charCodeAt(i), k = p.charCodeAt(j);
    return k === 46 || (k === 37 ? isClass(c, p.charCodeAt(j + 1)) : k === 91 ? inSet(c, j, e - 1) : k === c);
  };
  const run = (i, j) => {
    for (;;) {
      if (j >= p.length) return i;
      const k = p.charCodeAt(j);
      if (k === 40) {
        const pos = p.charCodeAt(j + 1) === 41;
        caps[level] = [i, pos ? -2 : -1]; level++;
        const r = run(i, j + (pos ? 2 : 1));
        if (r < 0) level--;
        return r;
      }
      if (k === 41) {
        let l = level - 1;
        while (l >= 0 && caps[l][1] !== -1) l--;
        caps[l][1] = i - caps[l][0];
        const r = run(i, j + 1);
        if (r < 0) caps[l][1] = -1;
        return r;
      }
      if (k === 36 && j + 1 === p.length) return i === s.length ? i : -1;
      if (k === 37) {
        const n = p.charCodeAt(j + 1);
        if (n >= 49 && n <= 57) {
          const c = caps[n - 49], t = s.substr(c[0], c[1]);
          if (s.substr(i, t.length) !== t) return -1;
          i += t.length; j += 2; continue;
        }
        if (n === 102) {
          const e = classEnd(j + 2), a = i ? s.charCodeAt(i - 1) : 0, b = i < s.length ? s.charCodeAt(i) : 0;
          if (inSet(a, j + 2, e - 1) || !inSet(b, j + 2, e - 1)) return -1;
          j = e; continue;
        }
      }
      const e = classEnd(j), q = p.charCodeAt(e);
      if (q === 63) {
        if (single(i, j, e)) { const r = run(i + 1, e + 1); if (r >= 0) return r; }
        j = e + 1; continue;
      }
      if (q === 42 || q === 43) {
        let n = 0;
        while (single(i + n, j, e)) n++;
        for (const low = q === 43 ? 1 : 0; n >= low; n--) { const r = run(i + n, e + 1); if (r >= 0) return r; }
        return -1;
      }
      if (q === 45) {
        for (;;) { const r = run(i, e + 1); if (r >= 0) return r; if (single(i, j, e)) i++; else return -1; }
      }
      if (!single(i, j, e)) return -1;
      i++; j = e;
    }
  };
  const anchor = p.charCodeAt(0) === 94;
  const cap = (l, a, b) => l >= level ? s.slice(a, b) : caps[l][1] === -2 ? caps[l][0] + 1 : s.substr(caps[l][0], caps[l][1]);
  return {
    // the next match from i on: [from, to, captures] or null
    next(i) {
      for (; i <= s.length; i++) {
        level = 0;
        const e = run(i, anchor ? 1 : 0);
        if (e >= 0) { const c = []; for (let l = 0; l < level; l++) c.push(cap(l)); return [i, e, c]; }
        if (anchor) return null;
      }
      return null;
    },
    anchor,
  };
}
const startAt = (s, i) => i === undefined ? 0 : i > 0 ? i - 1 : i < 0 ? Math.max(0, s.length + i) : 0;
const multi = a => { $r = a; return a[0]; };
const num = v => typeof v === "number" ? v : tonumber(v);

const $S = {
  sub(s, i, j) {
    if (typeof s !== "string") return s.sub(i, j);
    const n = s.length;
    i = i < 0 ? Math.max(0, n + i) : i > 0 ? i - 1 : 0;
    j = j === undefined ? n : j < 0 ? n + j + 1 : j;
    return j > i ? s.slice(i, j) : "";
  },
  len: s => s.length, upper: s => s.replace(/[a-z]+/g, x => x.toUpperCase()), lower: s => s.replace(/[A-Z]+/g, x => x.toLowerCase()),
  rep: (s, n) => n > 0 ? s.repeat(n) : "",
  reverse: s => s.split("").reverse().join(""),
  byte(s, i, j) {
    i = i === undefined ? 1 : i < 0 ? s.length + i + 1 : i; j = j === undefined ? i : j < 0 ? s.length + j + 1 : j;
    const out = [];
    for (let k = Math.max(1, i); k <= Math.min(j, s.length); k++) out.push(s.charCodeAt(k - 1));
    return multi(out);
  },
  char: (...a) => String.fromCharCode(...a),
  find(s, p, i, plain) {
    const at = startAt(s, i);
    if (plain || !/[\^$*+?.()[\]%-]/.test(p)) {
      const k = s.indexOf(p, at);
      return k < 0 ? multi([undefined]) : multi([k + 1, k + p.length]);
    }
    const m = matcher(s, p).next(at);
    return m ? multi([m[0] + 1, m[1], ...m[2]]) : multi([undefined]);
  },
  match(s, p, i) {
    const m = matcher(s, p).next(startAt(s, i));
    return m ? multi(m[2].length ? m[2] : [s.slice(m[0], m[1])]) : multi([undefined]);
  },
  gmatch(s, p) {
    const m = matcher(s, p);
    let at = 0, last = -1;
    return () => {
      for (;;) {
        const r = at <= s.length ? m.next(at) : null;
        if (!r) return multi([undefined]);
        if (r[1] === last) { at = r[0] + 1; if (r[0] >= s.length) return multi([undefined]); last = -1; continue; }
        at = last = r[1];
        return multi(r[2].length ? r[2] : [s.slice(r[0], r[1])]);
      }
    };
  },
  gsub(s, p, by, max) {
    const m = matcher(s, p);
    let out = "", i = 0, n = 0;
    while (max === undefined || n < max) {
      const r = m.next(i);
      if (!r) break;
      n++;
      const whole = s.slice(r[0], r[1]), first = r[2].length ? r[2][0] : whole;
      let v;
      if (typeof by === "string" || typeof by === "number")
        v = String(by).replace(/%(.)/g, (_, c) => c === "0" ? whole : c >= "1" && c <= "9" ? $str(r[2].length ? r[2][c - 1] : whole) : c);
      else if (typeof by === "function") v = by(...(r[2].length ? r[2] : [whole]));
      else v = $G(by, first);
      out += s.slice(i, r[0]) + (v === undefined || v === false ? whole : $str(v));
      if (r[1] > r[0]) i = r[1]; else { out += s.charAt(r[0]); i = r[0] + 1; }
      if (i > s.length || m.anchor) break;
    }
    return multi([out + s.slice(i), n]);
  },
  format(f, ...a) {
    let k = 0;
    return f.replace(/%([-+ #0]*)(\d*)(?:\.(\d*))?([a-zA-Z%])/g, (all, flags, width, prec, c) => {
      if (c === "%") return "%";
      let v = a[k++], s;
      const p = prec === undefined ? undefined : +prec;
      switch (c) {
        case "d": case "i": v = num(v); if (!Number.isInteger(v)) throw new Error("number has no integer representation"); s = String(Math.abs(v)).padStart(p || 0, "0"); if (v < 0) s = "-" + s; break;
        case "u": s = String(num(v)); break;
        case "c": s = String.fromCharCode(v); break;
        case "x": s = (num(v) >>> 0).toString(16).padStart(p || 0, "0"); break;
        case "X": s = (num(v) >>> 0).toString(16).toUpperCase().padStart(p || 0, "0"); break;
        case "f": v = num(v); s = isFinite(v) ? v.toFixed(p === undefined ? 6 : p) : fmtG(v, 6); break;
        case "e": s = num(v).toExponential(p === undefined ? 6 : p).replace(/e([+-])(\d)$/, "e$10$2"); break;
        case "g": s = fmtG(num(v), p === undefined ? 6 : p || 1); break;
        case "s": s = tostring(v); if (p !== undefined) s = s.slice(0, p); break;
        case "q": s = typeof v === "string" ? '"' + v.replace(/["\\\n]/g, x => "\\" + x).replace(/\r/g, "\\13").replace(/\0/g, "\\0") + '"' : tostring(v); break;
        default: throw new Error("bad format " + all);
      }
      if (flags.includes("+") && "dfeg".includes(c) && v >= 0) s = "+" + s;
      const w = +width;
      if (s.length < w) s = flags.includes("-") ? s.padEnd(w) : flags.includes("0") && c !== "s" ? (/^[+-]/.test(s) ? s[0] + s.slice(1).padStart(w - 1, "0") : s.padStart(w, "0")) : s.padStart(w);
      return s;
    });
  },
};

const fbits = new DataView(new ArrayBuffer(8));
function* packItems(f) {
  let little = true;
  for (const m of f.matchAll(/([<>=!])|([a-zA-Z])(\d*)/g)) {
    if (m[1]) { little = m[1] !== ">"; continue; }
    yield [m[2], m[3] === "" ? undefined : +m[3], little];
  }
}
const SIZES = { b: 1, B: 1, h: 2, H: 2, i: 4, I: 4, l: 8, L: 8, j: 8, J: 8 };
function pack(f, ...a) {
  let out = "", k = 0;
  for (const [c, n, le] of packItems(f)) {
    if (c === "f") { fbits.setFloat32(0, a[k++], le); for (let i = 0; i < 4; i++) out += String.fromCharCode(fbits.getUint8(i)); }
    else if (c === "d") { fbits.setFloat64(0, a[k++], le); for (let i = 0; i < 8; i++) out += String.fromCharCode(fbits.getUint8(i)); }
    else if (c === "c") out += a[k++].padEnd(n, "\0");
    else if (c === "z") out += a[k++] + "\0";
    else if (c === "x") out += "\0";
    else if (c === "s") { const s = a[k++]; out += pack((le ? "<" : ">") + "I" + (n || 8), s.length) + s; }
    else {
      let v = a[k++], s = "";
      const len = n || SIZES[c];
      if (v < 0) v += Math.pow(2, 8 * len);
      for (let i = 0; i < len; i++) { s += String.fromCharCode(v % 256); v = Math.floor(v / 256); }
      out += le ? s : s.split("").reverse().join("");
    }
  }
  return out;
}
function unpack(f, s, at) {
  let i = at === undefined ? 0 : at - 1;
  const out = [];
  for (const [c, n, le] of packItems(f)) {
    const need = k => { if (i + k > s.length) throw new Error("data string too short"); };
    if (c === "f" || c === "d") {
      const len = c === "f" ? 4 : 8;
      need(len);
      for (let k = 0; k < len; k++) fbits.setUint8(k, s.charCodeAt(i + k));
      out.push(c === "f" ? fbits.getFloat32(0, le) : fbits.getFloat64(0, le)); i += len;
    } else if (c === "c") { need(n); out.push(s.substr(i, n)); i += n; }
    else if (c === "z") { const e = s.indexOf("\0", i); out.push(s.slice(i, e)); i = e + 1; }
    else if (c === "x") i++;
    else {
      const len = n || SIZES[c];
      need(len);
      let v = 0;
      for (let k = 0; k < len; k++) v = v * 256 + s.charCodeAt(le ? i + len - 1 - k : i + k);
      if (c >= "a" && v >= Math.pow(2, 8 * len - 1)) v -= Math.pow(2, 8 * len);
      out.push(v); i += len;
    }
  }
  out.push(i + 1);
  return multi(out);
}

function tonumber(v, base) {
  if (typeof v === "number") return v;
  if (typeof v !== "string") return undefined;
  const s = v.trim();
  if (base !== undefined) {
    const n = parseInt(s, base);
    return n !== n || !/^[0-9a-z]+$/i.test(s) || n.toString(base).length > s.length ? undefined : n;
  }
  if (!/^[+-]?(0[xX][0-9a-fA-F]+|(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?)$/.test(s)) return undefined;
  return /^[+-]?0[xX]/.test(s) ? (s[0] === "-" ? -parseInt(s.replace(/^-/, ""), 16) : parseInt(s, 16)) : +s;
}

// reads "return { ... }", the only lua code there is to run: saved models
function parseTable(s) {
  let i = s.indexOf("return");
  if (i < 0) return undefined;
  i += 6;
  const ws = () => { while (s.charCodeAt(i) <= 32) i++; };
  const str = () => {
    const q = s[i++];
    let out = "";
    for (;;) {
      const c = s[i++];
      if (c === undefined) throw new Error("open string");
      if (c === q) return out;
      if (c !== "\\") { out += c; continue; }
      const d = s[i++];
      if (d >= "0" && d <= "9") { const m = /^\d{1,3}/.exec(s.substr(i - 1, 3))[0]; out += String.fromCharCode(+m); i += m.length - 1; }
      else if (d === "x") { out += String.fromCharCode(parseInt(s.substr(i, 2), 16)); i += 2; }
      else out += { n: "\n", t: "\t", r: "\r", a: "\x07", b: "\b", f: "\f", v: "\v" }[d] || d;
    }
  };
  const value = () => {
    ws();
    const c = s[i];
    if (c === '"' || c === "'") return str();
    if (c === "{") {
      i++;
      const t = new T(), arr = t.$;
      for (;;) {
        ws();
        if (s[i] === "}") { i++; return t; }
        if (s[i] === "[") {
          i++;
          const k = value();
          ws(); i++; ws(); i++;
          $S_(t, k, value());
        } else {
          const m = /^([A-Za-z_]\w*)\s*=/.exec(s.substr(i, 40));
          if (m) { i += m[0].length; t[m[1]] = value(); } else arr.push(value());
        }
        ws();
        if (s[i] === "," || s[i] === ";") i++;
        else if (s[i] !== "}") throw new Error("bad table");
      }
    }
    let j = i;
    while (j < s.length && !/[,}\];\s]/.test(s[j])) j++;
    const w = s.slice(i, j);
    i = j;
    if (w === "true") return true;
    if (w === "false") return false;
    if (w === "nil") return undefined;
    if (w === "-nan" || w === "nan") return NaN;
    const n = w === "inf" ? Infinity : w === "-inf" ? -Infinity : +w;
    if (n !== n || w === "") throw new Error("bad value " + w);
    return n;
  };
  const v = value();
  return () => v;
}

const GEN = Object.getPrototypeOf(Object.getPrototypeOf((function* () {})()));
const isGen = v => typeof v === "object" && v !== null && GEN.isPrototypeOf(v);

const $L = {
  type: luaType, tostring, tonumber,
  next(t) {
    for (const k of $K(t)) return multi([k, $G(t, k)]);
    return multi([undefined]);
  },
  pcall(f, ...a) {
    $r = undefined;
    try {
      const v = f(...a), all = $r;
      // an action that waits for a window goes on by itself
      if (isGen(v)) { tasks.run(v); return multi([true]); }
      return multi(all ? [true, ...all] : [true, v]);
    } catch (e) { trace(e); return multi([false, messageOf(e)]); }
  },
  error(v) { throw new LuaError(v); },
  assert(v, m) { if (v === undefined || v === false) throw new LuaError(m || "assertion failed!"); return v; },
  select: (n, ...a) => n === "#" ? a.length : multi(a.slice(n - 1)),
  setmetatable(t, m) {
    const get = m.__index, set = m.__newindex;
    return new Proxy(t, {
      get(o, k) { const v = o[k]; return v !== undefined || typeof k !== "string" ? v : typeof get === "function" ? get(o, k) : get && get[k]; },
      set(o, k, v) { if (set && o[k] === undefined) set(o, k, v); else o[k] = v; return true; },
    });
  },
  load(s) { try { return multi([parseTable(s)]); } catch (e) { return multi([undefined, messageOf(e)]); } },
  dofile(path) {
    const name = /([^\\/]+)\.lua$/.exec(path)[1], m = $MODULES[name]();
    if (PATCH[name]) PATCH[name](m);
    return m;
  },
  print: (...a) => host.log(a.map(tostring).join("\t")),
  math: {
    huge: Infinity, pi: Math.PI, maxinteger: Number.MAX_SAFE_INTEGER,
    floor: Math.floor, ceil: Math.ceil, abs: Math.abs, min: Math.min, max: Math.max, sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp,
    asin: Math.asin, acos: Math.acos, atan: (y, x) => Math.atan2(y, x === undefined ? 1 : x), log: Math.log, rad: d => d * Math.PI / 180, deg: r => r * 180 / Math.PI,
    random: (a, b) => a === undefined ? Math.random() : b === undefined ? 1 + Math.floor(Math.random() * a) : a + Math.floor(Math.random() * (b - a + 1)),
    fmod: (a, b) => a % b, type: v => typeof v !== "number" ? undefined : Number.isInteger(v) ? "integer" : "float", tointeger: v => Number.isInteger(v) ? v : undefined,
    modf: v => multi([Math.trunc(v), v - Math.trunc(v)]),
  },
  string: Object.assign({ pack, unpack }, $S),
  table: {
    concat(t, sep, i, j) {
      const a = t.$, n = j === undefined ? $N(t) : j, out = [];
      for (let k = i || 1; k <= n; k++) out.push($str(a[k]));
      return out.join(sep || "");
    },
    insert(t, a, b) { if (b === undefined) $P(t, a); else { $N(t); t.$.splice(a, 0, b); } },
    remove(t, i) { const n = $N(t); if (n === 0) return undefined; return i === undefined ? t.$.pop() : i > n ? undefined : t.$.splice(i, 1)[0]; },
    sort(t, less) {
      $N(t);
      const a = t.$.slice(1);
      a.sort(less ? (x, y) => { const l = less(x, y); if (l !== undefined && l !== false) return -1; const g = less(y, x); return g !== undefined && g !== false ? 1 : 0; } : (x, y) => x < y ? -1 : x > y ? 1 : 0);
      for (let i = 0; i < a.length; i++) t.$[i + 1] = a[i];
    },
    move(a, f, e, t, b) { b = b || a; const vals = []; for (let i = f; i <= e; i++) vals.push($G(a, i)); vals.forEach((v, i) => $S_(b, t + i, v)); return b; },
    unpack(t, i, j) { const out = []; for (let k = i || 1, n = j === undefined ? $N(t) : j; k <= n; k++) out.push($G(t, k)); return multi(out); },
  },
  utf8: {
    char: (...c) => utf8bytes(String.fromCodePoint(...c)),
    len(s) { let n = 0; for (let i = 0; i < s.length; i++) if ((s.charCodeAt(i) & 192) !== 128) n++; return multi([n]); },
    offset(s, n) {
      if (n > 0) { let k = 0; for (let i = 0; i <= s.length; i++) if (i === s.length || (s.charCodeAt(i) & 192) !== 128) { if (++k === n) return i + 1; } return undefined; }
      let k = 0;
      for (let i = s.length - 1; i >= 0; i--) if ((s.charCodeAt(i) & 192) !== 128) { if (--k === n) return i + 1; }
      return undefined;
    },
  },
  os: { clock: () => Date.now() / 1000, time: () => Math.floor(Date.now() / 1000), remove: () => true },
};

const $FONT = " 5000000000000000000000000000000000000\n!4000000400400400400400000400000000000\n\"6000000500500000000000000000000000000\n#6000000500f80500500500f80500000000000\n$6000200700a80a00700280a80700200000000\n%8000000440a804801002402a0440000000000\n&7000000200500500640940880740000000000\n'4000000400400000000000000000000000000\n(6000100200200400400400200200100000000\n)6000400200200100100100200200400000000\n*6000000000000200a80700a80200000000000\n+6000000000000200200f80200200000000000\n,4000000000000000000000000400400800000\n-6000000000000000000f80000000000000000\n.4000000000000000000000000400000000000\n/5000100100200200400400400800800000000\n05000000600900b00d00900900600000000000\n15000000200600200200200200700000000000\n25000000600900100200400800f00000000000\n35000000600900100200100900600000000000\n45000000300500500900900f00100000000000\n55000000f00800800e00100100e00000000000\n65000000600900800e00900900600000000000\n75000000f00100100200200400400000000000\n85000000600900900600900900600000000000\n95000000600900900700100900600000000000\n:4000000000000400000000000400000000000\n;4000000000000400000000000400400800000\n<4000000000000200400800400200000000000\n=6000000000000000f80000f80000000000000\n>4000000000000800400200400800000000000\n?6000000700880080100200000200000000000\n@6000000700880980a80a80b80800700000000\nA6000000200200500500700880880000000000\nB6000000f00880880f00880880f00000000000\nC6000000700880800800800880700000000000\nD6000000f00880880880880880f00000000000\nE6000000f80800800f00800800f80000000000\nF6000000f80800800f00800800800000000000\nG6000000700880800800980880780000000000\nH6000000880880880f80880880880000000000\nI4000000e00400400400400400e00000000000\nJ5000000100100100100900900600000000000\nK6000000880900a00c00a00900880000000000\nL5000000800800800800800800f00000000000\nM8000000820c60c60aa0aa0920920000000000\nN6000000880c80c80a80980980880000000000\nO6000000700880880880880880700000000000\nP6000000f00880880f00800800800000000000\nQ6000000700880880880a80900680000000000\nR6000000f00880880f00900880880000000000\nS6000000700880800700080880700000000000\nT6000000f80200200200200200200000000000\nU6000000880880880880880880700000000000\nV6000000880880500500500200200000000000\nW8000000920920920aa0aa0440440000000000\nX6000000880880500200500880880000000000\nY6000000880880500500200200200000000000\nZ6000000f80080100200400800f80000000000\n[6000700400400400400400400400700000000\n\\5000800800400400200200200100100000000\n]6000700100100100100100100100700000000\n^4000000400a00000000000000000000000000\n_5000000000000000000000000000f00000000\n`5000000400200000000000000000000000000\na5000000000000600100700900700000000000\nb5000000800800e00900900900e00000000000\nc5000000000000600900800900600000000000\nd5000000100100700900900900700000000000\ne5000000000000600900f00800600000000000\nf5000000300400f00400400400400000000000\ng5000000000000700900900900700100600000\nh5000000800800e00900900900900000000000\ni4000000400000c00400400400e00000000000\nj4000000200000e00200200200200200c00000\nk5000000800800900a00c00a00900000000000\nl4000000c00400400400400400600000000000\nm6000000000000d00a80a80a80a80000000000\nn5000000000000e00900900900900000000000\no5000000000000600900900900600000000000\np5000000000000e00900900900e00800800000\nq5000000000000700900900900700100100000\nr4000000000000a00c00800800800000000000\ns5000000000000700800600100e00000000000\nt5000000400400f00400400400300000000000\nu5000000000000900900900900700000000000\nv6000000000000880880500500200000000000\nw6000000000000a80a80a80500500000000000\nx6000000000000880500200500880000000000\ny6000000000000880880500500200200c00000\nz5000000000000f00200400800f00000000000\n{7000180200200200400200200200180000000\n|4000400400400400400400400400400000000\n}7000600100100100080100100100600000000\n~6000000000000400a80100000000000000000\n\xa05000000000000000000000000000000000000\n¡4000000000000400000400400400400400000\n¢6000000000200700a80a00a80700200000000\n£6000000300480400f00400800f80000000000\n¤6000000000880700500700880000000000000\n¥6000000880880500f80200f80200000000000\n¦4000400400400400000400400400400000000\n§5000000600900800600900600100900600000\n¨6000000500000000000000000000000000000\n©a0003e04109c8a28a08a289c84103e0000000\nª5000000700900900700000000000000000000\n«7000000000000240480900480240000000000\n¬6000000000000f80080080000000000000000\n®a0003c0420b90a50b90a504203c0000000000\n¯5000000f00000000000000000000000000000\n°4000400a00400000000000000000000000000\n±6000000000000200200f80200f80000000000\n²4000c00200400800e00000000000000000000\n³4000c00200400200c00000000000000000000\n´5000000200400000000000000000000000000\nµ5000000000000900900900b00d00800800000\n¶6000000380680e80e80680280280280280000\n·4000000000000000400000000000000000000\n¸5000000000000000000000000200100600000\n¹4000400c00400400e00000000000000000000\nº5000000600900900600000000000000000000\n»7000000000000900480240480900000000000\n¼a000408c10420440e98128228438808000000\n½a000408c10420440eb0108210420838000000\n¾a000c08210420240c98128228438808000000\n¿6000000000000200000200400800880700000\nÀ6200000200200500500700880880000000000\nÁ6200000200200500500700880880000000000\nÂ6500000200200500500700880880000000000\nÃ6900000200200500500700880880000000000\nÄ6500000200200500500700880880000000000\nÅ6200000200200500500700880880000000000\nÆ80000003e03005005c07009009e0000000000\nÇ6000000700880800800800880700200100600\nÈ6200000f80800800f00800800f80000000000\nÉ6200000f80800800f00800800f80000000000\nÊ6500000f80800800f00800800f80000000000\nË6500000f80800800f00800800f80000000000\nÌ4400000e00400400400400400e00000000000\nÍ4400000e00400400400400400e00000000000\nÎ4a00000e00400400400400400e00000000000\nÏ4a00000e00400400400400400e00000000000\nÐ7000000780440440f40440440780000000000\nÑ6900000880c80c80a80980980880000000000\nÒ6200000700880880880880880700000000000\nÓ6200000700880880880880880700000000000\nÔ6500000700880880880880880700000000000\nÕ6900000700880880880880880700000000000\nÖ6500000700880880880880880700000000000\n×6000000000000880500200500880000000000\nØ6000000680900a80a80a80480b00000000000\nÙ6200000880880880880880880700000000000\nÚ6200000880880880880880880700000000000\nÛ6500000880880880880880880700000000000\nÜ6500000880880880880880880700000000000\nÝ6200000880880500500200200200000000000\nÞ6000000800f00880880880f00800000000000\nß5000000600900900a00900900a00000000000\nà5000400200000600100700900700000000000\ná5000200400000600100700900700000000000\nâ5000200500000600100700900700000000000\nã5000680900000600100700900700000000000\nä5000000500000600100700900700000000000\nå5200500200000600100700900700000000000\næ80000000000006c01207e09006c0000000000\nç5000000000000600900800900600200100600\nè5000400200000600900f00800600000000000\né5000200400000600900f00800600000000000\nê5000200500000600900f00800600000000000\në5000000500000600900f00800600000000000\nì4000800400000c00400400400e00000000000\ní4000200400000c00400400400e00000000000\nî4000400a00000c00400400400e00000000000\nï4000000a00000c00400400400e00000000000\nð5000400300e00100700900900600000000000\nñ5000680900000e00900900900900000000000\nò5000400200000600900900900600000000000\nó5000200400000600900900900600000000000\nô5000200500000600900900900600000000000\nõ5000680900000600900900900600000000000\nö5000000500000600900900900600000000000\n÷6000000000000200000f80000200000000000\nø5000000000100600900f00900600800000000\nù5000400200000900900900900700000000000\nú5000200400000900900900900700000000000\nû5000200500000900900900900700000000000\nü5000000500000900900900900700000000000\ný6000100200000880880500500200200c00000\nþ5000000800800e00900900900e00800800000\nÿ6000000500000880880500500200200c00000\nĀ6700000200200500500700880880000000000\nā5000000700000600100700900700000000000\nĂ6700000200200500500700880880000000000\nă5000900600000600100700900700000000000\nĄ6000000200200500500700880880100080000\ną5000000000000600100700900700200400300\nĆ6200000700880800800800880700000000000\nć5000200400000600900800900600000000000\nĈ6500000700880800800800880700000000000\nĉ5000200500000600900800900600000000000\nĊ6200000700880800800800880700000000000\nċ5000000200000600900800900600000000000\nČ6200000700880800800800880700000000000\nč5000500200000600900800900600000000000\nĎ6200000f00880880880880880f00000000000\nď7000000140140700900900900700000000000\nĐ7000000780440440f40440440780000000000\nđ6000000100380100700900900700000000000\nĒ6700000f80800800f00800800f80000000000\nē5000000700000600900f00800600000000000\nĔ6700000f80800800f00800800f80000000000\nĕ5000900600000600900f00800600000000000\nĖ6200000f80800800f00800800f80000000000\nė5000000200000600900f00800600000000000\nĘ6000000f80800800f00800800f80100200180\nę5000000000000600900f00800700200400300\nĚ6200000f80800800f00800800f80000000000\ně5000500200000600900f00800600000000000\nĜ6500000700880800800980880780000000000\nĝ5000200500000700900900900700100600000\nĞ6700000700880800800980880780000000000\nğ5000900600000700900900900700100600000\nĠ6200000700880800800980880780000000000\nġ5000000200000700900900900700100600000\nĢ6000000700880800800980880780000200400\nģ5000200400000700900900900700100600000\nĤ6500000880880880f80880880880000000000\nĥ5500000800800e00900900900900000000000\nĦ8000000440fe04407c0440440440000000000\nħ6000000400f00400700480480480000000000\nĨ4a00000e00400400400400400e00000000000\nĩ4000500a00000c00400400400e00000000000\nĪ4e00000e00400400400400400e00000000000\nī4000000e00000c00400400400e00000000000\nĬ4600000e00400400400400400e00000000000\nĭ4000900600000c00400400400e00000000000\nĮ4000000e00400400400400400e00400800600\nį4000000400000c00400400400e00400800600\nİ4400000e00400400400400400e00000000000\nı4000000000000c00400400400e00000000000\nĲ9000000e10410410410490490e60000000000\nĳ7000000440000dc0440440440e40040180000\nĴ5500000100100100100900900600000000000\nĵ4000400a00000e00200200200200200c00000\nĶ6000000880900a00c00a00900880000200400\nķ5000000800800900a00c00a00900000200400\nĸ5000000000000900a00c00a00900000000000\nĹ5800000800800800800800800f00000000000\nĺ4400000c00400400400400400600000000000\nĻ5000000800800800800800800f00000200400\nļ4000000c00400400400400400600000400800\nĽ5000000a00a00800800800800f00000000000\nľ5000000d00500400400400400600000000000\nĿ5000000800800800a00800800f00000000000\nŀ5000000c00400400500400400600000000000\nŁ6000000400500600400c00400780000000000\nł4000000c00400600400c00400600000000000\nŃ6200000880c80c80a80980980880000000000\nń5000200400000e00900900900900000000000\nŅ6000000880c80c80a80980980880000200400\nņ5000000000000e00900900900900000200400\nŇ6200000880c80c80a80980980880000000000\nň5000500200000e00900900900900000000000\nŉ5000400800000e00900900900900000000000\nŊ6000000880c80c80a80980980880080300000\nŋ5000000000000e00900900900900100600000\nŌ6700000700880880880880880700000000000\nō5000000700000600900900900600000000000\nŎ6700000700880880880880880700000000000\nŏ5000900600000600900900900600000000000\nŐ6500000700880880880880880700000000000\nő5000500a00000600900900900600000000000\nŒ80000007e09009009c09009007e0000000000\nœ80000000000006c09209e09006c0000000000\nŔ6200000f00880880f00900880880000000000\nŕ4000200400000a00c00800800800000000000\nŖ6000000f00880880f00900880880000200400\nŗ4000000000000a00c00800800800000200400\nŘ6200000f00880880f00900880880000000000\nř4000a00400000a00c00800800800000000000\nŚ6200000700880800700080880700000000000\nś5000200400000700800600100e00000000000\nŜ6500000700880800700080880700000000000\nŝ5000200500000700800600100e00000000000\nŞ6000000700880800700080880700200100600\nş5000000000000700800600100e00400200c00\nŠ6200000700880800700080880700000000000\nš5000500200000700800600100e00000000000\nŢ6000000f80200200200200200200100600000\nţ5000000400400f00400400400300200100600\nŤ6200000f80200200200200200200000000000\nť5000100500400f00400400400300000000000\nŦ6000000f80200200700200200200000000000\nŧ5000000400400f00400f00400300000000000\nŨ6900000880880880880880880700000000000\nũ5000680900000900900900900700000000000\nŪ6700000880880880880880880700000000000\nū5000000700000900900900900700000000000\nŬ6700000880880880880880880700000000000\nŭ5000900600000900900900900700000000000\nŮ6200000880880880880880880700000000000\nů5200500200000900900900900700000000000\nŰ6500000880880880880880880700000000000\nű5000500a00000900900900900700000000000\nŲ6000000880880880880880880700200400300\nų5000000000000900900900900700200400300\nŴ8280000920920920aa0aa0440440000000000\nŵ6000200500000a80a80a80500500000000000\nŶ6500000880880500500200200200000000000\nŷ6000200500000880880500500200200c00000\nŸ6500000880880500500200200200000000000\nŹ6200000f80080100200400800f80000000000\nź5000200400000f00200400800f00000000000\nŻ6200000f80080100200400800f80000000000\nż5000000200000f00200400800f00000000000\nŽ6200000f80080100200400800f80000000000\nž5000500200000f00200400800f00000000000\nſ5000000300400c00400400400400000000000\n–5000000000000000f00000000000000000000\n—a000000000000000ff8000000000000000000\n‘5000000200400400000000000000000000000\n’5000000200200400000000000000000000000\n“7000000280500500000000000000000000000\n”7000000280280500000000000000000000000\n•a0000000000c01e01e00c0000000000000000\n…8000000000000000000000000540000000000\n←a000000000200400ff8400200000000000000\n↑a0000801c02a0080080080080080080000000\n→a000000000020010ff8010020000000000000\n↓a0000800800800800800802a01c0080000000\nР6000000000f00880880f00800800800000000\nи5000000000000000900b00d00900900000000\nй5000000900600000900b00d00900900000000\nк5000000000000000900a00c00a00900000000\nс5000000000000000600900800900600000000\nу6000000000000000880880500500200200c00\n中a000000080080ff8888888ff8080080080000\n文a000000080080ff8220220140080140e38000\n日a0000007f04104104107f04104104107f0000\n本a000000080080ff81c02a02a0490be8080000\n語a0000006f8020ef0050ef8000ef8a88ef8000\n국a0000007f0010010010ff80807f0010010000\n어a0000007108908908f0890890890710010000\n한a000000210fd07188907100104004007f0000\nЁ6000500000f80800800f00800800f80000000\nЄ6000000000700880800e00800880700000000\nІ4000000000e00400400400400400e00000000\nЇ4000a00000e00400400400400400e00000000\nА6000000000200200500500700880880000000\nБ6000000000f00800800f00880880f00000000\nВ6000000000f00880880f00880880f00000000\nГ5000000000f00800800800800800800000000\nД7000000000780480480480880880fc0840840\nЕ6000000000f80800800f00800800f80000000\nЖ8000000000920540540380540920920000000\nЗ6000000000700880080300080880700000000\nИ6000000000880980980a80c80c80880000000\nЙ6880700000880980980a80c80c80880000000\nК6000000000880900a00c00a00900880000000\nЛ6000000000780480480480480480880000000\nМ8000000000820c60c60aa0aa0920920000000\nН6000000000880880880f80880880880000000\nО6000000000700880880880880880700000000\nП6000000000f80880880880880880880000000\nС6000000000700880800800800880700000000\nТ6000000000f80200200200200200200000000\nУ6000000000880880500500200200c00000000\nФ80000000001007c09209209207c0100000000\nХ6000000000880880500200500880880000000\nЦ7000000000880880880880880880fc0040040\nЧ6000000000880880980680080080080000000\nШ8000000000920920920920920920fe0000000\nЩ9000000000920920920920920920ff0010010\nЪ7000000000c00400400780440440780000000\nЫ8000000000820820820f208a08a0f20000000\nЬ6000000000800800800f00880880f00000000\nЭ6000000000700880080380080880700000000\nЮ80000000009c0a20a20e20a20a209c0000000\nЯ6000000000780880880780480880880000000\nа5000000000000000600100700900700000000\nб5000000000100600800e00900900600000000\nв5000000000000000e00900e00900e00000000\nг4000000000000000e00800800800800000000\nд6000000000000000700500500900f80880880\nе5000000000000000600900f00800600000000\nж6000000000000000a80a80700a80a80000000\nз5000000000000000e00100600100e00000000\nл6000000000000000780480480480880000000\nм6000000000000000880d80d80a80a80000000\nн5000000000000000900900f00900900000000\nо5000000000000000600900900900600000000\nп5000000000000000f00900900900900000000\nр5000000000000000e00900900900e00800800\nт6000000000000000f80200200200200000000\nф6000000000200200700a80a80a80700200200\nх6000000000000000880500200500880000000\nц6000000000000000900900900900f80080080\nч5000000000000000900900700100100000000\nш6000000000000000a80a80a80a80f80000000\nщ7000000000000000a80a80a80a80fc0040040\nъ6000000000000000c00400700480700000000\nы7000000000000000840840e40940e40000000\nь5000000000000000800800e00900e00000000\nэ5000000000000000e00100700100e00000000\nю7000000000000000980a40e40a40980000000\nя5000000000000000700900700500900000000\nё5000000000500000600900f00800600000000\nє5000000000000000700800e00800700000000\nі4000000000400000c00400400400e00000000\nї4000000000a00000c00400400400e00000000\nҐ5000100100f00800800800800800800000000\nґ4000000000200200e00800800800800000000\n№a000000000880c80a90aa8a909808b8000000\n。a000000000000000000000600900900600000\n一a000000000000000000ff8000000000000000\n三a0000007f00000000003e0000000000ff8000\n上a0000000800800800f0080080080080ff8000\n下a000000ff80800800c00a0090080080080000\n不a000000ff80400801a0290c88080080080000\n两a000000ff8240ff8a48a48aa8d18808818000\n个a000000080140220c98080080080080080000\n为a000000900500ff8108148228228408830000\n之a000000100080ff00200400801006009f8000\n了a0000007f80080100600400400400401c0000\n于a0000007f0080080080ff8080080080380000\n交a000000080ff8220410a28140080360c18000\n从a000000220220220220220550550550888000\n他a0000002202a04b8ce85a84a04804884f8000\n件a0000002a02a04f8d204205f8420420420000\n任a0000002182e0420c205f84204204204f8000\n会a000000080140220dd80007f01002207d0000\n伸a0000002203f8528df85285285f8420420000\n但a0000002f8288488cf84884884f84005f8000\n位a0000002402205f8c004904904904205f8000\n低a0000002182e0520d205f8520528598548000\n住a0000002402205f8c204204f84204205f8000\n体a0000002402405f8c404e05506485f0440000\n何a0000002f82105d0d505505505d0410430000\n作a0000002802f8540d78440440478440440000\n使a0000002203f8420df85285f84a0460598000\n例a0000007c85289a8aa8aa8da88a8908e18000\n侧a0000003e8528d285285685684484a8528000\n保a0000002f8288488cf84205f84704a8520000\n修a000000240278488d505605985605184e0000\n倒a0000007e84a8528fe8928be8928908fd8000\n做a0000002a02b87c8ca85e85505505e8448000\n停a0000002203f8490c905f85084f0420460000\n像a0000002f03105f8d485f84a85704a8568000\n元a0000007f0000000ff8240240248448878000\n充a000000080ff81202107e8140148248c78000\n先a0000004807f0480880ff8140140248c78000\n光a0000000804902a0080ff8140140248c78000\n入a000000200100080080140140220410808000\n全a0000001c0220410be80807f0080080ff8000\n共a000000220220ff8220220ff8000220c18000\n关a0000004102207f0080080ff8140220c18000\n其a000000220ff82203e0220ff8000220c18000\n具a0000007f04107f04107f0410ff8220c18000\n内a000000080080ff8888948a28808808818000\n再a000000ff80807f04907f0490ff8410430000\n写a000000ff8a083f02003f0010fd00100e0000\n出a0000000804904907f0080888888888ff8000\n击a0000000800807f0080ff80804904907f0000\n分a0000002f0210410408bf8910110210260000\n切a0000005f8448548648c48488488710060000\n列a000000fc82283a84a8aa8128128208c18000\n则a000000f888a8aa8aa8aa8aa8228508898000\n创a0000003084a88687a84a84a85884487d8000\n删a000000ee8aa8aa8aa8ff8aa8aa8aa8aa8000\n到a000000f882284a8fa8228fa8228388c18000\n制a000000a08fa8a28fa8228fa8aa8b88218000\n前a000000240ff8000f48948f48948f08918000\n剪a000000220ff8948f48918000ff8108e30000\n副a000000fc80287a84a8fe8a48fc8a48fd8000\n割a000000108fe89287e8128fe84484487d8000\n加a000000200238fa84a84a84a88a88a8338000\n动a0000007a0020078fa8428528948e880b0000\n化a000000280288490ca04c04804884884f8000\n半a0000004902a00807f0080080ff8080080000\n单a0000002207f04907f04907f0080ff8080000\n压a0000007f84004404405f88408500483f8000\n原a0000007f84405f05105f05105f0550ac8000\n参a0000002207f0080ff8220cd0308060780000\n及a0000007f01101203f8208490460190608000\n双a000000f78148948948948550220550888000\n反a0000007f84004007f05105108a08e0318000\n取a000000fb84a87a84a87a8490490fa80c8000\n另a0000007f04104107f0080ff8108208c30000\n只a0000007f04104104107f0000220410808000\n叫a000000010e90a90a90a90a98af0f90010000\n可a000000ff8010790490490490790010070000\n右a000000080ff81001003f0610a102103f0000\n合a0000001c0220410be80007f04104107f0000\n同a000000ff8808be8808be8a28be8808818000\n名a0000001003f06109200c03f8d081081f8000\n后a0000000707804007f84005f85085089f8000\n吸a0000001f0e90aa0af8a88b48a30e50188000\n命a0000001c0220dd8000f78948948f58040000\n和a000000180e78248fc82487486c8a78200000\n器a0000007705507700a0ff8220f78550770000\n图a000000ff8908be8d289c8aa8d18888ff8000\n圆a000000ff89c8948be8a28aa8888b68ff8000\n在a000000100ff8200240440df04404405f8000\n地a0000004a04a04b8ee85a84a8680c880f8000\n型a000000fa8528fa85089180807f0080ff8000\n填a0000000205f8490ef04904905f8e50088000\n复a0000004007f8a103f02103f85101e0e18000\n多a0000000801e06201381c8e88050060380000\n够a0000004387c88a8e90ae8a88ea8090360000\n大a000000080080ff8080080140140220c18000\n失a0000004807f0480880ff8080140220c18000\n姿a0000008805f82484a0910ff82203c0c38000\n字a000000080ff8808be8040ff8080080380000\n存a000000100ff82002f0410c205f8420460000\n它a000000080ff8808a082603802002103f0000\n定a000000080ff88087f00802f0280580878000\n实a000000080ff8a08140440240ff80a0f18000\n容a000000080ff8a28490140220ff82203e0000\n寸a000000020020ff80204202200200200e0000\n对a000000010f900f8510550230210510830000\n导a0000007f04107f04083f8020ff8220160000\n将a0000002782c8a386c02106f8a10250230000\n小a000000080080490490488888888080180000\n少a0000000800804904888801900200c0700000\n尚a000000888490080ff8808be8a28be8818000\n就a000000228f200f8f20950f50250b50698000\n尺a0000007f04104107f0440440420810808000\n局a0000007f04107f04007f84085c85489d8000\n层a0000007f84087f84005f0800bf81107e8000\n屏a0000007f84087f85107f8490bf8890310000\n展a0000007f84087f84907f8490bf8920398000\n工a0000007f0080080080080080080080ff8000\n左a000000100ff82002005f84408408403f8000\n已a000000ff0010810810ff08008008087f8000\n布a000000080ff81003f8648a48248258040000\n帧a000000238220ff8a88aa8aa8a20250288000\n平a0000007f00804902a0ff8080080080080000\n并a000000220240ff8120120ff8120220c20000\n应a0000000407f8400488648550510420bf8000\n底a0000000407f84005f85205f89209103c8000\n度a0000000407f84a07f84a05f05104e0b18000\n建a000000e202f8428ff8228af8420b008f8000\n开a000000ff8220220220ff8220420420820000\n式a000000050048ff8040fc0220228398c08000\n形a000000fc8510520508fd0520508910920000\n很a0000004f88880f82884f8ca04a84904c8000\n循a0000005f89201f8320578d48578548478000\n心a0000001800400001105085089001100f0000\n必a0000003000c0010510548988900310cf0000\n快a0000002202f8a28a28bf8a20a20250388000\n态a000000080ff8220490848080a50a081e0000\n性a0000002a02a0af8b20a20af8a202203f8000\n成a0000000507f84407505505505207288d8000\n或a000000048ff80207a84a8790030e48188000\n所a000000318460440778550750490490810000\n手a0000000707800807f0080ff8080080380000\n打a0000005f8410e10410410610c10410c70000\n找a000000428428ff8420428630c20450d88000\n拉a0000004405f8e00490490690ca0420df8000\n拖a0000004804f8f204a05f86a8ca0488cf8000\n择a0000005f8488e705884206f8c205f8c20000\n持a0000004405f8e405f8410df8410510cb0000\n指a0000004984e0e884f84886f8c88488cf8000\n按a0000004405f8f084405f8690c90460d98000\n挤a0000004205f8e90460598650c50490c90000\n换a0000004f0510ef84a84a8df8420450d88000\n据a0000005f8508ff85205f8d206f8488cf8000\n捷a0000004205f8e285f84287e0d385e0e18000\n接a0000004205f8e905f84407f8c904e0d18000\n插a0000005f8420ff84205b8728db8528df8000\n摸a0000005f8450ef84884f8688df8450d88000\n播a0000005f84a8e205f84b0728df8528df8000\n支a000000080ff80800807f04102201c0e38000\n改a000000080ef8290310e50850a20e60198000\n放a000000440ff8490410750950920160698000\n数a000000aa0b38fc86a8a28fd04907288c8000\n整a000000220ff8248f90ae87802f8480ff8000\n斜a000000650930010e90450f18470d90410000\n新a000000278fc0540578fd0250f50690a90000\n方a000000080ff81001001f0210210410860000\n旋a000000480ff85004f87489709401c0638000\n无a0000007f0080080ff8080140148248c78000\n时a000000010e10af8a10e90a50a10e10030000\n明a000000ef8a88af8e88a88af8e88088118000\n是a0000007f04107f0410ff80804f06809f8000\n显a0000007f04107f04107f0948550140ff8000\n景a0000007f04107f0410ff82203e0490988000\n更a000000ff80807f04907f04907f0280f78000\n最a0000007f04107f0410ff84a87a8490fa8000\n有a000000100ff82007f0a103f02103f0210000\n未a0000000807f0080080ff81c02a0c98080000\n条a0000001f06101201c0e38080ff8290c88000\n板a0000002f8280f802f8688748a50a302c8000\n柱a000000240220ff82206206f8a20a203f8000\n标a0000004f0400e005f8c20eb0d28420460000\n样a000000248250ef8220670620af8a20220000\n格a0000004804f0f10490e60d98cf04904f0000\n框a0000002f8280ff82906b8790af8a802f8000\n桥a0000002f8220ef8250688650a50a90290000\n桶a0000005f0410ff85285f8d287f8528528000\n模a0000003f8250ef82886f8688bf8a50388000\n橙a0000003d0258f702887f8688af8a503f8000\n橡a0000004f0510ff8548df8ea8d704a8568000\n次a0000008804f80a8128120420420850988000\n止a0000000800800804804f0480480480ff8000\n正a000000ff80800804804f0480480480ff8000\n此a000000240240248bd0a60a40a40bc8c78000\n没a0000008f04900909184001f0090460998000\n油a0000008204201f89285281f81285289f8000\n法a0000008405f80408405f80500905289c8000\n洋a0000008904a01f88205f80200205f8820000\n消a0000008205280b08205f81081f8508918000\n添a0000009f0440040bf8490148250948ad0000\n清a0000008205f80208f84201f80884f8888000\n游a0000008907d81209185c8150578550af0000\n滑a0000009f0510160bf84081f01105f0910000\n滚a0000008405f80909484f00480a85908c8000\n漆a0000008205f80a89304680a01304a8968000\n灵a0000007f00107f00107f0488890360c18000\n点a0000000800f80807f04107f00005508a8000\n然a0000007a84f8aa0520250c880005508a8000\n照a000000ef8a28e48af8a88ef80005508a8000\n父a000000220410808220220140080360c18000\n片a0000004404407f84004007e0420820820000\n物a000000a80af8fa8aa8aa8348e482882b0000\n状a000000228a287f8220220220650a88308000\n环a0000001f8e10420460eb0528420e20020000\n现a0000000f8e884a84a8ea84a8450e50198000\n球a000000028ff8420528eb04204b0f28060000\n理a0000000f8ea84f84a8ef84206f8c201f8000\n生a0000004804807f08800807f0080080ff8000\n用a0000007f84887f84884887f8488488898000\n由a000000080080ff8888888ff8888888ff8000\n画a000000ff80003e0aa8be8aa8be8808ff8000\n的a000000240478f88908948f28908908f30000\n皮a0000000407f84484407f05109208e0318000\n盘a0000001003e02a0ff82a04207f0550ff8000\n相a0000002f8288f882f86887f8a882882f8000\n真a000000ff80803e02203e0220ff8220c18000\n确a000000e705904f88a8ef8aa8af8aa8f28000\n示a0000007f0000000ff8080080490888180000\n离a000000080ff8140490550ff8908a48ba8000\n秒a0000001a0e202a8fa8220660b082302c0000\n称a000000140e78288f202206b06a8b28260000\n移a000000378c88450f20478d88650460580000\n空a000000080ff8808220c187f0080080ff8000\n立a000000080ff8000220220220240040ff8000\n笔a000000440778a907001e07001f0f080f8000\n第a000000440778a907f04807f8188288cb0000\n签a000000440778a901c0e38100490220ff8000\n管a000000440778a90080ff8a48be82203e0000\n类a0000004902a0ff82a0490080ff8140e38000\n粘a000000220aa0b38220f202f8688a882f8000\n精a000000220bf8a202f8f202f8788af8288000\n素a0000000807f0080ff8240490fe82a0d98000\n约a0000002804f8908e08448828e08008e30000\n级a0000005f0890ea02b8488948e30050e88000\n纹a0000002204f8810e50450850e20050e88000\n线a0000002504f8840ef8440850e20068e98000\n组a0000004f04908f0e90490ef0090290df8000\n细a0000004f84a88a8ea84f8ea80a82a8cf8000\n经a0000002f8410820e504888f8e20020ef8000\n绕a0000002805f8890e68598800df80a0d38000\n绘a000000260490908ef04009f8e50090ee8000\n编a0000002204f8888ef84808f8ea80f8ea8000\n缘a0000002784908f8e204d0838ed0038ed0000\n缩a0000002405f88a8ea0578948f78148f78000\n网a000000ff8808d58a28a28d58d58808818000\n置a0000007f0550ff80807f04107f0410ff8000\n翻a000000f78aa8fe86b8fa8ab8fe8aa8fa8000\n考a0000000807f80900a0ff83005f08100e0000\n者a0000001007d0120140ff82107f0a103f0000\n背a000000248e702403f8c107f04107f0410000\n能a000000448970f40078f40978f40948b78000\n脚a000000eb8be8ea8aa8be8ea8b28bf8a20000\n自a0000000801007f04107f04107f04107f0000\n至a000000ff81002207d00807f0080080ff8000\n色a0000003e0440ff04904907f04004087f8000\n菜a000000220ff82207f0290120ff82a0c98000\n葱a000000220ff82207f89482900405109e8000\n蓝a000000220ff8240a78aa0a107f0550ff8000\n藏a000000220ff8220bf8e503d8e90be8a48000\n行a0000004f88002005f8c10410410410470000\n表a000000080ff80807f0080ff8290c60718000\n被a0000004205f8f281203f8548d484305c8000\n裁a000000250f48240ff8220fa8510ca8648000\n要a000000ff81407f05507f0100ff81206f0000\n视a0000007f8088fa82a8aa8ba8a50a50298000\n角a0000003f0420ff84887f84887f8888898000\n解a000000778928fa8ad8f90af8f90af8a90000\n触a000000720920ff8aa8fa8af8fa0aa8af8000\n认a000000840440040c404404a06a0510608000\n设a0000004f0290090c984005f0490660598000\n误a0000004f82880f8c004f84205f8650588000\n请a0000008204f8020df84884f84886f8488000\n读a0000008204f8020df84484a05f8650588000\n败a000000fa08b8ac8a88aa8aa8410530948000\n贴a000000f20920938920b20b78248548978000\n足a0000007f04104107f00802f0280380c78000\n距a000000f78940978f482483f8a40a40ff8000\n跟a000000ff88888f8f882f83a0aa8a90fc8000\n身a0000001007e04207e8430fe00a0320c60000\n转a000000220ef8420af8f40278308e48230000\n轮a000000220f50488a40f58260340e48238000\n轴a000000220f204f8aa8fa82f83a8ea82f8000\n辑a0000002f8f884f8a00ff82883f8e88208000\n输a0000002f0f084f8a00fe82a83e8ea82a8000\n边a0000008405f8048c48448488518a009f8000\n近a0000008304c0080cf04a04a0520a009f8000\n这a0000008205f8010090c90460598a009f8000\n进a0000008905f8090090df8490510a009f8000\n连a0000008205f80400a0cf84205f8a209f8000\n退a0000009f85081f8d085f8520598a009f8000\n适a0000008185e0020df84204f0490af09f8000\n选a0000008a04f8120df84a04a8538a009f8000\n透a0000009f84201f8c90578448498a009f8000\n速a0000008205f80201f8d285f84b0528bf8000\n部a000000238fe84a84b0fe8028fa88b0fa0000\n都a000000238fa82282b0fe84a8fa84b07a0000\n里a0000007f04907f04907f00807f0080ff8000\n重a0000007f0080ff84907f04907f0080ff8000\n铅a000000470750850f98400ef84886884f8000\n锁a0000004a87a8820ff8488fa84a8650488000\n错a0000004506f8850e505f8e884f84886f8000\n锥a0000004506f8990ef8490ef84906904f8000\n键a0000004785a88f8ea8578ea05f86a0578000\n镜a0000004206f8850f504f8f884f8650498000\n闭a0000009f8408048848be88c8948a488d8000\n间a0000009f84083e8a28be8a28a28be8818000\n降a000000e78b88a50c60b98af0c909f8810000\n除a000000e70a88b00df8a20bf8c20928a68000\n随a000000e10b78a20db8ae8ab8ea8940938000\n隐a000000e70a90af8c08af8a08df8950a68000\n静a0000004f0f104f8f284f8f289f8f20960000\n面a000000ff8080ff8a28be8a28be8a28ff8000\n页a000000ff80807f0410490490550220c18000\n顶a0000001f8e404f84884a84a84a8450d88000\n项a0000001f8e404f84884a84a8ea8050188000\n须a0000003f84408f82884a88a82a8450988000\n颜a000000278fa0578fc8a58d58a90d28a48000\n骨a0000003e03a02a0ff88083e02203e0220000\n骼a000000778588550f309487f8548748578000\n鼠a000000e70810e70810ff0890ed0888ee8000\n（a000000010020020040040040020020010000\n）a000000400200200100100100200200400000\n，a000000000000000000000600600200400000\n：a000000000600600000000000600600000000\n？a000000700880880080100200200000200000\n、a000000000000000000000000400200200000\n「a000000070040040040040040040000000000\n」a000000000000100100100100100100700000\nぁa0000000001007c01003e0550990910660000\nあa0000001007f01003e0550948888908630000\nぃa000000000000420420410410510510200000\nいa000000000820810810808808908900600000\nぅa0000000003c00003e0410010010060380000\nうa0000003c00003e0c10010010010060380000\nぇa0000000003c00007e0040080140240430000\nえa0000003c0000fe0040080180240440838000\nぉa0000000001107c81003e0510910910660000\nおa000000110fc81003e0510908908908630000\nかa000000200220f90248248240440440980000\nがa000000228228f90248248240440440980000\nきa0000000807f0040ff80203f04104003e0000\nぎa0000000a87e8040ff80203f04104003e0000\nくa0000000100200c03004003000c0020010000\nぐa0000000200401a8628800600180040020000\nけa0000004204209f8820820820420440180000\nげa0000004284289f0820820820420440180000\nこa0000000007e00000000004008008007f0000\nごa0000000287a80000000004008008007f0000\nさa000000080ff00400407e08208008007e0000\nざa0000000a8fe80400407e08208008007e0000\nしa0000004004004004004004104104203c0000\nじa0000004004504504004004104104203c0000\nすa000000040ff80401c02402401c0040380000\nずa0000000a8fe8080380480480380080700000\nせa000000420420ff84204204c04004003f0000\nぜa000000428428ff84204204c04004003f0000\nそa0000007e0080100ff80801001001000e0000\nぞa0000007e80a8100ff80801001001000e0000\nたa000000200fe02002f04004004809008f0000\nだa000000228fa82002f04004004809008f0000\nちa000000100ff02002007e04100100103e0000\nぢa000000128fe82002007e04100100103e0000\nっa0000000000003e0c100100100203c0000000\nつa0000000003e0c100080080080080303c0000\nづa0000000283e8c100080080080080303c0000\nてa000000000ff8040080100100100080070000\nでa000000000ff00801282282002001000e0000\nとa0000004004302c03004008008004003f0000\nどa0000004284282c03004008008004003f0000\nなa000000200fb02084204204e09309280c0000\nにa0000004005f88008008008809005004f8000\nぬa0000002403e0650a88a88908968a90468000\nねa000000200ee0310208608a08a68290268000\nのa0000000003e0490888888888908910660000\nはa0000004204209f88208208e09305284c0000\nばa0000004284289f88208208e09305284c0000\nぱa0000004104289f08208208e09305284c0000\nひa000000f40240420838820820820440380000\nびa000000f28228400830828820820440380000\nぴa000000f10228410830828820820440380000\nふa0000003c0080100100490450848848380000\nぶa0000003c00a8128100490450848848380000\nぷa0000003d00a8110100490450848848380000\nへa000000000100280440440820810008000000\nべa000000028128280440440820810008000000\nぺa000000010128290440440820810008000000\nほa0000005f84209f88208208e09305284c0000\nぼa0000005e84289f08208208e09305284c0000\nぽa0000005d04289f08208208e09305284c0000\nまa0000000407f0040ff80403c0460450388000\nみa0000007800800903d04b0918910620040000\nむa000000200210f88200600a10a106103e0000\nめa0000002403e0650a48a88988908610060000\nもa000000200fc0200200fc02102102101e0000\nゃa0000000004805e0e10210210160100100000\nやa0000004804b03c8e08208270100100100000\nゅa000000000880be0c90890890be0080300000\nゆa0000000409f0a48c48848a489f0040180000\nょa0000000000800800f00807808c08a0710000\nよa0000000800800f00800807808c08a0710000\nらa000000180460400bc0c208100100203c0000\nりa0000004c05206104104104100100201c0000\nるa0000007f00401803e04108081882501e0000\nれa0000002002c0f20220620620a20a28210000\nろa0000007e00801003e04108080080103e0000\nゎa0000000002002e0f10210610a10a20240000\nわa0000002002e0f10208608608a08a10260000\nゐa0000007800803e0490908908a38a48430000\nゑa0000007e00401e06901501e0200770888000\nをa0000000807f01003d84609a02202001f8000\nんa000000100100200200500688488890860000\nゔa0000003a80283e0c10010010010060380000\nゕa000000000200220f90250240440440980000\nゖa0000000004404409f0840840440440180000\nァa000000000ff0010110120140100200400000\nアa000000ff0010110110120140100200400000\nィa000000000020040180e80080080080080000\nイa000000020040080380c80080080080080000\nゥa0000000000807f0410410010020040180000\nウa000000100ff0810810810010020040180000\nェa0000000000003e00800800800807f0000000\nエa0000000007f0080080080080080ff8000000\nォa0000000000400407f00c01402404400c0000\nオa000000020020ff80a01202204208200c0000\nカa000000100100ff8108108208208408870000\nガa000000128128ff0110110210210410860000\nキa000000100100ff0080080ff0040040040000\nギa000000128128fe0080080ff0040040040000\nクa0000002003f02104108100200200c0700000\nグa0000002283e82104108100200200c0700000\nケa0000002002003f8420820020040080300000\nゲa0000002282283f8420820020040080300000\nコa000000000ff0010010010010010010ff0000\nゴa000000028fe8020020020020020020fe0000\nサa000000220220ff8220220220020040380000\nザa000000228228ff8220220220020040380000\nシa000000600100000c082080100200c0700000\nジa000000628128000c082080100200c0700000\nスa000000fe00200200200400c0120210c08000\nズa000000fe80280200400400c0120210c08000\nセa000000200200278388e102202002001f0000\nゼa000000228228278388e102202002001f0000\nソa000000808408408010010020040080300000\nゾa000000028828400410010020040080300000\nタa0000002003f8408a081100900600c0700000\nダa0000002283e8410a101100a00600c0700000\nチa0000000307c0080080ff8080080100600000\nヂa0000000287e8080080ff8080080100600000\nッa0000000000009104904900200200c0300000\nツa0000000009084884880100100200c0300000\nヅa0000000289284804880080100200c0300000\nテa0000007f0000000ff8080080080100600000\nデa0000007e8028000ff8080080080100600000\nトa000000200200200380260210200200200000\nドa000000228228200380260210200200200000\nナa000000080080ff8080080080080100600000\nニa0000000007e0000000000000000ff0000000\nヌa0000007f00100103200a00400a0310c00000\nネa0000000807f00100200c03a0c98080080000\nノa000000020020020020040040080300c00000\nハa000000220220220220410410410808808000\nバa000000228228220220410410410808808000\nパa000000210228230220410410410808808000\nヒa0000004004004387c04004004004003f8000\nビa0000004284284707804004004004003f8000\nピa0000004104284707804004004004003f8000\nフa000000000ff0010010010010020040380000\nブa000000028fe8010010010010020040180000\nプa000000010fe8010010010010020040380000\nヘa000000000100280440440820810008000000\nベa000000028128280440440820810008000000\nペa000000010128290440440820810008000000\nホa000000080080ff8080490490888888180000\nボa0000000a80a8ff8080490490888888180000\nポa0000000900a8ff8080490490888888180000\nマa000000000ff8008010020640180080040000\nミa0000007000c00307000c0030e001c0030000\nムa0000001001001002002202104304c8f08000\nメa0000000200202201400c00c0120210c00000\nモa0000007f0100100ff81001001001000f0000\nャa0000000004002f0f10210120100080080000\nヤa000000400278388e10110120100080080000\nュa0000000000007e0020020020040040ff0000\nユa0000000007f0010010010020020020ff8000\nョa0000000000007e00200207e00200207e0000\nヨa0000007f00100100107f00100100107f0000\nラa0000007e0000000ff00100200200c0300000\nリa0000004104104104104100100100201c0000\nルa000000240240240240248248448450860000\nレa0000004004004004004104104204c0700000\nロa000000000ff0810810810810810810ff0000\nヮa0000000000007f0410410010020040180000\nワa000000ff0810810810010010020040380000\nヰa000000020020ff8220220220ff8020020000\nヱa000000000ff80080900a0080080080ff8000\nヲa000000ff0010010ff0010010020040380000\nンa000000000c002080080100100200c0700000\nヴa000000128fe8810810810010020040180000\nヵa0000000001001007f0110110110210460000\nヶa0000000002002003f0440840040080300000\nヷa000000028fe8810810810010020040380000\nヸa000000028028ff8220220220ff8020020000\nヹa000000028028ff80080900a0080080ff8000\nヺa000000fe8028020fe0020020040080700000\n・a0000000000000000000c00c0000000000000\nーa0000000000000000007f0000000000000000\n両a000000ff8080ff8888aa8aa8be8808818000\n付a0000002102107f8c10510490410410430000\n以a000000410510490410410520e200d0308000\n個a0000005f8528df85285785585785085f8000\n値a0000002f8220478c485785485785005f8000\n側a000000788aa8ba8aa8ba8aa8ba8908a98000\n円a000000ff8888888888ff8808808808818000\n別a000000f888a88a8fa84287a88a8888318000\n削a000000208aa8b28228fa88a8fa8888998000\n力a000000080080ff8088088108108208c30000\n動a000000fa0220ff8aa8fa8aa8fa8228fd8000\n単a0000002a07f04907f04907f0080ff8080000\n収a0000002f8208a48a48a50b50e20a60398000\n向a000000100200ff8808be8a28a28be8818000\n含a0000001c02207f08083e00407f04107f0000\n回a000000ff8808be8a28a28a28be8808ff8000\n圧a0000007f84004204205f84208208203f8000\n基a000000220ff82203e0220ff85d08887f0000\n場a0000004f0490ef04904f84805f8ea8158000\n塗a000000cf0128df80a05688807f0080ff8000\n変a000000080ff81405509481e06201c0e38000\n完a000000080ff8808be8000ff8140248c78000\n実a000000080ff88887f0080ff8140220c18000\n対a000000208208f78108548228308488818000\n差a000000220ff80807f0080ff8240c403f8000\n床a0000000407f84404407f88408e0150648000\n張a000000ef8280ef88809f8ea02a8290cc8000\n影a000000f88890fa0888f904a0788950b20000\n後a0000004809100a02485f8c90550460598000\n従a0000004a08001f8220420cb84a04e0718000\n応a0000000407f8480440410488580a888f8000\n投a0000004f0490f904984006f0c90460d98000\n抜a0000004405f8e40478488548d50430cc8000\n択a0000004f8488e884f8490690c90508d08000\n押a0000005f8528f285f8528728df8420c20000\n拡a0000004204f8f804a04a0720d48548c78000\n挿a0000005f8420ff85285f8728df8420c20000\n描a0000004505f8e505f8728df8528528df8000\n敗a000000f40978f90910950f50020a60998000\n曲a000000140140ff8948948ff8948948ff8000\n書a0000007f0090ff80907f0080ff84107f0000\n替a000000220f78220ff8550a283e02203e0000\n済a0000008407f81108e07181f0110bf0a10000\n満a0000008505f80509f84201f8128578908000\n準a0000008905f89205f81205f8880ff8080000\n直a000000080ff8080bf0a10bf0a10a10ff8000\n矩a0000008f8f80af8288f882f82805808f8000\n確a000000e205f8548850ef8ba0af8aa0ef8000\n種a0000001f8e202f8fa82f86a86f8b202f8000\n端a0000004a84a8ff8200bf8a403f8ea82a8000\n筆a000000440778a907f0090ff8090ff8080000\n約a0000004808f8f08208448f28208b08a30000\n細a0000004f88a8fa82a84f8fa82a8aa8af8000\n終a000000440878f88250460f98220ac0a38000\n結a0000004209f8e202f8400ff8288a88af8000\n絵a000000470888f002f8400ff8240a88af8000\n線a0000004408f8f882f8488ff8228ab0b68000\n編a0000005f8800ff85089f8ea83f8aa8aa8000\n縮a0000004409f8ea84a0978f48578d48578000\n製a000000a28fe8a28fa8288ff8290c60718000\n複a0000004404f8f882f82884f8d90660598000\n見a0000007f04107f04107f0140148248c78000\n規a0000004f8488ff8488f884f8450a90918000\n視a0000004f8488ef82882884f8c50690518000\n覧a000000f40a78f80938fd04107f0148e78000\n親a000000278fc8578548fc8278fb0650a98000\n設a000000ef0090e90098e001f0e90a60f98000\n読a000000e200f8e200f8e000f8e88a50e98000\n貼a000000f20920f38920920ff8088a88af8000\n転a000000278f80200ff8aa0fa0a48fc8278000\n軸a000000220fa0af8fa8aa8ff82a8fa82f8000\n辺a0000009f8448048048c48488518a009f8000\n込a0000008e0420020020c50488400a009f8000\n追a0000008805f01101f0d005f05105f0bf8000\n適a0000009f84909f85281f8d48578a009f8000\n選a0000009d84488905f8050df8490a009f8000\n鉛a000000770810f48288f002f8a88288ff8000\n錐a0000007508f8f902f8f902f8a90290ff8000\n閉a000000f78948f78808848be88c8948a58000\n開a000000f78948f78808be8948be8948a58000\n隠a000000ff8aa8a10cf8a08af8c20a88ae8000\n集a0000002407f0c807f0480ff81a0290c88000\n離a000000250ff8550a78fd0278fd0a50b78000\n青a0000000807f0080ff84107f04107f0410000\n非a000000140f78140f78140f40178240c40000\n頂a0000001f8e205f85085f85085f8c50188000\n類a000000af8220ff8688af8f882f8650988000\n飛a0000007e8130ea82a0288ff02a84a0498000\n！a000000080080080080080080080000080000\n가a000000f90090090090118110210c10010000\n각a000000f90090098110e100007f0010010000\n간a000000f90090098110e100104004007f0000\n갈a000000f90098110e100007f01f06007f0000\n갑a000000f90098110e100004107f04107f0000\n같a000000f90098110e100007f07e04007f0000\n개a000000fa80a80a80a8138128228c28028000\n거a000000f900900900f0110110210c10010000\n것a000000f900900f0110e10010080140630000\n게a000000f281281281e8128228228c28028000\n겨a000000f900900f0090110170210c10010000\n격a000000f900f0090170e100007f0010010000\n결a000000f900f0110e700107f01f06007f0000\n경a000000f900f0090170e100003e04103e0000\n고a0000007f0010010010090090080ff8000000\n곳a0000007f0010090080ff8000080140630000\n공a0000007f0010090080ff80003e04103e0000\n과a000000f90090090090298210210fd0010000\n교a0000007f0010010010250250240ff8000000\n구a0000007f0010010010ff8080080080080000\n굽a0000007f0010010ff80804107f04107f0000\n그a0000007f0010010010010010000ff8000000\n근a0000007f0010010010ff80004004007f0000\n금a0000007f0010010010ff80007f04107f0000\n기a000000f90090090090110110210c10010000\n긴a000000f90090090110e100104004007f0000\n김a000000f90090090110e100007f04107f0000\n깁a000000f90090110e100004107f04107f0000\n까a000000f90490490490498490490910010000\n깎a000000f904904984909100007f0090090000\n꺼a000000f904904904f0490490490910010000\n께a000000fa84a84a84e84a84a84a8928028000\n꼭a000000770110190080ff80007f0010010000\n꾸a000000770110110110ff8080080080080000\n끔a000000770110110000ff80007f04107f0000\n나a000000810810810810818810810fd0010000\n날a000000810818810fd00007f01f06007f0000\n낮a000000810810818810fd00007f0140630000\n내a000000828828828828838828828fa8028000\n낼a000000828838828fa80007f81f86007f8000\n냄a000000828828838828fa80007f84087f8000\n널a000000810870810f900007f01f06007f0000\n넛a000000810810870810f90010080140630000\n넣a000000810870810f900100807f02201c0000\n놓a0000004004007f0080ff80807f02201c0000\n누a0000004004004007f0000ff8080080080000\n뉴a0000004004004007f0000ff8220220220000\n는a0000004004007f0000ff80004004007f0000\n늘a0000004007f0000ff80007f01f06007f0000\n니a000000810810810810810810810f90010000\n닙a000000810810810f900004107f04107f0000\n다a000000f90810810810818810810f90010000\n닥a000000f90810818810f900007f0010010000\n단a000000f90810818810f900104004007f0000\n닫a000000f90810818810f900007f04007f0000\n달a000000f90818810f900007f01f06007f0000\n담a000000f90810818810f900007f04107f0000\n대a000000fa8828828828838828828fa8028000\n더a000000f908108108f0810810810f90010000\n던a000000f90810870810f900104004007f0000\n데a000000fa88288288e8828828828fa8028000\n델a000000f288e8828f280007f81f86007f8000\n도a0000007f04004004007f0080080ff8000000\n돌a0000007f04007f0080ff87f01f06007f0000\n돕a0000007f04007f0080ff84107f04107f0000\n동a0000007f04007f0080ff80003e04103e0000\n되a000000f90810810810f90210210fd0010000\n된a000000f90810810f90210fd00004007f0000\n됨a000000f90810f90210fd00007f04107f0000\n됩a000000f90810f90210fd04107f04107f0000\n두a0000007f04004007f0000ff8080080080000\n둥a0000007f04007f0000ff80803e04103e0000\n뒤a000000f90810810f90010fd0210210210000\n드a0000007f04004004007f0000000ff8000000\n든a0000007f04007f0000ff80004004007f0000\n들a0000007f04007f0ff80007f01f06007f0000\n디a000000f90810810810810810810f90010000\n따a000000fd0910910910918910910fd0010000\n또a0000007f04804804807f0080080ff8000000\n라a000000f90090090f90818810810f90010000\n락a000000f90090f98810f900007f0010010000\n란a000000f90090f98810f900104004007f0000\n래a000000fa80a80a8fa8838828828fa8028000\n럽a000000f90090fb0810f904107f04107f0000\n레a000000f28128128f288e8828828f28028000\n려a000000f900900f0f90810870810f90010000\n력a000000f900f0f90870f900007f0010010000\n렸a000000f900f0f90870f90000220550888000\n로a0000007f00107f04007f0080080ff8000000\n록a0000007f01f06007f0080ff80007f0010000\n료a0000007f00107f04007f0220220ff8000000\n루a0000007f00107f04007f0000ff8080080000\n룹a0000007f01f06007f0ff84907f04107f0000\n류a0000007f00107f04007f0000ff8220220000\n르a0000007f00107f04007f0000000ff8000000\n른a0000007f01f06007f0000ff80004007f0000\n를a0000007f01f0600ff80007f01f06007f0000\n름a0000007f01f06007f0ff80007f04107f0000\n리a000000f90090090f90810810810f90010000\n릭a000000f90090f90810f900007f0010010000\n린a000000f90090f90810f900104004007f0000\n림a000000f90090f90810f900007f04107f0000\n마a000000f90890890890898890890f90010000\n막a000000f90890898890f900007f0010010000\n만a000000f90890898890f900104004007f0000\n맞a000000f90890898890f900007f0140630000\n먼a000000f908908f0890f900104004007f0000\n메a000000fa88a88a88e88a88a88a8fa8028000\n면a000000f908f08908f0f900104004007f0000\n명a000000f908f08908f0f900003e04103e0000\n모a0000007f04104104107f0080080ff8000000\n목a0000007f04107f0080ff80007f0010010000\n무a0000007f04104107f0000ff8080080080000\n미a000000f90890890890890890890f90010000\n바a000000890890890f90898890890f90010000\n반a000000890f90898890f900104004007f0000\n발a000000890f98890f900007f01f06007f0000\n방a000000890f90898890f900003e04103e0000\n배a0000008a88a88a8fa88b88a88a8fa8028000\n변a000000890ff08908f0f900104004007f0000\n병a000000890ff08908f0f900003e04103e0000\n보a0000004107f04104107f0080080ff8000000\n복a0000004107f04107f0080ff80007f0010000\n부a0000004107f04107f0000ff8080080080000\n분a0000004107f04107f0000ff80804007f0000\n불a0000004107f0410ff80807f01f06007f0000\n붙a0000004107f0410ff80807f07e04007f0000\n브a0000004107f04104107f0000000ff8000000\n비a000000890890890f90890890890f90010000\n뼈a000000a90a90af0f90a90af0a90f90010000\n뿔a000000550770550ff80807f01f06007f0000\n사a000000210210210210518510890890010000\n삭a0000002102102185108900007f0010010000\n삼a0000002102102185108900007f04107f0000\n삽a0000002102185108900004107f04107f0000\n상a0000002102102185108900003e04103e0000\n새a0000002282282282285385288a88a8028000\n색a0000002282282385288a80007f8008008000\n생a0000002282282385288a80003f04083f0000\n서a000000210210210270510510890890010000\n선a0000002102102705108900104004007f0000\n설a0000002102705108900007f01f06007f0000\n성a0000002102102705108900003e04103e0000\n세a0000002282282282e85285288a88a8028000\n셀a0000002282e85288a80007f81f86007f8000\n션a0000002102702105708900104004007f0000\n소a000000080080140220410080080ff8000000\n속a000000080140630080ff80007f0010010000\n손a000000080140630080ff80004004007f0000\n수a000000080140220410000ff8080080080000\n숨a000000080140630000ff80807f04107f0000\n숫a000000080140630000ff8080080140630000\n스a000000080080140220410000000ff8000000\n습a000000080140630000ff84107f04107f0000\n시a000000210210210210510510890890010000\n실a0000002102105108900007f01f06007f0000\n심a0000002102102105108900007f04107f0000\n쓰a000000220220550888000000000ff8000000\n쓸a000000220550888ff80007f01f06007f0000\n아a000000710890890890898890890710010000\n안a0000007108908988907100104004007f0000\n않a0000007108908988907100204f8450720000\n압a0000007108988907100004107f04107f0000\n앞a0000007108908988907100007f02207f0000\n애a0000007288a88a88a88b88a88a8728028000\n야a000000710890898890890898890710010000\n약a0000007108988908987100007f0010010000\n양a0000007108988908987100003e04103e0000\n언a0000007108908f08907100104004007f0000\n없a0000007108f0890710000520720550788000\n에a0000007288a88a88e88a88a88a8728028000\n여a0000007108908f08908908f0890710010000\n연a0000007108f08908f07100104004007f0000\n열a0000007108f08907700107f01f06007f0000\n옆a0000007108f08908f07100007f02207f0000\n예a0000007288a88e88a88a88e88a8728028000\n오a0000003e04104104103e0080080ff8000000\n옴a0000003e04103e0080ff80007f04107f0000\n와a000000710890890890718210210fd0010000\n완a000000710890718210fd00104004007f0000\n왼a000000710890710210fd00104004007f0000\n요a0000003e04104104103e0220220ff8000000\n용a0000003e04103e0220ff80003e04103e0000\n우a0000003e04104103e0000ff8080080080000\n운a0000003e04103e0000ff80804804007f0000\n울a0000003e04103e0ff80807f01f06007f0000\n움a0000003e04103e0000ff80807f04107f0000\n웃a0000003e04103e0000ff8080080140630000\n원a000000710890710fd02702104004007f0000\n웠a000000710890710fd0270210220550888000\n위a000000710890890710010fd0210210210000\n육a0000003e04103e0000ff82207f0010010000\n으a0000003e04104104103e0000000ff8000000\n은a0000003e04103e0000ff80004004007f0000\n을a0000003e04103e0ff80007f01f06007f0000\n음a0000003e04103e0000ff80007f04107f0000\n의a000000710890890890710010010fd0010000\n이a000000710890890890890890890710010000\n인a0000007108908908907100104004007f0000\n일a0000007108908907100007f01f06007f0000\n읽a000000710890890710000770310410710000\n임a0000007108908908907100007f04107f0000\n입a0000007108908907100004107f04107f0000\n잇a000000710890890890710010080140630000\n있a000000710890890890710000220550888000\n자a000000f90210210210518510890890010000\n잘a000000f902185108900007f01f06007f0000\n잠a000000f902102185108900007f04107f0000\n장a000000f902102185108900003e04103e0000\n재a000000fa82282282285385288a88a8028000\n저a000000f90210210270510510890890010000\n적a000000f902102705108900007f0010010000\n전a000000f902102705108900104004007f0000\n점a000000f902102705108900007f04107f0000\n접a000000f902705108900004107f04107f0000\n정a000000f902102705108900003e04103e0000\n제a000000fa82282282e85285288a88a8028000\n젝a000000fa82282685288a80007f8008008000\n져a000000f90210270210510570890890010000\n조a0000007f0080140220410080080ff8000000\n족a0000007f0140630080ff80007f0010010000\n종a0000007f0140630080ff80003e04103e0000\n좌a000000f90210210510898210210fd0010000\n주a0000007f0080140630000ff8080080080000\n준a0000007f0140630000ff80804804007f0000\n중a0000007f0140630000ff80803e04103e0000\n즈a0000007f0080140220410000000ff8000000\n지a000000f90210210210510510890890010000\n직a000000f902102105108900007f0010010000\n질a000000f902105108900007f01f06007f0000\n짐a000000f902102105108900007f04107f0000\n집a000000f902105108900004107f04107f0000\n짓a000000f90210210510890010080140630000\n쪽a000000770220550080ff80007f0010010000\n참a000000210f902185108900007f04107f0000\n채a000000728028fa82282385285288a8028000\n처a000000710010f90210270510510890010000\n체a000000728028fa82282e85285288a8028000\n초a0000001c00007f00801406b0080ff8000000\n최a000000210f90210510890210210fd0010000\n추a0000000807f0080140630000ff8080080000\n축a0000000807f0140630000ff80807f0010000\n출a0000000807f0360ff80807f01f06007f0000\n충a0000000807f0140630ff80803e04103e0000\n취a000000210f90510890010fd0210210210000\n치a000000710010f90210210510510890010000\n칠a000000210f902105108907f01f06007f0000\n침a000000210f902105108900007f04107f0000\n칭a000000210f902105108900003e04103e0000\n커a000000f90090090ff0110110210c10010000\n컷a000000f90090ff0110e10010080140630000\n켜a000000f900900f0f90110170210c10010000\n크a0000007f00100107f0010010000ff8000000\n클a0000007f00107f0010ff87f01f06007f0000\n큼a0000007f00107f0010ff80007f04107f0000\n키a000000f90090090f90110110210c10010000\n킨a000000f90090f90110e100104004007f0000\n타a000000f90810810f90818810810f90010000\n택a000000fa8828fb8828fa80007f8008008000\n탭a000000fa8828fb8828fa84087f84087f8000\n터a000000f90810810f70810810810f90010000\n텍a000000f28828f68828f280007f8008008000\n통a0000007f07e04007f0080ff83e04103e0000\n투a0000007f04007f04007f0000ff8080080000\n트a0000007f04007f04007f0000000ff8000000\n파a000000fd0490490490498490490fd0010000\n패a000000fa8528528528538528528fa8028000\n페a000000fa8528528568528528528fa8028000\n편a000000f90570510570f900104004007f0000\n펼a000000f90570510570f907f01f06007f0000\n평a000000f90570510570f900003e04103e0000\n포a0000007f02202202207f0080080ff8000000\n프a0000007f02202202207f0000000ff8000000\n플a0000007f02207f0ff80007f01f06007f0000\n픽a000000fd0490490490fd00007f0010010000\n핀a000000fd0490490490fd00104004007f0000\n필a000000fd0490490fd00007f01f06007f0000\n하a000000710010fd0010718890890710010000\n할a000000210fd07188907107f01f06007f0000\n함a000000210fd07188907100007f04107f0000\n합a000000210fd07188907104107f04107f0000\n해a000000728028fa80287388a88a8728028000\n했a000000228fa87388a8728000220550888000\n행a000000228fa87388a87280003f04083f0000\n향a000000210fd87108987100003e04103e0000\n혀a000000710010f900707108f0890710010000\n혔a000000210fb07108b0710000220550888000\n형a000000210fb07108b07100003e04103e0000\n화a000000210fd0010710898710210fd0010000\n확a000000210fd0498310210fd00007f0010000\n환a000000210fd0498310210fd00004007f0000\n황a000000210fd0498310210fd03e04103e0000\n회a000000210fd0010710890710210fd0010000\n휠a000000210fd0490fd02007f01f06007f0000";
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

// ---------------------------------------------------------------- the renderer
// The same picture as src/render.lua, but on typed arrays. The rest of the editor uses it through the same functions.
const PATCH = {
  render(R) {
    $R = R;
    const FACE = R.FACE_MUL, NEAR = R.NEAR, LEVELS = 64;
    let size = -1, zb, col, fid, texel, lo, hi;
    let shadeTex = null, shaded = [];
    const level = s => Math.round(s * LEVELS);
    const dim = (p, l) => { const s = l / LEVELS; return p >>> 31 ? (0xff000000 | (p >>> 16 & 255) * s << 16 | (p >>> 8 & 255) * s << 8 | (p & 255) * s) >>> 0 : (0xff000000 | 174 * s << 16 | 166 * s << 8 | 166 * s) >>> 0; };
    const table = (tex, l) => { if (shadeTex !== tex.px) { shadeTex = tex.px; shaded = []; } return shaded[l] || (shaded[l] = new Uint32Array(tex.px.length)); };

    R.decodeImage = (img, prev) => {
      const px = img.px, w = img.width, h = img.height, n = w * h;
      if (!prev || prev.w !== w || prev.h !== h) {
        const P = new Uint32Array(n + 1);
        P.set(px, 1);
        return $set(new T(), { w, h, P: { $: P }, px: px.slice() });
      }
      const old = prev.px, P = prev.P.$, hit = prev.changed && prev.changed.$m || new Map();
      for (let i = 0; i < n; i++) if (px[i] !== old[i]) {
        old[i] = P[i + 1] = px[i]; hit.set(i + 1, true);
        for (const t of shaded) if (t) t[i] = 0;
      }
      if (!prev.changed) prev.changed = new T();
      prev.changed.$m = hit;
      return prev;
    };

    R.background = (cam, W, H) => {
      const S = R.setup(cam, W, H), img = new Img(W, H), px = img.px, s = R.FLOOR_SIZE, cell = R.FLOOR_CELL;
      const rgb = t => (0xff000000 | t.$[3] << 16 | t.$[2] << 8 | t.$[1]) >>> 0, two = [rgb(R.FLOOR_A), rgb(R.FLOOR_B)];
      px.fill(rgb(R.BG)); img.solid = true;
      const range = (a, d) => d > -1e-12 && d < 1e-12 ? (a < -s || a > s ? [1, 0] : [-Infinity, Infinity]) : [Math.min((-s - a) / d, (s - a) / d), Math.max((-s - a) / d, (s - a) / d)];
      const nextLine = (from, x0, d) => { if (x0 === -Infinity) return [Infinity, 0]; const step = cell / Math.abs(d); return [x0 + (Math.floor((from - x0) / step) + 1) * step, step]; };
      for (let y = 0; y < H; y++) {
        const py = H / 2 - y - 0.5, k = S.ortho ? 1 / S.oscale : 1 / S.focal;
        let t, ax, az, dx, dz;
        if (S.ortho) { t = S.fy ? -(S.ey + S.uy * py * k) / S.fy : -1; ax = S.ex + S.ux * py * k + S.fx * t; az = S.ez + S.uz * py * k + S.fz * t; dx = S.rx * k; dz = S.rz * k; }
        else { const down = S.fy + S.uy * py * k; t = down ? -S.ey / down : -1; ax = S.ex + (S.fx + S.ux * py * k) * t; az = S.ez + (S.fz + S.uz * py * k) * t; dx = S.rx * k * t; dz = S.rz * k * t; }
        if (!(t >= NEAR)) continue;
        ax += (0.5 - W / 2) * dx; az += (0.5 - W / 2) * dz;
        const [xa, xb] = range(ax, dx), [za, zb_] = range(az, dz), from = Math.max(0, xa, za), to = Math.min(W, xb, zb_);
        if (!(from < to)) continue;
        let i = Math.min(W, Math.ceil(from)), [nx, sx] = nextLine(from, xa, dx), [nz, sz] = nextLine(from, za, dz);
        const mid = (from + Math.min(nx, nz, to)) / 2;
        let c = (Math.floor((ax + dx * mid) / cell) + Math.floor((az + dz * mid) / cell)) & 1;
        for (;;) {
          const x = Math.min(nx, nz, to), j = Math.min(W, Math.ceil(x));
          if (j > i) { px.fill(two[c], y * W + i, y * W + j); i = j; }
          if (x >= to) break;
          if (nx <= nz) nx += sx; else nz += sz;
          c = 1 - c;
        }
      }
      return img;
    };

    R.at = (res, px, py) => {
      const x = px - res.x, y = py - res.y, i = y * res.w + x;
      if (x < 0 || y < 0 || x >= res.w || y >= res.h || res.zb[i] === -Infinity) return multi([0, -1]);
      return multi([res.fid[i], res.texel[i]]);
    };

    function triangle(a, b, c, id, bx, by, bw, bh, tw, th, P, C, l, cutout) {
      const x0 = a[0], y0 = a[1], x1 = b[0], y1 = b[1], x2 = c[0], y2 = c[1], area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
      if (area > -1e-9 && area < 1e-9) return;
      const minx = Math.max(bx, Math.floor(Math.min(x0, x1, x2))), maxx = Math.min(bx + bw - 1, Math.ceil(Math.max(x0, x1, x2)));
      const miny = Math.max(by, Math.floor(Math.min(y0, y1, y2))), maxy = Math.min(by + bh - 1, Math.ceil(Math.max(y0, y1, y2)));
      if (minx > maxx || miny > maxy) return;
      const inv = 1 / area, d0 = (y1 - y2) * inv, d1 = (y2 - y0) * inv, d2 = -d0 - d1, eps = -1e-7;
      const dk = d0 * a[2] + d1 * b[2] + d2 * c[2], dq = d0 * a[3] + d1 * b[3] + d2 * c[3], du = d0 * a[4] + d1 * b[4] + d2 * c[4], dv = d0 * a[5] + d1 * b[5] + d2 * c[5];
      const cx = minx + 0.5, maxU = tw - 1, maxV = th - 1, last = maxx - minx;
      for (let py = miny; py <= maxy; py++) {
        const cy = py + 0.5;
        const l0 = ((x1 - cx) * (y2 - cy) - (x2 - cx) * (y1 - cy)) * inv, l1 = ((x2 - cx) * (y0 - cy) - (x0 - cx) * (y2 - cy)) * inv, l2 = 1 - l0 - l1;
        let from = 0, to = last, t;
        if (d0 > 0) { t = Math.ceil((eps - l0) / d0); if (t > from) from = t; } else if (d0 < 0) { t = Math.floor((eps - l0) / d0); if (t < to) to = t; } else if (l0 < eps) continue;
        if (d1 > 0) { t = Math.ceil((eps - l1) / d1); if (t > from) from = t; } else if (d1 < 0) { t = Math.floor((eps - l1) / d1); if (t < to) to = t; } else if (l1 < eps) continue;
        if (d2 > 0) { t = Math.ceil((eps - l2) / d2); if (t > from) from = t; } else if (d2 < 0) { t = Math.floor((eps - l2) / d2); if (t < to) to = t; } else if (l2 < eps) continue;
        if (from > to) continue;
        let k = l0 * a[2] + l1 * b[2] + l2 * c[2] + dk * from, q = l0 * a[3] + l1 * b[3] + l2 * c[3] + dq * from, u = l0 * a[4] + l1 * b[4] + l2 * c[4] + du * from, v = l0 * a[5] + l1 * b[5] + l2 * c[5] + dv * from;
        const line = py - by, row = line * bw + minx - bx, end = row + to;
        if (row - line * bw + from < lo[line]) lo[line] = row - line * bw + from;
        if (row - line * bw + to > hi[line]) hi[line] = row - line * bw + to;
        let i = row + from;
        const n = to - from, qe = q + dq * n;
        if (n > 4 * (Math.abs((u + du * n) / qe - u / q) + Math.abs((v + dv * n) / qe - v / q) + 1)) {
          // big texels: find where the next one starts and fill up to there
          while (i <= end) {
            let tx = Math.floor(u / q), ty = Math.floor(v / q), run = end - i + 1, s = du - tx * dq;
            if (s < 0) { s = (tx * q - u) / s; if (s < run) run = s; }
            s = du - (tx + 1) * dq; if (s > 0) { s = ((tx + 1) * q - u) / s; if (s < run) run = s; }
            s = dv - ty * dq; if (s < 0) { s = (ty * q - v) / s; if (s < run) run = s; }
            s = dv - (ty + 1) * dq; if (s > 0) { s = ((ty + 1) * q - v) / s; if (s < run) run = s; }
            run = run < 1 ? 1 : Math.ceil(run);
            if (tx < 0) tx = 0; else if (tx > maxU) tx = maxU;
            if (ty < 0) ty = 0; else if (ty > maxV) ty = maxV;
            const ti = ty * tw + tx, e = Math.min(end, i + run - 1);
            if (!cutout || P[ti] >>> 31) {
              const p = C[ti] || (C[ti] = dim(P[ti], l));
              for (let j = i, z = k; j <= e; j++, z += dk) if (z > zb[j]) { zb[j] = z; col[j] = p; fid[j] = id; texel[j] = ti; }
            }
            i += run; k += dk * run; q += dq * run; u += du * run; v += dv * run;
          }
        } else for (; i <= end; i++, k += dk, q += dq, u += du, v += dv) {
          if (k <= zb[i]) continue;
          let tx = Math.floor(u / q), ty = Math.floor(v / q);
          if (tx < 0) tx = 0; else if (tx > maxU) tx = maxU;
          if (ty < 0) ty = 0; else if (ty > maxV) ty = maxV;
          const ti = ty * tw + tx;
          if (cutout && !(P[ti] >>> 31)) continue;
          zb[i] = k; col[i] = C[ti] || (C[ti] = dim(P[ti], l)); fid[i] = id; texel[i] = ti;
        }
      }
    }

    const LIGHT = (l => [0.55 / l, 0.85 / l, 0.35 / l])(Math.hypot(0.55, 0.85, 0.35));
    const GRAY = { w: 1, h: 1, px: new Uint32Array([0xffc8c8c8]) };
    R.render = (model, cam, W, H, tex, opts) => {
      tex = tex || GRAY; opts = opts || {};
      const S = R.setup(cam, W, H), objects = model.objects.$, count = $N(model.objects), proj = [undefined], all = [undefined], cams = [];
      let x0 = W, y0 = H, x1 = 0, y1 = 0;
      for (let oi = 1; oi <= count; oi++) {
        const o = objects[oi], scr = new T(), cv = [undefined], n = o.hidden ? 0 : $N(o.verts);
        for (let i = 1; i <= n; i++) {
          const p = o.verts.$[i].$, dx = p[1] - S.ex, dy = p[2] - S.ey, dz = p[3] - S.ez;
          const x = dx * S.rx + dz * S.rz, y = dx * S.ux + dy * S.uy + dz * S.uz, z = dx * S.fx + dy * S.fy + dz * S.fz;
          cv.push([x, y, z]);
          if (z >= NEAR) {
            const k = S.ortho ? S.oscale : S.focal / z, sx = W / 2 + x * k, sy = H / 2 - y * k;
            $S_(scr, i, new T([undefined, sx, sy, z]));
            if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
          } else { x0 = y0 = 0; x1 = W; y1 = H; }
        }
        cams.push(cv);
        proj.push($set(new T(), { scr, front: new T() }));
      }
      x0 = Math.max(0, Math.floor(x0) - 1); y0 = Math.max(0, Math.floor(y0) - 1);
      let bw = Math.max(0, Math.min(W, Math.ceil(x1) + 1) - x0), bh = Math.max(0, Math.min(H, Math.ceil(y1) + 1) - y0);
      if (!bw || !bh) bw = bh = 0;
      const N = bw * bh;
      if (N > size) { size = N; zb = new Float64Array(N); fid = new Int32Array(N); texel = new Int32Array(N); }
      zb.fill(-Infinity, 0, N); col = new Uint32Array(N); lo = new Int32Array(bh).fill(bw); hi = new Int32Array(bh).fill(-1);
      const shades = new Map(), project = (p, k, u, v) => S.ortho ? [W / 2 + p[0] * S.oscale, H / 2 - p[1] * S.oscale, -p[2], 1, u, v] : [W / 2 + p[0] * S.focal * k, H / 2 - p[1] * S.focal * k, k, k, u * k, v * k];
      const faceNormal = $UNWRAP.faceNormal;
      for (let oi = 1; oi <= count; oi++) {
        const o = objects[oi], cv = cams[oi - 1], front = proj[oi].front, faces = o.faces.$, nf = o.hidden ? 0 : $N(o.faces);
        for (let fi = 1; fi <= nf; fi++) {
          const f = faces[fi], vs = f.v.$, n = $N(f.v), p0 = o.verts.$[vs[1]].$;
          faceNormal(o.verts, f);
          let [nx, ny, nz] = $r;
          const facing = S.ortho ? -(nx * S.fx + ny * S.fy + nz * S.fz) : nx * (S.ex - p0[1]) + ny * (S.ey - p0[2]) + nz * (S.ez - p0[3]);
          $S_(front, fi, facing > 0);
          if (!f.uv || !(facing > 0 || o.doubleSided)) continue;
          let shade = 1;
          if (opts.light !== false) { const d = (nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) * (facing <= 0 ? -1 : 1); shade = 0.5 + 0.5 * Math.max(0, d); }
          const l = level(shade), id = oi * FACE + fi;
          shades.set(id, l);
          // in front of the near plane only
          let pts = [], near = false;
          for (let k = 1; k <= n; k++) { const p = cv[vs[k]], q = f.uv.$[k].$; pts.push([p[0], p[1], p[2], q[1], q[2]]); if (p[2] < NEAR) near = true; }
          if (near) {
            const cut = [];
            pts.forEach((p, k) => {
              const q = pts[(k + 1) % pts.length], pin = p[2] >= NEAR;
              if (pin) cut.push(p);
              if (pin !== q[2] >= NEAR) { const t = (NEAR - p[2]) / (q[2] - p[2]); cut.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, NEAR, p[3] + (q[3] - p[3]) * t, p[4] + (q[4] - p[4]) * t]); }
            });
            pts = cut;
          }
          if (pts.length < 3) continue;
          const C = table(tex, l), sv = pts.map(p => project(p, 1 / p[2], p[3], p[4]));
          for (let k = 2; k < sv.length; k++) triangle(sv[0], sv[k - 1], sv[k], id, x0, y0, bw, bh, tex.w, tex.h, tex.px, C, l, opts.cutout);
        }
      }
      for (let oi = 1; oi <= count; oi++) {
        all.push(proj[oi].scr);
        const nv = objects[oi].nv;
        if (nv !== undefined) { const own = new T(); for (let i = 1; i <= nv; i++) $S_(own, i, all[oi].$[i]); proj[oi].scr = own; }
      }
      last = { lo, hi };
      return $set(new T(), { W, H, x: x0, y: y0, w: bw, h: bh, bytes: col, zb, col, fid, texel, shades, S, proj: new T(proj), all: new T(all) });
    };
    let last = null;

    R.recolor = (res, model, tex, old) => {
      const Q = new Uint8Array(tex.w * tex.h), { zb, col, fid, texel, w } = res;
      for (const i of old.$m.keys()) Q[i - 1] = 1;
      let x0 = w, y0 = res.h, x1 = -1, y1 = -1;
      for (let i = 0, n = w * res.h; i < n; i++) if (zb[i] !== -Infinity && Q[texel[i]]) {
        const l = res.shades.get(fid[i]), x = i % w, y = (i - x) / w, t = texel[i], C = table(tex, l);
        col[i] = C[t] || (C[t] = dim(tex.px[t], l));
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      if (x1 < 0) return multi([undefined]);
      const img = new Img(x1 - x0 + 1, y1 - y0 + 1);
      for (let y = y0; y <= y1; y++) img.px.set(col.subarray(y * w + x0, y * w + x1 + 1), (y - y0) * img.width);
      return multi([img, x0, y0]);
    };
  },
  unwrap(m) { $UNWRAP = m; },
  // the canvas here has all the letters itself
  font(m) { m.wrap = gc => gc; },
};
let $UNWRAP, $R;

// everything the picture of the model depends on, except the texture
app_.pictureChanged = (() => {
  let buf = new Float64Array(4096), len = -1, lastKey = "";
  return (E, model, W, H, key) => {
    let n = 0, moved = false;
    const put = v => { if (n === buf.length) { const b = new Float64Array(n * 2); b.set(buf); buf = b; } if (buf[n] !== v) { buf[n] = v; moved = true; } n++; };
    const c = E.cam, is = v => v !== undefined && v !== false ? 1 : 0;
    for (const v of [W, H, c.tx, c.ty, c.tz, c.yaw, c.pitch, c.dist, c.fov, is(c.ortho), is(E.light), is(E.cutout)]) put(v);
    for (let i = 1, objects = model.objects.$; i <= $N(model.objects); i++) {
      const o = objects[i], vs = o.verts.$, fs = o.faces.$, nv = $N(o.verts), nf = $N(o.faces);
      put(is(o.hidden)); put(is(o.doubleSided)); put(nv); put(nf);
      for (let k = 1; k <= nv; k++) { const p = vs[k].$; put(p[1]); put(p[2]); put(p[3]); }
      for (let k = 1; k <= nf; k++) {
        const v = fs[k].v.$, uv = fs[k].uv;
        put(v.length);
        for (let j = 1; j < v.length; j++) { put(v[j]); if (uv) { const q = uv.$[j].$; put(q[1]); put(q[2]); } }
      }
    }
    if (n !== len || key !== lastKey) moved = true;
    len = n; lastKey = key;
    return moved;
  };
})();

const $MODULES = {

plugin: function(){let $t1;
let NS="aseprite3d";
let OLD_NS="pikselpoli3d";
let lang,flags,tr;
let mesh,unwrap,render,objio,glbio,edit,pick,gizmo,viewcube,ops,icons,anim,timeline,colors;
let E;
let prefs=new T();
let startModal,startLoopCut,startSlide;
let more=new T();
let ACTIONS=new T([undefined,new T([undefined,"select","Select Box","W"]),new T([undefined,"move","Move","G"]),new T([undefined,"rotate","Rotate","R"]),new T([undefined,"scale","Scale","S"]),new T([undefined,"paint","Paint","B"]),new T([undefined,"mode","Object / Edit Mode","Tab"]),new T([undefined,"vert","Vertex Select","1"]),new T([undefined,"edge","Edge Select","2"]),new T([undefined,"face","Face Select","3"]),new T([undefined,"all","Select All","A"]),new T([undefined,"none","Select None","Alt+A"]),new T([undefined,"invert","Invert Selection","Ctrl+I"]),new T([undefined,"linked","Select Linked","L"]),new T([undefined,"extrude","Extrude Faces","E"]),new T([undefined,"inset","Inset Faces","I"]),new T([undefined,"bevel","Bevel Edges","Ctrl+B"]),new T([undefined,"loopcut","Loop Cut","Ctrl+R"]),new T([undefined,"merge","Merge at Center","M"]),new T([undefined,"fill","Fill","F"]),new T([undefined,"separate","Separate","P"]),new T([undefined,"delete","Delete","X"]),new T([undefined,"duplicate","Duplicate","Shift+D"]),new T([undefined,"copy","Copy","Ctrl+C"]),new T([undefined,"paste","Paste","Ctrl+V"]),new T([undefined,"join","Join","Ctrl+J"]),new T([undefined,"rename","Rename","F2"]),new T([undefined,"add","Add","Shift+A"]),new T([undefined,"hide","Hide","H"]),new T([undefined,"unhide","Show Hidden","Alt+H"]),new T([undefined,"unwrap","Unwrap","U"]),new T([undefined,"mirror","Mirror X","Shift+M"]),new T([undefined,"xray","X-Ray","Alt+Z"]),new T([undefined,"frame","Frame All","Home"]),new T([undefined,"ortho","Perspective / Ortho","Num5"]),new T([undefined,"front","Front View","Num1"]),new T([undefined,"back","Back View","Ctrl+Num1"]),new T([undefined,"right","Right View","Num3"]),new T([undefined,"left","Left View","Ctrl+Num3"]),new T([undefined,"top","Top View","Num7"]),new T([undefined,"bottom","Bottom View","Ctrl+Num7"]),new T([undefined,"full","Fullscreen","Ctrl+Space"]),new T([undefined,"timeline","Timeline","T"]),new T([undefined,"play","Play","Space"]),new T([undefined,"key","Insert Key","K"]),new T([undefined,"prevframe","Previous Frame","Left"]),new T([undefined,"nextframe","Next Frame","Right"]),new T([undefined,"prevkey","Previous Key","Down"]),new T([undefined,"nextkey","Next Key","Up"]),new T([undefined,"pasteflip","Paste Pose Flipped","Ctrl+Shift+V"]),new T([undefined,"resetpose","Reset Pose","Alt+R"]),new T([undefined,"nextfile","Next File","PageDown"]),new T([undefined,"prevfile","Previous File","PageUp"]),new T([undefined,"parent","Set Parent","Ctrl+P"]),new T([undefined,"unparent","Clear Parent","Alt+P"]),new T([undefined,"fly","Fly Around","Shift+F"]),new T([undefined,"uvedit","UV Editor","Shift+U"]),new T([undefined,"ik","IK","Shift+I"]),new T([undefined,"group","Group","Ctrl+G"]),new T([undefined,"ungroup","Ungroup","Ctrl+Shift+G"]),new T([undefined,"lock","Lock","Shift+L"]),new T([undefined,"objlist","Object List","Shift+O"]),new T([undefined,"mirrormod","Mirror Modifier","Ctrl+M"])]);
let RUN=new T();
let keyFor=function(id){let $t1,$t2,$t3,$t4;
let k=$G(prefs,("key_"+$str(id)));
if((($t1=k)!==undefined&&$t1!==false)){return($t2=k,$r=undefined,$t2);
}
{const $i0a=ACTIONS.$;if($i0a!==undefined)for(let $i0=1;;$i0++){let a=$i0a[$i0];if(a===undefined)break;let _=$i0;if((a.$[1]===id)){return($t3=a.$[3],$r=undefined,$t3);
}
}}
return($t4="",$r=undefined,$t4);
};
let KEY_CODES=$set(new T(),{Tab:"Tab",Delete:"Delete",Escape:"Esc",Enter:"Enter",NumpadEnter:"Enter",Space:"Space",Backspace:"Backspace",Home:"Home",End:"End",PageUp:"PageUp",PageDown:"PageDown",Insert:"Insert",Minus:"-",NumpadSubtract:"-",Period:".",NumpadDecimal:".",ArrowLeft:"Left",ArrowRight:"Right",ArrowUp:"Up",ArrowDown:"Down"});
let keyName=function(ev){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
let code=(($t1=ev.code)===undefined||$t1===false?"":$t1),key=(($t2=ev.key)===undefined||$t2===false?"":$t2);
let pad=$S.match(code, "^Numpad(%d)$");
let k$1=(($t3=(($t4=(($t5=(($t6=$S.match(code, "^Key(%a)$"))===undefined||$t6===false?$S.match(code, "^Digit(%d)$"):$t6))===undefined||$t5===false?((($t7=pad)===undefined||$t7===false?$t7:("Num"+$str(pad)))):$t5))===undefined||$t4===false?$S.match(code, "^F%d+$"):$t4))===undefined||$t3===false?$G(KEY_CODES,code):$t3);
if((($t8=k$1)!==undefined&&$t8!==false)){return k$1;
}
if((key==="\x09")){return "Tab";
}
if((((key!=="")&&($S.byte(key)>32))&&($S.byte(key)!==127))){return $S.upper(key);
}
return undefined;
};
let chordOf=function(ev$1){let $t1,$t2,$t3,$t4;
let k$2=keyName(ev$1);
if(!(($t1=k$2)!==undefined&&$t1!==false)){return undefined;
}
return ($str((((($t2=ev$1.ctrlKey)!==undefined&&$t2!==false)?"Ctrl+":"")))+($str((((($t3=ev$1.altKey)!==undefined&&$t3!==false)?"Alt+":"")))+($str((((($t4=ev$1.shiftKey)!==undefined&&$t4!==false)?"Shift+":"")))+$str(k$2))));
};
let loadModules=function(plugin){let base=$L.app.fs.joinPath(plugin.path,"src");
lang=$L.dofile($L.app.fs.joinPath(base,"lang.lua"));
flags=$L.dofile($L.app.fs.joinPath(base,"flags.lua"));
more.font=$L.dofile($L.app.fs.joinPath(base,"font.lua"));
tr=lang.tr;
mesh=$L.dofile($L.app.fs.joinPath(base,"mesh.lua"));
unwrap=$L.dofile($L.app.fs.joinPath(base,"unwrap.lua"));
render=$L.dofile($L.app.fs.joinPath(base,"render.lua"));
objio=$L.dofile($L.app.fs.joinPath(base,"objio.lua"));
glbio=$L.dofile($L.app.fs.joinPath(base,"glbio.lua"));
edit=$L.dofile($L.app.fs.joinPath(base,"edit.lua"));
pick=$L.dofile($L.app.fs.joinPath(base,"pick.lua"));
gizmo=$L.dofile($L.app.fs.joinPath(base,"gizmo.lua"));
gizmo.init(render,tr);
viewcube=$L.dofile($L.app.fs.joinPath(base,"viewcube.lua"));
render.init(unwrap);
mesh.init(tr);
objio.init(tr);
viewcube.init(tr);
ops=$L.dofile($L.app.fs.joinPath(base,"ops.lua"));
icons=$L.dofile($L.app.fs.joinPath(base,"icons.lua"));
anim=$L.dofile($L.app.fs.joinPath(base,"anim.lua"));
anim.init(mesh.full);
glbio.init(tr,anim);
timeline=$L.dofile($L.app.fs.joinPath(base,"timeline.lua"));
colors=$L.dofile($L.app.fs.joinPath(base,"colors.lua"));
more.refs=$L.dofile($L.app.fs.joinPath(base,"refs.lua"));
more.refs.init(render);
more.spin=$L.dofile($L.app.fs.joinPath(base,"spin.lua"));
more.spin.init(render,anim,mesh.shown);
more.ik=$L.dofile($L.app.fs.joinPath(base,"ik.lua"));
more.ik.init(anim);
more.uvops=$L.dofile($L.app.fs.joinPath(base,"uvops.lua"));
more.uvedit=$L.dofile($L.app.fs.joinPath(base,"uvedit.lua"));
more.glbin=$L.dofile($L.app.fs.joinPath(base,"glbin.lua"));
more.glbin.init(tr,anim);
more.objlist=$L.dofile($L.app.fs.joinPath(base,"objlist.lua"));
more.base=base;
};
let activeSprite=function(){let $t1,$t2;
return($t1=(($t2=$L.app.sprite)===undefined||$t2===false?$L.app.activeSprite:$t2),$r=undefined,$t1);
};
let activeFrame=function(){let $t1,$t2;
return($t1=(($t2=$L.app.frame)===undefined||$t2===false?$L.app.activeFrame:$t2),$r=undefined,$t1);
};
let activeTool=function(){let $t1,$t2;
return($t1=(($t2=$L.app.tool)===undefined||$t2===false?$L.app.activeTool:$t2),$r=undefined,$t1);
};
let PAINT_TOOLS_SKIP=$set(new T(),{move:true,hand:true,zoom:true,rectangle_marquee:true,elliptical_marquee:true,lasso:true,polygonal_lasso:true,magic_wand:true,slice:true,text:true});
let readModelString=function(spr){let $t1,$t2,$t3;
{const $i1a=new T([undefined,NS,OLD_NS]).$;if($i1a!==undefined)for(let $i1=1;;$i1++){let ns=$i1a[$i1];if(ns===undefined)break;let _$1=$i1;let ok=($t1=[...$X($L.pcall(function(){return mesh.unpack(spr.properties(ns).model);
}))])[0],s=$t1[1];
if(((($t2=ok)!==undefined&&$t2!==false)&&(($t3=s)!==undefined&&$t3!==false))){return s;
}
}}
return undefined;
};
let loadModel=function(spr$1){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12;
let s$1=readModelString(spr$1);
let m=mesh.deserialize(s$1);
if(!(($t1=m)!==undefined&&$t1!==false)){m=mesh.newModel(spr$1.width,spr$1.height);
}
$t2=spr$1.width;$t3=spr$1.height;m.texW=$t2;m.texH=$t3;
let picked=new T();
if(((($t4=E.model)!==undefined&&$t4!==false)&&(($t5=E.osel)!==undefined&&$t5!==false))){{const $i2a=E.model.objects.$;if($i2a!==undefined)for(let $i2=1;;$i2++){let o=$i2a[$i2];if(o===undefined)break;let i=$i2;if((($t6=$G(E.osel,o))!==undefined&&$t6!==false)){$P(picked,$G(m.objects,i));
}
}}
}
E.osel=new T();
{const $i3a=picked.$;if($i3a!==undefined)for(let $i3=1;;$i3++){let o$1=$i3a[$i3];if(o$1===undefined)break;let _$2=$i3;$S_(E.osel,o$1,true);
}}
E.model=m;
E.savedStr=s$1;
E.modal=undefined;
anim.ensure(m);
$t7=new T();$t8=undefined;$t9=undefined;$t10=undefined;E.tmp=$t7;E.posed=$t8;E.shown=$t9;E.grab=$t10;
if(((($t11=E.sel)!==undefined&&$t11!==false)&&!(($t12=$G(m.objects,E.sel))!==undefined&&$t12!==false))){E.sel=undefined;
}
};
let saveModel=function(label){let $t1,$t2;
let spr$2=E.sprite;
if(!(($t1=spr$2)!==undefined&&$t1!==false)){{$r=undefined;return;}
}
anim.ensure(E.model);
E.model.view=mesh.copy(E.cam);
let s$2=mesh.serialize(E.model);
E.savedStr=s$2;
$L.app.transaction((($t2=label)===undefined||$t2===false?tr("3D: edit"):$t2),function(){spr$2.properties(NS).model=mesh.pack(s$2);
$r=undefined;});
$r=undefined;};
let textureFrame=function(){let $t1,$t2,$t3,$t4,$t5,$t6,$t7;
let spr$3=E.sprite;
if((($t1=anim.hasPaint(E.model))!==undefined&&$t1!==false)){let k$3=(($t2=timeline.posing())===undefined||$t2===false?$t2:anim.paintAt(timeline.clip(),E.frame));
return (($t3=(($t4=(($t5=k$3)===undefined||$t5===false?$t5:(k$3.tex<=$N(spr$3.frames))))===undefined||$t4===false?$t4:k$3.tex))===undefined||$t3===false?1:$t3);
}
return (($t6=(($t7=((activeSprite()===spr$3)&&activeFrame()))===undefined||$t7===false?$t7:activeFrame().frameNumber))===undefined||$t6===false?1:$t6);
};
let refreshTexture=function(fr){let $t1,$t2,$t3;
let spr$4=E.sprite;
let img=$L.Image(spr$4.width,spr$4.height,$L.ColorMode.RGB);
fr=(($t1=fr)===undefined||$t1===false?textureFrame():$t1);
img.drawSprite(spr$4,fr);
E.texFrame=fr;
E.texImg=img;
E.tex=render.decodeImage(img,E.tex);
E.texDirty=false;
$t2=spr$4.width;$t3=spr$4.height;E.model.texW=$t2;E.model.texH=$t3;
};
let setStatus=function(msg){E.msg=msg;
};
if((($t1=$L.app.os)!==undefined&&$t1!==false)){more.linux=($L.app.os.linux===true);
}else{more.linux=($L.app.fs.pathSeparator==="/");
}
more.redraw=function(){let $t1,$t2,$t3,$t4;
let e=E;
if(!((($t1=more.linux)!==undefined&&$t1!==false)&&(($t2=more.inMove)!==undefined&&$t2!==false))){return e.dlg.repaint();
}
if((($t3=e.waitPaint)!==undefined&&$t3!==false)){e.latePaint=true;
return;
}
e.dlg.repaint();
let t;
t=$L.Timer($set(new T(),{interval:Math.max((1/60),Math.min(0.1,(($t4=e.paintTime)===undefined||$t4===false?0:$t4))),ontick:function(){let $t1;
t.stop();
e.waitPaint=undefined;
if(((E!==e)||!(($t1=e.latePaint)!==undefined&&$t1!==false))){return;
}
e.latePaint=undefined;
more.inMove=true;
more.redraw();
more.inMove=false;
}}));
e.waitPaint=t;
t.start();
};
more.moving=function(fn){return function(ev$2){let $t1,$t2;
more.inMove=true;
let ok$1=($t1=[...$X($L.pcall(fn,ev$2))])[0],err=$t1[1];
more.inMove=false;
if(!(($t2=ok$1)!==undefined&&$t2!==false)){$L.error(err,0);
}
$r=undefined;};
};
let repaint=function(){let $t1,$t2;
if(((($t1=E)!==undefined&&$t1!==false)&&(($t2=E.dlg)!==undefined&&$t2!==false))){E.dirty3d=true;
more.redraw();
}
$r=undefined;};
let later=function(fn$1){let t$1;
t$1=$L.Timer($set(new T(),{interval:0.01,ontick:function(){let $t1,$t2,$t3;
t$1.stop();
if(!(($t1=E)!==undefined&&$t1!==false)){return;
}
E.drag=undefined;
let ok$2=($t2=[...$X($L.pcall(fn$1))])[0],err$1=$t2[1];
if(!(($t3=ok$2)!==undefined&&$t3!==false)){$L.app.alert($set(new T(),{title:"Aseprite3D",text:$L.tostring(err$1)}));
}
repaint();
}}));
t$1.start();
$r=undefined;};
let turnCamera=function(yaw,pitch){let $t1;
let cam=E.cam;
let y0=cam.yaw,p0=cam.pitch;
let y1=viewcube.shortest(y0,yaw);
if((($t1=E.camTween)!==undefined&&$t1!==false)){E.camTween.stop();
}
let k$4=0,N=8;
let t$2;
t$2=$L.Timer($set(new T(),{interval:0.016,ontick:function(){let $t1;
k$4=(k$4+1);
if((!(($t1=E)!==undefined&&$t1!==false)||(E.cam!==cam))){t$2.stop();
return;
}
let a$1=(k$4/N);
a$1=((a$1*a$1)*((3-(2*a$1))));
cam.yaw=(y0+(((y1-y0))*a$1));
cam.pitch=(p0+(((pitch-p0))*a$1));
if((k$4>=N)){t$2.stop();
E.camTween=undefined;
}
repaint();
}}));
E.camTween=t$2;
t$2.start();
};
let spriteAlive=function(spr$5){let $t1,$t2,$t3;
if(!(($t1=spr$5)!==undefined&&$t1!==false)){return false;
}
let ok$3=($t2=[...$X($L.pcall(function(){let $t1;
return($t1=spr$5.width,$r=undefined,$t1);
}))])[0],w=$t2[1];
return (($t3=ok$3)===undefined||$t3===false?$t3:(w!==undefined));
};
more.realFace=function(fid){let $t1,$t2,$t3,$t4;
let o$2=(($t1=E.shown)===undefined||$t1===false?$t1:$G(E.shown.objects,Math.floor(fid/render.FACE_MUL)));
let from=(($t2=(($t3=o$2)===undefined||$t3===false?$t3:o$2.source))===undefined||$t2===false?$t2:$G(o$2.source,$mod(fid,render.FACE_MUL)));
return ((($t4=from)!==undefined&&$t4!==false)?((Math.floor(fid/render.FACE_MUL)*render.FACE_MUL)+from):fid);
};
more.pickable=function(fid$1){let $t1,$t2,$t3;
let o$3=(($t1=fid$1)===undefined||$t1===false?$t1:$G(E.model.objects,Math.floor(fid$1/render.FACE_MUL)));
if(((($t2=o$3)!==undefined&&$t2!==false)&&(($t3=o$3.locked)!==undefined&&$t3!==false))){return 0;
}
return fid$1;
};
let hitAt=function(x,y){let $t1,$t2,$t3,$t4;
let res=E.last;
if(!(($t1=res)!==undefined&&$t1!==false)){return($t2=undefined,$r=undefined,$t2);
}
let px=Math.floor((x/res.scale)),py=Math.floor((y/res.scale));
if(((((px<0)||(py<0))||(px>=res.W))||(py>=res.H))){return($t3=undefined,$r=undefined,$t3);
}
let fid$2=($t4=[...$X(render.at(res,px,py))])[0],texel=$t4[1];
return($r=[more.realFace(fid$2),texel,px,py])[0];
};
let selectedObj=function(){let $t1,$t2,$t3;
return($t1=(($t2=(($t3=E.sel)===undefined||$t3===false?$t3:$G(E.model.objects,E.sel)))===undefined||$t2===false?undefined:$t2),$r=undefined,$t1);
};
let selObjs=function(){let $t1,$t2,$t3,$t4,$t5,$t6;
let a$2=selectedObj();
if(!(($t1=a$2)!==undefined&&$t1!==false)){return($t2=new T(),$r=undefined,$t2);
}
if(!(($t3=$G(E.osel,a$2))!==undefined&&$t3!==false)){return($t4=new T([undefined,a$2]),$r=undefined,$t4);
}
let l=new T();
{const $i4a=E.model.objects.$;if($i4a!==undefined)for(let $i4=1;;$i4++){let o$4=$i4a[$i4];if(o$4===undefined)break;let _$3=$i4;if((($t5=$G(E.osel,o$4))!==undefined&&$t5!==false)){$P(l,o$4);
}
}}
return($t6=l,$r=undefined,$t6);
};
let selectObjs=function(list,active){let $t1,$t2,$t3;
$t1=new T();$t2=undefined;E.osel=$t1;E.sel=$t2;
{const $i5a=list.$;if($i5a!==undefined)for(let $i5=1;;$i5++){let o$5=$i5a[$i5];if(o$5===undefined)break;let _$4=$i5;$S_(E.osel,o$5,true);
}}
active=(($t3=active)===undefined||$t3===false?$G(list,$N(list)):$t3);
{const $i6a=E.model.objects.$;if($i6a!==undefined)for(let $i6=1;;$i6++){let o$6=$i6a[$i6];if(o$6===undefined)break;let i$1=$i6;if((o$6===active)){E.sel=i$1;
}
}}
};
let clearSel=function(){let $t1,$t2,$t3;
$t1=new T();$t2=new T();$t3=new T();E.fsel=$t1;E.vsel=$t2;E.esel=$t3;
};
let selVerts=function(o$7){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
let set=new T();
if((E.smode==="vert")){{const $i7t=E.vsel;for(const $i7 of $K($i7t)){let $i7v=$G($i7t,$i7);if($i7v===undefined)continue;let v=$i7;if((($t1=$G(o$7.verts,v))!==undefined&&$t1!==false)){$S_(set,v,true);
}
}}
}else if((E.smode==="edge")){{const $i8t=E.esel;for(const $i8 of $K($i8t)){let $i8v=$G($i8t,$i8);if($i8v===undefined)continue;let k$5=$i8;let a$3=($t2=[...$X(ops.ends(k$5))])[0],b=$t2[1];
if(((($t3=$G(o$7.verts,a$3))!==undefined&&$t3!==false)&&(($t4=$G(o$7.verts,b))!==undefined&&$t4!==false))){$t5=true;$t6=true;$S_(set,a$3,$t5);$S_(set,b,$t6);
}
}}
}else{set=edit.selectedVerts(o$7,E.fsel);
}
return (($t7=(($t8=$L.next(set))===undefined||$t8===false?$t8:set))===undefined||$t7===false?undefined:$t7);
};
let syncSel=function(from$1){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9;
let o$8=selectedObj();
if(!(($t1=o$8)!==undefined&&$t1!==false)){return clearSel();
}
from$1=(($t2=from$1)===undefined||$t2===false?E.smode:$t2);
if((from$1==="face")){E.vsel=edit.selectedVerts(o$8,E.fsel);
E.esel=new T();
{const $i9t=E.fsel;for(const $i9 of $K($i9t)){let $i9v=$G($i9t,$i9);if($i9v===undefined)continue;let fi=$i9;let v$1=$G(o$8.faces,fi).v;
for(let k$6=1,k$6$e=$N(v$1);k$6<=k$6$e;k$6++){$S_(E.esel,ops.ekey($G(v$1,k$6),$G(v$1,($mod(k$6,$N(v$1))+1))),true);
}
}}
return;
}
if((from$1==="edge")){E.vsel=new T();
{const $i10t=E.esel;for(const $i10 of $K($i10t)){let $i10v=$G($i10t,$i10);if($i10v===undefined)continue;let k$7=$i10;let a$4=($t3=[...$X(ops.ends(k$7))])[0],b$1=$t3[1];
$t4=true;$t5=true;$S_(E.vsel,a$4,$t4);$S_(E.vsel,b$1,$t5);
}}
}else{E.esel=new T();
}
E.fsel=new T();
{const $i11a=o$8.faces.$;if($i11a!==undefined)for(let $i11=1;;$i11++){let f=$i11a[$i11];if(f===undefined)break;let fi$1=$i11;let all=true;
{const $i12a=f.v.$;if($i12a!==undefined)for(let $i12=1;;$i12++){let v$2=$i12a[$i12];if(v$2===undefined)break;let k$8=$i12;let w$1=$G(f.v,($mod(k$8,$N(f.v))+1));
if((((from$1==="vert")&&(($t6=$G(E.vsel,v$2))!==undefined&&$t6!==false))&&(($t7=$G(E.vsel,w$1))!==undefined&&$t7!==false))){$S_(E.esel,ops.ekey(v$2,w$1),true);
}
if(!(($t8=$G(E.vsel,v$2))!==undefined&&$t8!==false)){all=false;
}
}}
if((($t9=all)!==undefined&&$t9!==false)){$S_(E.fsel,fi$1,true);
}
}}
};
let setSelectMode=function(m$1){let $t1;
if((E.mode!=="edit")){return;
}
E.smode=m$1;
if(((m$1==="edge")&&(($t1=selectedObj())!==undefined&&$t1!==false))){syncSel("edge");
}
E.msg=undefined;
};
let fillFace=function(spr$6,tool,fid$3,tx,ty){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11;
let o$9=$G(E.model.objects,Math.floor(fid$3/render.FACE_MUL));
let f$1=(($t1=o$9)===undefined||$t1===false?$t1:$G(o$9.faces,$mod(fid$3,render.FACE_MUL)));
if(!((($t2=f$1)!==undefined&&$t2!==false)&&(($t3=f$1.uv)!==undefined&&$t3!==false))){return;
}
let x0=$L.math.huge,y0$1=$L.math.huge,x1=(-$L.math.huge),y1$1=(-$L.math.huge);
{const $i13a=f$1.uv.$;if($i13a!==undefined)for(let $i13=1;;$i13++){let c=$i13a[$i13];if(c===undefined)break;let _$5=$i13;$t4=Math.min(x0,c.$[1]);$t5=Math.min(y0$1,c.$[2]);x0=$t4;y0$1=$t5;
$t6=Math.max(x1,c.$[1]);$t7=Math.max(y1$1,c.$[2]);x1=$t6;y1$1=$t7;
}}
$t8=Math.floor(x0);$t9=Math.floor(y0$1);x0=$t8;y0$1=$t9;
let w$2=Math.max(1,(Math.ceil(x1)-x0)),h=Math.max(1,(Math.ceil(y1$1)-y0$1));
let ok$4=($t10=[...$X($L.pcall(function(){$L.app.transaction(tr("3D: fill face"),function(){let $t1,$t2,$t3,$t4;
let old=$L.Selection();
let had=!(($t1=spr$6.selection.isEmpty)!==undefined&&$t1!==false);
if((($t2=had)!==undefined&&$t2!==false)){old.add(spr$6.selection);
}
spr$6.selection=$L.Selection($L.Rectangle(x0,y0$1,w$2,h));
$L.app.useTool($set(new T(),{tool:tool,color:$L.app.fgColor,bgColor:$L.app.bgColor,points:new T([undefined,$L.Point(tx,ty)]),layer:(($t3=$L.app.layer)===undefined||$t3===false?$L.app.activeLayer:$t3),frame:$G(spr$6.frames,E.paintOn)}));
if((($t4=had)!==undefined&&$t4!==false)){spr$6.selection=old;
}else{spr$6.selection.deselect();
}
$r=undefined;});
$r=undefined;}))])[0],err$2=$t10[1];
if(!(($t11=ok$4)!==undefined&&$t11!==false)){setStatus(tr("Fill failed: %s",$L.tostring(err$2)));
}
};
let strokeTexel=function(spr$7,tool$1,tid,slot,tx$1,ty$1,fid$4,first){let $t1,$t2,$t3,$t4,$t5,$t6,$t7;
if((tid==="paint_bucket")){if((($t1=first)!==undefined&&$t1!==false)){fillFace(spr$7,tool$1,fid$4,tx$1,ty$1);
}
return;
}
if((!(($t2=first)!==undefined&&$t2!==false)&&(tid==="gradient"))){return;
}
let lp=$G(E.lastPaint,slot);
if((((!(($t3=first)!==undefined&&$t3!==false)&&(($t4=lp)!==undefined&&$t4!==false))&&(lp.x===tx$1))&&(lp.y===ty$1))){return;
}
let pts;
if(((((($t5=lp)!==undefined&&$t5!==false)&&(lp.f===fid$4))&&(Math.abs((lp.x-tx$1))<=24))&&(Math.abs((lp.y-ty$1))<=24))){pts=new T([undefined,$L.Point(lp.x,lp.y),$L.Point(tx$1,ty$1)]);
}else{pts=new T([undefined,$L.Point(tx$1,ty$1)]);
}
$S_(E.lastPaint,slot,$set(new T(),{x:tx$1,y:ty$1,f:fid$4}));
let ok$5=($t6=[...$X($L.pcall(function(){let $t1;
$L.app.useTool($set(new T(),{tool:tool$1,color:$L.app.fgColor,bgColor:$L.app.bgColor,points:pts,layer:(($t1=$L.app.layer)===undefined||$t1===false?$L.app.activeLayer:$t1),frame:$G(spr$7.frames,E.paintOn)}));
$r=undefined;}))])[0],err$3=$t6[1];
if(!(($t7=ok$5)!==undefined&&$t7!==false)){setStatus(tr("Paint failed: %s",$L.tostring(err$3)));
}
};
let mirrorTexel=function(x$1,y$1){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9;
let res$1=E.last;
let px$1=(Math.floor((x$1/res$1.scale))+0.5),py$1=(Math.floor((y$1/res$1.scale))+0.5);
let ox=($t1=[...$X(render.ray(res$1.S,px$1,py$1))])[0],oy=$t1[1],oz=$t1[2],dx=$t1[3],dy=$t1[4],dz=$t1[5];
let hit=pick.raycast((($t2=E.shown)===undefined||$t2===false?E.model:$t2),ox,oy,oz,dx,dy,dz);
if(!(($t3=hit)!==undefined&&$t3!==false)){return($t4=undefined,$r=undefined,$t4);
}
if((Math.abs(hit.x)<1e-4)){return($t5=undefined,$r=undefined,$t5);
}
let m$2=pick.locate((($t6=E.shown)===undefined||$t6===false?E.model:$t6),(-hit.x),hit.y,hit.z,2e-3);
if((!(($t7=m$2)!==undefined&&$t7!==false)||!(($t8=m$2.u)!==undefined&&$t8!==false))){return($t9=undefined,$r=undefined,$t9);
}
let tw=E.model.texW,th=E.model.texH;
let tx$2=Math.max(0,Math.min((tw-1),Math.floor(m$2.u)));
let ty$2=Math.max(0,Math.min((th-1),Math.floor(m$2.v)));
return($r=[tx$2,ty$2,more.realFace(((m$2.oi*render.FACE_MUL)+m$2.fi))])[0];
};
let eachLayer=function(list$1,fn$2){let $t1;
{const $i14a=list$1.$;if($i14a!==undefined)for(let $i14=1;;$i14++){let l$1=$i14a[$i14];if(l$1===undefined)break;let _$6=$i14;if((($t1=l$1.isGroup)!==undefined&&$t1!==false)){eachLayer(l$1.layers,fn$2);
}else{fn$2(l$1);
}
}}
};
let paintKey=function(){let $t1,$t2,$t3;
let spr$8=E.sprite,clip=timeline.clip(),f$2=Math.floor(E.frame);
let old$1=anim.keyAt(clip,"paint",f$2);
if((((($t1=old$1)!==undefined&&$t1!==false)&&(anim.paintUses(E.model,old$1.tex)<2))&&(old$1.tex>1))){return($t2=old$1.tex,$r=undefined,$t2);
}
let from$2=textureFrame(),new$0;
$L.app.transaction(tr("3D: paint key"),function(){new$0=($N(spr$8.frames)+1);
spr$8.newEmptyFrame(new$0);
eachLayer(spr$8.layers,function(l$2){let $t1;
let cel=l$2.cel(from$2);
if((($t1=cel)!==undefined&&$t1!==false)){let c$1=spr$8.newCel(l$2,new$0,cel.image,cel.position);
c$1.opacity=cel.opacity;
}
$r=undefined;});
let k$9=anim.rest();
k$9.tex=new$0;
anim.setKey(clip,"paint",f$2,k$9,"step");
saveModel(tr("3D: paint key"));
$r=undefined;});
E.msg=tr("Paint key at frame %d",f$2);
return($t3=new$0,$r=undefined,$t3);
};
let paintFrame=function(){let $t1,$t2,$t3,$t4;
if((($t1=timeline.posing())!==undefined&&$t1!==false)){timeline.stop();
let f$3=Math.floor(E.frame);
let k$10=anim.keyAt(timeline.clip(),"paint",f$3);
if((((($t2=k$10)!==undefined&&$t2!==false)&&(anim.paintUses(E.model,k$10.tex)>1))||((!(($t3=k$10)!==undefined&&$t3!==false)&&(f$3>1))&&(($t4=E.autokey)!==undefined&&$t4!==false)))){return paintKey();
}
}
return textureFrame();
};
let showFrame=function(){let $t1,$t2;
if((!(($t1=anim.hasPaint(E.model))!==undefined&&$t1!==false)||(activeSprite()!==E.sprite))){{$r=undefined;return;}
}
let f$4=textureFrame();
if(((($t2=activeFrame())!==undefined&&$t2!==false)&&(activeFrame().frameNumber!==f$4))){$L.app.frame=$G(E.sprite.frames,f$4);
}
$r=undefined;};
let paintAt=function(x$2,y$2,first$1){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13;
let spr$9=E.sprite;
if((activeSprite()!==spr$9)){setStatus(tr("Open this model's sprite tab to paint on it."));
return;
}
let fid$5=($t1=[...$X(hitAt(x$2,y$2))])[0],t$3=$t1[1];
if((!(($t2=t$3)!==undefined&&$t2!==false)||(t$3<0))){E.lastPaint=new T();
return;
}
let on=$G(E.model.objects,Math.floor(fid$5/render.FACE_MUL));
if((((($t3=on)!==undefined&&$t3!==false)&&(($t4=on.locked)!==undefined&&$t4!==false))&&!((($t5=activeTool())!==undefined&&$t5!==false)&&(activeTool().id==="eyedropper")))){setStatus(tr("%s is locked",on.name));
E.lastPaint=new T();
return;
}
let tw$1=E.model.texW;
let tx$3=$mod(t$3,tw$1),ty$3=Math.floor(t$3/tw$1);
let tool$2=activeTool();
let tid$1=(($t6=(($t7=tool$2)===undefined||$t7===false?$t7:tool$2.id))===undefined||$t6===false?"pencil":$t6);
if((($t8=$G(PAINT_TOOLS_SKIP,tid$1))!==undefined&&$t8!==false)){$t9="pencil";$t10="pencil";tool$2=$t9;tid$1=$t10;
}
if((tid$1==="eyedropper")){let i$2=(t$3+1);
let p=$G(E.tex.P,i$2);
$L.app.fgColor=$L.Color($set(new T(),{r:((p&255)>>>0),g:((((p>>>8))&255)>>>0),b:((((p>>>16))&255)>>>0),a:(p>>>24)}));
return;
}
E.paintOn=paintFrame();
strokeTexel(spr$9,tool$2,tid$1,"a",tx$3,ty$3,fid$5,first$1);
if((($t11=E.mirror)!==undefined&&$t11!==false)){let mx=($t12=[...$X(mirrorTexel(x$2,y$2))])[0],my=$t12[1],mf=$t12[2];
if(((($t13=mx)!==undefined&&$t13!==false)&&!((mx===tx$3)&&(my===ty$3)))){strokeTexel(spr$9,tool$2,tid$1,"b",mx,my,mf,first$1);
}
}
E.texDirty=true;
};
let addShape=function(kind,segs){let $t1,$t2,$t3,$t4;
let m$3=E.model;
let obj;
if((kind==="cube")){obj=mesh.addCube(m$3,1);
}else if((kind==="plane")){obj=mesh.addPlane(m$3,1);
}else if((kind==="cylinder")){obj=mesh.addCylinder(m$3,(($t1=segs)===undefined||$t1===false?8:$t1),0.5,1);
}else if((kind==="cone")){obj=mesh.addCone(m$3);
}else if((kind==="sphere")){obj=mesh.addSphere(m$3);
}else if((kind==="torus")){obj=mesh.addTorus(m$3);
}
let ok$6=($t2=[...$X(unwrap.unwrap(m$3,new T([undefined,obj]),m$3.density))])[0],d=$t2[1];
if(!(($t3=ok$6)!==undefined&&$t3!==false)){$L.table.remove(m$3.objects);
$L.app.alert($set(new T(),{title:"Aseprite3D",text:new T([undefined,tr("No room left on the texture for this shape."),tr("Make the sprite bigger (Sprite > Canvas Size) or lower px/unit.")])}));
return;
}
E.sel=$N(m$3.objects);
E.mode="object";
clearSel();
let cur=E.cursor;
if((((cur.$[1]!==0)||(cur.$[2]!==0))||(cur.$[3]!==0))){mesh.translate(obj,cur.$[1],cur.$[2],cur.$[3]);
}else if(($N(m$3.objects)>1)){let maxX=(-$L.math.huge);
for(let i$3=1,i$3$e=($N(m$3.objects)-1);i$3<=i$3$e;i$3++){let _$7=($t4=[...$X(mesh.bounds($G(m$3.objects,i$3)))])[0],mx$1=$t4[1];
if((mx$1.$[1]>maxX)){maxX=mx$1.$[1];
}
}
let mn=mesh.bounds(obj);
mesh.translate(obj,((maxX-mn.$[1])+0.25),0,0);
}
if((d<m$3.density)){setStatus(tr("Added %s (low on space, unwrapped at %d px/unit)",obj.name,d));
}else{setStatus(tr("Added %s",obj.name));
}
saveModel(tr("3D: add shape"));
};
let withSelected=function(label$1,fn$3){let $t1;
let o$10=selectedObj();
if(!(($t1=o$10)!==undefined&&$t1!==false)){setStatus(tr("Click an object first"));
repaint();
return;
}
{const $i15a=selObjs().$;if($i15a!==undefined)for(let $i15=1;;$i15++){let ob=$i15a[$i15];if(ob===undefined)break;let _$8=$i15;fn$3(ob);
}}
saveModel(label$1);
repaint();
};
let fselCount=function(){let n=0;
{const $i16t=E.fsel;for(const $i16 of $K($i16t)){let $i16v=$G($i16t,$i16);if($i16v===undefined)continue;let _$9=$i16;n=(n+1);
}}
return n;
};
let withFaces=function(label$2,fn$4){let $t1;
let o$11=selectedObj();
if((((E.mode!=="edit")||!(($t1=o$11)!==undefined&&$t1!==false))||(fselCount()===0))){setStatus(tr("Pick a face first: Tab for Edit Mode, then click one (Shift to select more)."));
repaint();
return;
}
fn$4(o$11);
saveModel(label$2);
repaint();
};
let fitSides=function(o$12,sides){let $t1,$t2;
let set$1=new T(),saved=new T();
{const $i17a=sides.$;if($i17a!==undefined)for(let $i17=1;;$i17++){let fi$2=$i17a[$i17];if(fi$2===undefined)break;let _$10=$i17;$S_(set$1,fi$2,true);
$S_(saved,fi$2,$G(o$12.faces,fi$2).uv);
$G(o$12.faces,fi$2).uv=undefined;
}}
if((($t1=unwrap.unwrap(E.model,new T([undefined,o$12]),E.model.density,1,$tab(new T(),[[o$12,set$1]])))!==undefined&&$t1!==false)){return true;
}
{const $i18a=sides.$;if($i18a!==undefined)for(let $i18=1;;$i18++){let fi$3=$i18a[$i18];if(fi$3===undefined)break;let _$11=$i18;let f$5=$G(o$12.faces,fi$3);
f$5.uv=$G(saved,fi$3);
if(!(($t2=f$5.uv)!==undefined&&$t2!==false)){f$5.uv=new T();
for(let k$11=1,k$11$e=$N(f$5.v);k$11<=k$11$e;k$11++){$S_(f$5.uv,k$11,new T([undefined,0,0]));
}
}
}}
return false;
};
more.dropWalls=function(o$13,sides$1){let $t1,$t2;
if(!(($t1=o$13.mirror)!==undefined&&$t1!==false)){return sides$1;
}
let first$2=sides$1.$[1],left=0;
for(let i$4=$N(sides$1),i$4$e=1;i$4>=i$4$e;i$4+=(-1)){let wall=true;
{const $i19a=$G(o$13.faces,$G(sides$1,i$4)).v.$;if($i19a!==undefined)for(let $i19=1;;$i19++){let v$3=$i19a[$i19];if(v$3===undefined)break;let _$12=$i19;if((Math.abs($G(o$13.verts,v$3).$[1])>1e-4)){wall=false;
}
}}
if((($t2=wall)!==undefined&&$t2!==false)){$L.table.remove(o$13.faces,$G(sides$1,i$4));
}else{left=(left+1);
}
}
let out=new T();
for(let i$5=1,i$5$e=left;i$5<=i$5$e;i$5++){$S_(out,i$5,((first$2+i$5)-1));
}
return out;
};
let doExtrude=function(){let $t1,$t2,$t3,$t4,$t5;
let o$14=selectedObj();
if((((E.mode!=="edit")||!(($t1=o$14)!==undefined&&$t1!==false))||(fselCount()===0))){setStatus(tr("Pick a face first: Tab for Edit Mode, then click one (Shift to select more)."));
repaint();
{$r=undefined;return;}
}
let index=E.sel,before=mesh.copy(o$14);
let keepF=E.fsel,keepV=E.vsel,keepE=E.esel;
E.fsel=mesh.copy(E.fsel);
let nx=0,ny=0,nz=0;
{const $i20t=E.fsel;for(const $i20 of $K($i20t)){let $i20v=$G($i20t,$i20);if($i20v===undefined)continue;let fi$4=$i20;let a$5=($t2=[...$X(unwrap.faceNormal(o$14.verts,$G(o$14.faces,fi$4)))])[0],b$2=$t2[1],c$2=$t2[2];
$t3=(nx+a$5);$t4=(ny+b$2);$t5=(nz+c$2);nx=$t3;ny=$t4;nz=$t5;
}}
let l$3=Math.sqrt((((nx*nx)+(ny*ny))+(nz*nz)));
let dist=(4/Math.max(1,E.model.density));
let sides$2=edit.extrude(o$14,E.fsel,dist,unwrap.faceNormal);
if((($N(sides$2)===0)||(l$3<1e-9))){$S_(E.model.objects,index,before);
{$r=undefined;return;}
}
fitSides(o$14,sides$2);
syncSel("face");
startModal("move",$set(new T(),{label:tr("3D: extrude"),name:tr("Extrude"),axis:new T([undefined,(nx/l$3),(ny/l$3),(nz/l$3)]),base:dist,force:true,cancel:function(){let $t1,$t2,$t3;
$S_(E.model.objects,index,before);
$t1=keepF;$t2=keepV;$t3=keepE;E.fsel=$t1;E.vsel=$t2;E.esel=$t3;
$r=undefined;},done:function(){let $t1;
sides$2=more.dropWalls(o$14,sides$2);
if(!(($t1=fitSides(o$14,sides$2))!==undefined&&$t1!==false)){E.msg=tr("Extruded, but no texture space for the sides so edge pixels were stretched");
}
$r=undefined;}}));
$r=undefined;};
let dropIfEmpty=function(){let $t1;
let o$15=selectedObj();
if(((($t1=o$15)!==undefined&&$t1!==false)&&($N(o$15.faces)===0))){$L.table.remove(E.model.objects,E.sel);
E.sel=undefined;
}
};
let doDeleteFaces=function(){let $t1,$t2,$t3,$t4;
let o$16=selectedObj();
if((!(($t1=o$16)!==undefined&&$t1!==false)||!(($t2=selVerts(o$16))!==undefined&&$t2!==false))){setStatus(tr("Nothing selected"));
repaint();
{$r=undefined;return;}
}
let set$2=E.fsel;
if((E.smode!=="face")){set$2=new T();
{const $i21a=o$16.faces.$;if($i21a!==undefined)for(let $i21=1;;$i21++){let f$6=$i21a[$i21];if(f$6===undefined)break;let fi$5=$i21;{const $i22a=f$6.v.$;if($i22a!==undefined)for(let $i22=1;;$i22++){let v$4=$i22a[$i22];if(v$4===undefined)break;let k$12=$i22;if((((E.smode==="vert")&&(($t3=$G(E.vsel,v$4))!==undefined&&$t3!==false))||((E.smode==="edge")&&(($t4=$G(E.esel,ops.ekey(v$4,$G(f$6.v,($mod(k$12,$N(f$6.v))+1)))))!==undefined&&$t4!==false)))){$S_(set$2,fi$5,true);
}
}}
}}
}
edit.deleteFaces(o$16,set$2);
clearSel();
dropIfEmpty();
saveModel(tr("3D: delete faces"));
repaint();
$r=undefined;};
let meshOp=function(label$3,fn$5){let $t1,$t2,$t3,$t4;
let o$17=selectedObj();
if((((E.mode!=="edit")||!(($t1=o$17)!==undefined&&$t1!==false))||!(($t2=selVerts(o$17))!==undefined&&$t2!==false))){setStatus(tr("Select something in Edit Mode first"));
repaint();
return;
}
let ok$7=($t3=[...$X(fn$5(o$17))])[0],msg$1=$t3[1];
if((($t4=ok$7)!==undefined&&$t4!==false)){dropIfEmpty();
saveModel(label$3);
}
setStatus(msg$1);
repaint();
};
let needFaces=function(){return($r=[false,tr("Pick a face first: Tab for Edit Mode, then click one (Shift to select more).")])[0];
};
let doMergeVerts=function(){meshOp(tr("3D: merge"),function(o$18){let n$1=ops.mergeCenter(o$18,selVerts(o$18));
if((n$1===0)){return($r=[false,tr("Select at least two points")])[0];
}
clearSel();
return($r=[true,tr("%d points merged",n$1)])[0];
});
$r=undefined;};
let doMergeClose=function(){meshOp(tr("3D: merge"),function(o$19){let n$2=ops.mergeClose(o$19,selVerts(o$19),0.01);
if((n$2===0)){return($r=[false,tr("No points close enough to merge")])[0];
}
clearSel();
return($r=[true,tr("%d points merged",n$2)])[0];
});
$r=undefined;};
let doFill=function(){meshOp(tr("3D: fill"),function(o$20){let $t1;
let added=ops.fill(o$20,selVerts(o$20));
if(!(($t1=added)!==undefined&&$t1!==false)){return($r=[false,tr("Select at least three points or an open edge")])[0];
}
fitSides(o$20,added);
syncSel();
return($r=[true,tr("%d faces added",$N(added))])[0];
});
$r=undefined;};
let doBridge=function(){meshOp(tr("3D: bridge"),function(o$21){let $t1;
let added$1=ops.bridge(o$21,E.fsel);
if(!(($t1=added$1)!==undefined&&$t1!==false)){return($r=[false,tr("Select two faces with the same number of corners")])[0];
}
fitSides(o$21,added$1);
clearSel();
return($r=[true,tr("%d faces added",$N(added$1))])[0];
});
$r=undefined;};
let doSubdivide=function(){meshOp(tr("3D: subdivide"),function(o$22){let $t1;
if((fselCount()===0)){return needFaces();
}
E.fsel=ops.subdivide(o$22,E.fsel);
syncSel("face");
return($t1=true,$r=undefined,$t1);
});
$r=undefined;};
let doFlip=function(){meshOp(tr("3D: flip normals"),function(o$23){let $t1;
if((fselCount()===0)){return needFaces();
}
ops.flip(o$23,E.fsel);
return($t1=true,$r=undefined,$t1);
});
$r=undefined;};
let doSeparate=function(){meshOp(tr("3D: separate"),function(o$24){let $t1,$t2,$t3,$t4;
if((fselCount()===0)){return needFaces();
}
let part=ops.separate(o$24,E.fsel);
if(!(($t1=part)!==undefined&&$t1!==false)){return($r=[false,tr("Can't separate the whole object")])[0];
}
part.name=($str($S.gsub(o$24.name, " %d+$",""))+(" "+$str(E.model.nextId)));
part.doubleSided=o$24.doubleSided;
$t2=o$24.parent;$t3=o$24.mirror;$t4=o$24.group;part.parent=$t2;part.mirror=$t3;part.group=$t4;
E.model.nextId=(E.model.nextId+1);
$L.table.insert(E.model.objects,part);
clearSel();
E.mode="object";
selectObjs(new T([undefined,part]));
return($r=[true,part.name])[0];
});
$r=undefined;};
more.realMirror=function(o$25){let $t1,$t2,$t3,$t4,$t5;
let f$7=mesh.full(o$25,true);
if((!(($t1=o$25.pivot)!==undefined&&$t1!==false)&&($N(((($t2=E.model.anims)===undefined||$t2===false?new T():$t2)))>0))){o$25.pivot=anim.origin(o$25);
}
$t3=f$7.verts;$t4=f$7.faces;$t5=undefined;o$25.verts=$t3;o$25.faces=$t4;o$25.mirror=$t5;
};
more.mirrorModifier=function(){let $t1,$t2,$t3,$t4,$t5,$t6,$t7;
let list$2=selObjs();
if(($N(list$2)===0)){setStatus(tr("Click an object first"));
{$r=undefined;return;}
}
let on$1=!(($t1=list$2.$[1].mirror)!==undefined&&$t1!==false);
{const $i23a=list$2.$;if($i23a!==undefined)for(let $i23=1;;$i23++){let o$26=$i23a[$i23];if(o$26===undefined)break;let _$13=$i23;if(((($t2=on$1)!==undefined&&$t2!==false)&&!(($t3=o$26.mirror)!==undefined&&$t3!==false))){let mn$1=($t4=[...$X(mesh.bounds(o$26))])[0],mx$2=$t4[1];
if(((mn$1.$[1]<(-1e-4))&&(mx$2.$[1]>1e-4))){ops.half(o$26);
}
}
o$26.mirror=(($t5=on$1)===undefined||$t5===false?undefined:$t5);
}}
clearSel();
saveModel(tr("3D: mirror"));
setStatus((($t6=(($t7=on$1)===undefined||$t7===false?$t7:tr("Model one half, the other side of the blue line makes itself")))===undefined||$t6===false?tr("Mirror off"):$t6));
$r=undefined;};
more.applyMirror=function(){let $t1;
let n$3=0;
{const $i24a=selObjs().$;if($i24a!==undefined)for(let $i24=1;;$i24++){let o$27=$i24a[$i24];if(o$27===undefined)break;let _$14=$i24;if((($t1=o$27.mirror)!==undefined&&$t1!==false)){more.realMirror(o$27);
n$3=(n$3+1);
}
}}
if((n$3===0)){setStatus(tr("This object has no mirror"));
{$r=undefined;return;}
}
clearSel();
saveModel(tr("3D: mirror"));
setStatus(tr("Both halves are real now"));
$r=undefined;};
let doSymmetrize=function(){let $t1,$t2,$t3;
let list$3=selObjs();
if(($N(list$3)===0)){setStatus(tr("Click an object first"));
repaint();
{$r=undefined;return;}
}
let done=false;
{const $i25a=list$3.$;if($i25a!==undefined)for(let $i25=1;;$i25++){let o$28=$i25a[$i25];if(o$28===undefined)break;let _$15=$i25;if((($t1=o$28.mirror)!==undefined&&$t1!==false)){more.realMirror(o$28);
done=true;
}else{done=(($t2=ops.symmetrize(o$28))===undefined||$t2===false?done:$t2);
}
}}
clearSel();
if((($t3=done)!==undefined&&$t3!==false)){saveModel(tr("3D: symmetrize"));
setStatus(tr("Copied the +X side to -X"));
}else{setStatus(tr("Nothing on the +X side (right of the blue line)"));
}
repaint();
$r=undefined;};
let slideOp=function(label$4,name,build,measure,finish){let $t1,$t2,$t3;
let o$29=selectedObj();
if((((E.mode!=="edit")||!(($t1=o$29)!==undefined&&$t1!==false))||!(($t2=selVerts(o$29))!==undefined&&$t2!==false))){setStatus(tr("Select something in Edit Mode first"));
repaint();
return;
}
let index$1=E.sel,before$1=mesh.copy(o$29);
let keepF$1=E.fsel,keepV$1=E.vsel,keepE$1=E.esel;
E.fsel=mesh.copy(E.fsel);
let verts=selVerts(o$29);
let P=build(o$29),extra;
if(!(($t3=P)!==undefined&&$t3!==false)){$S_(E.model.objects,index$1,before$1);
E.fsel=keepF$1;
setStatus(extra);
repaint();
return;
}
startSlide($set(new T(),{label:label$4,name:name,o:o$29,P:P,verts:verts,orig:before$1.verts,measure:measure,force:true,cancel:function(){let $t1,$t2,$t3;
$S_(E.model.objects,index$1,before$1);
$t1=keepF$1;$t2=keepV$1;$t3=keepE$1;E.fsel=$t1;E.vsel=$t2;E.esel=$t3;
$r=undefined;},done:function(){let $t1;
if((($t1=finish)!==undefined&&$t1!==false)){finish(o$29,extra);
}
$r=undefined;}}));
};
let doInset=function(){slideOp(tr("3D: inset"),tr("Inset"),function(o$30){let $t1,$t2;
if((fselCount()===0)){return($r=[undefined,...$X($L.select(2,...$X(needFaces())))])[0];
}
let P$1=ops.inset(o$30,E.fsel);
if(!(($t1=P$1)!==undefined&&$t1!==false)){return($r=[undefined,tr("Can't inset the whole object")])[0];
}
syncSel("face");
return($t2=P$1,$r=undefined,$t2);
},(-1));
$r=undefined;};
let doBevel=function(){slideOp(tr("3D: bevel"),tr("Bevel"),function(o$31){let $t1,$t2;
syncSel();
let P$2=($t1=[...$X(ops.bevel(o$31,E.esel))])[0],added$2=$t1[1];
if(!(($t2=P$2)!==undefined&&$t2!==false)){return($r=[undefined,tr("Select one or more edges to bevel")])[0];
}
E.smode="face";
E.fsel=new T();
{const $i26a=added$2.$;if($i26a!==undefined)for(let $i26=1;;$i26++){let fi$6=$i26a[$i26];if(fi$6===undefined)break;let _$16=$i26;$S_(E.fsel,fi$6,true);
}}
syncSel("face");
return($r=[P$2,added$2])[0];
},1,function(o$32,added$3){fitSides(o$32,added$3);
$r=undefined;});
$r=undefined;};
let selectNone=function(){if((E.mode==="edit")){clearSel();
}else{selectObjs(new T());
}
E.msg=undefined;
$r=undefined;};
let selectAll=function(){let $t1,$t2,$t3,$t4,$t5;
E.msg=undefined;
if((E.mode!=="edit")){let list$4=new T();
{const $i27a=E.model.objects.$;if($i27a!==undefined)for(let $i27=1;;$i27++){let o$33=$i27a[$i27];if(o$33===undefined)break;let _$17=$i27;if((!(($t1=o$33.hidden)!==undefined&&$t1!==false)&&!(($t2=o$33.locked)!==undefined&&$t2!==false))){$P(list$4,o$33);
}
}}
if(($N(selObjs())===$N(list$4))){return($t3=selectNone(),$r=undefined,$t3);
}
selectObjs(list$4,selectedObj());
{$r=undefined;return;}
}
let o$34=selectedObj();
if(!(($t4=o$34)!==undefined&&$t4!==false)){{$r=undefined;return;}
}
let all$1=(fselCount()===$N(o$34.faces));
clearSel();
if(!(($t5=all$1)!==undefined&&$t5!==false)){for(let fi$7=1,fi$7$e=$N(o$34.faces);fi$7<=fi$7$e;fi$7++){$S_(E.fsel,fi$7,true);
}
syncSel("face");
}
$r=undefined;};
let selectInvert=function(){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
if((E.mode!=="edit")){let now=new T(),list$5=new T();
{const $i28a=selObjs().$;if($i28a!==undefined)for(let $i28=1;;$i28++){let o$35=$i28a[$i28];if(o$35===undefined)break;let _$18=$i28;$S_(now,o$35,true);
}}
{const $i29a=E.model.objects.$;if($i29a!==undefined)for(let $i29=1;;$i29++){let o$36=$i29a[$i29];if(o$36===undefined)break;let _$19=$i29;if(((!(($t1=o$36.hidden)!==undefined&&$t1!==false)&&!(($t2=o$36.locked)!==undefined&&$t2!==false))&&!(($t3=$G(now,o$36))!==undefined&&$t3!==false))){$P(list$5,o$36);
}
}}
return($t4=selectObjs(list$5),$r=undefined,$t4);
}
let o$37=selectedObj();
if(!(($t5=o$37)!==undefined&&$t5!==false)){{$r=undefined;return;}
}
if((E.smode==="face")){let s$3=new T();
for(let fi$8=1,fi$8$e=$N(o$37.faces);fi$8<=fi$8$e;fi$8++){if(!(($t6=$G(E.fsel,fi$8))!==undefined&&$t6!==false)){$S_(s$3,fi$8,true);
}
}
E.fsel=s$3;
}else if((E.smode==="edge")){let s$4=new T();
{const $i30t=ops.edgeFaces(o$37);for(const $i30 of $K($i30t)){let $i30v=$G($i30t,$i30);if($i30v===undefined)continue;let k$13=$i30;if(!(($t7=$G(E.esel,k$13))!==undefined&&$t7!==false)){$S_(s$4,k$13,true);
}
}}
E.esel=s$4;
}else{let s$5=new T();
for(let v$5=1,v$5$e=$N(o$37.verts);v$5<=v$5$e;v$5++){if(!(($t8=$G(E.vsel,v$5))!==undefined&&$t8!==false)){$S_(s$5,v$5,true);
}
}
E.vsel=s$5;
}
syncSel();
$r=undefined;};
let selectLinked=function(){let $t1,$t2,$t3,$t4,$t5,$t6,$t7;
let o$38=selectedObj();
if(((E.mode!=="edit")||!(($t1=o$38)!==undefined&&$t1!==false))){{$r=undefined;return;}
}
let start=selVerts(o$38);
if(((!(($t2=start)!==undefined&&$t2!==false)&&(($t3=E.hover)!==undefined&&$t3!==false))&&(($t4=E.view)!==undefined&&$t4!==false))){let fid$6=hitAt((E.hover.$[1]-E.view.x),(E.hover.$[2]-E.view.y));
if(((($t5=fid$6)!==undefined&&$t5!==false)&&(Math.floor(fid$6/render.FACE_MUL)===E.sel))){start=$tab(new T(),[[$G(o$38.faces,$mod(fid$6,render.FACE_MUL)).v.$[1],true]]);
}
}
if(!(($t6=start)!==undefined&&$t6!==false)){{$r=undefined;return;}
}
let set$3=new T();
{const $i31t=start;for(const $i31 of $K($i31t)){let $i31v=$G($i31t,$i31);if($i31v===undefined)continue;let v$6=$i31;if(!(($t7=$G(set$3,v$6))!==undefined&&$t7!==false)){{const $i32t=ops.linked(o$38,v$6);for(const $i32 of $K($i32t)){let $i32v=$G($i32t,$i32);if($i32v===undefined)continue;let w$3=$i32;$S_(set$3,w$3,true);
}}
}
}}
E.vsel=set$3;
syncSel("vert");
$r=undefined;};
let doHide=function(){let list$6=selObjs();
if(((E.mode==="edit")||($N(list$6)===0))){{$r=undefined;return;}
}
{const $i33a=list$6.$;if($i33a!==undefined)for(let $i33=1;;$i33++){let o$39=$i33a[$i33];if(o$39===undefined)break;let _$20=$i33;o$39.hidden=true;
}}
E.sel=undefined;
saveModel(tr("3D: hide"));
setStatus(tr("%d hidden, %s shows them again",$N(list$6),keyFor("unhide")));
$r=undefined;};
let doUnhide=function(){let $t1;
let list$7=new T();
{const $i34a=E.model.objects.$;if($i34a!==undefined)for(let $i34=1;;$i34++){let o$40=$i34a[$i34];if(o$40===undefined)break;let _$21=$i34;if((($t1=o$40.hidden)!==undefined&&$t1!==false)){o$40.hidden=undefined;
$P(list$7,o$40);
}
}}
if(($N(list$7)===0)){{$r=undefined;return;}
}
selectObjs(list$7);
saveModel(tr("3D: show"));
$r=undefined;};
let doDuplicate=function(){let list$8=selObjs();
if(($N(list$8)===0)){setStatus(tr("Click an object first"));
repaint();
{$r=undefined;return;}
}
let from$3=selectedObj(),copies=new T();
E.mode="object";
clearSel();
{const $i35a=list$8.$;if($i35a!==undefined)for(let $i35=1;;$i35++){let o$41=$i35a[$i35];if(o$41===undefined)break;let _$22=$i35;$P(copies,mesh.duplicate(E.model,o$41));
}}
selectObjs(copies);
startModal("move",$set(new T(),{rest:true,label:tr("3D: duplicate"),name:tr("Duplicate"),force:true,cancel:function(){for(let _$23=1,_$23$e=$N(copies);_$23<=_$23$e;_$23++){$L.table.remove(E.model.objects);
}
selectObjs(list$8,from$3);
$r=undefined;}}));
$r=undefined;};
let CLIP;
let doCopy=function(){let $t1,$t2,$t3;
let o$42=selectedObj();
if(!(($t1=o$42)!==undefined&&$t1!==false)){setStatus(tr("Click an object first"));
repaint();
{$r=undefined;return;}
}
if(((($t2=E.texDirty)!==undefined&&$t2!==false)||!(($t3=E.texImg)!==undefined&&$t3!==false))){refreshTexture();
}
CLIP=$set(new T(),{obj:mesh.copy(o$42),tex:E.texImg.clone(),sprite:E.sprite,density:E.model.density});
setStatus(tr("Copied %s, Ctrl+V to paste",o$42.name));
repaint();
$r=undefined;};
let uvBox=function(uv){let $t1,$t2,$t3,$t4;
let a$6=$L.math.huge,b$3=$L.math.huge,c$3=(-$L.math.huge),d$1=(-$L.math.huge);
{const $i36a=uv.$;if($i36a!==undefined)for(let $i36=1;;$i36++){let q=$i36a[$i36];if(q===undefined)break;let _$24=$i36;$t1=Math.min(a$6,q.$[1]);$t2=Math.min(b$3,q.$[2]);a$6=$t1;b$3=$t2;
$t3=Math.max(c$3,q.$[1]);$t4=Math.max(d$1,q.$[2]);c$3=$t3;d$1=$t4;
}}
return($r=[Math.floor((a$6+0.5)),Math.floor((b$3+0.5)),Math.floor((c$3+0.5)),Math.floor((d$1+0.5))])[0];
};
let doPaste=function(){let $t1,$t2,$t3,$t4,$t5,$t6,$t7;
if(!(($t1=CLIP)!==undefined&&$t1!==false)){setStatus(tr("Nothing copied yet, select an object and press Ctrl+C"));
repaint();
{$r=undefined;return;}
}
let spr$10=E.sprite;
let same=(CLIP.sprite===spr$10);
let c$4=mesh.duplicate(E.model,CLIP.obj);
if(!(($t2=same)!==undefined&&$t2!==false)){$t3=undefined;$t4=undefined;c$4.parent=$t3;c$4.group=$t4;
}
E.sel=$N(E.model.objects);
clearSel();
if((($t5=same)!==undefined&&$t5!==false)){let mn$2=($t6=[...$X(mesh.bounds(c$4))])[0],mx$3=$t6[1];
mesh.translate(c$4,(((mx$3.$[1]-mn$2.$[1]))+0.25),0,0);
saveModel(tr("3D: paste"));
setStatus(tr("Pasted %s (shares the same texture)",c$4.name));
repaint();
{$r=undefined;return;}
}
let ok$8=unwrap.unwrap(E.model,new T([undefined,c$4]),E.model.density);
if(!(($t7=ok$8)!==undefined&&$t7!==false)){$L.table.remove(E.model.objects,E.sel);
E.sel=undefined;
setStatus(tr("No texture space, make the sprite bigger or lower px/unit"));
repaint();
{$r=undefined;return;}
}
$L.app.transaction(tr("3D: paste"),function(){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9;
let layer=$L.app.activeLayer;
if(((!(($t1=layer)!==undefined&&$t1!==false)||($L.app.activeSprite!==spr$10))||(($t2=layer.isGroup)!==undefined&&$t2!==false))){layer=spr$10.layers.$[1];
}
let frame=(($t3=((($L.app.activeSprite===spr$10)&&$L.app.activeFrame)))===undefined||$t3===false?spr$10.frames.$[1]:$t3);
let cel$1=(($t4=layer.cel(frame))===undefined||$t4===false?spr$10.newCel(layer,frame):$t4);
let img$1=$L.Image(spr$10.width,spr$10.height,spr$10.colorMode);
img$1.drawImage(cel$1.image,cel$1.position);
let src=CLIP.tex;
{const $i37a=c$4.faces.$;if($i37a!==undefined)for(let $i37=1;;$i37++){let f$8=$i37a[$i37];if(f$8===undefined)break;let fi$9=$i37;let of=$G(CLIP.obj.faces,fi$9);
if((((($t5=f$8.uv)!==undefined&&$t5!==false)&&(($t6=of)!==undefined&&$t6!==false))&&(($t7=of.uv)!==undefined&&$t7!==false))){let a0=($t8=[...$X(uvBox(of.uv))])[0],b0=$t8[1],a1=$t8[2],b1=$t8[3];
let x0$1=($t9=[...$X(uvBox(f$8.uv))])[0],y0$2=$t9[1],x1$1=$t9[2],y1$2=$t9[3];
let sw=Math.max(1,(a1-a0)),sh=Math.max(1,(b1-b0));
let dw=Math.max(1,(x1$1-x0$1)),dh=Math.max(1,(y1$2-y0$2));
for(let y$3=y0$2,y$3$e=(y1$2-1);y$3<=y$3$e;y$3++){for(let x$3=x0$1,x$3$e=(x1$1-1);x$3<=x$3$e;x$3++){let sx=(a0+Math.floor((((((x$3-x0$1)+0.5))*sw)/dw)));
let sy=(b0+Math.floor((((((y$3-y0$2)+0.5))*sh)/dh)));
if(((((sx>=0)&&(sy>=0))&&(sx<src.width))&&(sy<src.height))){let px$2=src.getPixel(sx,sy);
if(($L.app.pixelColor.rgbaA(px$2)>0)){if((spr$10.colorMode===$L.ColorMode.RGB)){img$1.drawPixel(x$3,y$3,px$2);
}else{let col=$L.Color(px$2);
img$1.drawPixel(x$3,y$3,col);
}
}
}
}
}
}
}}
cel$1.image=img$1;
cel$1.position=$L.Point(0,0);
saveModel(tr("3D: paste"));
$r=undefined;});
E.texDirty=true;
setStatus(tr("Pasted %s with its texture",c$4.name));
repaint();
$r=undefined;};
more.members=function(name$1){let $t1;
let l$4=new T();
{const $i38a=E.model.objects.$;if($i38a!==undefined)for(let $i38=1;;$i38++){let o$43=$i38a[$i38];if(o$43===undefined)break;let _$25=$i38;if((o$43.group===name$1)){$P(l$4,o$43);
}
}}
return($t1=l$4,$r=undefined,$t1);
};
more.freeGroup=function(base$1){let $t1,$t2;
let name$2=base$1,i$6=2;
while(($N(more.members(name$2))>0)){$t1=($str(base$1)+(" "+$str(i$6)));$t2=(i$6+1);name$2=$t1;i$6=$t2;
}
return name$2;
};
more.group=function(){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
let list$9=selObjs(),found,many=false;
if(($N(list$9)===0)){setStatus(tr("Click an object first"));
return($t1=repaint(),$r=undefined,$t1);
}
let loose=false;
{const $i39a=list$9.$;if($i39a!==undefined)for(let $i39=1;;$i39++){let o$44=$i39a[$i39];if(o$44===undefined)break;let _$26=$i39;if(!(($t2=o$44.group)!==undefined&&$t2!==false)){loose=true;
}else if(((($t3=found)!==undefined&&$t3!==false)&&(found!==o$44.group))){many=true;
}else{found=o$44.group;
}
}}
let name$3=(($t4=(($t5=(($t6=loose)===undefined||$t6===false?$t6:found))===undefined||$t5===false?$t5:!(($t7=many)!==undefined&&$t7!==false)))===undefined||$t4===false?$t4:found);
if(!(($t8=name$3)!==undefined&&$t8!==false)){let i$7=1;
while(($N(more.members(($str(tr("Group"))+(" "+$str(i$7)))))>0)){i$7=(i$7+1);
}
name$3=($str(tr("Group"))+(" "+$str(i$7)));
}
{const $i40a=list$9.$;if($i40a!==undefined)for(let $i40=1;;$i40++){let o$45=$i40a[$i40];if(o$45===undefined)break;let _$27=$i40;o$45.group=name$3;
}}
E.list=true;
prefs.list=true;
saveModel(tr("3D: group"));
setStatus(tr("%d objects in %s",$N(more.members(name$3)),name$3));
repaint();
$r=undefined;};
more.ungroup=function(){let list$10=selObjs();
{const $i41a=list$10.$;if($i41a!==undefined)for(let $i41=1;;$i41++){let o$46=$i41a[$i41];if(o$46===undefined)break;let _$28=$i41;o$46.group=undefined;
}}
if(($N(list$10)>0)){saveModel(tr("3D: group"));
}
repaint();
$r=undefined;};
more.flag=function(list$11,what,yes){let $t1,$t2,$t3,$t4,$t5,$t6;
if(($N(list$11)===0)){{$r=undefined;return;}
}
let out$1=new T();
{const $i42a=list$11.$;if($i42a!==undefined)for(let $i42=1;;$i42++){let o$47=$i42a[$i42];if(o$47===undefined)break;let _$29=$i42;$S_(o$47,what,(($t1=yes)===undefined||$t1===false?undefined:$t1));
if((($t2=yes)!==undefined&&$t2!==false)){$S_(out$1,o$47,true);
}
}}
let keep=new T();
{const $i43a=selObjs().$;if($i43a!==undefined)for(let $i43=1;;$i43++){let o$48=$i43a[$i43];if(o$48===undefined)break;let _$30=$i43;if(!(($t3=$G(out$1,o$48))!==undefined&&$t3!==false)){$P(keep,o$48);
}
}}
if(((E.mode==="edit")&&($N(keep)===0))){E.mode="object";
}
if(($N(keep)!==$N(selObjs()))){clearSel();
selectObjs(keep);
}
saveModel((($t4=((what==="hidden")&&((($t5=(($t6=yes)===undefined||$t6===false?$t6:tr("3D: hide")))===undefined||$t5===false?tr("3D: show"):$t5))))===undefined||$t4===false?tr("3D: lock"):$t4));
repaint();
$r=undefined;};
more.askName=function*(title,old$2){let $t1,$t2,$t3,$t4,$t5,$t6;
let d$2=$L.Dialog($set(new T(),{title:title}));
d$2.entry($set(new T(),{id:"name",text:old$2,focus:true}));
d$2.button($set(new T(),{id:"ok",text:tr("OK"),focus:true}));
d$2.button($set(new T(),{id:"cancel",text:tr("Cancel")}));
(yield* d$2.show());
let n$4=(($t1=(($t2=d$2.data.ok)===undefined||$t2===false?$t2:d$2.data.name))===undefined||$t1===false?$t1:$S.gsub($S.gsub(d$2.data.name, "^%s+",""), "%s+$",""));
return (($t3=(($t4=(($t5=(($t6=n$4)===undefined||$t6===false?$t6:(n$4!=="")))===undefined||$t5===false?$t5:(n$4!==old$2)))===undefined||$t4===false?$t4:n$4))===undefined||$t3===false?undefined:$t3);
};
let doRename=function*(){let $t1,$t2,$t3,$t4;
let o$49=selectedObj();
if(!(($t1=o$49)!==undefined&&$t1!==false)){setStatus(tr("Click an object first"));
repaint();
{$r=undefined;return;}
}
let d$3=$L.Dialog($set(new T(),{title:tr("Rename Object")}));
d$3.entry($set(new T(),{id:"name",text:o$49.name,focus:true}));
d$3.button($set(new T(),{id:"ok",text:tr("OK"),focus:true}));
d$3.button($set(new T(),{id:"cancel",text:tr("Cancel")}));
(yield* d$3.show());
let n$5=d$3.data.name;
if((((($t2=d$3.data.ok)!==undefined&&$t2!==false)&&(($t3=n$5)!==undefined&&$t3!==false))&&(($t4=$S.match(n$5, "%S"))!==undefined&&$t4!==false))){n$5=$S.gsub($S.gsub($S.gsub(n$5, "^%s+",""), "%s+$",""), "%s+","_");
o$49.name=n$5;
saveModel(tr("3D: rename"));
setStatus(tr("Name: %s",n$5));
}
repaint();
$r=undefined;};
let doMerge=function*(){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
let o$50=selectedObj();
let group=selObjs();
if(($N(group)>1)){let names=new T();
{const $i44a=group.$;if($i44a!==undefined)for(let $i44=1;;$i44++){let ob$1=$i44a[$i44];if(ob$1===undefined)break;let _$31=$i44;if((ob$1.mirror!==o$50.mirror)){{const $i45a=group.$;if($i45a!==undefined)for(let $i45=1;;$i45++){let x$4=$i45a[$i45];if(x$4===undefined)break;let _$32=$i45;if((($t1=x$4.mirror)!==undefined&&$t1!==false)){more.realMirror(x$4);
}
}}
break;
}
}}
{const $i46a=group.$;if($i46a!==undefined)for(let $i46=1;;$i46++){let ob$2=$i46a[$i46];if(ob$2===undefined)break;let _$33=$i46;if((ob$2!==o$50)){$P(names,ob$2.name);
let base$2=$N(o$50.verts);
{const $i47a=ob$2.verts.$;if($i47a!==undefined)for(let $i47=1;;$i47++){let p$1=$i47a[$i47];if(p$1===undefined)break;let _$34=$i47;$P(o$50.verts,p$1);
}}
{const $i48a=ob$2.faces.$;if($i48a!==undefined)for(let $i48=1;;$i48++){let f$9=$i48a[$i48];if(f$9===undefined)break;let _$35=$i48;for(let k$14=1,k$14$e=$N(f$9.v);k$14<=k$14$e;k$14++){$S_(f$9.v,k$14,($G(f$9.v,k$14)+base$2));
}
$P(o$50.faces,f$9);
}}
o$50.doubleSided=(($t2=o$50.doubleSided)===undefined||$t2===false?ob$2.doubleSided:$t2);
{const $i49a=E.model.objects.$;if($i49a!==undefined)for(let $i49=1;;$i49++){let x$5=$i49a[$i49];if(x$5===undefined)break;let i$8=$i49;if((x$5===ob$2)){$L.table.remove(E.model.objects,i$8);
break;
}
}}
}
}}
clearSel();
selectObjs(new T([undefined,o$50]));
saveModel(tr("3D: join"));
setStatus(tr("Joined %s into %s",$L.table.concat(names,", "),o$50.name));
repaint();
{$r=undefined;return;}
}
if(!(($t3=o$50)!==undefined&&$t3!==false)){setStatus(tr("Select the object to join first"));
repaint();
{$r=undefined;return;}
}
let names$1=new T(),idx=new T();
{const $i50a=E.model.objects.$;if($i50a!==undefined)for(let $i50=1;;$i50++){let ob$3=$i50a[$i50];if(ob$3===undefined)break;let i$9=$i50;if((ob$3!==o$50)){$P(names$1,ob$3.name);
$S_(idx,ob$3.name,i$9);
}
}}
if(($N(names$1)===0)){setStatus(tr("No other object to join with"));
repaint();
{$r=undefined;return;}
}
let d$4=$L.Dialog($set(new T(),{title:tr("Join")}));
d$4.label($set(new T(),{text:tr("Join %s into:",o$50.name)}));
d$4.combobox($set(new T(),{id:"target",options:names$1,option:names$1.$[1]}));
d$4.button($set(new T(),{id:"ok",text:tr("Join"),focus:true}));
d$4.button($set(new T(),{id:"cancel",text:tr("Cancel")}));
(yield* d$4.show());
if(!(($t4=d$4.data.ok)!==undefined&&$t4!==false)){{$r=undefined;return;}
}
let ti=$G(idx,d$4.data.target);
let t$4=(($t5=ti)===undefined||$t5===false?$t5:$G(E.model.objects,ti));
if(!(($t6=t$4)!==undefined&&$t6!==false)){{$r=undefined;return;}
}
if((t$4.mirror!==o$50.mirror)){{const $i51a=new T([undefined,o$50,t$4]).$;if($i51a!==undefined)for(let $i51=1;;$i51++){let x$6=$i51a[$i51];if(x$6===undefined)break;let _$36=$i51;if((($t7=x$6.mirror)!==undefined&&$t7!==false)){more.realMirror(x$6);
}
}}
}
let base$3=$N(t$4.verts);
{const $i52a=o$50.verts.$;if($i52a!==undefined)for(let $i52=1;;$i52++){let p$2=$i52a[$i52];if(p$2===undefined)break;let _$37=$i52;$P(t$4.verts,new T([undefined,p$2.$[1],p$2.$[2],p$2.$[3]]));
}}
{const $i53a=o$50.faces.$;if($i53a!==undefined)for(let $i53=1;;$i53++){let f$10=$i53a[$i53];if(f$10===undefined)break;let _$38=$i53;let nf=mesh.copy(f$10);
for(let k$15=1,k$15$e=$N(nf.v);k$15<=k$15$e;k$15++){$S_(nf.v,k$15,($G(nf.v,k$15)+base$3));
}
$P(t$4.faces,nf);
}}
if((($t8=o$50.doubleSided)!==undefined&&$t8!==false)){t$4.doubleSided=true;
}
{const $i54a=E.model.objects.$;if($i54a!==undefined)for(let $i54=1;;$i54++){let ob$4=$i54a[$i54];if(ob$4===undefined)break;let i$10=$i54;if((ob$4===o$50)){$L.table.remove(E.model.objects,i$10);
break;
}
}}
{const $i55a=E.model.objects.$;if($i55a!==undefined)for(let $i55=1;;$i55++){let ob$5=$i55a[$i55];if(ob$5===undefined)break;let i$11=$i55;if((ob$5===t$4)){E.sel=i$11;
}
}}
clearSel();
saveModel(tr("3D: join"));
setStatus(tr("Joined %s into %s",o$50.name,t$4.name));
repaint();
$r=undefined;};
let doDeleteObject=function(){let $t1;
let list$12=selObjs();
if(($N(list$12)===0)){setStatus(tr("Click an object first"));
repaint();
{$r=undefined;return;}
}
let gone=new T(),keep$1=new T(),names$2=new T();
{const $i56a=list$12.$;if($i56a!==undefined)for(let $i56=1;;$i56++){let o$51=$i56a[$i56];if(o$51===undefined)break;let _$39=$i56;$S_(gone,o$51,true);
$P(names$2,o$51.name);
}}
{const $i57a=E.model.objects.$;if($i57a!==undefined)for(let $i57=1;;$i57++){let o$52=$i57a[$i57];if(o$52===undefined)break;let _$40=$i57;if(!(($t1=$G(gone,o$52))!==undefined&&$t1!==false)){$P(keep$1,o$52);
}
}}
E.model.objects=keep$1;
E.sel=undefined;
clearSel();
saveModel(tr("3D: delete object"));
setStatus(tr("Deleted %s",$L.table.concat(names$2,", ")));
repaint();
$r=undefined;};
let reunwrap=function*(){let $t1,$t2,$t3,$t4,$t5;
let o$53=selectedObj();
let objs=((($t1=o$53)!==undefined&&$t1!==false)?new T([undefined,o$53]):E.model.objects);
if(($N(objs)===0)){{$r=undefined;return;}
}
let r=(yield* $L.app.alert($set(new T(),{title:"Aseprite3D",text:new T([undefined,(($t2=(($t3=o$53)===undefined||$t3===false?$t3:tr("Unwrap %s again?",o$53.name)))===undefined||$t2===false?tr("Unwrap the whole model again?"):$t2),tr("Paint on the texture may end up in different places.")]),buttons:new T([undefined,tr("Unwrap"),tr("Cancel")])})));
if((r!==1)){{$r=undefined;return;}
}
{const $i58a=objs.$;if($i58a!==undefined)for(let $i58=1;;$i58++){let ob$6=$i58a[$i58];if(ob$6===undefined)break;let _$41=$i58;{const $i59a=ob$6.faces.$;if($i59a!==undefined)for(let $i59=1;;$i59++){let f$11=$i59a[$i59];if(f$11===undefined)break;let _$42=$i59;f$11.uv=undefined;
}}
}}
let ok$9=($t4=[...$X(unwrap.unwrap(E.model,objs,E.model.density))])[0],d$5=$t4[1];
if(!(($t5=ok$9)!==undefined&&$t5!==false)){$L.app.alert(tr("No texture space. Make the sprite bigger or lower px/unit."));
loadModel(E.sprite);
{$r=undefined;return;}
}
setStatus(tr("Unwrapped (%d px/unit)",d$5));
saveModel(tr("3D: unwrap"));
repaint();
$r=undefined;};
let drawUVLayout=function(){let spr$11=E.sprite;
if((activeSprite()!==spr$11)){{$r=undefined;return;}
}
$L.app.transaction(tr("3D: UV layout"),function(){let $t1,$t2,$t3;
let layer$1;
{const $i60a=spr$11.layers.$;if($i60a!==undefined)for(let $i60=1;;$i60++){let l$5=$i60a[$i60];if(l$5===undefined)break;let _$43=$i60;if(((l$5.name==="UV Layout")||(l$5.name==="UV rehberi"))){layer$1=l$5;
}
}}
if(!(($t1=layer$1)!==undefined&&$t1!==false)){layer$1=spr$11.newLayer();
layer$1.name=tr("UV Layout");
layer$1.opacity=160;
}
let fr$1=activeFrame();
let cel$2=(($t2=layer$1.cel(fr$1))===undefined||$t2===false?spr$11.newCel(layer$1,fr$1):$t2);
let img$2=$L.Image(spr$11.width,spr$11.height,spr$11.colorMode);
let c$5=$L.app.pixelColor.rgba(255,255,255,255);
if((spr$11.colorMode===$L.ColorMode.INDEXED)){c$5=1;
}
{const $i61a=E.model.objects.$;if($i61a!==undefined)for(let $i61=1;;$i61++){let o$54=$i61a[$i61];if(o$54===undefined)break;let _$44=$i61;{const $i62a=o$54.faces.$;if($i62a!==undefined)for(let $i62=1;;$i62++){let f$12=$i62a[$i62];if(f$12===undefined)break;let _$45=$i62;if((($t3=f$12.uv)!==undefined&&$t3!==false)){let n$6=$N(f$12.uv);
for(let k$16=1,k$16$e=n$6;k$16<=k$16$e;k$16++){let a$7=$G(f$12.uv,k$16),b$4=$G(f$12.uv,($mod(k$16,n$6)+1));
let steps=Math.max(Math.abs((b$4.$[1]-a$7.$[1])),Math.abs((b$4.$[2]-a$7.$[2])),1);
for(let s$6=0,s$6$e=steps;s$6<=s$6$e;s$6++){let x$7=Math.floor((a$7.$[1]+((((b$4.$[1]-a$7.$[1]))*s$6)/steps)));
let y$4=Math.floor((a$7.$[2]+((((b$4.$[2]-a$7.$[2]))*s$6)/steps)));
if((x$7>=spr$11.width)){x$7=(spr$11.width-1);
}
if((y$4>=spr$11.height)){y$4=(spr$11.height-1);
}
img$2.drawPixel(x$7,y$4,c$5);
}
}
}
}}
}}
cel$2.image=img$2;
cel$2.position=$L.Point(0,0);
$r=undefined;});
setStatus(tr("UV layout layer added (hide it before painting)"));
repaint();
$r=undefined;};
let exportObj=function*(){let $t1,$t2,$t3,$t4,$t5;
let spr$12=E.sprite;
let def=((spr$12.filename!=="")?(($str($S.gsub(spr$12.filename, "%.[^%.\\/]*$",""))+".obj")):"model.obj");
let d$6=$L.Dialog($set(new T(),{title:tr("Export OBJ")}));
d$6.file($set(new T(),{id:"path",label:tr("File:"),save:true,filename:def,filetypes:new T([undefined,"obj"])}));
d$6.label($set(new T(),{text:tr("The .mtl and texture .png are saved next to it.")}));
d$6.button($set(new T(),{id:"ok",text:tr("Export"),focus:true}));
d$6.button($set(new T(),{id:"cancel",text:tr("Cancel")}));
(yield* d$6.show());
if(((!(($t1=d$6.data.ok)!==undefined&&$t1!==false)||!(($t2=d$6.data.path)!==undefined&&$t2!==false))||(d$6.data.path===""))){{$r=undefined;return;}
}
refreshTexture(((($t3=anim.hasPaint(E.model))!==undefined&&$t3!==false)?1:undefined));
let ok$10=($t4=[...$X(objio.export(mesh.applied(E.model,anim.origin),d$6.data.path,E.texImg))])[0],res$2=$t4[1];
if((($t5=ok$10)!==undefined&&$t5!==false)){setStatus(tr("Exported: %s",res$2));
}else{$L.app.alert(res$2);
}
repaint();
$r=undefined;};
let exportGlb=function*(){let $t1,$t2,$t3,$t4,$t5,$t6;
let spr$13=E.sprite;
let def$1=((spr$13.filename!=="")?(($str($S.gsub(spr$13.filename, "%.[^%.\\/]*$",""))+".glb")):"model.glb");
let d$7=$L.Dialog($set(new T(),{title:tr("Export GLB")}));
d$7.file($set(new T(),{id:"path",label:tr("File:"),save:true,filename:def$1,filetypes:new T([undefined,"glb"])}));
d$7.label($set(new T(),{text:tr("Model, texture and animations in one file.")}));
if((($t1=anim.hasPaint(E.model))!==undefined&&$t1!==false)){d$7.newrow();
d$7.label($set(new T(),{text:tr("Paint keys are not included.")}));
}
d$7.button($set(new T(),{id:"ok",text:tr("Export"),focus:true}));
d$7.button($set(new T(),{id:"cancel",text:tr("Cancel")}));
(yield* d$7.show());
if(((!(($t2=d$7.data.ok)!==undefined&&$t2!==false)||!(($t3=d$7.data.path)!==undefined&&$t3!==false))||(d$7.data.path===""))){{$r=undefined;return;}
}
refreshTexture(((($t4=anim.hasPaint(E.model))!==undefined&&$t4!==false)?1:undefined));
let ok$11=($t5=[...$X(glbio.export(mesh.applied(E.model,anim.origin),d$7.data.path,E.texImg,E.cutout))])[0],res$3=$t5[1];
if((($t6=ok$11)!==undefined&&$t6!==false)){setStatus(tr("Exported: %s",res$3));
}else{$L.app.alert(res$3);
}
repaint();
$r=undefined;};
more.exportSpin=function*(){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13;
let spr$14=E.sprite;
let def$2=((spr$14.filename!=="")?(($str($S.gsub(spr$14.filename, "%.[^%.\\/]*$",""))+".gif")):"model.gif");
let clip$1=(($t1=E.anim)===undefined||$t1===false?$t1:timeline.clip());
let d$8=$L.Dialog($set(new T(),{title:tr("Export Turning GIF")}));
d$8.file($set(new T(),{id:"path",label:tr("File:"),save:true,filename:def$2,filetypes:new T([undefined,"gif"])}));
d$8.combobox($set(new T(),{id:"size",label:tr("Size"),option:"256",options:new T([undefined,"64","128","256","384","512"])}));
d$8.slider($set(new T(),{id:"secs",label:tr("Seconds"),min:1,max:10,value:3}));
d$8.check($set(new T(),{id:"back",text:tr("Background"),selected:true}));
if((($t2=clip$1)!==undefined&&$t2!==false)){d$8.check($set(new T(),{id:"play",text:tr("Play the animation: %s",clip$1.name),selected:true}));
}
d$8.button($set(new T(),{id:"ok",text:tr("Export"),focus:true}));
d$8.button($set(new T(),{id:"cancel",text:tr("Cancel")}));
(yield* d$8.show());
if(((!(($t3=d$8.data.ok)!==undefined&&$t3!==false)||!(($t4=d$8.data.path)!==undefined&&$t4!==false))||(d$8.data.path===""))){{$r=undefined;return;}
}
let path=($str($S.gsub(d$8.data.path, "%.[^%.\\/]*$",""))+".gif");
refreshTexture();
E.busy=true;
let B=render.BG;
let ok$12=($t5=[...$X($L.pcall(more.spin.make,E.model,E.tex,path,$set(new T(),{size:$L.tonumber(d$8.data.size),frames:(d$8.data.secs*20),fps:20,yaw:E.cam.yaw,pitch:Math.max($L.math.rad((-60)),Math.min($L.math.rad(60),E.cam.pitch)),light:E.light,cutout:E.cutout,clip:(($t6=(($t7=d$8.data.play)===undefined||$t7===false?$t7:clip$1))===undefined||$t6===false?undefined:$t6),back:(($t8=(($t9=d$8.data.back)===undefined||$t9===false?$t9:$L.Color($set(new T(),{r:B.$[1],g:B.$[2],b:B.$[3],a:255}))))===undefined||$t8===false?undefined:$t8)})))])[0],res$4=$t5[1];
E.busy=undefined;
$L.app.sprite=spr$14;
E.texDirty=true;
if(((($t10=ok$12)!==undefined&&$t10!==false)&&(($t11=res$4)!==undefined&&$t11!==false))){setStatus(tr("Exported: %s",path));
}else{$L.app.alert((($t12=(($t13=ok$12)===undefined||$t13===false?$t13:tr("Could not write %s",path)))===undefined||$t12===false?$L.tostring(res$4):$t12));
}
repaint();
$r=undefined;};
more.editRef=function*(ref,new$1){let $t1,$t2,$t3,$t4;
let before$2=mesh.copy(ref);
let views=$tab(new T(),[[tr("Front View"),"front"],[tr("Right View"),"side"],[tr("Top View"),"top"]]);
let now$1;
{const $i63t=views;for(const $i63 of $K($i63t)){let v$7=$G($i63t,$i63);if(v$7===undefined)continue;let k$17=$i63;if((v$7===ref.view)){now$1=k$17;
}
}}
let d$9;
let change=function(){let $t1,$t2,$t3,$t4,$t5;
let v$8=d$9.data;
ref.view=$G(views,v$8.view);
$t1=(v$8.size/20);$t2=Math.floor(((v$8.alpha*2.55)+0.5));ref.size=$t1;ref.alpha=$t2;
$t3=(v$8.x/20);$t4=(v$8.y/20);$t5=(v$8.z/20);ref.x=$t3;ref.y=$t4;ref.z=$t5;
repaint();
$r=undefined;};
d$9=$L.Dialog($set(new T(),{title:tr("Reference Image")}));
d$9.combobox($set(new T(),{id:"view",label:tr("View"),option:now$1,options:new T([undefined,tr("Front View"),tr("Right View"),tr("Top View")]),onchange:change}));
d$9.slider($set(new T(),{id:"size",label:tr("Size"),min:2,max:200,value:Math.floor(((ref.size*20)+0.5)),onchange:change}));
d$9.slider($set(new T(),{id:"alpha",label:tr("Opacity"),min:5,max:100,value:Math.floor(((ref.alpha/2.55)+0.5)),onchange:change}));
{const $i64a=new T([undefined,"x","y","z"]).$;if($i64a!==undefined)for(let $i64=1;;$i64++){let k$18=$i64a[$i64];if(k$18===undefined)break;let _$46=$i64;d$9.slider($set(new T(),{id:k$18,label:$S.upper(k$18),min:(-100),max:100,value:Math.floor((($G(ref,k$18)*20)+0.5)),onchange:change}));
}}
d$9.button($set(new T(),{id:"ok",text:tr("OK"),focus:true}));
d$9.button($set(new T(),{id:"remove",text:tr("Delete")}));
(yield* d$9.show());
if(((($t1=d$9.data.remove)!==undefined&&$t1!==false)||((($t2=new$1)!==undefined&&$t2!==false)&&!(($t3=d$9.data.ok)!==undefined&&$t3!==false)))){{const $i65a=E.model.refs.$;if($i65a!==undefined)for(let $i65=1;;$i65++){let x$8=$i65a[$i65];if(x$8===undefined)break;let i$12=$i65;if((x$8===ref)){$L.table.remove(E.model.refs,i$12);
break;
}
}}
}else if(!(($t4=d$9.data.ok)!==undefined&&$t4!==false)){{const $i66t=before$2;for(const $i66 of $K($i66t)){let v$9=$G($i66t,$i66);if(v$9===undefined)continue;let k$19=$i66;$S_(ref,k$19,v$9);
}}
}
saveModel(tr("3D: reference"));
repaint();
};
more.addRef=function*(){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10;
let d$10=$L.Dialog($set(new T(),{title:tr("Reference Image")}));
d$10.file($set(new T(),{id:"path",label:tr("File:"),open:true,filetypes:new T([undefined,"png","jpg","jpeg","bmp","gif","webp","aseprite"])}));
d$10.button($set(new T(),{id:"ok",text:tr("OK"),focus:true}));
d$10.button($set(new T(),{id:"cancel",text:tr("Cancel")}));
(yield* d$10.show());
let path$1=d$10.data.path;
if(((!(($t1=d$10.data.ok)!==undefined&&$t1!==false)||!(($t2=path$1)!==undefined&&$t2!==false))||(path$1===""))){{$r=undefined;return;}
}
more.refs.forget(path$1);
if(!(($t3=more.refs.image(path$1))!==undefined&&$t3!==false)){$L.app.alert(tr("Could not open %s",path$1));
{$r=undefined;return;}
}
let mn$3=new T([undefined,(-0.5),0,(-0.5)]),mx$4=new T([undefined,0.5,2,0.5]);
{const $i67a=E.model.objects.$;if($i67a!==undefined)for(let $i67=1;;$i67++){let o$55=$i67a[$i67];if(o$55===undefined)break;let _$47=$i67;let a$8=($t4=[...$X(mesh.bounds(o$55))])[0],b$5=$t4[1];
for(let k$20=1,k$20$e=3;k$20<=k$20$e;k$20++){$t5=Math.min($G(mn$3,k$20),$G(a$8,k$20));$t6=Math.max($G(mx$4,k$20),$G(b$5,k$20));$S_(mn$3,k$20,$t5);$S_(mx$4,k$20,$t6);
}
}}
E.model.refs=(($t7=E.model.refs)===undefined||$t7===false?new T():$t7);
let ref$1=$set(new T(),{path:path$1,view:"front",x:0,y:1,z:((Math.floor((mn$3.$[3]*4))/4)-0.5),size:2,alpha:180});
{const $i68a=E.model.refs.$;if($i68a!==undefined)for(let $i68=1;;$i68++){let x$9=$i68a[$i68];if(x$9===undefined)break;let _$48=$i68;if((x$9.view==="front")){$t8="side";$t9=((Math.floor((mn$3.$[1]*4))/4)-0.5);$t10=0;ref$1.view=$t8;ref$1.x=$t9;ref$1.z=$t10;
}
}}
$L.table.insert(E.model.refs,ref$1);
(yield* more.editRef(ref$1,true));
$r=undefined;};
more.menuRefs=function(){let $t1,$t2;
let items=new T([undefined,$set(new T(),{text:tr("Add Picture..."),action:more.addRef})]);
let list$13=(($t1=E.model.refs)===undefined||$t1===false?new T():$t1);
if(($N(list$13)>0)){$S_(items,2,$set(new T(),{text:tr("Show"),check:!(($t2=E.noRefs)!==undefined&&$t2!==false),action:function(){let $t1;
E.noRefs=!(($t1=E.noRefs)!==undefined&&$t1!==false);
$r=undefined;}}));
$S_(items,3,$set(new T(),{sep:true}));
}
{const $i69a=list$13.$;if($i69a!==undefined)for(let $i69=1;;$i69++){let ref$2=$i69a[$i69];if(ref$2===undefined)break;let _$49=$i69;$P(items,$set(new T(),{text:($str($L.app.fs.fileName(ref$2.path))+"..."),action:function*(){(yield* more.editRef(ref$2));
$r=undefined;}}));
}}
return items;
};
let exportAnim=function*(){let $t1,$t2,$t3,$t4,$t5;
let painted=new T(),base$4="model";
let paintName=function(tex){let $t1;
$S_(painted,tex,true);
return($t1=($str(base$4)+("_paint"+$str(tex))),$r=undefined,$t1);
};
let json=($t1=[...$X(anim.toJson(E.model))])[0],twice=$t1[1];
if(!(($t2=json)!==undefined&&$t2!==false)){$L.app.alert(tr("Two parts are called %s, rename one first",twice));
{$r=undefined;return;}
}
let spr$15=E.sprite;
let def$3=((spr$15.filename!=="")?(($str($S.gsub(spr$15.filename, "%.[^%.\\/]*$",""))+".json")):"model.json");
let d$11=$L.Dialog($set(new T(),{title:tr("Export Animation")}));
d$11.file($set(new T(),{id:"path",label:tr("File:"),save:true,filename:def$3,filetypes:new T([undefined,"json"])}));
d$11.label($set(new T(),{text:tr("All animations go in one file. Export the model itself as .obj.")}));
d$11.button($set(new T(),{id:"ok",text:tr("Export"),focus:true}));
d$11.button($set(new T(),{id:"cancel",text:tr("Cancel")}));
(yield* d$11.show());
if(((!(($t3=d$11.data.ok)!==undefined&&$t3!==false)||!(($t4=d$11.data.path)!==undefined&&$t4!==false))||(d$11.data.path===""))){{$r=undefined;return;}
}
base$4=$L.app.fs.fileTitle(d$11.data.path);
json=anim.toJson(E.model,paintName);
let f$13=$L.io.open(d$11.data.path,"w");
if(!(($t5=f$13)!==undefined&&$t5!==false)){$L.app.alert(tr("Could not write %s",d$11.data.path));
{$r=undefined;return;}
}
f$13.write(json);
f$13.close();
{const $i70t=painted;for(const $i70 of $K($i70t)){let $i70v=$G($i70t,$i70);if($i70v===undefined)continue;let tex$1=$i70;if((tex$1<=$N(spr$15.frames))){let img$3=$L.Image(spr$15.width,spr$15.height,$L.ColorMode.RGB);
img$3.drawSprite(spr$15,tex$1);
img$3.saveAs($L.app.fs.joinPath($L.app.fs.filePath(d$11.data.path),($str(paintName(tex$1))+".png")));
}
}}
setStatus(tr("Exported: %s",d$11.data.path));
repaint();
$r=undefined;};
let frameCamera=function(){let $t1,$t2,$t3,$t4;
let cam$1=E.cam;
let objs$1=mesh.shown(E.model).objects;
if(($N(objs$1)===0)){let o$56=cam$1.ortho;
E.cam=render.newCamera();
E.cam.ortho=o$56;
{$r=undefined;return;}
}
let mn$4=new T([undefined,$L.math.huge,$L.math.huge,$L.math.huge]);
let mx$5=new T([undefined,(-$L.math.huge),(-$L.math.huge),(-$L.math.huge)]);
{const $i71a=objs$1.$;if($i71a!==undefined)for(let $i71=1;;$i71++){let ob$7=$i71a[$i71];if(ob$7===undefined)break;let _$50=$i71;let a$9=($t1=[...$X(mesh.bounds(ob$7))])[0],b$6=$t1[1];
for(let k$21=1,k$21$e=3;k$21<=k$21$e;k$21++){$S_(mn$4,k$21,Math.min($G(mn$4,k$21),$G(a$9,k$21)));
$S_(mx$5,k$21,Math.max($G(mx$5,k$21),$G(b$6,k$21)));
}
}}
$t2=(((mn$4.$[1]+mx$5.$[1]))/2);$t3=(((mn$4.$[2]+mx$5.$[2]))/2);$t4=(((mn$4.$[3]+mx$5.$[3]))/2);cam$1.tx=$t2;cam$1.ty=$t3;cam$1.tz=$t4;
let r$1=(Math.sqrt(((Math.pow(((mx$5.$[1]-mn$4.$[1])),2)+Math.pow(((mx$5.$[2]-mn$4.$[2])),2))+Math.pow(((mx$5.$[3]-mn$4.$[3])),2)))/2);
cam$1.dist=Math.max(0.15,((r$1/Math.sin((cam$1.fov/2)))*1.05));
$r=undefined;};
let importObjFile;
more.fitObjs=function(objs$2){let $t1,$t2,$t3,$t4;
let mn$5=new T([undefined,$L.math.huge,$L.math.huge,$L.math.huge]),mx$6=new T([undefined,(-$L.math.huge),(-$L.math.huge),(-$L.math.huge)]);
{const $i72a=objs$2.$;if($i72a!==undefined)for(let $i72=1;;$i72++){let o$57=$i72a[$i72];if(o$57===undefined)break;let _$51=$i72;let a$10=($t1=[...$X(mesh.bounds(o$57))])[0],b$7=$t1[1];
for(let k$22=1,k$22$e=3;k$22<=k$22$e;k$22++){$t2=Math.min($G(mn$5,k$22),$G(a$10,k$22));$t3=Math.max($G(mx$6,k$22),$G(b$7,k$22));$S_(mn$5,k$22,$t2);$S_(mx$6,k$22,$t3);
}
}}
let f$14=(1.5/Math.max((mx$6.$[1]-mn$5.$[1]),(mx$6.$[2]-mn$5.$[2]),(mx$6.$[3]-mn$5.$[3]),1e-6));
let cx=(((mn$5.$[1]+mx$6.$[1]))/2),cz=(((mn$5.$[3]+mx$6.$[3]))/2);
let put=function(p$3){let $t1,$t2,$t3;
$t1=(((p$3.$[1]-cx))*f$14);$t2=(((p$3.$[2]-mn$5.$[2]))*f$14);$t3=(((p$3.$[3]-cz))*f$14);$S_(p$3,1,$t1);$S_(p$3,2,$t2);$S_(p$3,3,$t3);
};
{const $i73a=objs$2.$;if($i73a!==undefined)for(let $i73=1;;$i73++){let o$58=$i73a[$i73];if(o$58===undefined)break;let _$52=$i73;{const $i74a=o$58.verts.$;if($i74a!==undefined)for(let $i74=1;;$i74++){let p$4=$i74a[$i74];if(p$4===undefined)break;let _$53=$i74;put(p$4);
}}
if((($t4=o$58.pivot)!==undefined&&$t4!==false)){put(o$58.pivot);
}
}}
return f$14;
};
more.importGlb=function*(){let $t1,$t2;
let d$12=$L.Dialog($set(new T(),{title:tr("Import GLB")}));
d$12.file($set(new T(),{id:"path",label:tr("File:"),open:true,filetypes:new T([undefined,"glb"])}));
d$12.check($set(new T(),{id:"tex",text:tr("Bring the textures and colors too"),selected:true}));
d$12.combobox($set(new T(),{id:"limit",label:tr("Biggest texture:"),option:"256",options:new T([undefined,"64","128","256","512","1024"])}));
d$12.check($set(new T(),{id:"fit",text:tr("Fit to ~1.5 units and place on the floor"),selected:true}));
d$12.button($set(new T(),{id:"ok",text:tr("Import"),focus:true}));
d$12.button($set(new T(),{id:"cancel",text:tr("Cancel")}));
(yield* d$12.show());
let v$10=d$12.data;
if(((!(($t1=v$10.ok)!==undefined&&$t1!==false)||!(($t2=v$10.path)!==undefined&&$t2!==false))||(v$10.path===""))){return;
}
more.importGlbFile(v$10.path,$set(new T(),{tex:v$10.tex,limit:$L.tonumber(v$10.limit),fit:v$10.fit}));
};
more.growSprite=function(w$4,h$1){let $t1,$t2;
let spr$16=E.sprite;
if(((w$4>spr$16.width)||(h$1>spr$16.height))){spr$16.crop(0,0,Math.max(w$4,spr$16.width),Math.max(h$1,spr$16.height));
}
$t1=spr$16.width;$t2=spr$16.height;E.model.texW=$t1;E.model.texH=$t2;
};
more.onLayer=function(fn$6){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9;
let spr$17=E.sprite;
let mine=(activeSprite()===spr$17);
let layer$2=(($t1=mine)===undefined||$t1===false?$t1:$L.app.activeLayer);
if(((!(($t2=layer$2)!==undefined&&$t2!==false)||(($t3=layer$2.isGroup)!==undefined&&$t3!==false))||!(($t4=layer$2.isImage)!==undefined&&$t4!==false))){layer$2=spr$17.layers.$[1];
}
let frame$1=(($t5=(($t6=mine)===undefined||$t6===false?$t6:activeFrame()))===undefined||$t5===false?spr$17.frames.$[1]:$t5);
let cel$3=(($t7=layer$2.cel(frame$1))===undefined||$t7===false?spr$17.newCel(layer$2,frame$1):$t7);
let img$4=$L.Image(spr$17.width,spr$17.height,spr$17.colorMode);
img$4.drawImage(cel$3.image,cel$3.position);
fn$6(img$4,function(x$10,y$5,px$3){if(((((x$10<0)||(y$5<0))||(x$10>=img$4.width))||(y$5>=img$4.height))){{$r=undefined;return;}
}
if((spr$17.colorMode===$L.ColorMode.RGB)){img$4.drawPixel(x$10,y$5,px$3);
}else{let pc=$L.app.pixelColor;
img$4.drawPixel(x$10,y$5,$L.Color($set(new T(),{r:pc.rgbaR(px$3),g:pc.rgbaG(px$3),b:pc.rgbaB(px$3),a:pc.rgbaA(px$3)})));
}
$r=undefined;});
$t8=img$4;$t9=$L.Point(0,0);cel$3.image=$t8;cel$3.position=$t9;
};
more.fillColors=function(faces,colors$1){more.onLayer(function(img$5,put$1){let $t1,$t2;
for(let pass=1,pass$e=2;pass<=pass$e;pass++){{const $i75a=faces.$;if($i75a!==undefined)for(let $i75=1;;$i75++){let f$15=$i75a[$i75];if(f$15===undefined)break;let _$54=$i75;let l$6=$G(colors$1,f$15);
let px$4=$L.app.pixelColor.rgba(l$6.r,l$6.g,l$6.b,255);
let x0$2=($t1=[...$X(more.uvops.bounds(new T([undefined,f$15])))])[0],y0$3=$t1[1],x1$2=$t1[2],y1$3=$t1[3];
for(let y$6=Math.floor(y0$3),y$6$e=Math.max(Math.floor(y0$3),(Math.ceil(y1$3)-1));y$6<=y$6$e;y$6++){for(let x$11=Math.floor(x0$2),x$11$e=Math.max(Math.floor(x0$2),(Math.ceil(x1$2)-1));x$11<=x$11$e;x$11++){if(((pass===1)||(($t2=more.uvops.inside(f$15.uv,(x$11+0.5),(y$6+0.5)))!==undefined&&$t2!==false))){put$1(x$11,y$6,px$4);
}
}
}
}}
}
$r=undefined;});
};
more.importGlbFile=function(path$2,opt){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12;
let fine=($t1=[...$X($L.pcall(more.glbin.import,path$2))])[0],res$5=$t1[1],msg$2=$t1[2];
if((!(($t2=fine)!==undefined&&$t2!==false)||!(($t3=res$5)!==undefined&&$t3!==false))){$L.app.alert($set(new T(),{title:"Aseprite3D",text:(($t4=(($t5=fine)===undefined||$t5===false?$t5:msg$2))===undefined||$t4===false?tr("Could not read %s",$L.app.fs.fileName(path$2)):$t4)}));
return;
}
refreshTexture();
let spr$18=E.sprite,m$4=E.model;
let objs$3=res$5.objs,scale=(($t6=(($t7=opt.fit)===undefined||$t7===false?$t7:more.fitObjs(res$5.objs)))===undefined||$t6===false?1:$t6);
let plain=0,nf$1=0,note="";
{const $i76a=objs$3.$;if($i76a!==undefined)for(let $i76=1;;$i76++){let o$59=$i76a[$i76];if(o$59===undefined)break;let _$55=$i76;nf$1=(nf$1+$N(o$59.faces));
{const $i77a=o$59.faces.$;if($i77a!==undefined)for(let $i77=1;;$i77++){let f$16=$i77a[$i77];if(f$16===undefined)break;let _$56=$i77;if(!(($t8=f$16.uv)!==undefined&&$t8!==false)){plain=(plain+1);
}
}}
}}
E.busy=true;
let ok$13=($t9=[...$X($L.pcall($L.app.transaction,tr("3D: import GLB"),function(){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22,$t23,$t24,$t25,$t26,$t27,$t28,$t29,$t30,$t31,$t32,$t33;
let pic=(($t1=opt.tex)===undefined||$t1===false?$t1:more.glbin.atlas(res$5.looks,(($t2=opt.limit)===undefined||$t2===false?256:$t2),(plain>400)));
let ox$1=0;
if((($t3=pic)!==undefined&&$t3!==false)){if((($N(m$4.objects)>0)||!(($t4=E.texImg.isEmpty())!==undefined&&$t4!==false))){ox$1=spr$18.width;
}
more.growSprite((ox$1+pic.width),pic.height);
more.onLayer(function(img$6,put$2){if((spr$18.colorMode===$L.ColorMode.RGB)){img$6.drawImage(pic,$L.Point(ox$1,0));
}else{{const $i78=[pic.pixels()];for(let $i78c=$i78[2];;){$r=undefined;const $i78r=$X($i78[0]($i78[1],$i78c));$i78c=$i78r[0];if($i78c===undefined)break;let it=$i78r[0];put$2((ox$1+it.x),it.y,...$X(it()));
}}
}
$r=undefined;});
}
let pixel=function(v$11){let $t1;
let n$7=Math.floor((v$11+0.5));
return (($t1=((Math.abs((v$11-n$7))<0.02)&&n$7))===undefined||$t1===false?v$11:$t1);
};
let BOX=new T([undefined,new T([undefined,0,0]),new T([undefined,1,0]),new T([undefined,1,1]),new T([undefined,0,1])]);
let need=new T(),sets=new T(),fill=new T(),colorOf=new T();
{const $i79a=objs$3.$;if($i79a!==undefined)for(let $i79=1;;$i79++){let o$60=$i79a[$i79];if(o$60===undefined)break;let _$57=$i79;{const $i80a=o$60.faces.$;if($i80a!==undefined)for(let $i80=1;;$i80++){let f$17=$i80a[$i80];if(f$17===undefined)break;let fi$10=$i80;let l$7=f$17.look;
f$17.look=undefined;
if((((($t5=f$17.uv)!==undefined&&$t5!==false)&&(($t6=l$7.image)!==undefined&&$t6!==false))&&((($t7=l$7.w)!==undefined&&$t7!==false)||!(($t8=opt.tex)!==undefined&&$t8!==false)))){{const $i81a=f$17.uv.$;if($i81a!==undefined)for(let $i81=1;;$i81++){let q$1=$i81a[$i81];if(q$1===undefined)break;let k$23=$i81;if((($t9=l$7.w)!==undefined&&$t9!==false)){$S_(f$17.uv,k$23,new T([undefined,pixel(((ox$1+l$7.x)+(q$1.$[1]*l$7.w))),pixel((l$7.y+(q$1.$[2]*l$7.h)))]));
}else{$S_(f$17.uv,k$23,new T([undefined,pixel((q$1.$[1]*m$4.texW)),pixel((q$1.$[2]*m$4.texH))]));
}
}}
}else if(((($t10=l$7.w)!==undefined&&$t10!==false)&&!(($t11=l$7.image)!==undefined&&$t11!==false))){f$17.uv=new T();
for(let k$24=1,k$24$e=$N(f$17.v);k$24<=k$24$e;k$24++){let b$8=$G(BOX,($mod(((k$24-1)),4)+1));
$S_(f$17.uv,k$24,new T([undefined,((ox$1+l$7.x)+(b$8.$[1]*l$7.w)),(l$7.y+(b$8.$[2]*l$7.h))]));
}
}else{f$17.uv=undefined;
if(!(($t12=$G(sets,o$60))!==undefined&&$t12!==false)){$S_(sets,o$60,new T());
$P(need,o$60);
}
$S_($G(sets,o$60),fi$10,true);
$t13=f$17;$t14=l$7;$S_(fill,($N(fill)+1),$t13);$S_(colorOf,f$17,$t14);
}
}}
}}
let used=new T();
{const $i82a=m$4.objects.$;if($i82a!==undefined)for(let $i82=1;;$i82++){let o$61=$i82a[$i82];if(o$61===undefined)break;let _$58=$i82;$S_(used,o$61.name,true);
}}
let first$3=$N(m$4.objects);
{const $i83a=objs$3.$;if($i83a!==undefined)for(let $i83=1;;$i83++){let o$62=$i83a[$i83];if(o$62===undefined)break;let _$59=$i83;let name$4=$S.gsub(o$62.name, "%s+","_");
if((name$4==="")){name$4=tr("Object");
}
if((($t15=$G(used,name$4))!==undefined&&$t15!==false)){name$4=($str(name$4)+(" "+$str(m$4.nextId)));
m$4.nextId=(m$4.nextId+1);
}
$t16=true;$t17=name$4;$S_(used,name$4,$t16);o$62.name=$t17;
$L.table.insert(m$4.objects,o$62);
}}
if(($N(objs$3)>1)){let g=more.freeGroup($L.app.fs.fileTitle(path$2));
{const $i84a=objs$3.$;if($i84a!==undefined)for(let $i84=1;;$i84++){let o$63=$i84a[$i84];if(o$63===undefined)break;let _$60=$i84;o$63.group=g;
}}
}
anim.ensure(m$4);
{const $i85a=objs$3.$;if($i85a!==undefined)for(let $i85=1;;$i85++){let o$64=$i85a[$i85];if(o$64===undefined)break;let _$61=$i85;o$64.parent=(($t18=(($t19=o$64.up)===undefined||$t19===false?$t19:$G(objs$3,o$64.up).id))===undefined||$t18===false?undefined:$t18);
o$64.up=undefined;
}}
if(($N(need)>0)){let done$1=false,d$13=0;
while(true){$t21=($t20=[...$X(unwrap.unwrap(m$4,need,m$4.density,1,sets))])[0];$t22=$t20[1];done$1=$t21;d$13=$t22;
if((((($t23=done$1)!==undefined&&$t23!==false)&&((d$13*2)>=m$4.density))||((m$4.texW>=1024)&&(m$4.texH>=1024)))){break;
}
if((m$4.texW<=m$4.texH)){more.growSprite((m$4.texW*2),m$4.texH);
}else{more.growSprite(m$4.texW,(m$4.texH*2));
}
}
if((($t24=done$1)!==undefined&&$t24!==false)){if((($t25=opt.tex)!==undefined&&$t25!==false)){more.fillColors(fill,colorOf);
}
}else{note=tr(", no room for UVs, make the sprite bigger");
{const $i86a=fill.$;if($i86a!==undefined)for(let $i86=1;;$i86++){let f$18=$i86a[$i86];if(f$18===undefined)break;let _$62=$i86;f$18.uv=new T();
for(let k$25=1,k$25$e=$N(f$18.v);k$25<=k$25$e;k$25++){$S_(f$18.uv,k$25,new T([undefined,0,0]));
}
}}
}
}
if(($N(res$5.clips)>0)){for(let i$13=$N(((($t26=m$4.anims)===undefined||$t26===false?new T():$t26))),i$13$e=1;i$13>=i$13$e;i$13+=(-1)){if(!(($t27=$L.next($G(m$4.anims,i$13).tracks))!==undefined&&$t27!==false)){$L.table.remove(m$4.anims,i$13);
}
}
$t29=($N(((($t28=m$4.anims)===undefined||$t28===false?new T():$t28)))+1);$t30=1;E.clip=$t29;E.frame=$t30;
{const $i87a=res$5.clips.$;if($i87a!==undefined)for(let $i87=1;;$i87++){let c$6=$i87a[$i87];if(c$6===undefined)break;let _$63=$i87;let clip$2=anim.newClip(m$4,c$6.name);
$t31=c$6.len;$t32=c$6.fps;$t33=c$6.loop;clip$2.len=$t31;clip$2.fps=$t32;clip$2.loop=$t33;
{const $i88t=c$6.tracks;for(const $i88 of $K($i88t)){let keys=$G($i88t,$i88);if(keys===undefined)continue;let i$14=$i88;{const $i89a=keys.$;if($i89a!==undefined)for(let $i89=1;;$i89++){let k$26=$i89a[$i89];if(k$26===undefined)break;let _$64=$i89;for(let a$11=1,a$11$e=3;a$11<=a$11$e;a$11++){$S_(k$26.p,a$11,($G(k$26.p,a$11)*scale));
}
anim.setKey(clip$2,$G(objs$3,i$14).id,k$26.f,k$26,k$26.e);
}}
}}
}}
}
E.mode="object";
clearSel();
let new$2=new T();
for(let i$15=(first$3+1),i$15$e=$N(m$4.objects);i$15<=i$15$e;i$15++){$P(new$2,$G(m$4.objects,i$15));
}
selectObjs(new$2);
saveModel(tr("3D: import GLB"));
$r=undefined;}))])[0],err$4=$t9[1];
E.busy=undefined;
E.texDirty=true;
if(!(($t10=ok$13)!==undefined&&$t10!==false)){loadModel(spr$18);
$L.app.alert($set(new T(),{title:"Aseprite3D",text:$L.tostring(err$4)}));
return;
}
if((($N(res$5.clips)>0)&&!(($t11=E.anim)!==undefined&&$t11!==false))){timeline.toggle();
}
frameCamera();
if((($t12=res$5.bones)!==undefined&&$t12!==false)){note=($str(note)+$str(tr(", bones are not supported, it stands still")));
}
setStatus(tr("Imported: %d objects, %d faces%s",$N(objs$3),nf$1,note));
repaint();
};
more.openGubor=function(){let g$1=$L.dofile($L.app.fs.joinPath(more.base,"gubor.lua"));
E.busy=true;
let spr$19=$L.Sprite(g$1.w,g$1.h);
$L.app.transaction(tr("Example Model: %s","Gubor"),function(){let pal=$L.Palette($N(g$1.colors));
{const $i90a=g$1.colors.$;if($i90a!==undefined)for(let $i90=1;;$i90++){let c$7=$i90a[$i90];if(c$7===undefined)break;let i$16=$i90;pal.setColor((i$16-1),$L.Color($set(new T(),{r:(c$7>>>16),g:(((c$7>>>8)&255)>>>0),b:((c$7&255)>>>0),a:255})));
}}
spr$19.setPalette(pal);
let img$7=$L.Image(g$1.w,g$1.h,$L.ColorMode.RGB);
img$7.bytes=g$1.pixels();
spr$19.newCel(spr$19.layers.$[1],1,img$7,$L.Point(0,0));
spr$19.properties(NS).model=mesh.pack(g$1.model);
$r=undefined;});
E.busy=undefined;
more.bindSprite(spr$19);
setStatus(tr("Press %s to play, the animations are in the timeline",keyFor("play")));
repaint();
};
let importObj=function*(){let $t1,$t2;
let d$14=$L.Dialog($set(new T(),{title:tr("Import OBJ")}));
d$14.file($set(new T(),{id:"path",label:tr("File:"),open:true,filetypes:new T([undefined,"obj"])}));
d$14.check($set(new T(),{id:"useuv",text:tr("Use UVs from the file (unwraps if there are none)"),selected:true}));
d$14.check($set(new T(),{id:"fit",text:tr("Fit to ~1.5 units and place on the floor"),selected:true}));
d$14.button($set(new T(),{id:"ok",text:tr("Import"),focus:true}));
d$14.button($set(new T(),{id:"cancel",text:tr("Cancel")}));
(yield* d$14.show());
if(((!(($t1=d$14.data.ok)!==undefined&&$t1!==false)||!(($t2=d$14.data.path)!==undefined&&$t2!==false))||(d$14.data.path===""))){return;
}
importObjFile(d$14.data.path,d$14.data.useuv,d$14.data.fit);
};
importObjFile=function(path$3,useuv,fit){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14;
let d$15=$set(new T(),{data:$set(new T(),{useuv:useuv,fit:fit})});
let objs$4=($t1=[...$X(objio.import(path$3,E.model.texW,E.model.texH))])[0],hasVT=$t1[1];
if(!(($t2=objs$4)!==undefined&&$t2!==false)){$L.app.alert($L.tostring(hasVT));
return;
}
if((($t3=d$15.data.fit)!==undefined&&$t3!==false)){more.fitObjs(objs$4);
}
let needUnwrap=new T();
{const $i91a=objs$4.$;if($i91a!==undefined)for(let $i91=1;;$i91++){let o$65=$i91a[$i91];if(o$65===undefined)break;let _$65=$i91;o$65.name=($str($S.sub(((($t4=o$65.name)===undefined||$t4===false?tr("Object"):$t4)), 1,24))+(" "+$str(E.model.nextId)));
E.model.nextId=(E.model.nextId+1);
let missing=false;
{const $i92a=o$65.faces.$;if($i92a!==undefined)for(let $i92=1;;$i92++){let f$19=$i92a[$i92];if(f$19===undefined)break;let _$66=$i92;if(!(($t5=d$15.data.useuv)!==undefined&&$t5!==false)){f$19.uv=undefined;
}
if(!(($t6=f$19.uv)!==undefined&&$t6!==false)){missing=true;
}
}}
$L.table.insert(E.model.objects,o$65);
if((($t7=missing)!==undefined&&$t7!==false)){$P(needUnwrap,o$65);
}
}}
let note$1="";
if(($N(needUnwrap)>0)){{const $i93a=needUnwrap.$;if($i93a!==undefined)for(let $i93=1;;$i93++){let o$66=$i93a[$i93];if(o$66===undefined)break;let _$67=$i93;{const $i94a=o$66.faces.$;if($i94a!==undefined)for(let $i94=1;;$i94++){let f$20=$i94a[$i94];if(f$20===undefined)break;let _$68=$i94;f$20.uv=undefined;
}}
}}
let ok$14=($t8=[...$X(unwrap.unwrap(E.model,needUnwrap,E.model.density))])[0],dd=$t8[1];
if(!(($t9=ok$14)!==undefined&&$t9!==false)){$t11=($t10=[...$X(unwrap.unwrap(E.model,E.model.objects,E.model.density))])[0];$t12=$t10[1];ok$14=$t11;dd=$t12;
}
note$1=(($t13=(($t14=ok$14)===undefined||$t14===false?$t14:tr(", unwrapped (%d px/unit)",dd)))===undefined||$t13===false?tr(", no room for UVs, make the sprite bigger"):$t13);
}
E.sel=$N(E.model.objects);
frameCamera();
let nf$2=0;
{const $i95a=objs$4.$;if($i95a!==undefined)for(let $i95=1;;$i95++){let o$67=$i95a[$i95];if(o$67===undefined)break;let _$69=$i95;nf$2=(nf$2+$N(o$67.faces));
}}
setStatus(tr("Imported: %d objects, %d faces%s",$N(objs$4),nf$2,note$1));
saveModel(tr("3D: import OBJ"));
repaint();
};
let GRIDS=new T([undefined,0,(1/64),(1/32),(1/16),(1/8),(1/4),(1/2),1]);
let TOOLS=new T([undefined,$set(new T(),{id:"select",text:"Select Box"}),$set(new T(),{id:"cursor",text:"3D Cursor"}),$set(new T(),{id:"move",text:"Move"}),$set(new T(),{id:"rotate",text:"Rotate"}),$set(new T(),{id:"scale",text:"Scale"}),$set(new T(),{id:"paint",text:"Paint",gap:true}),$set(new T(),{id:"extrude",text:"Extrude Faces",edit:true,gap:true,op:doExtrude}),$set(new T(),{id:"inset",text:"Inset Faces",edit:true,op:doInset}),$set(new T(),{id:"bevel",text:"Bevel Edges",edit:true,op:doBevel}),$set(new T(),{id:"loopcut",text:"Loop Cut",edit:true,op:function(){startLoopCut();
$r=undefined;}})]);
let GIZMO_TOOLS=$set(new T(),{move:true,rotate:true,scale:true});
let toolMode=function(){let $t1;
return (($t1=(((E.tool==="paint")||(E.tool==="cursor"))&&E.tool))===undefined||$t1===false?"select":$t1);
};
let setTool=function(t$5){E.tool=t$5;
E.msg=undefined;
E.hotHandle=undefined;
repaint();
};
let gridLabel=function(g$2){if((g$2===0)){return tr("off");
}
if((g$2>=1)){return $L.tostring(Math.floor(g$2));
}
return ("1/"+$str(Math.floor(((1/g$2)+0.5))));
};
let themeColor=function(name$5,r$2,g$3,b$9){let $t1,$t2,$t3,$t4,$t5;
let ok$15=($t1=[...$X($L.pcall(function(){let $t1;
return($t1=$G($L.app.theme.color,name$5),$r=undefined,$t1);
}))])[0],c$8=$t1[1];
if(((($t2=ok$15)!==undefined&&$t2!==false)&&(($t3=c$8)!==undefined&&$t3!==false))){return($t4=c$8,$r=undefined,$t4);
}
return($t5=$L.Color($set(new T(),{r:r$2,g:g$3,b:b$9,a:255})),$r=undefined,$t5);
};
let themeRect=function(gc,part$1,rc,fr$2,fg,fb){let $t1;
let ok$16=$L.pcall(function(){gc.drawThemeRect(part$1,rc);
$r=undefined;});
if(!(($t1=ok$16)!==undefined&&$t1!==false)){gc.color=$L.Color($set(new T(),{r:fr$2,g:fg,b:fb,a:255}));
gc.fillRect(rc);
}
$r=undefined;};
let triangle=function(gc$1,cx$1,cy,s$7,dir){gc$1.beginPath();
if((dir==="down")){gc$1.moveTo((cx$1-s$7),(cy-(s$7/2)));
gc$1.lineTo((cx$1+s$7),(cy-(s$7/2)));
gc$1.lineTo(cx$1,(cy+(s$7/2)));
}else if((dir==="left")){gc$1.moveTo((cx$1+(s$7/2)),(cy-s$7));
gc$1.lineTo((cx$1+(s$7/2)),(cy+s$7));
gc$1.lineTo((cx$1-(s$7/2)),cy);
}else{gc$1.moveTo((cx$1-(s$7/2)),(cy-s$7));
gc$1.lineTo((cx$1-(s$7/2)),(cy+s$7));
gc$1.lineTo((cx$1+(s$7/2)),cy);
}
gc$1.closePath();
gc$1.fill();
$r=undefined;};
let toggleMode=function(){let $t1,$t2,$t3,$t4;
timeline.stop();
$t1=new T();$t2=undefined;E.tmp=$t1;E.posed=$t2;
E.mode=((E.mode==="edit")?"object":"edit");
if(((E.mode==="edit")&&(E.tool==="paint"))){E.tool="move";
}
if(((E.mode==="edit")&&(($t3=selectedObj())!==undefined&&$t3!==false))){selectObjs(new T([undefined,selectedObj()]));
}
if((((E.mode==="edit")&&!(($t4=selectedObj())!==undefined&&$t4!==false))&&($N(E.model.objects)===1))){E.sel=1;
}
E.msg=undefined;
repaint();
$r=undefined;};
let toggleFull=function(){let $t1;
let d$16=E.dlg;
if((($t1=E.fullBounds)!==undefined&&$t1!==false)){d$16.bounds=E.fullBounds;
E.fullBounds=undefined;
$L.app.refresh();
}else{E.fullBounds=d$16.bounds;
let w$5=1600,h$2=900;
$L.pcall(function(){let $t1,$t2;
$t1=$L.app.window.width;$t2=$L.app.window.height;w$5=$t1;h$2=$t2;
$r=undefined;});
d$16.bounds=$L.Rectangle(0,0,w$5,h$2);
}
repaint();
$r=undefined;};
let openFiles=function(){let list$14=new T();
{const $i96a=$L.app.sprites.$;if($i96a!==undefined)for(let $i96=1;;$i96++){let s$8=$i96a[$i96];if(s$8===undefined)break;let _$70=$i96;$L.table.insert(list$14,1,s$8);
}}
return list$14;
};
let goFile=function(d$17){let list$15=openFiles();
{const $i97a=list$15.$;if($i97a!==undefined)for(let $i97=1;;$i97++){let s$9=$i97a[$i97];if(s$9===undefined)break;let i$17=$i97;if((s$9===E.sprite)){$L.app.sprite=$G(list$15,($mod((((i$17-1)+d$17)),$N(list$15))+1));
return;
}
}}
};
let fileName=function(s$10,max){let $t1,$t2;
let n$8=(($t1=((s$10.filename!=="")&&$L.app.fs.fileTitle(s$10.filename)))===undefined||$t1===false?tr("(new)"):$t1);
if(((($t2=$L.utf8.len(n$8))!==undefined&&$t2!==false)&&($L.utf8.len(n$8)>max))){n$8=($str($S.sub(n$8, 1,($L.utf8.offset(n$8,max)-1)))+"..");
}
return n$8;
};
let menuFiles,openMenuAtMouse;
menuFiles=function(page){let $t1,$t2;
let list$16=openFiles(),items$1=new T(),n$9=20;
let now$2=1;
{const $i98a=list$16.$;if($i98a!==undefined)for(let $i98=1;;$i98++){let s$11=$i98a[$i98];if(s$11===undefined)break;let i$18=$i98;if((s$11===E.sprite)){now$2=i$18;
}
}}
let pages=Math.ceil(($N(list$16)/n$9));
page=((($t1=page)!==undefined&&$t1!==false)?($mod(((page-1)),pages)+1):(Math.floor(((now$2-1))/n$9)+1));
for(let i$19=((((page-1))*n$9)+1),i$19$e=Math.min($N(list$16),(page*n$9));i$19<=i$19$e;i$19++){$P(items$1,$set(new T(),{text:fileName($G(list$16,i$19),40),check:(i$19===now$2),action:function(){$L.app.sprite=$G(list$16,i$19);
$r=undefined;}}));
}
if((pages>1)){$P(items$1,$set(new T(),{sep:true}));
$P(items$1,$set(new T(),{text:tr("More Files (%d/%d)",page,pages),action:function(){{const $i99a=E.toolbar.$;if($i99a!==undefined)for(let $i99=1;;$i99++){let it$1=$i99a[$i99];if(it$1===undefined)break;let _$71=$i99;if((it$1.id==="files")){E.menu=$set(new T(),{owner:"files",items:menuFiles((page+1)),x:it$1.x,y:(E.view.y-2)});
}
}}
repaint();
$r=undefined;}}));
}
return($t2=items$1,$r=undefined,$t2);
};
let stepGrid=function(dir$1){let idx$1=4;
{const $i100a=GRIDS.$;if($i100a!==undefined)for(let $i100=1;;$i100++){let g$4=$i100a[$i100];if(g$4===undefined)break;let i$20=$i100;if((Math.abs((g$4-E.grid))<1e-9)){idx$1=i$20;
}
}}
idx$1=Math.max(1,Math.min($N(GRIDS),(idx$1+dir$1)));
E.grid=$G(GRIDS,idx$1);
E.msg=undefined;
repaint();
};
let menuAdd=function(){let $t1;
return($t1=new T([undefined,$set(new T(),{text:tr("Cube"),action:function(){addShape("cube");
$r=undefined;}}),$set(new T(),{text:tr("Cylinder (%d sides)",8),action:function(){addShape("cylinder",8);
$r=undefined;}}),$set(new T(),{text:tr("Cylinder (%d sides)",16),action:function(){addShape("cylinder",16);
$r=undefined;}}),$set(new T(),{text:tr("Plane"),action:function(){addShape("plane");
$r=undefined;}}),$set(new T(),{text:tr("Cone"),action:function(){addShape("cone");
$r=undefined;}}),$set(new T(),{text:tr("Sphere"),action:function(){addShape("sphere");
$r=undefined;}}),$set(new T(),{text:tr("Torus"),action:function(){addShape("torus");
$r=undefined;}}),$set(new T(),{sep:true}),$set(new T(),{text:tr("Reference Image..."),action:function*(){let $t1;
if(($N(((($t1=E.model.refs)===undefined||$t1===false?new T():$t1)))>0)){openMenuAtMouse(more.menuRefs());
}else{(yield* more.addRef());
}
$r=undefined;}}),$set(new T(),{text:tr("Import Wavefront (.obj)..."),action:function*(){(yield* importObj());
$r=undefined;}}),$set(new T(),{text:tr("Import glTF (.glb)..."),action:function*(){(yield* more.importGlb());
$r=undefined;}})]),$r=undefined,$t1);
};
let cursorToSelected=function(){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9;
let o$68=selectedObj();
if(!(($t1=o$68)!==undefined&&$t1!==false)){{$r=undefined;return;}
}
let mn$6,mx$7;
{const $i101a=((E.mode==="edit")?new T([undefined,o$68]):selObjs()).$;if($i101a!==undefined)for(let $i101=1;;$i101++){let ob$8=$i101a[$i101];if(ob$8===undefined)break;let _$72=$i101;let a$12=($t2=[...$X(gizmo.bounds(ob$8.verts,(($t3=((E.mode==="edit")&&selVerts(o$68)))===undefined||$t3===false?undefined:$t3)))])[0],b$10=$t2[1];
$t6=(($t4=mn$6)===undefined||$t4===false?a$12:$t4);$t7=(($t5=mx$7)===undefined||$t5===false?b$10:$t5);mn$6=$t6;mx$7=$t7;
for(let k$27=1,k$27$e=3;k$27<=k$27$e;k$27++){$t8=Math.min($G(mn$6,k$27),$G(a$12,k$27));$t9=Math.max($G(mx$7,k$27),$G(b$10,k$27));$S_(mn$6,k$27,$t8);$S_(mx$7,k$27,$t9);
}
}}
E.cursor=new T([undefined,(((mn$6.$[1]+mx$7.$[1]))/2),(((mn$6.$[2]+mx$7.$[2]))/2),(((mn$6.$[3]+mx$7.$[3]))/2)]);
$r=undefined;};
let selectedToCursor=function(){withSelected(tr("3D: move"),function(o$69){let $t1;
let mn$7=($t1=[...$X(mesh.bounds(o$69))])[0],mx$8=$t1[1];
mesh.translate(o$69,(E.cursor.$[1]-(((mn$7.$[1]+mx$8.$[1]))/2)),(E.cursor.$[2]-mn$7.$[2]),(E.cursor.$[3]-(((mn$7.$[3]+mx$8.$[3]))/2)));
$r=undefined;});
$r=undefined;};
let menuObject=function(){let $t1;
return new T([undefined,$set(new T(),{text:tr("Duplicate"),key:keyFor("duplicate"),action:doDuplicate}),$set(new T(),{text:tr("Copy"),key:keyFor("copy"),action:doCopy}),$set(new T(),{text:tr("Paste"),key:keyFor("paste"),action:doPaste}),$set(new T(),{text:tr("Join..."),key:keyFor("join"),action:doMerge}),$set(new T(),{text:tr("Rename..."),key:keyFor("rename"),action:doRename}),$set(new T(),{sep:true}),$set(new T(),{text:tr("Rotate 90Â° on Y"),action:function(){withSelected(tr("3D: rotate"),mesh.rotateY90);
$r=undefined;}}),$set(new T(),{text:tr("Flip X"),action:function(){withSelected(tr("3D: flip"),function(o$70){ops.flipX(o$70,anim.origin(o$70).$[1]);
$r=undefined;});
$r=undefined;}}),$set(new T(),{text:tr("Symmetrize X"),action:doSymmetrize}),$set(new T(),{text:tr("Mirror Modifier"),key:keyFor("mirrormod"),check:(($t1=selectedObj())===undefined||$t1===false?$t1:selectedObj().mirror),action:more.mirrorModifier}),$set(new T(),{text:tr("Apply Mirror"),action:more.applyMirror}),$set(new T(),{sep:true}),$set(new T(),{text:tr("Group"),key:keyFor("group"),action:RUN.group}),$set(new T(),{text:tr("Ungroup"),key:keyFor("ungroup"),action:RUN.ungroup}),$set(new T(),{text:tr("Lock"),key:keyFor("lock"),action:RUN.lock}),$set(new T(),{text:tr("Unlock All"),action:function(){more.flag(E.model.objects,"locked",false);
$r=undefined;}}),$set(new T(),{text:tr("Object List"),key:keyFor("objlist"),check:E.list,action:RUN.objlist}),$set(new T(),{sep:true}),$set(new T(),{text:tr("Cursor to Selected"),action:cursorToSelected}),$set(new T(),{text:tr("Selected to Cursor"),action:selectedToCursor}),$set(new T(),{text:tr("Reset Cursor"),action:function(){E.cursor=new T([undefined,0,0,0]);
$r=undefined;}}),$set(new T(),{sep:true}),$set(new T(),{text:tr("Hide"),key:keyFor("hide"),action:doHide}),$set(new T(),{text:tr("Show Hidden"),key:keyFor("unhide"),action:doUnhide}),$set(new T(),{text:tr("Delete Object"),key:keyFor("delete"),action:doDeleteObject})]);
};
let menuMesh=function(){let $t1;
return new T([undefined,$set(new T(),{text:tr("Extrude Faces"),key:keyFor("extrude"),action:doExtrude}),$set(new T(),{text:tr("Inset Faces"),key:keyFor("inset"),action:doInset}),$set(new T(),{text:tr("Bevel Edges"),key:keyFor("bevel"),action:doBevel}),$set(new T(),{text:tr("Loop Cut"),key:keyFor("loopcut"),action:function(){startLoopCut();
$r=undefined;}}),$set(new T(),{text:tr("Subdivide"),action:doSubdivide}),$set(new T(),{sep:true}),$set(new T(),{text:tr("Merge at Center"),key:keyFor("merge"),action:doMergeVerts}),$set(new T(),{text:tr("Merge by Distance"),action:doMergeClose}),$set(new T(),{text:tr("Fill"),key:keyFor("fill"),action:doFill}),$set(new T(),{text:tr("Bridge Faces"),action:doBridge}),$set(new T(),{sep:true}),$set(new T(),{text:tr("Flip Normals"),action:doFlip}),$set(new T(),{text:tr("Symmetrize X"),action:doSymmetrize}),$set(new T(),{text:tr("Mirror Modifier"),key:keyFor("mirrormod"),check:(($t1=selectedObj())===undefined||$t1===false?$t1:selectedObj().mirror),action:more.mirrorModifier}),$set(new T(),{text:tr("Separate"),key:keyFor("separate"),action:doSeparate}),$set(new T(),{text:tr("Cursor to Selected"),action:cursorToSelected}),$set(new T(),{sep:true}),$set(new T(),{text:tr("Delete"),key:keyFor("delete"),action:doDeleteFaces})]);
};
let menuModel=function(){let $t1,$t2;
return($t1=(($t2=((E.mode==="edit")&&menuMesh()))===undefined||$t2===false?menuObject():$t2),$r=undefined,$t1);
};
let menuSelect=function(){let $t1;
let items$2=new T([undefined,$set(new T(),{text:tr("Select All"),key:keyFor("all"),action:selectAll}),$set(new T(),{text:tr("Select None"),key:keyFor("none"),action:selectNone}),$set(new T(),{text:tr("Invert Selection"),key:keyFor("invert"),action:selectInvert})]);
if((E.mode==="edit")){$P(items$2,$set(new T(),{text:tr("Select Linked"),key:keyFor("linked"),action:selectLinked}));
$P(items$2,$set(new T(),{sep:true}));
{const $i102a=new T([undefined,new T([undefined,"vert","Vertex Select"]),new T([undefined,"edge","Edge Select"]),new T([undefined,"face","Face Select"])]).$;if($i102a!==undefined)for(let $i102=1;;$i102++){let m$5=$i102a[$i102];if(m$5===undefined)break;let _$73=$i102;$P(items$2,$set(new T(),{text:tr(m$5.$[2]),key:keyFor(m$5.$[1]),check:(E.smode===m$5.$[1]),action:function(){setSelectMode(m$5.$[1]);
$r=undefined;}}));
}}
}
return($t1=items$2,$r=undefined,$t1);
};
let menuPivot=function(){let $t1;
return($t1=new T([undefined,$set(new T(),{text:tr("Pivot: Center"),check:(E.pivot!=="cursor"),action:function(){E.pivot="center";
$r=undefined;}}),$set(new T(),{text:tr("Pivot: 3D Cursor"),check:(E.pivot==="cursor"),action:function(){E.pivot="cursor";
$r=undefined;}})]),$r=undefined,$t1);
};
let menuUV=function(){let $t1;
let items$3=new T([undefined,$set(new T(),{text:tr("Unwrap"),key:keyFor("unwrap"),action:reunwrap}),$set(new T(),{text:tr("UV Editor"),key:keyFor("uvedit"),check:E.uv,action:function(){RUN.uvedit();
$r=undefined;}}),$set(new T(),{text:tr("UV Layout Layer"),action:drawUVLayout}),$set(new T(),{sep:true})]);
{const $i103a=new T([undefined,4,8,16,32,64]).$;if($i103a!==undefined)for(let $i103=1;;$i103++){let d$18=$i103a[$i103];if(d$18===undefined)break;let _$74=$i103;$P(items$3,$set(new T(),{text:tr("%d px/unit",d$18),check:(E.model.density===d$18),action:function(){E.model.density=d$18;
E.msg=tr("New shapes unwrap at %d px/unit",d$18);
$r=undefined;}}));
}}
return($t1=items$3,$r=undefined,$t1);
};
let menuFile=function(){let $t1;
return($t1=new T([undefined,$set(new T(),{text:tr("Import Wavefront (.obj)..."),action:function*(){(yield* importObj());
$r=undefined;}}),$set(new T(),{text:tr("Import glTF (.glb)..."),action:function*(){(yield* more.importGlb());
$r=undefined;}}),$set(new T(),{sep:true}),$set(new T(),{text:tr("Export Wavefront (.obj)..."),action:exportObj}),$set(new T(),{text:tr("Export glTF (.glb)..."),action:exportGlb}),$set(new T(),{text:tr("Export Animation (.json)..."),action:exportAnim}),$set(new T(),{text:tr("Export Turning GIF..."),action:more.exportSpin}),$set(new T(),{sep:true}),$set(new T(),{text:tr("Example Model: %s","Gubor"),action:function(){more.openGubor();
$r=undefined;}}),$set(new T(),{sep:true}),$set(new T(),{text:tr("Keyboard Shortcuts..."),action:function(){E.panel=new T();
$r=undefined;}})]),$r=undefined,$t1);
};
let setLang=function(id$1){lang.current=id$1;
prefs.lang=id$1;
E.msg=undefined;
repaint();
};
let menuView=function(){let $t1,$t2;
let items$4=new T([undefined,$set(new T(),{text:tr("Perspective"),check:!(($t1=E.cam.ortho)!==undefined&&$t1!==false),key:keyFor("ortho"),action:function(){E.cam.ortho=false;
$r=undefined;}}),$set(new T(),{text:tr("Orthographic"),check:E.cam.ortho,action:function(){E.cam.ortho=true;
$r=undefined;}}),$set(new T(),{text:tr("Frame All"),key:keyFor("frame"),action:frameCamera}),$set(new T(),{text:tr("Reset View"),action:function(){let o$71=E.cam.ortho;
E.cam=render.newCamera();
E.cam.ortho=o$71;
$r=undefined;}}),$set(new T(),{sep:true}),$set(new T(),{text:tr("X-Ray"),check:E.xray,key:keyFor("xray"),action:function(){let $t1;
E.xray=!(($t1=E.xray)!==undefined&&$t1!==false);
$r=undefined;}}),$set(new T(),{text:tr("Mirror X"),check:E.mirror,key:keyFor("mirror"),action:function(){let $t1;
E.mirror=!(($t1=E.mirror)!==undefined&&$t1!==false);
$r=undefined;}}),$set(new T(),{text:tr("Lighting"),check:E.light,action:function(){let $t1;
E.light=!(($t1=E.light)!==undefined&&$t1!==false);
$r=undefined;}}),$set(new T(),{text:tr("Color Panel"),check:E.colors,action:function(){let $t1;
E.colors=!(($t1=E.colors)!==undefined&&$t1!==false);
prefs.colors=E.colors;
$r=undefined;}}),$set(new T(),{text:tr("Object List"),check:E.list,key:keyFor("objlist"),action:RUN.objlist}),$set(new T(),{text:tr("Touchpad"),check:prefs.touchpad,action:function(){let $t1,$t2,$t3;
prefs.touchpad=!(($t1=prefs.touchpad)!==undefined&&$t1!==false);
E.msg=(($t2=(($t3=prefs.touchpad)===undefined||$t3===false?$t3:tr("Two fingers turn, Shift moves, Ctrl or pinch zooms")))===undefined||$t2===false?undefined:$t2);
$r=undefined;}}),$set(new T(),{text:tr("Fly Around"),key:keyFor("fly"),action:function(){RUN.fly();
$r=undefined;}}),$set(new T(),{text:tr("Alpha Clip"),check:E.cutout,action:function(){let $t1;
E.cutout=!(($t1=E.cutout)!==undefined&&$t1!==false);
$r=undefined;}}),$set(new T(),{sep:true})]);
for(let s$12=1,s$12$e=6;s$12<=s$12$e;s$12++){$P(items$4,$set(new T(),{text:tr("Pixel Size %d",s$12),check:(E.scale===s$12),action:function(){let $t1,$t2;
$t1=s$12;$t2=s$12;E.scale=$t1;prefs.scale=$t2;
$r=undefined;}}));
}
$P(items$4,$set(new T(),{sep:true}));
{const $i104a=lang.list.$;if($i104a!==undefined)for(let $i104=1;;$i104++){let l$8=$i104a[$i104];if(l$8===undefined)break;let _$75=$i104;$P(items$4,$set(new T(),{text:l$8.name,check:(lang.current===l$8.id),action:function(){setLang(l$8.id);
$r=undefined;}}));
}}
return($t2=items$4,$r=undefined,$t2);
};
let buildToolbar=function(gc$2){let $t1,$t2,$t3,$t4,$t5,$t6,$t7;
let th$1=gc$2.measureText("Ag").height;
let bh=(th$1+8);
let items$5=new T();
let x$12=2;
let add=function(it$2,right){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9;
let tw$2=(($t1=(($t2=it$2.text)===undefined||$t2===false?$t2:gc$2.measureText(it$2.text).width))===undefined||$t1===false?0:$t1);
if((($t3=it$2.img)!==undefined&&$t3!==false)){it$2.w=(20+(((($t4=it$2.menu)!==undefined&&$t4!==false)?8:0)));
}
it$2.w=(($t5=it$2.w)===undefined||$t5===false?(((tw$2+12)+(((($t6=it$2.menu)!==undefined&&$t6!==false)?8:0)))):$t5);
it$2.h=bh;
it$2.y=2;
if((($t7=right)!==undefined&&$t7!==false)){it$2.right=true;
}else{it$2.x=x$12;
x$12=((x$12+it$2.w)+((($t8=it$2.gap)===undefined||$t8===false?2:$t8)));
}
$P(items$5,it$2);
return($t9=it$2,$r=undefined,$t9);
};
add($set(new T(),{id:"mode",text:(($t1=(($t2=((E.mode==="edit")&&tr("Edit Mode")))===undefined||$t2===false?(($t3=E.anim)===undefined||$t3===false?$t3:tr("Pose Mode")):$t2))===undefined||$t1===false?tr("Object Mode"):$t1),action:toggleMode,gap:6}));
if((E.mode==="edit")){{const $i105a=new T([undefined,"vert","edge","face"]).$;if($i105a!==undefined)for(let $i105=1;;$i105++){let m$6=$i105a[$i105];if(m$6===undefined)break;let _$76=$i105;add($set(new T(),{id:m$6,img:m$6,tip:$G(($set(new T(),{vert:"Vertex Select",edge:"Edge Select",face:"Face Select"})),m$6),active:(E.smode===m$6),action:function(){setSelectMode(m$6);
$r=undefined;},gap:((m$6==="face")?6:0)}));
}}
}
add($set(new T(),{id:"view",text:tr("View"),menu:menuView}));
add($set(new T(),{id:"sel",text:tr("Select"),menu:menuSelect}));
add($set(new T(),{id:"add",text:tr("Add"),menu:menuAdd}));
add($set(new T(),{id:"model",text:(($t4=((E.mode==="edit")&&tr("Mesh")))===undefined||$t4===false?tr("Object"):$t4),menu:menuModel}));
add($set(new T(),{id:"uv",text:tr("UV"),menu:menuUV}));
add($set(new T(),{id:"anim",text:tr("Animation"),active:E.anim,menu:timeline.menu}));
add($set(new T(),{id:"file",text:tr("File"),menu:menuFile,gap:6}));
let rx=(gc$2.width-2);
let rights=new T([undefined,$set(new T(),{id:"full",w:bh,icon:"full",tip:"Fullscreen",action:toggleFull}),$set(new T(),{id:"xray",img:"xray",tip:"X-Ray",active:E.xray,action:function(){let $t1;
E.xray=!(($t1=E.xray)!==undefined&&$t1!==false);
$r=undefined;}}),$set(new T(),{id:"pivot",img:"pivot",tip:"Pivot Point",menu:menuPivot})]);
{const $i106a=rights.$;if($i106a!==undefined)for(let $i106=1;;$i106++){let it$3=$i106a[$i106];if(it$3===undefined)break;let _$77=$i106;add(it$3,true);
rx=(rx-it$3.w);
it$3.x=rx;
rx=(rx-2);
}}
let fits=function(w$6){return ((x$12+w$6)<rx);
};
let name$6=fileName(E.sprite,24);
if((($N($L.app.sprites)>1)&&(($t5=fits((gc$2.measureText(name$6).width+20)))!==undefined&&$t5!==false))){add($set(new T(),{id:"files",text:name$6,menu:menuFiles,tip:"Open Files",gap:6}));
}
let label$5=tr("Grid %s",gridLabel(E.grid));
let gw=(gc$2.measureText(label$5).width+12);
if((($t6=fits((gw+30)))!==undefined&&$t6!==false)){add($set(new T(),{id:"gl",w:12,arrow:"left",action:function(){stepGrid((-1));
$r=undefined;},gap:0}));
add($set(new T(),{id:"grid",text:label$5,action:function(){stepGrid(1);
$r=undefined;},gap:0}));
add($set(new T(),{id:"gr",w:12,arrow:"right",action:function(){stepGrid(1);
$r=undefined;},gap:6}));
}
if((($t7=fits((gc$2.measureText(tr("Mirror X")).width+12)))!==undefined&&$t7!==false)){add($set(new T(),{id:"mirror",text:tr("Mirror X"),active:E.mirror,action:function(){let $t1;
E.mirror=!(($t1=E.mirror)!==undefined&&$t1!==false);
$r=undefined;}}));
}
return($r=[items$5,(bh+4)])[0];
};
let inRect=function(x$13,y$7,it$4){return ((((x$13>=it$4.x)&&(y$7>=it$4.y))&&(x$13<(it$4.x+it$4.w)))&&(y$7<(it$4.y+it$4.h)));
};
let drawToolbar=function(gc$3,items$6,tbh){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16;
gc$3.color=themeColor("window_face",211,203,190);
gc$3.fillRect($L.Rectangle(0,0,gc$3.width,tbh));
let hx=(($t1=E.hover)===undefined||$t1===false?$t1:E.hover.$[1]),hy=(($t2=E.hover)===undefined||$t2===false?$t2:E.hover.$[2]);
let openId=(($t3=E.menu)===undefined||$t3===false?$t3:E.menu.owner);
{const $i107a=items$6.$;if($i107a!==undefined)for(let $i107=1;;$i107++){let it$5=$i107a[$i107];if(it$5===undefined)break;let _$78=$i107;let rc$1=$L.Rectangle(it$5.x,it$5.y,it$5.w,it$5.h);
let hot=(($t4=hx)===undefined||$t4===false?$t4:inRect(hx,hy,it$5));
let pushed=(($t5=it$5.active)===undefined||$t5===false?(openId===it$5.id):$t5);
let part$2=((($t6=pushed)!==undefined&&$t6!==false)?"buttonset_item_pushed":(((($t7=hot)!==undefined&&$t7!==false)?"buttonset_item_hot":"buttonset_item_normal")));
themeRect(gc$3,part$2,rc$1,200,192,180);
gc$3.color=(($t8=(($t9=pushed)===undefined||$t9===false?$t9:themeColor("button_selected_text",255,255,255)))===undefined||$t8===false?themeColor("button_normal_text",0,0,0):$t8);
if((($t10=it$5.text)!==undefined&&$t10!==false)){let tw$3=gc$3.measureText(it$5.text).width;
let tx$4=(it$5.x+((((it$5.w-tw$3)-(((($t11=it$5.menu)!==undefined&&$t11!==false)?8:0))))/2));
gc$3.fillText(it$5.text,Math.floor(tx$4),(it$5.y+4));
if((($t12=it$5.menu)!==undefined&&$t12!==false)){triangle(gc$3,((it$5.x+it$5.w)-8),(it$5.y+(it$5.h/2)),3,"down");
}
}else if((($t13=it$5.img)!==undefined&&$t13!==false)){if((($t14=it$5.active)!==undefined&&$t14!==false)){gc$3.color=$L.Color($set(new T(),{r:71,g:114,b:179,a:255}));
gc$3.fillRect($L.Rectangle((it$5.x+1),(it$5.y+1),(it$5.w-2),(it$5.h-3)));
}
gc$3.drawImage($G(icons,it$5.img),(it$5.x+2),(it$5.y+Math.floor((((it$5.h-icons.SIZE))/2))));
if((($t15=it$5.menu)!==undefined&&$t15!==false)){triangle(gc$3,((it$5.x+it$5.w)-6),(it$5.y+(it$5.h/2)),3,"down");
}
}else if((($t16=it$5.arrow)!==undefined&&$t16!==false)){triangle(gc$3,(it$5.x+(it$5.w/2)),(it$5.y+(it$5.h/2)),3,it$5.arrow);
}else if((it$5.icon==="full")){let m$7=4;
gc$3.strokeRect($L.Rectangle((it$5.x+m$7),(it$5.y+m$7),(it$5.w-(2*m$7)),(it$5.h-(2*m$7))));
}
}}
};
let openMenu=function(it$6,tbh$1){let items$7=it$6.menu();
E.menu=$set(new T(),{owner:it$6.id,items:items$7,x:it$6.x,y:(tbh$1-2)});
};
more.groupMenu=function(row,x$14,y$8){let $t1,$t2,$t3,$t4;
let hidden=true,locked=true;
{const $i108a=row.list.$;if($i108a!==undefined)for(let $i108=1;;$i108++){let o$72=$i108a[$i108];if(o$72===undefined)break;let _$79=$i108;$t3=(($t1=hidden)===undefined||$t1===false?$t1:o$72.hidden);$t4=(($t2=locked)===undefined||$t2===false?$t2:o$72.locked);hidden=$t3;locked=$t4;
}}
E.menu=$set(new T(),{owner:"list",x:x$14,y:y$8,items:new T([undefined,$set(new T(),{text:tr("Rename..."),action:function*(){let $t1,$t2;
if(!(($t1=row.group)!==undefined&&$t1!==false)){selectObjs(row.list);
return RUN.rename();
}
let n$10=(yield* more.askName(tr("Rename Group"),row.group));
if(!(($t2=n$10)!==undefined&&$t2!==false)){{$r=undefined;return;}
}
{const $i109a=row.list.$;if($i109a!==undefined)for(let $i109=1;;$i109++){let o$73=$i109a[$i109];if(o$73===undefined)break;let _$80=$i109;o$73.group=n$10;
}}
saveModel(tr("3D: rename"));
$r=undefined;}}),$set(new T(),{text:tr("Group"),key:keyFor("group"),action:more.group}),$set(new T(),{text:tr("Ungroup"),key:keyFor("ungroup"),action:more.ungroup}),$set(new T(),{sep:true}),$set(new T(),{text:tr("Hide"),check:hidden,action:function(){let $t1;
more.flag(row.list,"hidden",!(($t1=hidden)!==undefined&&$t1!==false));
$r=undefined;}}),$set(new T(),{text:tr("Lock"),check:locked,action:function(){let $t1;
more.flag(row.list,"locked",!(($t1=locked)!==undefined&&$t1!==false));
$r=undefined;}}),$set(new T(),{sep:true}),$set(new T(),{text:tr("Delete"),key:keyFor("delete"),action:function(){let $t1;
if(!(($t1=locked)!==undefined&&$t1!==false)){RUN.delete();
}
$r=undefined;}})])});
repaint();
$r=undefined;};
openMenuAtMouse=function(items$8){let $t1;
let h$3=(($t1=E.hover)===undefined||$t1===false?new T([undefined,60,60]):$t1);
E.menu=$set(new T(),{owner:"mouse",items:items$8,x:h$3.$[1],y:h$3.$[2]});
repaint();
};
let layoutMenu=function(gc$4){let $t1,$t2,$t3;
let m$8=E.menu;
let th$2=gc$4.measureText("Ag").height;
m$8.ih=(th$2+6);
let w$7=60;
{const $i110a=m$8.items.$;if($i110a!==undefined)for(let $i110=1;;$i110++){let item=$i110a[$i110];if(item===undefined)break;let _$81=$i110;if((($t1=item.text)!==undefined&&$t1!==false)){let tw$4=((gc$4.measureText(item.text).width+28)+(((($t2=item.key)!==undefined&&$t2!==false)?((gc$4.measureText(item.key).width+14)):0)));
if((tw$4>w$7)){w$7=tw$4;
}
}
}}
m$8.w=w$7;
let h$4=4;
{const $i111a=m$8.items.$;if($i111a!==undefined)for(let $i111=1;;$i111++){let item$1=$i111a[$i111];if(item$1===undefined)break;let _$82=$i111;h$4=(h$4+(((($t3=item$1.sep)!==undefined&&$t3!==false)?5:m$8.ih)));
}}
m$8.h=h$4;
if(((m$8.x+m$8.w)>gc$4.width)){m$8.x=Math.max(0,(gc$4.width-m$8.w));
}
if(((m$8.y+m$8.h)>gc$4.height)){m$8.y=Math.max(0,(gc$4.height-m$8.h));
}
};
let menuItemAt=function(x$15,y$9){let $t1,$t2,$t3,$t4,$t5;
let m$9=E.menu;
if((!(($t1=m$9)!==undefined&&$t1!==false)||!(($t2=m$9.h)!==undefined&&$t2!==false))){return undefined;
}
if(((((x$15<m$9.x)||(x$15>=(m$9.x+m$9.w)))||(y$9<m$9.y))||(y$9>=(m$9.y+m$9.h)))){return undefined;
}
let cy$1=(m$9.y+2);
{const $i112a=m$9.items.$;if($i112a!==undefined)for(let $i112=1;;$i112++){let item$2=$i112a[$i112];if(item$2===undefined)break;let _$83=$i112;let h$5=((($t3=item$2.sep)!==undefined&&$t3!==false)?5:m$9.ih);
if(((y$9>=cy$1)&&(y$9<(cy$1+h$5)))){return (($t4=(!(($t5=item$2.sep)!==undefined&&$t5!==false)&&item$2))===undefined||$t4===false?undefined:$t4);
}
cy$1=(cy$1+h$5);
}}
return undefined;
};
let drawMenu=function(gc$5){let $t1,$t2,$t3,$t4;
let m$10=E.menu;
layoutMenu(gc$5);
themeRect(gc$5,"menu",$L.Rectangle(m$10.x,m$10.y,m$10.w,m$10.h),211,203,190);
let hot$1=(($t1=E.hover)===undefined||$t1===false?$t1:menuItemAt(E.hover.$[1],E.hover.$[2]));
let cy$2=(m$10.y+2);
{const $i113a=m$10.items.$;if($i113a!==undefined)for(let $i113=1;;$i113++){let item$3=$i113a[$i113];if(item$3===undefined)break;let _$84=$i113;if((($t2=item$3.sep)!==undefined&&$t2!==false)){gc$5.color=themeColor("button_normal_text",0,0,0);
gc$5.fillRect($L.Rectangle((m$10.x+6),(cy$2+2),(m$10.w-12),1));
cy$2=(cy$2+5);
}else{if((item$3===hot$1)){gc$5.color=themeColor("menuitem_hot_face",255,235,182);
gc$5.fillRect($L.Rectangle((m$10.x+2),cy$2,(m$10.w-4),m$10.ih));
gc$5.color=themeColor("menuitem_hot_text",0,0,0);
}else{gc$5.color=themeColor("menuitem_normal_text",0,0,0);
}
if((($t3=item$3.check)!==undefined&&$t3!==false)){gc$5.fillRect($L.Rectangle((m$10.x+8),((cy$2+(m$10.ih/2))-2),4,4));
}
gc$5.fillText(item$3.text,(m$10.x+18),(cy$2+3));
if((($t4=item$3.key)!==undefined&&$t4!==false)){let kw=gc$5.measureText(item$3.key).width;
gc$5.fillText(item$3.key,(((m$10.x+m$10.w)-kw)-8),(cy$2+3));
}
cy$2=(cy$2+m$10.ih);
}
}}
};
let statusParts=function(){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19;
let tm=toolMode();
let tname=tr($G(($set(new T(),{paint:"Paint",move:"Move",scale:"Scale",rotate:"Rotate",select:"Select Box",cursor:"3D Cursor"})),E.tool));
let head=(($t1=((tm==="paint")&&tname))===undefined||$t1===false?(($str(((($t2=(($t3=((E.mode==="edit")&&tr("Edit")))===undefined||$t3===false?(($t4=E.anim)===undefined||$t4===false?$t4:tr("Pose")):$t3))===undefined||$t2===false?tr("Object"):$t2)))+(": "+$str(tname)))):$t1);
if(((($t5=E.modal)!==undefined&&$t5!==false)&&(E.modal.kind==="slide"))){return($r=[E.modal.name,($str(((($t6=E.msg)===undefined||$t6===false?"":$t6)))+("  |  "+$str(tr("Move the mouse or type a number, click: confirm, Esc: cancel"))))])[0];
}else if(((($t7=E.modal)!==undefined&&$t7!==false)&&(E.modal.kind!=="loopcut"))){return($r=[E.modal.name,($str(((($t8=E.msg)===undefined||$t8===false?"":$t8)))+("  |  "+$str(tr("X/Y/Z: axis, type a number, click: confirm, Esc: cancel"))))])[0];
}else if((($t9=E.modal)!==undefined&&$t9!==false)){return($r=[tr("Loop Cut"),tr("%d cuts (wheel), click a face to cut, Esc: cancel",E.modal.count)])[0];
}
if((($t10=E.msg)!==undefined&&$t10!==false)){return($r=[head,E.msg])[0];
}
let nv=($t11=[...$X(mesh.counts(E.model))])[0],nf$3=$t11[1];
let selTxt;
if((E.mode==="edit")){let n$11=0;
{const $i114t=(($t12=(($t13=((E.smode==="vert")&&E.vsel))===undefined||$t13===false?((E.smode==="edge")&&E.esel):$t13))===undefined||$t12===false?E.fsel:$t12);for(const $i114 of $K($i114t)){let $i114v=$G($i114t,$i114);if($i114v===undefined)continue;let _$85=$i114;n$11=(n$11+1);
}}
selTxt=tr("%d selected",n$11);
}else{let list$17=selObjs();
selTxt=(($t14=(($t15=(($N(list$17)>1)&&tr("%d objects",$N(list$17))))===undefined||$t15===false?(($t16=list$17.$[1])===undefined||$t16===false?$t16:list$17.$[1].name):$t15))===undefined||$t14===false?"-":$t14);
}
let hint;
if(($N(E.model.objects)===0)){hint=tr("Add a shape from the Add menu");
}else if((tm==="paint")){hint=tr("Right drag: orbit Â· Wheel: zoom");
}else if(((($t17=E.anim)!==undefined&&$t17!==false)&&(E.mode!=="edit"))){hint=tr("%s | %s move, %s rotate, %s scale: makes a key | %s play | %s copy the pose",selTxt,keyFor("move"),keyFor("rotate"),keyFor("scale"),keyFor("play"),keyFor("copy"));
}else if(!(($t18=selectedObj())!==undefined&&$t18!==false)){hint=tr("Click an object to select it Â· Right click: menu Â· Right drag: orbit");
}else{hint=tr("%s | Verts %d Faces %d | %s move, %s rotate, %s scale, %s %s",selTxt,nv,nf$3,keyFor("move"),keyFor("rotate"),keyFor("scale"),keyFor("mode"),(($t19=((E.mode==="edit")&&tr("Object Mode")))===undefined||$t19===false?tr("Edit Mode"):$t19));
}
return($r=[head,hint])[0];
};
let drawPanel=function(gc$6){let $t1;
let p$5=E.panel;
let rh=(gc$6.measureText("Ag").height+5);
let half=Math.ceil(($N(ACTIONS)/3));
let w$8=Math.min((gc$6.width-8),640);
let h$6=((((half+3))*rh)+12);
let x$16=Math.floor((((gc$6.width-w$8))/2)),y$10=Math.max(0,Math.floor((((gc$6.height-h$6))/2)));
themeRect(gc$6,"menu",$L.Rectangle(x$16,y$10,w$8,h$6),211,203,190);
let normal=themeColor("menuitem_normal_text",0,0,0),hotText=themeColor("menuitem_hot_text",0,0,0);
gc$6.color=normal;
gc$6.fillText((($t1=p$5.msg)===undefined||$t1===false?tr("Click a shortcut, then press the new key"):$t1),(x$16+8),(y$10+6));
p$5.rects=new T();
let item$4=function(id$2,text,key$1,rx$1,ry,rw){let $t1,$t2,$t3,$t4,$t5;
let r$3=$set(new T(),{id:id$2,x:rx$1,y:ry,w:rw,h:rh});
$P(p$5.rects,r$3);
let on$2=((p$5.wait===id$2)||((($t1=E.hover)===undefined||$t1===false?$t1:inRect(E.hover.$[1],E.hover.$[2],r$3))));
if((($t2=on$2)!==undefined&&$t2!==false)){gc$6.color=themeColor("menuitem_hot_face",255,235,182);
gc$6.fillRect($L.Rectangle(rx$1,ry,rw,rh));
}
gc$6.color=(($t3=(($t4=on$2)===undefined||$t4===false?$t4:hotText))===undefined||$t3===false?normal:$t3);
gc$6.fillText(text,(rx$1+4),(ry+2));
if((($t5=key$1)!==undefined&&$t5!==false)){gc$6.fillText(key$1,(((rx$1+rw)-gc$6.measureText(key$1).width)-4),(ry+2));
}
$r=undefined;};
let cw=Math.floor((((w$8-28))/3));
{const $i115a=ACTIONS.$;if($i115a!==undefined)for(let $i115=1;;$i115++){let a$13=$i115a[$i115];if(a$13===undefined)break;let i$21=$i115;let col$1=Math.floor(((i$21-1))/half),row$1=$mod(((i$21-1)),half);
let key$2=keyFor(a$13.$[1]);
item$4(a$13.$[1],tr(a$13.$[2]),((p$5.wait===a$13.$[1])?"...":(((key$2==="")?"-":key$2))),((x$16+6)+(col$1*((cw+8)))),((y$10+8)+(((row$1+1))*rh)),cw);
}}
item$4("!reset",tr("Reset all"),undefined,(x$16+6),(((y$10+h$6)-rh)-5),cw);
item$4("!close",tr("Close"),undefined,((x$16+14)+cw),(((y$10+h$6)-rh)-5),cw);
};
let panelClick=function(x$17,y$11){let $t1,$t2,$t3,$t4;
let p$6=E.panel;
$t1=undefined;$t2=undefined;p$6.msg=$t1;p$6.wait=$t2;
{const $i116a=(($t3=p$6.rects)===undefined||$t3===false?new T():$t3).$;if($i116a!==undefined)for(let $i116=1;;$i116++){let r$4=$i116a[$i116];if(r$4===undefined)break;let _$86=$i116;if((($t4=inRect(x$17,y$11,r$4))!==undefined&&$t4!==false)){if((r$4.id==="!close")){E.panel=undefined;
}else if((r$4.id==="!reset")){{const $i117a=ACTIONS.$;if($i117a!==undefined)for(let $i117=1;;$i117++){let a$14=$i117a[$i117];if(a$14===undefined)break;let _$87=$i117;$S_(prefs,("key_"+$str(a$14.$[1])),undefined);
}}
}else{p$6.wait=r$4.id;
p$6.msg=tr("Press a key, Backspace: no shortcut, Esc: cancel");
}
break;
}
}}
repaint();
};
let panelKey=function(ev$3){let $t1,$t2;
let p$7=E.panel,name$7=keyName(ev$3);
if(!(($t1=name$7)!==undefined&&$t1!==false)){return;
}
if(!(($t2=p$7.wait)!==undefined&&$t2!==false)){if((name$7==="Esc")){E.panel=undefined;
}
}else{p$7.msg=undefined;
if((name$7!=="Esc")){let chord=((name$7==="Backspace")?"":chordOf(ev$3));
{const $i118a=ACTIONS.$;if($i118a!==undefined)for(let $i118=1;;$i118++){let a$15=$i118a[$i118];if(a$15===undefined)break;let _$88=$i118;if((((chord!=="")&&(a$15.$[1]!==p$7.wait))&&(keyFor(a$15.$[1])===chord))){$S_(prefs,("key_"+$str(a$15.$[1])),"");
p$7.msg=tr("%s was used by %s, that one has no key now",chord,tr(a$15.$[2]));
}
}}
$S_(prefs,("key_"+$str(p$7.wait)),chord);
}
p$7.wait=undefined;
}
repaint();
};
let drawStatus=function(gc$7,y$12,h$7){let $t1,$t2,$t3,$t4,$t5;
gc$7.color=themeColor("window_face",211,203,190);
gc$7.fillRect($L.Rectangle(0,y$12,gc$7.width,h$7));
E.flagRects=new T();
let x$18=4;
{const $i119a=lang.list.$;if($i119a!==undefined)for(let $i119=1;;$i119++){let l$9=$i119a[$i119];if(l$9===undefined)break;let _$89=$i119;let s$13=flags.SIZE;
let r$5=$set(new T(),{x:x$18,y:(y$12+2),w:(s$13+2),h:(s$13+2),id:l$9.id});
let hot$2=(($t1=E.hover)===undefined||$t1===false?$t1:inRect(E.hover.$[1],E.hover.$[2],r$5));
$P(E.flagRects,r$5);
if(((lang.current===l$9.id)||(($t2=hot$2)!==undefined&&$t2!==false))){gc$7.color=(($t3=(($t4=hot$2)===undefined||$t4===false?$t4:themeColor("button_normal_text",0,0,0)))===undefined||$t3===false?themeColor("link_text",44,76,145):$t3);
gc$7.fillRect($L.Rectangle(r$5.x,r$5.y,r$5.w,r$5.h));
}
gc$7.drawImage($G(flags,l$9.id),(r$5.x+1),(r$5.y+1));
x$18=((x$18+r$5.w)+2);
}}
x$18=(x$18+4);
let ty$4=(y$12+Math.floor((((h$7-gc$7.measureText("Ag").height))/2)));
let head$1=($t5=[...$X(statusParts())])[0],text$1=$t5[1];
gc$7.color=themeColor("link_text",44,76,145);
gc$7.fillText(head$1,x$18,ty$4);
let hw=gc$7.measureText(head$1).width;
gc$7.color=themeColor("button_normal_text",0,0,0);
gc$7.fillText(text$1,((x$18+hw)+10),ty$4);
};
let visibleVerts=function(res$6,oi){let $t1,$t2,$t3;
let o$74=$G(E.model.objects,oi),P$3=$G(res$6.proj,oi);
let near=new T();
{const $i120a=o$74.faces.$;if($i120a!==undefined)for(let $i120=1;;$i120++){let f$21=$i120a[$i120];if(f$21===undefined)break;let fi$11=$i120;{const $i121a=f$21.v.$;if($i121a!==undefined)for(let $i121=1;;$i121++){let v$12=$i121a[$i121];if(v$12===undefined)break;let _$90=$i121;$S_(near,v$12,(($t1=$G(near,v$12))===undefined||$t1===false?new T():$t1));
$S_($G(near,v$12),((oi*render.FACE_MUL)+fi$11),true);
}}
}}
let out$2=new T();
{const $i122t=P$3.scr;for(const $i122 of $K($i122t)){let p$8=$G($i122t,$i122);if(p$8===undefined)continue;let v$13=$i122;let cx$2=Math.floor(p$8.$[1]),cy$3=Math.floor(p$8.$[2]);
for(let y$13=Math.max(0,(cy$3-2)),y$13$e=Math.min((res$6.H-1),(cy$3+2));y$13<=y$13$e;y$13++){for(let x$19=Math.max(0,(cx$2-2)),x$19$e=Math.min((res$6.W-1),(cx$2+2));x$19<=x$19$e;x$19++){if(((($t2=$G(near,v$13))!==undefined&&$t2!==false)&&(($t3=$G($G(near,v$13),(render.at(res$6,x$19,y$13))))!==undefined&&$t3!==false))){$S_(out$2,v$13,true);
}
}
}
}}
return out$2;
};
let seenVerts=function(oi$1){let $t1;
let c$9=E.seen;
if((((!(($t1=c$9)!==undefined&&$t1!==false)||(c$9.res!==E.last))||(c$9.oi!==oi$1))||(c$9.n!==$N($G(E.model.objects,oi$1).verts)))){c$9=$set(new T(),{res:E.last,oi:oi$1,n:$N($G(E.model.objects,oi$1).verts),set:visibleVerts(E.last,oi$1)});
E.seen=c$9;
}
return c$9.set;
};
let SHELF=26;
let grabbed=function(rest){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10;
let o$75=selectedObj();
if(!(($t1=o$75)!==undefined&&$t1!==false)){return($t2=undefined,$r=undefined,$t2);
}
if((E.mode==="edit")){let set$4=selVerts(o$75);
if(!(($t3=set$4)!==undefined&&$t3!==false)){return($t4=undefined,$r=undefined,$t4);
}
return($r=[o$75.verts,set$4])[0];
}
if(((($t5=timeline.posing())!==undefined&&$t5!==false)&&!(($t6=rest)!==undefined&&$t6!==false))){let probes=($t7=[...$X(anim.grab(E.model,timeline.clip(),E.frame,E.tmp,selObjs()))])[0],info=$t7[1];
return($r=[probes,undefined,info])[0];
}
let list$18=anim.withKids(E.model,selObjs());
if((($N(list$18)===1)&&!(($t8=o$75.pivot)!==undefined&&$t8!==false))){return($t9=o$75.verts,$r=undefined,$t9);
}
let all$2=new T();
{const $i123a=list$18.$;if($i123a!==undefined)for(let $i123=1;;$i123++){let ob$9=$i123a[$i123];if(ob$9===undefined)break;let _$91=$i123;{const $i124a=ob$9.verts.$;if($i124a!==undefined)for(let $i124=1;;$i124++){let p$9=$i124a[$i124];if(p$9===undefined)break;let _$92=$i124;$P(all$2,p$9);
}}
$P(all$2,ob$9.pivot);
}}
return($t10=all$2,$r=undefined,$t10);
};
let poseFrom=function(kind$1,info$1,probes$1){let $t1,$t2,$t3;
if((((($t1=E.ik)!==undefined&&$t1!==false)&&(kind$1==="move"))&&($N(info$1)===1))){let o$76=$G(anim.byId(E.model),info$1.$[1].id);
if(((($t2=o$76)!==undefined&&$t2!==false)&&(($t3=more.ik.solve(E.model,timeline.clip(),E.frame,E.tmp,o$76,probes$1.$[1]))!==undefined&&$t3!==false))){return;
}
}
{const $i125t=anim.release(info$1,probes$1,kind$1);for(const $i125 of $K($i125t)){let k$28=$G($i125t,$i125);if(k$28===undefined)continue;let id$3=$i125;$S_(E.tmp,id$3,k$28);
}}
};
let turnPoint=function(){let $t1,$t2;
if((E.pivot==="cursor")){return E.cursor;
}
let o$77=selectedObj();
if(((((E.mode==="object")&&!(($t1=E.anim)!==undefined&&$t1!==false))&&(($t2=o$77)!==undefined&&$t2!==false))&&($N(selObjs())===1))){return o$77.pivot;
}
};
let shownVerts=function(ob$10){let $t1,$t2,$t3,$t4;
let p$10=(($t1=(($t2=E.shown)===undefined||$t2===false?$t2:E.shown.of))===undefined||$t1===false?$t1:$G(E.shown.of,ob$10));
return (($t3=(($t4=p$10)===undefined||$t4===false?$t4:p$10.verts))===undefined||$t3===false?ob$10.verts:$t3);
};
let selectedCenter=function(){let $t1,$t2,$t3;
let o$78=selectedObj();
let mn$8=($t1=[...$X(gizmo.bounds(o$78.verts,(($t2=((E.mode==="edit")&&selVerts(o$78)))===undefined||$t2===false?undefined:$t2)))])[0],mx$9=$t1[1];
return($t3=new T([undefined,(((mn$8.$[1]+mx$9.$[1]))/2),(((mn$8.$[2]+mx$9.$[2]))/2),(((mn$8.$[3]+mx$9.$[3]))/2)]),$r=undefined,$t3);
};
let outline=function(V,model){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
let out$3=new T(),S$0=V.S;
{const $i126a=model.objects.$;if($i126a!==undefined)for(let $i126=1;;$i126++){let ob$11=$i126a[$i126];if(ob$11===undefined)break;let _$93=$i126;let scr=new T(),edge=new T();
{const $i127a=((($t1=ob$11.hidden)!==undefined&&$t1!==false)?new T():ob$11.faces).$;if($i127a!==undefined)for(let $i127=1;;$i127++){let f$22=$i127a[$i127];if(f$22===undefined)break;let _$94=$i127;let nx$1=($t2=[...$X(unwrap.faceNormal(ob$11.verts,f$22))])[0],ny$1=$t2[1],nz$1=$t2[2];
let p$11=$G(ob$11.verts,f$22.v.$[1]);
let d$19=((($t3=S$0.ortho)!==undefined&&$t3!==false)?(-((((nx$1*S$0.fx)+(ny$1*S$0.fy))+(nz$1*S$0.fz)))):(((nx$1*((S$0.ex-p$11.$[1])))+(ny$1*((S$0.ey-p$11.$[2]))))+(nz$1*((S$0.ez-p$11.$[3])))));
if((d$19>0)){for(let k$29=1,k$29$e=$N(f$22.v);k$29<=k$29$e;k$29++){let a$16=$G(f$22.v,k$29),b$11=$G(f$22.v,($mod(k$29,$N(f$22.v))+1));
let key$3=ops.ekey(a$16,b$11);
$S_(edge,key$3,(($G(edge,key$3)===undefined)?new T([undefined,a$16,b$11]):false));
}
}
}}
{const $i128t=edge;for(const $i128 of $K($i128t)){let e$1=$G($i128t,$i128);if(e$1===undefined)continue;let _$95=$i128;if((($t4=e$1)!==undefined&&$t4!==false)){{const $i129a=e$1.$;if($i129a!==undefined)for(let $i129=1;;$i129++){let v$14=$i129a[$i129];if(v$14===undefined)break;let _$96=$i129;if(!(($t5=$G(scr,v$14))!==undefined&&$t5!==false)){$S_(scr,v$14,new T([undefined,...$X(gizmo.proj(V,$G(ob$11.verts,v$14).$[1],$G(ob$11.verts,v$14).$[2],$G(ob$11.verts,v$14).$[3]))]));
}
}}
let a$17=$G(scr,e$1.$[1]),b$12=$G(scr,e$1.$[2]);
if(((($t6=a$17.$[1])!==undefined&&$t6!==false)&&(($t7=b$12.$[1])!==undefined&&$t7!==false))){$P(out$3,new T([undefined,a$17.$[1],a$17.$[2],b$12.$[1],b$12.$[2]]));
}
}
}}
}}
return($t8=out$3,$r=undefined,$t8);
};
let drawOverlays=function(gc$8,res$7,ox$2,oy$1,scale$1){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22,$t23,$t24,$t25,$t26,$t27,$t28,$t29,$t30,$t31,$t32,$t33,$t34,$t35,$t36,$t37,$t38,$t39,$t40,$t41,$t42,$t43,$t44,$t45,$t46,$t47,$t48,$t49,$t50,$t51,$t52,$t53,$t54,$t55,$t56,$t57,$t58,$t59,$t60,$t61,$t62,$t63,$t64,$t65,$t66,$t67,$t68,$t69,$t70,$t71,$t72,$t73,$t74,$t75,$t76,$t77,$t78;
let P2=function(q$2){return($r=[((q$2.$[1]*scale$1)+ox$2),((q$2.$[2]*scale$1)+oy$1)])[0];
};
let o$79=selectedObj();
gc$8.strokeWidth=1;
let wire=function(ob$12,P$4,all$3,r$6,g$5,b$13,a$18){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
gc$8.color=$L.Color($set(new T(),{r:r$6,g:g$5,b:b$13,a:a$18}));
gc$8.beginPath();
let done$2=new T();
{const $i130a=ob$12.faces.$;if($i130a!==undefined)for(let $i130=1;;$i130++){let f$23=$i130a[$i130];if(f$23===undefined)break;let fi$12=$i130;if((((($t1=all$3)!==undefined&&$t1!==false)||(($t2=$G(P$4.front,fi$12))!==undefined&&$t2!==false))||(($t3=ob$12.doubleSided)!==undefined&&$t3!==false))){let n$12=$N(f$23.v);
for(let k$30=1,k$30$e=n$12;k$30<=k$30$e;k$30++){let va=$G(f$23.v,k$30),vb=$G(f$23.v,($mod(k$30,n$12)+1));
let p$12=$G(P$4.scr,va),q$3=$G(P$4.scr,vb);
let key$4=ops.ekey(va,vb);
if((((($t4=p$12)!==undefined&&$t4!==false)&&(($t5=q$3)!==undefined&&$t5!==false))&&!(($t6=$G(done$2,key$4))!==undefined&&$t6!==false))){$S_(done$2,key$4,true);
let x1$3=($t7=[...$X(P2(p$12))])[0],y1$4=$t7[1];
let x2=($t8=[...$X(P2(q$3))])[0],y2=$t8[1];
gc$8.moveTo(x1$3,y1$4);
gc$8.lineTo(x2,y2);
}
}
}
}}
gc$8.stroke();
};
if((($t1=E.xray)!==undefined&&$t1!==false)){{const $i131a=E.model.objects.$;if($i131a!==undefined)for(let $i131=1;;$i131++){let ob$13=$i131a[$i131];if(ob$13===undefined)break;let oi$2=$i131;if((!(($t2=ob$13.hidden)!==undefined&&$t2!==false)&&((E.mode!=="edit")||(oi$2!==E.sel)))){wire(ob$13,$G(res$7.proj,oi$2),true,20,20,30,120);
}
}}
}
let P$5=(($t3=o$79)===undefined||$t3===false?$t3:$G(res$7.proj,E.sel));
if(((($t4=P$5)!==undefined&&$t4!==false)&&(E.mode==="edit"))){gc$8.color=$L.Color($set(new T(),{r:255,g:150,b:30,a:90}));
{const $i132t=E.fsel;for(const $i132 of $K($i132t)){let $i132v=$G($i132t,$i132);if($i132v===undefined)continue;let fi$13=$i132;let f$24=$G(o$79.faces,fi$13);
if(((($t5=f$24)!==undefined&&$t5!==false)&&(((($t6=E.xray)!==undefined&&$t6!==false)||(($t7=$G(P$5.front,fi$13))!==undefined&&$t7!==false))||(($t8=o$79.doubleSided)!==undefined&&$t8!==false)))){let okAll=true;
{const $i133a=f$24.v.$;if($i133a!==undefined)for(let $i133=1;;$i133++){let vi=$i133a[$i133];if(vi===undefined)break;let _$97=$i133;if(!(($t9=$G(P$5.scr,vi))!==undefined&&$t9!==false)){okAll=false;
}
}}
if((($t10=okAll)!==undefined&&$t10!==false)){gc$8.beginPath();
{const $i134a=f$24.v.$;if($i134a!==undefined)for(let $i134=1;;$i134++){let vi$1=$i134a[$i134];if(vi$1===undefined)break;let k$31=$i134;let x$20=($t11=[...$X(P2($G(P$5.scr,vi$1)))])[0],y$14=$t11[1];
if((k$31===1)){gc$8.moveTo(x$20,y$14);
}else{gc$8.lineTo(x$20,y$14);
}
}}
gc$8.closePath();
gc$8.fill();
}
}
}}
if((($t12=E.xray)!==undefined&&$t12!==false)){wire(o$79,P$5,true,20,20,30,110);
}
wire(o$79,P$5,false,20,20,30,220);
if((E.smode!=="face")){gc$8.color=$L.Color($set(new T(),{r:255,g:160,b:50,a:255}));
gc$8.strokeWidth=((E.smode==="edge")?2:1);
gc$8.beginPath();
{const $i135t=E.esel;for(const $i135 of $K($i135t)){let $i135v=$G($i135t,$i135);if($i135v===undefined)continue;let key$5=$i135;let a$19=($t13=[...$X(ops.ends(key$5))])[0],b$14=$t13[1];
let p$13=$G(P$5.scr,a$19),q$4=$G(P$5.scr,b$14);
if(((($t14=p$13)!==undefined&&$t14!==false)&&(($t15=q$4)!==undefined&&$t15!==false))){let x1$4=($t16=[...$X(P2(p$13))])[0],y1$5=$t16[1];
let x2$1=($t17=[...$X(P2(q$4))])[0],y2$1=$t17[1];
gc$8.moveTo(x1$4,y1$5);
gc$8.lineTo(x2$1,y2$1);
}
}}
gc$8.stroke();
gc$8.strokeWidth=1;
}
if((E.smode==="vert")){let see=((($t18=E.xray)!==undefined&&$t18!==false)?new T():seenVerts(E.sel));
{const $i136t=P$5.scr;for(const $i136 of $K($i136t)){let p$14=$G($i136t,$i136);if(p$14===undefined)continue;let vi$2=$i136;if((((($t19=E.xray)!==undefined&&$t19!==false)||(($t20=$G(see,vi$2))!==undefined&&$t20!==false))||(($t21=$G(E.vsel,vi$2))!==undefined&&$t21!==false))){let x$21=($t22=[...$X(P2(p$14))])[0],y$15=$t22[1];
gc$8.color=(($t23=(($t24=$G(E.vsel,vi$2))===undefined||$t24===false?$t24:$L.Color($set(new T(),{r:255,g:160,b:50,a:255}))))===undefined||$t23===false?$L.Color($set(new T(),{r:20,g:20,b:30,a:255})):$t23);
gc$8.fillRect($L.Rectangle((Math.floor(x$21)-2),(Math.floor(y$15)-2),4,4));
}
}}
}
}
let V$1=$set(new T(),{S:res$7.S,scale:scale$1,ox:ox$2,oy:oy$1});
E.gzView=V$1;
if(((E.mode!=="edit")&&(toolMode()!=="paint"))){let ho=(($t25=(($t26=E.hoverObj)===undefined||$t26===false?$t26:(E.hoverObj!==E.sel)))===undefined||$t25===false?$t25:$G(E.model.objects,E.hoverObj));
if(((($t27=ho)!==undefined&&$t27!==false)&&!(($t28=E.drag)!==undefined&&$t28!==false))){let mn$9=($t29=[...$X(gizmo.bounds(shownVerts(ho)))])[0],mx$10=$t29[1];
gc$8.color=$L.Color($set(new T(),{r:160,g:210,b:255,a:150}));
gc$8.beginPath();
{const $i137a=gizmo.boxEdges(V$1,mn$9,mx$10).$;if($i137a!==undefined)for(let $i137=1;;$i137++){let e$2=$i137a[$i137];if(e$2===undefined)break;let _$98=$i137;gc$8.moveTo(e$2.$[1],e$2.$[2]);
gc$8.lineTo(e$2.$[3],e$2.$[4]);
}}
gc$8.stroke();
}
{const $i138a=selObjs().$;if($i138a!==undefined)for(let $i138=1;;$i138++){let ob$14=$i138a[$i138];if(ob$14===undefined)break;let _$99=$i138;let mn$10=($t30=[...$X(gizmo.bounds(shownVerts(ob$14)))])[0],mx$11=$t30[1];
gc$8.color=(($t31=((ob$14===o$79)&&$L.Color($set(new T(),{r:60,g:160,b:255,a:255}))))===undefined||$t31===false?$L.Color($set(new T(),{r:40,g:100,b:190,a:255})):$t31);
gc$8.beginPath();
{const $i139a=gizmo.boxEdges(V$1,mn$10,mx$11).$;if($i139a!==undefined)for(let $i139=1;;$i139++){let e$3=$i139a[$i139];if(e$3===undefined)break;let _$100=$i139;gc$8.moveTo(e$3.$[1],e$3.$[2]);
gc$8.lineTo(e$3.$[3],e$3.$[4]);
}}
gc$8.stroke();
}}
}
E.gizmo=undefined;
if(((((toolMode()!=="paint")&&(($t32=o$79)!==undefined&&$t32!==false))&&!(($t33=E.modal)!==undefined&&$t33!==false))&&!(($t34=E.playing)!==undefined&&$t34!==false))){let verts$1=($t35=[...$X(grabbed())])[0],set$5=$t35[1];
if(((($t36=verts$1)!==undefined&&$t36!==false)&&(($t37=$G(GIZMO_TOOLS,E.tool))!==undefined&&$t37!==false))){E.gizmo=gizmo.build(E.tool,verts$1,set$5,V$1,turnPoint());
E.gizmoSet=set$5;
}
}
if(((E.mode!=="edit")&&(toolMode()!=="paint"))){timeline.overlay(gc$8,V$1,E.posedW);
}
if((E.drag==="gizmo")){gizmo.draw(gc$8,E.gizmo,(($t38=(($t39=(($t40=E.gdrag)===undefined||$t40===false?$t40:E.gdrag.h))===undefined||$t39===false?$t39:E.gizmo))===undefined||$t38===false?$t38:$G(E.gizmo.handles,E.gdrag.hi)));
}else{gizmo.draw(gc$8,E.gizmo,(($t41=(($t42=E.hotHandle)===undefined||$t42===false?$t42:E.gizmo))===undefined||$t41===false?$t41:$G(E.gizmo.handles,E.hotHandle)));
}
let md=E.modal;
if(((($t43=md)!==undefined&&$t43!==false)&&(($t44=md.lines)!==undefined&&$t44!==false))){gc$8.color=$L.Color($set(new T(),{r:255,g:220,b:60,a:255}));
gc$8.beginPath();
{const $i140a=md.lines.$;if($i140a!==undefined)for(let $i140=1;;$i140++){let e$4=$i140a[$i140];if(e$4===undefined)break;let _$101=$i140;let x1$5=($t45=[...$X(gizmo.proj(V$1,e$4.$[1].$[1],e$4.$[1].$[2],e$4.$[1].$[3]))])[0],y1$6=$t45[1];
let x2$2=($t46=[...$X(gizmo.proj(V$1,e$4.$[2].$[1],e$4.$[2].$[2],e$4.$[2].$[3]))])[0],y2$2=$t46[1];
if(((($t47=x1$5)!==undefined&&$t47!==false)&&(($t48=x2$2)!==undefined&&$t48!==false))){gc$8.moveTo(x1$5,y1$6);
gc$8.lineTo(x2$2,y2$2);
}
}}
gc$8.stroke();
}else if((((($t49=md)!==undefined&&$t49!==false)&&(($t50=md.axis)!==undefined&&$t50!==false))&&(($t51=md.c)!==undefined&&$t51!==false))){let a$20=md.axis,c$10=md.c;
let rgb=(($t52=(($t53=md.axisNo)===undefined||$t53===false?$t53:$G(gizmo.COLORS,md.axisNo)))===undefined||$t52===false?gizmo.HOT:$t52);
gc$8.color=$L.Color($set(new T(),{r:rgb.$[1],g:rgb.$[2],b:rgb.$[3],a:255}));
gc$8.beginPath();
let x1$6=($t54=[...$X(gizmo.proj(V$1,c$10.$[1],c$10.$[2],c$10.$[3]))])[0],y1$7=$t54[1];
{const $i141a=new T([undefined,(-1),1]).$;if($i141a!==undefined)for(let $i141=1;;$i141++){let sg=$i141a[$i141];if(sg===undefined)break;let _$102=$i141;{const $i142a=new T([undefined,20,5,1]).$;if($i142a!==undefined)for(let $i142=1;;$i142++){let len=$i142a[$i142];if(len===undefined)break;let _$103=$i142;let x2$3=($t55=[...$X(gizmo.proj(V$1,(c$10.$[1]+((a$20.$[1]*len)*sg)),(c$10.$[2]+((a$20.$[2]*len)*sg)),(c$10.$[3]+((a$20.$[3]*len)*sg))))])[0],y2$3=$t55[1];
if(((($t56=x1$6)!==undefined&&$t56!==false)&&(($t57=x2$3)!==undefined&&$t57!==false))){gc$8.moveTo(x1$6,y1$7);
gc$8.lineTo(x2$3,y2$3);
break;
}
}}
}}
gc$8.stroke();
}
if((($t58=E.mirror)!==undefined&&$t58!==false)){let S$1=res$7.S;
gc$8.color=$L.Color($set(new T(),{r:60,g:90,b:255,a:255}));
gc$8.beginPath();
{const $i143a=new T([undefined,new T([undefined,new T([undefined,0,0,(-render.FLOOR_SIZE)]),new T([undefined,0,0,render.FLOOR_SIZE])]),new T([undefined,new T([undefined,0,0,0]),new T([undefined,0,2,0])])]).$;if($i143a!==undefined)for(let $i143=1;;$i143++){let seg=$i143a[$i143];if(seg===undefined)break;let _$104=$i143;let p$15=new T([undefined,...$X(render.toCam(S$1,seg.$[1].$[1],seg.$[1].$[2],seg.$[1].$[3]))]);
let q$5=new T([undefined,...$X(render.toCam(S$1,seg.$[2].$[1],seg.$[2].$[2],seg.$[2].$[3]))]);
if(((p$15.$[3]>render.NEAR)&&(q$5.$[3]>render.NEAR))){let x1$7=($t59=[...$X(render.project(S$1,p$15.$[1],p$15.$[2],p$15.$[3]))])[0],y1$8=$t59[1];
let x2$4=($t60=[...$X(render.project(S$1,q$5.$[1],q$5.$[2],q$5.$[3]))])[0],y2$4=$t60[1];
gc$8.moveTo(((x1$7*scale$1)+ox$2),((y1$8*scale$1)+oy$1));
gc$8.lineTo(((x2$4*scale$1)+ox$2),((y2$4*scale$1)+oy$1));
}
}}
gc$8.stroke();
}
if((((toolMode()==="paint")&&(($t61=E.hover)!==undefined&&$t61!==false))&&!(($t62=E.menu)!==undefined&&$t62!==false))){let hx$1=(E.hover.$[1]-ox$2),hy$1=(E.hover.$[2]-oy$1);
if(((((hx$1>=0)&&(hy$1>=0))&&(hx$1<(res$7.W*scale$1)))&&(hy$1<(res$7.H*scale$1)))){let px$5=Math.floor((hx$1/scale$1)),py$2=Math.floor((hy$1/scale$1));
gc$8.color=$L.Color($set(new T(),{r:255,g:255,b:255,a:200}));
gc$8.strokeRect($L.Rectangle(((px$5*scale$1)+ox$2),((py$2*scale$1)+oy$1),scale$1,scale$1));
}
}
let cur$1=E.cursor;
if((((((E.tool==="cursor")||(E.pivot==="cursor"))||(cur$1.$[1]!==0))||(cur$1.$[2]!==0))||(cur$1.$[3]!==0))){let x$22=($t63=[...$X(gizmo.proj(V$1,cur$1.$[1],cur$1.$[2],cur$1.$[3]))])[0],y$16=$t63[1];
if((($t64=x$22)!==undefined&&$t64!==false)){gc$8.drawImage(icons.cursor,(Math.floor(x$22)-8),(Math.floor(y$16)-8));
}
}
if((($t65=E.box)!==undefined&&$t65!==false)){let b$15=E.box;
let x$23=Math.min(b$15.$[1],b$15.$[3]),y$17=Math.min(b$15.$[2],b$15.$[4]),w$9=Math.abs((b$15.$[3]-b$15.$[1])),h$8=Math.abs((b$15.$[4]-b$15.$[2]));
gc$8.color=$L.Color($set(new T(),{r:255,g:255,b:255,a:30}));
gc$8.fillRect($L.Rectangle(x$23,y$17,w$9,h$8));
gc$8.color=$L.Color($set(new T(),{r:255,g:255,b:255,a:200}));
gc$8.strokeRect($L.Rectangle(x$23,y$17,w$9,h$8));
}
gc$8.color=$L.Color($set(new T(),{r:235,g:230,b:240,a:255}));
let tx$5=((ox$2+SHELF)+8);
gc$8.fillText((($t66=(($t67=E.cam.ortho)===undefined||$t67===false?$t67:tr("Ortho")))===undefined||$t66===false?tr("Persp"):$t66),tx$5,(oy$1+4));
if((($t68=o$79)!==undefined&&$t68!==false)){gc$8.fillText(o$79.name,tx$5,(((oy$1+4)+gc$8.measureText("Ag").height)+2));
}
{let size=62;
let cx$3=(((ox$2+(res$7.W*scale$1))-(size*0.62))-8);
let cy$4=((oy$1+(size*0.62))+8);
let lay=viewcube.layout(res$7.S,cx$3,cy$4,size);
let hot$3=(($t69=(($t70=E.hover)===undefined||$t70===false?$t70:!(($t71=E.drag)!==undefined&&$t71!==false)))===undefined||$t69===false?$t69:viewcube.hit(lay,E.hover.$[1],E.hover.$[2]));
E.cube=$set(new T(),{lay:lay,cx:cx$3,cy:cy$4,r:(size*0.62)});
viewcube.draw(gc$8,lay,hot$3,cx$3,cy$4,size);
}
E.toolRects=new T();
let ty$5=(oy$1+4);
{const $i144a=TOOLS.$;if($i144a!==undefined)for(let $i144=1;;$i144++){let t$6=$i144a[$i144];if(t$6===undefined)break;let _$105=$i144;if((!(($t72=t$6.edit)!==undefined&&$t72!==false)||(E.mode==="edit"))){if((($t73=t$6.gap)!==undefined&&$t73!==false)){ty$5=(ty$5+5);
}
let r$7=$set(new T(),{x:(ox$2+4),y:ty$5,w:22,h:22,id:t$6.id,op:t$6.op,tip:t$6.text});
$P(E.toolRects,r$7);
let active$1=(E.tool===t$6.id);
let hot$4=(($t74=E.hover)===undefined||$t74===false?$t74:inRect(E.hover.$[1],E.hover.$[2],r$7));
gc$8.color=(($t75=(($t76=(($t77=active$1)===undefined||$t77===false?$t77:$L.Color($set(new T(),{r:71,g:114,b:179,a:255}))))===undefined||$t76===false?(($t78=hot$4)===undefined||$t78===false?$t78:$L.Color($set(new T(),{r:90,g:90,b:100,a:240}))):$t76))===undefined||$t75===false?$L.Color($set(new T(),{r:48,g:48,b:56,a:230})):$t75);
gc$8.fillRect($L.Rectangle((r$7.x+1),r$7.y,(r$7.w-2),r$7.h));
gc$8.fillRect($L.Rectangle(r$7.x,(r$7.y+1),r$7.w,(r$7.h-2)));
gc$8.drawImage($G(icons,t$6.id),(r$7.x+3),(r$7.y+3));
ty$5=(ty$5+23);
}
}}
};
let paintContext=function(ev$4){return more.font.wrap(ev$4.context,lang.current);
};
let onPaintNow;
let onPaint=function(ev$5){let $t1,$t2,$t3;
let gc$9=paintContext(ev$5);
if(!(($t1=spriteAlive(E.sprite))!==undefined&&$t1!==false)){gc$9.color=$L.Color($set(new T(),{r:60,g:50,b:60,a:255}));
gc$9.fillRect($L.Rectangle(0,0,gc$9.width,gc$9.height));
gc$9.color=$L.Color($set(new T(),{r:235,g:230,b:240,a:255}));
gc$9.fillText(tr("The model's sprite was closed. Switch to a sprite tab."),10,10);
{$r=undefined;return;}
}
let t0=$L.os.clock();
let ok$17=($t2=[...$X($L.pcall(onPaintNow,ev$5))])[0],err$5=$t2[1];
E.paintTime=($L.os.clock()-t0);
if(!(($t3=ok$17)!==undefined&&$t3!==false)){gc$9.color=$L.Color($set(new T(),{r:120,g:30,b:40,a:255}));
gc$9.fillRect($L.Rectangle(0,(gc$9.height-18),gc$9.width,18));
gc$9.color=$L.Color($set(new T(),{r:255,g:255,b:255,a:255}));
gc$9.fillText(tr("Error: %s",$L.tostring(err$5)),6,(gc$9.height-16));
}
$r=undefined;};
let pictureChanged=function(model$1,W,H){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22;
let c$11=E.cam;
let old$3=(($t1=E.picture)===undefined||$t1===false?new T():$t1),new$3=new T([undefined,W,H,c$11.tx,c$11.ty,c$11.tz,c$11.yaw,c$11.pitch,c$11.dist,c$11.fov,c$11.ortho,(($t2=E.light)===undefined||$t2===false?false:$t2),(($t3=E.cutout)===undefined||$t3===false?false:$t3),(($t4=(!(($t5=E.noRefs)!==undefined&&$t5!==false)&&more.refs.key(E.model.refs)))===undefined||$t4===false?"":$t4)]);
let n$13=$N(new$3);
{const $i145a=model$1.objects.$;if($i145a!==undefined)for(let $i145=1;;$i145++){let o$80=$i145a[$i145];if(o$80===undefined)break;let _$106=$i145;$t8=(($t6=o$80.hidden)===undefined||$t6===false?false:$t6);$t9=(($t7=o$80.doubleSided)===undefined||$t7===false?false:$t7);$t10=$N(o$80.verts);$t11=$N(o$80.faces);$S_(new$3,(n$13+1),$t8);$S_(new$3,(n$13+2),$t9);$S_(new$3,(n$13+3),$t10);$S_(new$3,(n$13+4),$t11);
n$13=(n$13+4);
{const $i146a=o$80.verts.$;if($i146a!==undefined)for(let $i146=1;;$i146++){let p$16=$i146a[$i146];if(p$16===undefined)break;let _$107=$i146;$t12=p$16.$[1];$t13=p$16.$[2];$t14=p$16.$[3];$S_(new$3,(n$13+1),$t12);$S_(new$3,(n$13+2),$t13);$S_(new$3,(n$13+3),$t14);
n$13=(n$13+3);
}}
{const $i147a=o$80.faces.$;if($i147a!==undefined)for(let $i147=1;;$i147++){let f$25=$i147a[$i147];if(f$25===undefined)break;let _$108=$i147;n$13=(n$13+1);
$S_(new$3,n$13,$N(f$25.v));
{const $i148a=f$25.v.$;if($i148a!==undefined)for(let $i148=1;;$i148++){let v$15=$i148a[$i148];if(v$15===undefined)break;let k$32=$i148;let q$6=(($t15=f$25.uv)===undefined||$t15===false?$t15:$G(f$25.uv,k$32));
$t20=v$15;$t21=(($t16=(($t17=q$6)===undefined||$t17===false?$t17:q$6.$[1]))===undefined||$t16===false?false:$t16);$t22=(($t18=(($t19=q$6)===undefined||$t19===false?$t19:q$6.$[2]))===undefined||$t18===false?false:$t18);$S_(new$3,(n$13+1),$t20);$S_(new$3,(n$13+2),$t21);$S_(new$3,(n$13+3),$t22);
n$13=(n$13+3);
}}
}}
}}
E.picture=new$3;
if(($N(old$3)!==n$13)){return true;
}
for(let i$22=1,i$22$e=n$13;i$22<=i$22$e;i$22++){if(($G(old$3,i$22)!==$G(new$3,i$22))){return true;
}
}
return false;
};
let MOVING=$set(new T(),{tl:true,orbit:true,pan:true,zoom:true,move:true,emove:true,gizmo:true});
onPaintNow=function(ev$6){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22,$t23,$t24,$t25,$t26,$t27,$t28,$t29,$t30,$t31,$t32,$t33,$t34,$t35,$t36,$t37,$t38,$t39,$t40,$t41,$t42,$t43,$t44,$t45,$t46,$t47,$t48,$t49,$t50,$t51,$t52,$t53,$t54,$t55,$t56,$t57,$t58,$t59,$t60,$t61,$t62,$t63,$t64,$t65,$t66,$t67,$t68,$t69,$t70,$t71,$t72,$t73;
let gc$10=paintContext(ev$6);
gc$10.antialias=false;
let scale$2=E.scale;
let items$9=($t1=[...$X(buildToolbar(gc$10))])[0],tbh$2=$t1[1];
E.toolbar=items$9;
let sbh=(Math.max(gc$10.measureText("Ag").height,flags.SIZE)+6);
let view$0=$set(new T(),{x:0,y:tbh$2,w:gc$10.width,h:Math.max(16,((gc$10.height-tbh$2)-sbh))});
let tlh=($t2=[...$X(timeline.height(view$0.h))])[0],rows=$t2[1];
view$0.h=Math.max(16,(view$0.h-tlh));
let cw$1=colors.width(gc$10.width);
view$0.w=(view$0.w-cw$1);
let uw=more.uvedit.width(view$0.w);
view$0.w=(view$0.w-uw);
let lw=more.objlist.width(view$0.w);
view$0.w=(view$0.w-lw);
E.view=view$0;
if((E.texFrame!==textureFrame())){E.texDirty=true;
}
if((((((($t3=$G(MOVING,E.drag))!==undefined&&$t3!==false)||(($t4=E.fly)!==undefined&&$t4!==false))||(($t5=E.modal)!==undefined&&$t5!==false))||(($t6=E.camTween)!==undefined&&$t6!==false))||(($t7=E.playing)!==undefined&&$t7!==false))){if(!(($t8=E.fast)!==undefined&&$t8!==false)){E.fast=scale$2;
while(((E.fast<6)&&(((((($t9=E.cost)===undefined||$t9===false?0:$t9))*((view$0.w/E.fast)))*((view$0.h/E.fast)))>(((($t10=more.linux)!==undefined&&$t10!==false)?0.015:0.025))))){E.fast=(E.fast+1);
}
}
scale$2=Math.max(scale$2,E.fast);
}else{E.fast=undefined;
}
let W$1=Math.max(8,Math.floor((view$0.w/scale$2)));
let H$1=Math.max(8,Math.floor((view$0.h/scale$2)));
if(((($t11=E.texDirty)!==undefined&&$t11!==false)||!(($t12=E.tex)!==undefined&&$t12!==false))){refreshTexture();
E.dirty3d=true;
}
if(((((($t13=E.dirty3d)!==undefined&&$t13!==false)||!(($t14=E.last)!==undefined&&$t14!==false))||(E.last.W!==W$1))||(E.last.H!==H$1))){$t15=undefined;$t16=undefined;E.posed=$t15;E.posedW=$t16;
if((($t17=timeline.posing())!==undefined&&$t17!==false)){$t19=($t18=[...$X(anim.posed(E.model,timeline.clip(),E.frame,E.tmp))])[0];$t20=$t18[1];E.posed=$t19;E.posedW=$t20;
}
E.shown=(($t21=E.posed)===undefined||$t21===false?mesh.shown(E.model):$t21);
let shown=E.shown;
let texels=E.tex.changed;
E.tex.changed=new T();
let moved=$L.app.pictureChanged(E,shown,W$1,H$1,(($t22=(!(($t23=E.noRefs)!==undefined&&$t23!==false)&&more.refs.key(E.model.refs)))===undefined||$t22===false?"":$t22));
if((($t24=moved)!==undefined&&$t24!==false)){E.dirty3d=true;
}
if((((!(($t25=moved)!==undefined&&$t25!==false)&&(($t26=E.last)!==undefined&&$t26!==false))&&(($t27=texels)!==undefined&&$t27!==false))&&!((($t28=E.cutout)!==undefined&&$t28!==false)&&(($t29=$L.next(texels))!==undefined&&$t29!==false)))){E.last.scale=scale$2;
if(((($t30=$L.next(texels))!==undefined&&$t30!==false)&&(($t31=E.lastImg)!==undefined&&$t31!==false))){let img$8=($t32=[...$X(render.recolor(E.last,shown,E.tex,texels))])[0],x$24=$t32[1],y$18=$t32[2];
if((($t33=img$8)!==undefined&&$t33!==false)){E.lastImg.drawImage(img$8,$L.Point(x$24,y$18));
}
}
E.dirty3d=false;
}
}
if(((($t34=E.dirty3d)!==undefined&&$t34!==false)||!(($t35=E.last)!==undefined&&$t35!==false))){let t0$1=$L.os.clock();
let res$8=render.render((($t36=E.shown)===undefined||$t36===false?E.model:$t36),E.cam,W$1,H$1,E.tex,$set(new T(),{light:E.light,cutout:E.cutout}));
res$8.scale=scale$2;
E.last=res$8;
E.lastImg=undefined;
if((res$8.w>0)){E.lastImg=$L.Image(res$8.w,res$8.h,$L.ColorMode.RGB);
E.lastImg.bytes=res$8.bytes;
}
let c$12=E.cam;
let key$6=$L.table.concat(new T([undefined,W$1,H$1,c$12.tx,c$12.ty,c$12.tz,c$12.yaw,c$12.pitch,c$12.dist,c$12.fov,$L.tostring(c$12.ortho),(($t37=(!(($t38=E.noRefs)!==undefined&&$t38!==false)&&more.refs.key(E.model.refs)))===undefined||$t37===false?"":$t37)])," ");
if((key$6!==E.bgKey)){$t39=key$6;$t40=render.background(c$12,W$1,H$1);E.bgKey=$t39;E.bgImg=$t40;
if(!(($t41=E.noRefs)!==undefined&&$t41!==false)){more.refs.draw(E.bgImg,E.model.refs,c$12,W$1,H$1);
}
}
E.cost=((($L.os.clock()-t0$1))/((W$1*H$1)));
E.dirty3d=false;
}
gc$10.color=$L.Color($set(new T(),{r:render.BG.$[1],g:render.BG.$[2],b:render.BG.$[3],a:255}));
gc$10.fillRect($L.Rectangle(view$0.x,view$0.y,view$0.w,view$0.h));
gc$10.drawImage(E.bgImg,$L.Rectangle(0,0,W$1,H$1),$L.Rectangle(view$0.x,view$0.y,(W$1*scale$2),(H$1*scale$2)));
if((($t42=E.lastImg)!==undefined&&$t42!==false)){let l$10=E.last;
gc$10.drawImage(E.lastImg,$L.Rectangle(0,0,l$10.w,l$10.h),$L.Rectangle((view$0.x+(l$10.x*scale$2)),(view$0.y+(l$10.y*scale$2)),(l$10.w*scale$2),(l$10.h*scale$2)));
}
drawOverlays(gc$10,E.last,view$0.x,view$0.y,scale$2);
if((uw>0)){more.uvedit.draw(gc$10,(view$0.x+view$0.w),view$0.y,uw,view$0.h);
}else{$t43=undefined;$t44=undefined;E.uvRect=$t43;E.uvBtns=$t44;
}
if((lw>0)){more.objlist.draw(gc$10,((view$0.x+view$0.w)+uw),view$0.y,lw,view$0.h);
}else{$t45=undefined;$t46=undefined;E.listRect=$t45;E.listAreas=$t46;
}
if((cw$1>0)){colors.draw(gc$10,(((view$0.x+view$0.w)+uw)+lw),view$0.y,cw$1,view$0.h);
}else{$t47=undefined;$t48=undefined;E.colorRect=$t47;E.colorAreas=$t48;
}
drawToolbar(gc$10,items$9,tbh$2);
if((($t49=E.anim)!==undefined&&$t49!==false)){timeline.draw(gc$10,(view$0.y+view$0.h),tlh,rows);
}else{$t50=undefined;$t51=undefined;E.tlRect=$t50;E.tlButtons=$t51;
}
drawStatus(gc$10,((view$0.y+view$0.h)+tlh),(gc$10.height-(((view$0.y+view$0.h)+tlh))));
if((((((($t52=E.hover)!==undefined&&$t52!==false)&&!(($t53=E.menu)!==undefined&&$t53!==false))&&!(($t54=E.panel)!==undefined&&$t54!==false))&&!(($t55=E.drag)!==undefined&&$t55!==false))&&!(($t56=E.modal)!==undefined&&$t56!==false))){{const $i149a=new T([undefined,(($t57=E.toolRects)===undefined||$t57===false?new T():$t57),items$9,(($t58=E.tlButtons)===undefined||$t58===false?new T():$t58),(($t59=E.colorAreas)===undefined||$t59===false?new T():$t59),(($t60=E.listAreas)===undefined||$t60===false?new T():$t60),(($t61=E.uvBtns)===undefined||$t61===false?new T():$t61)]).$;if($i149a!==undefined)for(let $i149=1;;$i149++){let list$19=$i149a[$i149];if(list$19===undefined)break;let _$109=$i149;{const $i150a=list$19.$;if($i150a!==undefined)for(let $i150=1;;$i150++){let r$8=$i150a[$i150];if(r$8===undefined)break;let _$110=$i150;if(((($t62=r$8.tip)!==undefined&&$t62!==false)&&(($t63=inRect(E.hover.$[1],E.hover.$[2],r$8))!==undefined&&$t63!==false))){let key$7=(($t64=(($t65=$G(RUN,r$8.id))===undefined||$t65===false?$t65:keyFor(r$8.id)))===undefined||$t64===false?"":$t64);
let text$2=($str(tr(r$8.tip))+$str((((key$7!=="")?("  ("+($str(key$7)+")")):""))));
let m$11=gc$10.measureText(text$2);
let x$25=((r$8.x+r$8.w)+5),y$19=(r$8.y+3);
if((list$19===E.tlButtons)){$t66=r$8.x;$t67=((r$8.y-m$11.height)-8);x$25=$t66;y$19=$t67;
}
if((((list$19===E.colorAreas)||(list$19===E.listAreas))||(list$19===E.uvBtns))){$t68=Math.min(r$8.x,((gc$10.width-m$11.width)-12));$t69=((r$8.y+r$8.h)+3);x$25=$t68;y$19=$t69;
}
if((list$19===items$9)){$t70=Math.min(r$8.x,((gc$10.width-m$11.width)-12));$t71=((r$8.y+r$8.h)+3);x$25=$t70;y$19=$t71;
}
gc$10.color=$L.Color($set(new T(),{r:24,g:24,b:30,a:240}));
gc$10.fillRect($L.Rectangle(x$25,y$19,(m$11.width+10),(m$11.height+6)));
gc$10.color=$L.Color($set(new T(),{r:235,g:235,b:240,a:255}));
gc$10.fillText(text$2,(x$25+5),(y$19+3));
}
}}
}}
}
if((($t72=E.menu)!==undefined&&$t72!==false)){drawMenu(gc$10);
}
if((($t73=E.panel)!==undefined&&$t73!==false)){drawPanel(gc$10);
}
$r=undefined;};
let inView=function(x$26,y$20){let $t1,$t2,$t3,$t4;
let v$16=E.view;
return (($t1=(($t2=(($t3=(($t4=v$16)===undefined||$t4===false?$t4:(x$26>=v$16.x)))===undefined||$t3===false?$t3:(y$20>=v$16.y)))===undefined||$t2===false?$t2:(x$26<(v$16.x+v$16.w))))===undefined||$t1===false?$t1:(y$20<(v$16.y+v$16.h)));
};
let objUnpainted=function(o$81){let $t1,$t2,$t3,$t4,$t5,$t6;
if(!(($t1=E.tex)!==undefined&&$t1!==false)){return false;
}
let T$0=E.tex;
{const $i151a=o$81.faces.$;if($i151a!==undefined)for(let $i151=1;;$i151++){let f$26=$i151a[$i151];if(f$26===undefined)break;let _$111=$i151;if((($t2=f$26.uv)!==undefined&&$t2!==false)){let x0$3=$L.math.huge,y0$4=$L.math.huge,x1$8=(-$L.math.huge),y1$9=(-$L.math.huge);
{const $i152a=f$26.uv.$;if($i152a!==undefined)for(let $i152=1;;$i152++){let c$13=$i152a[$i152];if(c$13===undefined)break;let _$112=$i152;$t3=Math.min(x0$3,c$13.$[1]);$t4=Math.min(y0$4,c$13.$[2]);x0$3=$t3;y0$4=$t4;
$t5=Math.max(x1$8,c$13.$[1]);$t6=Math.max(y1$9,c$13.$[2]);x1$8=$t5;y1$9=$t6;
}}
for(let y$21=Math.max(0,Math.floor(y0$4)),y$21$e=Math.min((T$0.h-1),(Math.ceil(y1$9)-1));y$21<=y$21$e;y$21++){for(let x$27=Math.max(0,Math.floor(x0$3)),x$27$e=Math.min((T$0.w-1),(Math.ceil(x1$8)-1));x$27<=x$27$e;x$27++){if((($G(T$0.P,(((y$21*T$0.w)+x$27)+1))>>>24)>0)){return false;
}
}
}
}
}}
return true;
};
let AXES=new T([undefined,new T([undefined,1,0,0]),new T([undefined,0,1,0]),new T([undefined,0,0,1])]);
let refitUV=function(o$82){let $t1,$t2;
if(((E.mode==="edit")||!(($t1=objUnpainted(o$82))!==undefined&&$t1!==false))){return false;
}
let saved$1=new T();
{const $i153a=o$82.faces.$;if($i153a!==undefined)for(let $i153=1;;$i153++){let f$27=$i153a[$i153];if(f$27===undefined)break;let fi$14=$i153;$S_(saved$1,fi$14,f$27.uv);
f$27.uv=undefined;
}}
if((($t2=unwrap.unwrap(E.model,new T([undefined,o$82]),E.model.density))!==undefined&&$t2!==false)){return true;
}
{const $i154a=o$82.faces.$;if($i154a!==undefined)for(let $i154=1;;$i154++){let f$28=$i154a[$i154];if(f$28===undefined)break;let fi$15=$i154;f$28.uv=$G(saved$1,fi$15);
}}
return false;
};
startModal=function(kind$2,opt$1){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22,$t23,$t24,$t25,$t26,$t27,$t28,$t29,$t30;
let o$83=selectedObj();
if((!(($t1=o$83)!==undefined&&$t1!==false)||!(($t2=E.last)!==undefined&&$t2!==false))){return false;
}
if((($t3=timeline.posing())!==undefined&&$t3!==false)){timeline.stop();
}
let verts$2=($t4=[...$X(grabbed((($t5=opt$1)===undefined||$t5===false?$t5:opt$1.rest)))])[0],set$6=$t4[1],info$2=$t4[2];
if(!(($t6=verts$2)!==undefined&&$t6!==false)){return false;
}
let mn$11=($t7=[...$X(gizmo.bounds(verts$2,set$6))])[0],mx$12=$t7[1];
let c$14=(($t8=((kind$2!=="move")&&turnPoint()))===undefined||$t8===false?new T([undefined,(((mn$11.$[1]+mx$12.$[1]))/2),(((mn$11.$[2]+mx$12.$[2]))/2),(((mn$11.$[3]+mx$12.$[3]))/2)]):$t8);
let S$2=E.last.S;
let _$113=($t9=[...$X(render.toCam(S$2,c$14.$[1],c$14.$[2],c$14.$[3]))])[0],_$114=$t9[1],depth=$t9[2];
let h$9=(($t10=E.hover)===undefined||$t10===false?new T([undefined,(E.view.x+(E.view.w/2)),(E.view.y+(E.view.h/2))]):$t10);
let m$12=(($t11=opt$1)===undefined||$t11===false?new T():$t11);
$t12=kind$2;$t13=o$83;$t14=set$6;$t15=c$14;$t16=depth;m$12.kind=$t12;m$12.o=$t13;m$12.set=$t14;m$12.c=$t15;m$12.depth=$t16;
m$12.verts=verts$2;
$t17=info$2;$t18=mesh.copy(E.tmp);m$12.grab=$t17;m$12.tmp0=$t18;
m$12.orig=mesh.copy(verts$2);
$t19=h$9.$[1];$t20=h$9.$[2];$t21="";m$12.x=$t19;m$12.y=$t20;m$12.num=$t21;
m$12.label=(($t22=m$12.label)===undefined||$t22===false?tr(("3D: "+$str(kind$2))):$t22);
m$12.name=(($t23=m$12.name)===undefined||$t23===false?tr($G(($set(new T(),{move:"Move",scale:"Scale",rotate:"Rotate"})),kind$2)):$t23);
m$12.viewAxis=new T([undefined,S$2.fx,S$2.fy,S$2.fz]);
m$12.turn=0;
if(((($t24=E.mirror)!==undefined&&$t24!==false)&&(($t25=set$6)!==undefined&&$t25!==false))){m$12.pairs=new T();
{const $i155t=set$6;for(const $i155 of $K($i155t)){let $i155v=$G($i155t,$i155);if($i155v===undefined)continue;let vi$3=$i155;let p$17=$G(o$83.verts,vi$3);
if((Math.abs(p$17.$[1])>1e-4)){{const $i156a=o$83.verts.$;if($i156a!==undefined)for(let $i156=1;;$i156++){let q$7=$i156a[$i156];if(q$7===undefined)break;let vj=$i156;if((((!(($t26=$G(set$6,vj))!==undefined&&$t26!==false)&&(Math.abs((q$7.$[1]+p$17.$[1]))<1e-4))&&(Math.abs((q$7.$[2]-p$17.$[2]))<1e-4))&&(Math.abs((q$7.$[3]-p$17.$[3]))<1e-4))){$S_(m$12.pairs,vi$3,vj);
}
}}
}
}}
}
E.modal=m$12;
$t27=undefined;$t28=undefined;$t29=undefined;$t30=undefined;E.menu=$t27;E.drag=$t28;E.hotHandle=$t29;E.msg=$t30;
repaint();
return true;
};
let snapTo=function(v$17,step){if((step>0)){return (Math.floor(((v$17/step)+0.5))*step);
}
return v$17;
};
startSlide=function(m$13){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9;
m$13.kind="slide";
m$13.num="";
let mn$12=($t1=[...$X(gizmo.bounds(m$13.orig,m$13.verts))])[0],mx$13=$t1[1];
m$13.c=new T([undefined,(((mn$12.$[1]+mx$13.$[1]))/2),(((mn$12.$[2]+mx$13.$[2]))/2),(((mn$12.$[3]+mx$13.$[3]))/2)]);
let _$115=($t2=[...$X(render.toCam(E.last.S,m$13.c.$[1],m$13.c.$[2],m$13.c.$[3]))])[0],_$116=$t2[1],depth$1=$t2[2];
m$13.depth=depth$1;
let h$10=(($t3=E.hover)===undefined||$t3===false?new T([undefined,(E.view.x+(E.view.w/2)),(E.view.y+(E.view.h/2))]):$t3);
$t4=h$10.$[1];$t5=h$10.$[2];m$13.x=$t4;m$13.y=$t5;
m$13.verts=undefined;
E.modal=m$13;
$t6=undefined;$t7=undefined;$t8=undefined;$t9=undefined;E.menu=$t6;E.drag=$t7;E.hotHandle=$t8;E.msg=$t9;
ops.slide(m$13.P,0);
repaint();
};
let viewNow=function(){return $set(new T(),{S:E.last.S,scale:E.last.scale,ox:E.view.x,oy:E.view.y});
};
let updateLoopCut=function(m$14){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13;
let h$11=E.hover;
$t1=undefined;$t2=undefined;m$14.pick=$t1;m$14.lines=$t2;
if(!(($t3=h$11)!==undefined&&$t3!==false)){return;
}
let fid$7=more.pickable(...$X(hitAt((h$11.$[1]-E.view.x),(h$11.$[2]-E.view.y))));
if((!(($t4=fid$7)!==undefined&&$t4!==false)||(fid$7===0))){return;
}
let oi$3=Math.floor(fid$7/render.FACE_MUL),fi$16=$mod(fid$7,render.FACE_MUL);
let o$84=$G(E.model.objects,oi$3);
let f$29=(($t5=o$84)===undefined||$t5===false?$t5:$G(o$84.faces,fi$16));
if((!(($t6=f$29)!==undefined&&$t6!==false)||($N(f$29.v)!==4))){return;
}
let V$2=viewNow();
let best,bd=$L.math.huge;
for(let k$33=1,k$33$e=4;k$33<=k$33$e;k$33++){let a$21=$G(o$84.verts,$G(f$29.v,k$33)),b$16=$G(o$84.verts,$G(f$29.v,($mod(k$33,4)+1)));
let x1$9=($t7=[...$X(gizmo.proj(V$2,a$21.$[1],a$21.$[2],a$21.$[3]))])[0],y1$10=$t7[1];
let x2$5=($t8=[...$X(gizmo.proj(V$2,b$16.$[1],b$16.$[2],b$16.$[3]))])[0],y2$5=$t8[1];
if(((($t9=x1$9)!==undefined&&$t9!==false)&&(($t10=x2$5)!==undefined&&$t10!==false))){let d$20=gizmo.segDist(h$11.$[1],h$11.$[2],x1$9,y1$10,x2$5,y2$5);
if((d$20<bd)){$t11=k$33;$t12=d$20;best=$t11;bd=$t12;
}
}
}
if(!(($t13=best)!==undefined&&$t13!==false)){return;
}
m$14.pick=new T([undefined,oi$3,fi$16,best]);
let c$15=mesh.copy(o$84);
let old$4=$N(c$15.verts);
ops.loopCuts(c$15,fi$16,best,m$14.count);
m$14.lines=new T();
{const $i157a=c$15.faces.$;if($i157a!==undefined)for(let $i157=1;;$i157++){let nf$4=$i157a[$i157];if(nf$4===undefined)break;let _$117=$i157;for(let k$34=1,k$34$e=$N(nf$4.v);k$34<=k$34$e;k$34++){let a$22=$G(nf$4.v,k$34),b$17=$G(nf$4.v,($mod(k$34,$N(nf$4.v))+1));
if(((a$22>old$4)&&(b$17>old$4))){$P(m$14.lines,new T([undefined,$G(c$15.verts,a$22),$G(c$15.verts,b$17)]));
}
}
}}
};
startLoopCut=function(){let $t1,$t2,$t3;
E.mode="edit";
if((E.tool==="paint")){E.tool="move";
}
$t1=undefined;$t2=undefined;$t3=undefined;E.msg=$t1;E.menu=$t2;E.drag=$t3;
E.modal=$set(new T(),{kind:"loopcut",count:1});
updateLoopCut(E.modal);
repaint();
$r=undefined;};
let updateModal=function(){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22,$t23,$t24,$t25,$t26,$t27,$t28,$t29,$t30,$t31,$t32,$t33,$t34,$t35,$t36,$t37,$t38,$t39,$t40,$t41,$t42,$t43,$t44,$t45,$t46,$t47,$t48,$t49,$t50,$t51,$t52,$t53,$t54,$t55,$t56;
let m$15=E.modal;
if((m$15.kind==="loopcut")){return updateLoopCut(m$15);
}
if((m$15.kind==="slide")){let h$12=(($t1=E.hover)===undefined||$t1===false?new T([undefined,m$15.x,m$15.y]):$t1);
let V$3=viewNow();
let t$7=$L.tonumber(m$15.num);
if(!(($t2=t$7)!==undefined&&$t2!==false)){if((($t3=m$15.along)!==undefined&&$t3!==false)){let x1$10=($t4=[...$X(gizmo.proj(V$3,m$15.c.$[1],m$15.c.$[2],m$15.c.$[3]))])[0],y1$11=$t4[1];
let x2$6=($t5=[...$X(gizmo.proj(V$3,(m$15.c.$[1]+(m$15.along.$[1]*0.1)),(m$15.c.$[2]+(m$15.along.$[2]*0.1)),(m$15.c.$[3]+(m$15.along.$[3]*0.1))))])[0],y2$6=$t5[1];
let vx=(((((($t6=x2$6)===undefined||$t6===false?0:$t6))-((($t7=x1$10)===undefined||$t7===false?0:$t7))))*10),vy=(((((($t8=y2$6)===undefined||$t8===false?0:$t8))-((($t9=y1$11)===undefined||$t9===false?0:$t9))))*10);
t$7=((((((h$12.$[1]-m$15.x))*vx)+(((h$12.$[2]-m$15.y))*vy)))/Math.max(25,((vx*vx)+(vy*vy))));
if((E.grid>0)){t$7=snapTo(t$7,0.05);
}
}else{let x$28=($t10=[...$X(gizmo.proj(V$3,m$15.c.$[1],m$15.c.$[2],m$15.c.$[3]))])[0],y$22=$t10[1];
$t13=(($t11=x$28)===undefined||$t11===false?m$15.x:$t11);$t14=(($t12=y$22)===undefined||$t12===false?m$15.y:$t12);x$28=$t13;y$22=$t14;
let d$21=(Math.sqrt((Math.pow(((h$12.$[1]-x$28)),2)+Math.pow(((h$12.$[2]-y$22)),2)))-Math.sqrt((Math.pow(((m$15.x-x$28)),2)+Math.pow(((m$15.y-y$22)),2))));
t$7=snapTo((((d$21*m$15.measure)*render.worldPerPixel(V$3.S,m$15.depth))/V$3.scale),E.grid);
}
}
t$7=Math.max((($t15=m$15.P.min)===undefined||$t15===false?0:$t15),Math.min(m$15.P.max,t$7));
ops.slide(m$15.P,t$7);
E.msg=$L.string.format("%.3f%s",t$7,((m$15.num!=="")?(" ["+($str(m$15.num)+"]")):""));
m$15.changed=true;
return;
}
let o$85=m$15.o,c$16=m$15.c,a$23=m$15.axis;
let h$13=(($t16=E.hover)===undefined||$t16===false?new T([undefined,m$15.x,m$15.y]):$t16);
let dx$1=(h$13.$[1]-m$15.x),dy$1=(h$13.$[2]-m$15.y);
let S$3=E.last.S;
let V$4=viewNow();
let sx$1=($t17=[...$X(gizmo.proj(V$4,c$16.$[1],c$16.$[2],c$16.$[3]))])[0],sy$1=$t17[1];
$t20=(($t18=sx$1)===undefined||$t18===false?m$15.x:$t18);$t21=(($t19=sy$1)===undefined||$t19===false?m$15.y:$t19);sx$1=$t20;sy$1=$t21;
let k$35=(render.worldPerPixel(S$3,m$15.depth)/E.last.scale);
let num=$L.tonumber(m$15.num);
let axis=((($t22=m$15.axisNo)!==undefined&&$t22!==false)?(($str($G((new T([undefined,"X","Y","Z"])),m$15.axisNo))+": ")):"");
let typed=((m$15.num!=="")?((" ["+($str(m$15.num)+"]"))):"");
let move;
if((m$15.kind==="move")){if(((($t23=a$23)!==undefined&&$t23!==false)||(($t24=num)!==undefined&&$t24!==false))){a$23=(($t25=a$23)===undefined||$t25===false?AXES.$[1]:$t25);
let base$5=(($t26=((($t27=m$15.axisNo)!==undefined&&$t27!==false)?0:m$15.base))===undefined||$t26===false?0:$t26);
let t$8;
if((($t28=num)!==undefined&&$t28!==false)){t$8=(num-base$5);
}else{let ex=($t29=[...$X(gizmo.proj(V$4,(c$16.$[1]+(a$23.$[1]*0.01)),(c$16.$[2]+(a$23.$[2]*0.01)),(c$16.$[3]+(a$23.$[3]*0.01))))])[0],ey=$t29[1];
let vx$1=(((((($t30=ex)===undefined||$t30===false?sx$1:$t30))-sx$1))/0.01),vy$1=(((((($t31=ey)===undefined||$t31===false?sy$1:$t31))-sy$1))/0.01);
let l2=((vx$1*vx$1)+(vy$1*vy$1));
if((l2<Math.pow(((0.1/k$35)),2))){t$8=((-dy$1)*k$35);
}else{t$8=((((dx$1*vx$1)+(dy$1*vy$1)))/l2);
}
t$8=(snapTo((t$8+base$5),E.grid)-base$5);
}
move=function(q$8){return($r=[(q$8.$[1]+(a$23.$[1]*t$8)),(q$8.$[2]+(a$23.$[2]*t$8)),(q$8.$[3]+(a$23.$[3]*t$8))])[0];
};
E.msg=$L.string.format("%s%.3f%s",axis,(t$8+base$5),typed);
}else{let x$29=snapTo(((((S$3.rx*dx$1)-(S$3.ux*dy$1)))*k$35),E.grid);
let y$23=snapTo((((-S$3.uy)*dy$1)*k$35),E.grid);
let z=snapTo(((((S$3.rz*dx$1)-(S$3.uz*dy$1)))*k$35),E.grid);
move=function(q$9){return($r=[(q$9.$[1]+x$29),(q$9.$[2]+y$23),(q$9.$[3]+z)])[0];
};
E.msg=$L.string.format("X %.3f  Y %.3f  Z %.3f",x$29,y$23,z);
}
}else if((m$15.kind==="scale")){let f$30=num;
if(!(($t32=f$30)!==undefined&&$t32!==false)){let d0=Math.max(8,Math.sqrt((Math.pow(((m$15.x-sx$1)),2)+Math.pow(((m$15.y-sy$1)),2))));
f$30=(1+(((Math.sqrt((Math.pow(((h$13.$[1]-sx$1)),2)+Math.pow(((h$13.$[2]-sy$1)),2)))-Math.sqrt((Math.pow(((m$15.x-sx$1)),2)+Math.pow(((m$15.y-sy$1)),2)))))/d0));
if((E.grid>0)){f$30=snapTo(f$30,0.05);
}
}
f$30=Math.max(0.01,f$30);
let n$14=m$15.axisNo;
let fx=(($t33=((!(($t34=n$14)!==undefined&&$t34!==false)||(n$14===1))&&f$30))===undefined||$t33===false?1:$t33),fy=(($t35=((!(($t36=n$14)!==undefined&&$t36!==false)||(n$14===2))&&f$30))===undefined||$t35===false?1:$t35),fz=(($t37=((!(($t38=n$14)!==undefined&&$t38!==false)||(n$14===3))&&f$30))===undefined||$t37===false?1:$t37);
move=function(q$10){return($r=[(c$16.$[1]+(((q$10.$[1]-c$16.$[1]))*fx)),(c$16.$[2]+(((q$10.$[2]-c$16.$[2]))*fy)),(c$16.$[3]+(((q$10.$[3]-c$16.$[3]))*fz))])[0];
};
E.msg=$L.string.format("%s%.2f%s",axis,f$30,typed);
}else{a$23=(($t39=a$23)===undefined||$t39===false?m$15.viewAxis:$t39);
let ang=$L.math.atan((h$13.$[2]-sy$1),(h$13.$[1]-sx$1));
let dd$1=(ang-((($t40=m$15.prev)===undefined||$t40===false?$L.math.atan((m$15.y-sy$1),(m$15.x-sx$1)):$t40)));
if((dd$1>$L.math.pi)){dd$1=(dd$1-(2*$L.math.pi));
}else if((dd$1<(-$L.math.pi))){dd$1=(dd$1+(2*$L.math.pi));
}
m$15.prev=ang;
m$15.turn=(m$15.turn+dd$1);
let facing=(((a$23.$[1]*S$3.fx)+(a$23.$[2]*S$3.fy))+(a$23.$[3]*S$3.fz));
let th$3=((($t41=num)!==undefined&&$t41!==false)?$L.math.rad(num):(m$15.turn*(((facing<0)?(-1):1))));
if((!(($t42=num)!==undefined&&$t42!==false)&&(E.grid>0))){th$3=snapTo(th$3,gizmo.ROT_SNAP);
}
let cs=Math.cos(th$3),sn=Math.sin(th$3);
move=function(q$11){let x$30=(q$11.$[1]-c$16.$[1]),y$24=(q$11.$[2]-c$16.$[2]),z$1=(q$11.$[3]-c$16.$[3]);
let dot=(((((a$23.$[1]*x$30)+(a$23.$[2]*y$24))+(a$23.$[3]*z$1)))*((1-cs)));
return($r=[(((c$16.$[1]+(x$30*cs))+((((a$23.$[2]*z$1)-(a$23.$[3]*y$24)))*sn))+(a$23.$[1]*dot)),(((c$16.$[2]+(y$24*cs))+((((a$23.$[3]*x$30)-(a$23.$[1]*z$1)))*sn))+(a$23.$[2]*dot)),(((c$16.$[3]+(z$1*cs))+((((a$23.$[1]*y$24)-(a$23.$[2]*x$30)))*sn))+(a$23.$[3]*dot))])[0];
};
E.msg=$L.string.format("%s%.0fÂ°%s",axis,$L.math.deg(th$3),typed);
}
{const $i158a=m$15.orig.$;if($i158a!==undefined)for(let $i158=1;;$i158++){let q$12=$i158a[$i158];if(q$12===undefined)break;let vi$4=$i158;if((!(($t43=m$15.set)!==undefined&&$t43!==false)||(($t44=$G(m$15.set,vi$4))!==undefined&&$t44!==false))){let p$18=$G(m$15.verts,vi$4);
$t46=($t45=[...$X(move(q$12))])[0];$t47=$t45[1];$t48=$t45[2];$S_(p$18,1,$t46);$S_(p$18,2,$t47);$S_(p$18,3,$t48);
if((((($t49=m$15.set)!==undefined&&$t49!==false)&&((($t50=E.mirror)!==undefined&&$t50!==false)||(($t51=o$85.mirror)!==undefined&&$t51!==false)))&&(Math.abs(q$12.$[1])<=1e-4))){$S_(p$18,1,0);
}
}
}}
{const $i159t=(($t52=m$15.pairs)===undefined||$t52===false?new T():$t52);for(const $i159 of $K($i159t)){let vj$1=$G($i159t,$i159);if(vj$1===undefined)continue;let vi$5=$i159;let p$19=$G(o$85.verts,vi$5),r$9=$G(o$85.verts,vj$1);
$t53=(-p$19.$[1]);$t54=p$19.$[2];$t55=p$19.$[3];$S_(r$9,1,$t53);$S_(r$9,2,$t54);$S_(r$9,3,$t55);
}}
if((($t56=m$15.grab)!==undefined&&$t56!==false)){poseFrom(m$15.kind,m$15.grab,m$15.verts);
}
m$15.changed=true;
};
let confirmModal=function(){let $t1,$t2,$t3,$t4,$t5,$t6;
let m$16=E.modal;
if((m$16.kind==="loopcut")){if((($t1=m$16.pick)!==undefined&&$t1!==false)){let o$86=$G(E.model.objects,m$16.pick.$[1]);
E.sel=m$16.pick.$[1];
clearSel();
let f$31=$G(o$86.faces,m$16.pick.$[2]);
let a$24=$G(o$86.verts,$G(f$31.v,m$16.pick.$[3])),b$18=$G(o$86.verts,$G(f$31.v,($mod(m$16.pick.$[3],4)+1)));
let P$6=($t2=[...$X(ops.loopCuts(o$86,m$16.pick.$[2],m$16.pick.$[3],m$16.count))])[0],edges=$t2[1],n$15=$t2[2];
if((E.smode!=="face")){{const $i160a=edges.$;if($i160a!==undefined)for(let $i160=1;;$i160++){let e$5=$i160a[$i160];if(e$5===undefined)break;let _$118=$i160;$S_(E.esel,ops.ekey(e$5.$[1],e$5.$[2]),true);
}}
syncSel("edge");
}
startSlide($set(new T(),{label:tr("3D: loop cut"),name:tr("Loop Cut"),o:o$86,P:P$6,orig:new T([undefined,a$24,b$18]),along:new T([undefined,(b$18.$[1]-a$24.$[1]),(b$18.$[2]-a$24.$[2]),(b$18.$[3]-a$24.$[3])]),force:true,cancel:function(){ops.slide(P$6,0);
saveModel(tr("3D: loop cut"));
$r=undefined;},done:function(){E.msg=tr("%d faces cut",n$15);
$r=undefined;}}));
}
repaint();
return;
}
E.modal=undefined;
if(((($t3=m$16.changed)!==undefined&&$t3!==false)||(($t4=m$16.force)!==undefined&&$t4!==false))){if((($t5=m$16.done)!==undefined&&$t5!==false)){m$16.done();
}
if((($t6=m$16.grab)!==undefined&&$t6!==false)){timeline.commit(m$16.label);
}else{if((m$16.kind==="scale")){{const $i161a=anim.withKids(E.model,selObjs()).$;if($i161a!==undefined)for(let $i161=1;;$i161++){let ob$15=$i161a[$i161];if(ob$15===undefined)break;let _$119=$i161;refitUV(ob$15);
}}
}
saveModel(m$16.label);
}
}
repaint();
};
let cancelModal=function(){let $t1,$t2,$t3,$t4,$t5,$t6;
let m$17=E.modal;
E.modal=undefined;
E.msg=undefined;
if((($t1=m$17.grab)!==undefined&&$t1!==false)){E.tmp=m$17.tmp0;
}
if((($t2=m$17.cancel)!==undefined&&$t2!==false)){m$17.cancel();
}else if((($t3=m$17.orig)!==undefined&&$t3!==false)){{const $i162a=m$17.orig.$;if($i162a!==undefined)for(let $i162=1;;$i162++){let q$13=$i162a[$i162];if(q$13===undefined)break;let vi$6=$i162;let p$20=$G(m$17.verts,vi$6);
$t4=q$13.$[1];$t5=q$13.$[2];$t6=q$13.$[3];$S_(p$20,1,$t4);$S_(p$20,2,$t5);$S_(p$20,3,$t6);
}}
}
repaint();
};
let modalKey=function(ev$7){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12;
let m$18=E.modal,k$36=keyName(ev$7);
if(!(($t1=k$36)!==undefined&&$t1!==false)){return;
}
if((k$36==="Esc")){return cancelModal();
}
if(((k$36==="Enter")||(k$36==="Space"))){return confirmModal();
}
k$36=(($t2=$S.match(k$36, "^Num(%d)$"))===undefined||$t2===false?k$36:$t2);
if((m$18.kind==="loopcut")){if((($t3=$S.match(k$36, "^[1-9]$"))!==undefined&&$t3!==false)){m$18.count=$L.tonumber(k$36);
updateLoopCut(m$18);
repaint();
}
return;
}
let axis$1=((m$18.kind!=="slide")&&$G(($set(new T(),{X:1,Y:2,Z:3})),k$36));
if((($t4=axis$1)!==undefined&&$t4!==false)){if((m$18.axisNo===axis$1)){$t5=undefined;$t6=m$18.freeAxis;m$18.axisNo=$t5;m$18.axis=$t6;
}else{if(!(($t7=m$18.axisNo)!==undefined&&$t7!==false)){m$18.freeAxis=m$18.axis;
}
$t8=axis$1;$t9=$G(AXES,axis$1);m$18.axisNo=$t8;m$18.axis=$t9;
}
}else if(((($t10=$S.match(k$36, "^%d$"))!==undefined&&$t10!==false)||((k$36===".")&&!(($t11=$S.find(m$18.num, ".",1,true))!==undefined&&$t11!==false)))){m$18.num=($str(m$18.num)+$str(k$36));
}else if((k$36==="-")){m$18.num=(($t12=(($S.sub(m$18.num, 1,1)==="-")&&$S.sub(m$18.num, 2)))===undefined||$t12===false?("-"+$str(m$18.num)):$t12);
}else if((k$36==="Backspace")){m$18.num=$S.sub(m$18.num, 1,(-2));
}else{return;
}
updateModal();
repaint();
};
let transform=function(kind$3){let $t1;
E.msg=undefined;
if(!(($t1=startModal(kind$3))!==undefined&&$t1!==false)){E.tool=kind$3;
repaint();
}
};
let beginDrag=function(kind$4){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9;
if((($t1=timeline.posing())!==undefined&&$t1!==false)){timeline.stop();
}
let verts$3=($t2=[...$X(grabbed())])[0],set$7=$t2[1],info$3=$t2[2];
if(!(($t3=verts$3)!==undefined&&$t3!==false)){return;
}
$t4=kind$4;$t5=info$3;E.drag=$t4;E.grab=$t5;
$t6=verts$3;$t7=set$7;E.moveAll=$t6;E.moveVerts=$t7;
E.moveOrig=mesh.copy(verts$3);
E.moveAcc=new T([undefined,0,0,0]);
let mn$13=($t8=[...$X(gizmo.bounds(verts$3,set$7))])[0],mx$14=$t8[1];
let _$120=($t9=[...$X(render.toCam(E.last.S,(((mn$13.$[1]+mx$14.$[1]))/2),(((mn$13.$[2]+mx$14.$[2]))/2),(((mn$13.$[3]+mx$14.$[3]))/2)))])[0],_$121=$t9[1],cz$1=$t9[2];
E.moveDepth=cz$1;
};
let beginBox=function(ev$8){E.drag="box";
E.box=$set(new T([undefined,ev$8.x,ev$8.y,ev$8.x,ev$8.y]),{add:ev$8.shiftKey,sub:ev$8.ctrlKey});
};
let beginObjectSelect=function(lx,ly,ev$9){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11;
let fid$8=more.pickable(...$X(hitAt(lx,ly)));
let oi$4=(((($t1=fid$8)!==undefined&&$t1!==false)&&(fid$8>0))?(Math.floor(fid$8/render.FACE_MUL)):undefined);
let o$87=(($t2=oi$4)===undefined||$t2===false?$t2:$G(E.model.objects,oi$4));
E.msg=undefined;
clearSel();
if(!(($t3=o$87)!==undefined&&$t3!==false)){if((!(($t4=ev$9.shiftKey)!==undefined&&$t4!==false)&&!(($t5=ev$9.ctrlKey)!==undefined&&$t5!==false))){selectObjs(new T());
}
return beginBox(ev$9);
}
let list$20=selObjs();
let had$1=false;
{const $i163a=list$20.$;if($i163a!==undefined)for(let $i163=1;;$i163++){let x$31=$i163a[$i163];if(x$31===undefined)break;let i$23=$i163;if((x$31===o$87)){had$1=true;
if((($t6=ev$9.shiftKey)!==undefined&&$t6!==false)){$L.table.remove(list$20,i$23);
}
break;
}
}}
if((($t7=ev$9.shiftKey)!==undefined&&$t7!==false)){if(!(($t8=had$1)!==undefined&&$t8!==false)){$P(list$20,o$87);
}
selectObjs(list$20,(($t9=(!(($t10=had$1)!==undefined&&$t10!==false)&&o$87))===undefined||$t9===false?undefined:$t9));
return;
}
if(((($t11=had$1)!==undefined&&$t11!==false)&&($N(list$20)>1))){E.collapse=o$87;
selectObjs(list$20,o$87);
}else{selectObjs(new T([undefined,o$87]));
}
if((E.tool==="select")){beginBox(ev$9);
}else{beginDrag("move");
}
};
let pickElem=function(o$88,x$32,y$25){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15;
let P$7=$G(E.last.proj,E.sel);
if(!(($t1=P$7)!==undefined&&$t1!==false)){return undefined;
}
let sc=E.last.scale,ox$3=E.view.x,oy$2=E.view.y;
let best$1,bd$1=9;
if((E.smode==="vert")){let see$1=seenVerts(E.sel);
{const $i164t=P$7.scr;for(const $i164 of $K($i164t)){let p$21=$G($i164t,$i164);if(p$21===undefined)continue;let v$18=$i164;if(((($t2=E.xray)!==undefined&&$t2!==false)||(($t3=$G(see$1,v$18))!==undefined&&$t3!==false))){let d$22=Math.sqrt((Math.pow(((((p$21.$[1]*sc)+ox$3)-x$32)),2)+Math.pow(((((p$21.$[2]*sc)+oy$2)-y$25)),2)));
if((d$22<bd$1)){$t4=v$18;$t5=d$22;best$1=$t4;bd$1=$t5;
}
}
}}
return best$1;
}
let see$2=seenVerts(E.sel);
{const $i165a=o$88.faces.$;if($i165a!==undefined)for(let $i165=1;;$i165++){let f$32=$i165a[$i165];if(f$32===undefined)break;let fi$17=$i165;if((((($t6=E.xray)!==undefined&&$t6!==false)||(($t7=$G(P$7.front,fi$17))!==undefined&&$t7!==false))||(($t8=o$88.doubleSided)!==undefined&&$t8!==false))){for(let k$37=1,k$37$e=$N(f$32.v);k$37<=k$37$e;k$37++){let a$25=$G(f$32.v,k$37),b$19=$G(f$32.v,($mod(k$37,$N(f$32.v))+1));
let p$22=$G(P$7.scr,a$25),q$14=$G(P$7.scr,b$19);
if((((($t9=p$22)!==undefined&&$t9!==false)&&(($t10=q$14)!==undefined&&$t10!==false))&&(((($t11=E.xray)!==undefined&&$t11!==false)||(($t12=$G(see$2,a$25))!==undefined&&$t12!==false))||(($t13=$G(see$2,b$19))!==undefined&&$t13!==false)))){let d$23=gizmo.segDist(x$32,y$25,((p$22.$[1]*sc)+ox$3),((p$22.$[2]*sc)+oy$2),((q$14.$[1]*sc)+ox$3),((q$14.$[2]*sc)+oy$2));
if((d$23<bd$1)){$t14=ops.ekey(a$25,b$19);$t15=d$23;best$1=$t14;bd$1=$t15;
}
}
}
}
}}
return best$1;
};
let beginElemSelect=function(lx$1,ly$1,ev$10){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14;
E.msg=undefined;
let o$89=selectedObj();
let hit$1=(($t1=(($t2=o$89)===undefined||$t2===false?$t2:!(($t3=o$89.hidden)!==undefined&&$t3!==false)))===undefined||$t1===false?$t1:pickElem(o$89,ev$10.x,ev$10.y));
if(!(($t4=hit$1)!==undefined&&$t4!==false)){let fid$9=more.pickable(...$X(hitAt(lx$1,ly$1)));
let oi$5=(($t5=(($t6=fid$9)===undefined||$t6===false?$t6:(fid$9>0)))===undefined||$t5===false?$t5:Math.floor(fid$9/render.FACE_MUL));
if(((($t7=oi$5)!==undefined&&$t7!==false)&&(oi$5!==E.sel))){clearSel();
selectObjs(new T([undefined,$G(E.model.objects,oi$5)]));
hit$1=pickElem(selectedObj(),ev$10.x,ev$10.y);
}
}
if(!(($t8=hit$1)!==undefined&&$t8!==false)){if((!(($t9=ev$10.shiftKey)!==undefined&&$t9!==false)&&!(($t10=ev$10.ctrlKey)!==undefined&&$t10!==false))){clearSel();
}
return beginBox(ev$10);
}
let set$8=(($t11=((E.smode==="vert")&&E.vsel))===undefined||$t11===false?E.esel:$t11);
if((($t12=ev$10.shiftKey)!==undefined&&$t12!==false)){$S_(set$8,hit$1,(!(($t13=$G(set$8,hit$1))!==undefined&&$t13!==false)||undefined));
syncSel();
return;
}
if(!(($t14=$G(set$8,hit$1))!==undefined&&$t14!==false)){if((E.smode==="vert")){E.vsel=$tab(new T(),[[hit$1,true]]);
}else{E.esel=$tab(new T(),[[hit$1,true]]);
}
syncSel();
}
if((E.tool==="select")){beginBox(ev$10);
E.box.keep=true;
}
};
let beginFaceSelect=function(lx$2,ly$2,ev$11){let $t1,$t2,$t3,$t4,$t5,$t6,$t7;
let fid$10=more.pickable(...$X(hitAt(lx$2,ly$2)));
E.msg=undefined;
if((!(($t1=fid$10)!==undefined&&$t1!==false)||(fid$10===0))){if((!(($t2=ev$11.shiftKey)!==undefined&&$t2!==false)&&!(($t3=ev$11.ctrlKey)!==undefined&&$t3!==false))){clearSel();
}
return beginBox(ev$11);
}
let oi$6=Math.floor(fid$10/render.FACE_MUL),fi$18=$mod(fid$10,render.FACE_MUL);
if((oi$6!==E.sel)){clearSel();
selectObjs(new T([undefined,$G(E.model.objects,oi$6)]));
}
if((($t4=ev$11.shiftKey)!==undefined&&$t4!==false)){$S_(E.fsel,fi$18,(!(($t5=$G(E.fsel,fi$18))!==undefined&&$t5!==false)||undefined));
}else if(!(($t6=$G(E.fsel,fi$18))!==undefined&&$t6!==false)){E.fsel=$tab(new T(),[[fi$18,true]]);
}
syncSel();
if((!(($t7=ev$11.shiftKey)!==undefined&&$t7!==false)&&(E.tool==="select"))){beginBox(ev$11);
E.box.keep=true;
}
};
let beginElemDrag=function(){let $t1,$t2,$t3,$t4;
let o$90=selectedObj();
let vs=(($t1=o$90)===undefined||$t1===false?$t1:selVerts(o$90));
if(!(($t2=vs)!==undefined&&$t2!==false)){return;
}
beginDrag("emove");
E.mirrorMap=undefined;
if((($t3=E.mirror)!==undefined&&$t3!==false)){let mm=new T();
{const $i166t=vs;for(const $i166 of $K($i166t)){let $i166v=$G($i166t,$i166);if($i166v===undefined)continue;let vi$7=$i166;let p$23=$G(o$90.verts,vi$7);
if((Math.abs(p$23.$[1])>1e-4)){{const $i167a=o$90.verts.$;if($i167a!==undefined)for(let $i167=1;;$i167++){let q$15=$i167a[$i167];if(q$15===undefined)break;let vj$2=$i167;if((((!(($t4=$G(vs,vj$2))!==undefined&&$t4!==false)&&(Math.abs((q$15.$[1]+p$23.$[1]))<1e-4))&&(Math.abs((q$15.$[2]-p$23.$[2]))<1e-4))&&(Math.abs((q$15.$[3]-p$23.$[3]))<1e-4))){$S_(mm,vj$2,true);
}
}}
}
}}
E.mirrorMap=mm;
}
};
let finishBox=function(ev$12){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22,$t23,$t24,$t25;
let b$20=E.box;
E.box=undefined;
let x0$4=Math.min(b$20.$[1],b$20.$[3]),y0$5=Math.min(b$20.$[2],b$20.$[4]),x1$11=Math.max(b$20.$[1],b$20.$[3]),y1$12=Math.max(b$20.$[2],b$20.$[4]);
if((((x1$11-x0$4)<4)&&((y1$12-y0$5)<4))){return;
}
let res$9=E.last;
let sc$1=res$9.scale,ox$4=E.view.x,oy$3=E.view.y;
let inside=function(p$24){let $t1,$t2,$t3,$t4,$t5;
return($t1=(($t2=(($t3=(($t4=(($t5=p$24)===undefined||$t5===false?$t5:(((p$24.$[1]*sc$1)+ox$4)>=x0$4)))===undefined||$t4===false?$t4:(((p$24.$[1]*sc$1)+ox$4)<=x1$11)))===undefined||$t3===false?$t3:(((p$24.$[2]*sc$1)+oy$3)>=y0$5)))===undefined||$t2===false?$t2:(((p$24.$[2]*sc$1)+oy$3)<=y1$12)),$r=undefined,$t1);
};
if((E.mode!=="edit")){let hit$2=new T(),list$21=new T();
for(let y$26=Math.max(0,Math.floor(((y0$5-oy$3))/sc$1)),y$26$e=Math.min((res$9.H-1),Math.floor(((y1$12-oy$3))/sc$1));y$26<=y$26$e;y$26++){for(let x$33=Math.max(0,Math.floor(((x0$4-ox$4))/sc$1)),x$33$e=Math.min((res$9.W-1),Math.floor(((x1$11-ox$4))/sc$1));x$33<=x$33$e;x$33++){let f$33=render.at(res$9,x$33,y$26);
if((f$33>0)){$S_(hit$2,Math.floor(f$33/render.FACE_MUL),true);
}
}
}
let now$3=new T();
if(((($t1=b$20.add)!==undefined&&$t1!==false)||(($t2=b$20.sub)!==undefined&&$t2!==false))){{const $i168a=selObjs().$;if($i168a!==undefined)for(let $i168=1;;$i168++){let o$91=$i168a[$i168];if(o$91===undefined)break;let _$122=$i168;$S_(now$3,o$91,true);
}}
}
{const $i169a=E.model.objects.$;if($i169a!==undefined)for(let $i169=1;;$i169++){let o$92=$i169a[$i169];if(o$92===undefined)break;let oi$7=$i169;if(((($t3=$G(hit$2,oi$7))!==undefined&&$t3!==false)&&!(($t4=o$92.locked)!==undefined&&$t4!==false))){$S_(now$3,o$92,(!(($t5=b$20.sub)!==undefined&&$t5!==false)||undefined));
}
if((($t6=$G(now$3,o$92))!==undefined&&$t6!==false)){$P(list$21,o$92);
}
}}
return selectObjs(list$21);
}
let o$93=selectedObj();
let P$8=(($t7=o$93)===undefined||$t7===false?$t7:$G(res$9.proj,E.sel));
if(!(($t8=P$8)!==undefined&&$t8!==false)){return;
}
if((!(($t9=b$20.add)!==undefined&&$t9!==false)&&!(($t10=b$20.sub)!==undefined&&$t10!==false))){clearSel();
}
let value=(!(($t11=b$20.sub)!==undefined&&$t11!==false)||undefined);
let see$3=seenVerts(E.sel);
if((E.smode==="vert")){{const $i170t=P$8.scr;for(const $i170 of $K($i170t)){let p$25=$G($i170t,$i170);if(p$25===undefined)continue;let v$19=$i170;if((((($t12=E.xray)!==undefined&&$t12!==false)||(($t13=$G(see$3,v$19))!==undefined&&$t13!==false))&&(($t14=inside(p$25))!==undefined&&$t14!==false))){$S_(E.vsel,v$19,value);
}
}}
}else{{const $i171a=o$93.faces.$;if($i171a!==undefined)for(let $i171=1;;$i171++){let f$34=$i171a[$i171];if(f$34===undefined)break;let fi$19=$i171;if((((($t15=E.xray)!==undefined&&$t15!==false)||(($t16=$G(P$8.front,fi$19))!==undefined&&$t16!==false))||(($t17=o$93.doubleSided)!==undefined&&$t17!==false))){let n$16=$N(f$34.v),cx$4=0,cy$5=0,ok$18=true;
for(let k$38=1,k$38$e=n$16;k$38<=k$38$e;k$38++){let p$26=$G(P$8.scr,$G(f$34.v,k$38)),q$16=$G(P$8.scr,$G(f$34.v,($mod(k$38,n$16)+1)));
if(!(($t18=p$26)!==undefined&&$t18!==false)){ok$18=false;
break;
}
$t19=(cx$4+(p$26.$[1]/n$16));$t20=(cy$5+(p$26.$[2]/n$16));cx$4=$t19;cy$5=$t20;
if((((E.smode==="edge")&&(($t21=inside(p$26))!==undefined&&$t21!==false))&&(($t22=inside(q$16))!==undefined&&$t22!==false))){$S_(E.esel,ops.ekey($G(f$34.v,k$38),$G(f$34.v,($mod(k$38,n$16)+1))),value);
}
}
if((((E.smode==="face")&&(($t23=ok$18)!==undefined&&$t23!==false))&&(($t24=inside(new T([undefined,cx$4,cy$5])))!==undefined&&$t24!==false))){if(((($t25=E.xray)!==undefined&&$t25!==false)||(render.at(res$9,Math.floor(cx$4),Math.floor(cy$5))===((E.sel*render.FACE_MUL)+fi$19)))){$S_(E.fsel,fi$19,value);
}
}
}
}}
}
syncSel();
};
let loopSelect=function(x$34,y$27,add$1){let $t1,$t2,$t3,$t4;
let o$94=selectedObj();
if(((E.mode!=="edit")||!(($t1=o$94)!==undefined&&$t1!==false))){return;
}
let keep$2=E.smode;
E.smode="edge";
let key$8=pickElem(o$94,x$34,y$27);
E.smode=keep$2;
if(!(($t2=key$8)!==undefined&&$t2!==false)){return;
}
if(!(($t3=add$1)!==undefined&&$t3!==false)){clearSel();
}
if((keep$2==="face")){let fid$11=hitAt((x$34-E.view.x),(y$27-E.view.y));
let ent=$G(ops.edgeFaces(o$94),key$8);
let e$6=ent.$[1];
{const $i172a=ent.$;if($i172a!==undefined)for(let $i172=1;;$i172++){let c$17=$i172a[$i172];if(c$17===undefined)break;let _$123=$i172;if(((($t4=fid$11)!==undefined&&$t4!==false)&&($mod(fid$11,render.FACE_MUL)===c$17.$[1]))){e$6=c$17;
}
}}
{const $i173t=ops.faceLoop(o$94,e$6.$[1],e$6.$[2]);for(const $i173 of $K($i173t)){let $i173v=$G($i173t,$i173);if($i173v===undefined)continue;let fi$20=$i173;$S_(E.fsel,fi$20,true);
}}
syncSel("face");
}else{{const $i174t=ops.edgeLoop(o$94,key$8);for(const $i174 of $K($i174t)){let $i174v=$G($i174t,$i174);if($i174v===undefined)continue;let k$39=$i174;$S_(E.esel,k$39,true);
}}
syncSel("edge");
}
};
let placeCursor=function(lx$3,ly$3){let $t1,$t2,$t3,$t4,$t5;
let res$10=E.last;
let ox$5=($t1=[...$X(render.ray(res$10.S,(lx$3/res$10.scale),(ly$3/res$10.scale)))])[0],oy$4=$t1[1],oz$1=$t1[2],dx$2=$t1[3],dy$2=$t1[4],dz$1=$t1[5];
let hit$3=pick.raycast((($t2=E.shown)===undefined||$t2===false?E.model:$t2),ox$5,oy$4,oz$1,dx$2,dy$2,dz$1);
let p$27=(($t3=hit$3)===undefined||$t3===false?$t3:new T([undefined,hit$3.x,hit$3.y,hit$3.z]));
if(((!(($t4=p$27)!==undefined&&$t4!==false)&&(Math.abs(dy$2)>1e-6))&&(((-oy$4)/dy$2)>0))){let t$9=((-oy$4)/dy$2);
p$27=new T([undefined,(ox$5+(dx$2*t$9)),0,(oz$1+(dz$1*t$9))]);
}
if(!(($t5=p$27)!==undefined&&$t5!==false)){return;
}
for(let k$40=1,k$40$e=3;k$40<=k$40$e;k$40++){if((E.grid>0)){$S_(p$27,k$40,(Math.floor((($G(p$27,k$40)/E.grid)+0.5))*E.grid));
}
if(($G(p$27,k$40)===0)){$S_(p$27,k$40,0.0);
}
}
E.cursor=p$27;
E.msg=$L.string.format("X %.3f  Y %.3f  Z %.3f",p$27.$[1],p$27.$[2],p$27.$[3]);
};
more.keys=$set(new T(),{W:new T([undefined,0,0,1]),S:new T([undefined,0,0,(-1)]),A:new T([undefined,(-1),0,0]),D:new T([undefined,1,0,0]),E:new T([undefined,0,1,0]),Q:new T([undefined,0,(-1),0]),Up:new T([undefined,0,0,1]),Down:new T([undefined,0,0,(-1)]),Left:new T([undefined,(-1),0,0]),Right:new T([undefined,1,0,0])});
more.flyLook=function(dyaw,dpitch){let $t1,$t2,$t3;
let cam$2=E.cam;
let a$26=render.setup(cam$2,10,10);
cam$2.yaw=(cam$2.yaw-dyaw);
cam$2.pitch=Math.max($L.math.rad((-89)),Math.min($L.math.rad(89),(cam$2.pitch+dpitch)));
let b$21=render.setup(cam$2,10,10);
$t1=((cam$2.tx+a$26.ex)-b$21.ex);$t2=((cam$2.ty+a$26.ey)-b$21.ey);$t3=((cam$2.tz+a$26.ez)-b$21.ez);cam$2.tx=$t1;cam$2.ty=$t2;cam$2.tz=$t3;
repaint();
};
more.stopFly=function(){let $t1,$t2,$t3;
if(!(($t1=E.fly)!==undefined&&$t1!==false)){return;
}
E.fly.timer.stop();
$t2=undefined;$t3=undefined;E.fly=$t2;E.msg=$t3;
repaint();
};
more.startFly=function(){let $t1,$t2,$t3,$t4,$t5,$t6,$t7;
if((($t1=E.fly)!==undefined&&$t1!==false)){return($t2=more.stopFly(),$r=undefined,$t2);
}
$t3=undefined;$t4=undefined;$t5=undefined;E.menu=$t3;E.drag=$t4;E.modal=$t5;
E.cam.ortho=false;
let f$35=$set(new T(),{keys:new T(),speed:2,x:(($t6=E.hover)===undefined||$t6===false?$t6:E.hover.$[1]),y:(($t7=E.hover)===undefined||$t7===false?$t7:E.hover.$[2])});
E.fly=f$35;
E.msg=tr("Fly: WASD moves, Q / E down and up, wheel speed, click or Esc stops");
f$35.timer=$L.Timer($set(new T(),{interval:(1/60),ontick:function(){let $t1,$t2;
if((!(($t1=E)!==undefined&&$t1!==false)||(E.fly!==f$35))){f$35.timer.stop();
return;
}
let m$19=new T([undefined,0,0,0]),now$4=$L.os.clock();
{const $i175t=f$35.keys;for(const $i175 of $K($i175t)){let t$10=$G($i175t,$i175);if(t$10===undefined)continue;let k$41=$i175;if((!(($t2=f$35.ups)!==undefined&&$t2!==false)&&((now$4-t$10)>0.6))){$S_(f$35.keys,k$41,undefined);
}else{for(let i$24=1,i$24$e=3;i$24<=i$24$e;i$24++){$S_(m$19,i$24,($G(m$19,i$24)+$G($G(more.keys,k$41),i$24)));
}
}
}}
if((((m$19.$[1]===0)&&(m$19.$[2]===0))&&(m$19.$[3]===0))){return;
}
let S$4=render.setup(E.cam,10,10),cam$3=E.cam,step$1=(f$35.speed/60);
cam$3.tx=(cam$3.tx+((((S$4.rx*m$19.$[1])+(S$4.fx*m$19.$[3])))*step$1));
cam$3.ty=(cam$3.ty+(((m$19.$[2]+(S$4.fy*m$19.$[3])))*step$1));
cam$3.tz=(cam$3.tz+((((S$4.rz*m$19.$[1])+(S$4.fz*m$19.$[3])))*step$1));
repaint();
}}));
f$35.timer.start();
repaint();
$r=undefined;};
more.onKeyUp=function(ev$13){let $t1,$t2,$t3;
if((!(($t1=E)!==undefined&&$t1!==false)||!(($t2=E.fly)!==undefined&&$t2!==false))){{$r=undefined;return;}
}
E.fly.ups=true;
let k$42=keyName(ev$13);
if((($t3=k$42)!==undefined&&$t3!==false)){$S_(E.fly.keys,k$42,undefined);
}
$r=undefined;};
more.onMagnify=function(ev$14){let $t1,$t2,$t3;
if((!(($t1=E)!==undefined&&$t1!==false)||!(($t2=E.view)!==undefined&&$t2!==false))){{$r=undefined;return;}
}
E.cam.dist=Math.max(0.1,Math.min(60,(E.cam.dist/Math.max(0.2,(1+((($t3=ev$14.magnification)===undefined||$t3===false?0:$t3)))))));
repaint();
$r=undefined;};
let onMouseDown=function(ev$15){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22,$t23,$t24,$t25,$t26,$t27,$t28,$t29,$t30,$t31,$t32,$t33,$t34,$t35,$t36,$t37,$t38,$t39,$t40,$t41,$t42,$t43,$t44,$t45,$t46,$t47;
if((!(($t1=spriteAlive(E.sprite))!==undefined&&$t1!==false)||!(($t2=E.view)!==undefined&&$t2!==false))){{$r=undefined;return;}
}
$t3=ev$15.x;$t4=ev$15.y;E.mx=$t3;E.my=$t4;
E.hover=new T([undefined,ev$15.x,ev$15.y]);
E.moved=false;
$t5=undefined;$t6=undefined;E.drag=$t5;E.grab=$t6;
$t7=ev$15.button;$t8=ev$15.x;$t9=ev$15.y;E.downButton=$t7;E.downX=$t8;E.downY=$t9;
if((($t10=E.panel)!==undefined&&$t10!==false)){return($t11=panelClick(ev$15.x,ev$15.y),$r=undefined,$t11);
}
if((($t12=E.fly)!==undefined&&$t12!==false)){return($t13=more.stopFly(),$r=undefined,$t13);
}
if((($t14=E.modal)!==undefined&&$t14!==false)){if((ev$15.button===$L.MouseButton.LEFT)){updateModal();
confirmModal();
}else if((ev$15.button===$L.MouseButton.RIGHT)){cancelModal();
}
{$r=undefined;return;}
}
if((($t15=E.menu)!==undefined&&$t15!==false)){let item$5=menuItemAt(ev$15.x,ev$15.y);
E.menu=undefined;
if(((($t16=item$5)!==undefined&&$t16!==false)&&(($t17=item$5.action)!==undefined&&$t17!==false))){later(item$5.action);
}
repaint();
{$r=undefined;return;}
}
if((($t18=timeline.overTimeline())!==undefined&&$t18!==false)){timeline.down(ev$15);
repaint();
{$r=undefined;return;}
}
if((($t19=colors.over(ev$15.x,ev$15.y))!==undefined&&$t19!==false)){return colors.down(ev$15);
}
if((($t20=more.objlist.over(ev$15.x,ev$15.y))!==undefined&&$t20!==false)){more.objlist.down(ev$15);
repaint();
{$r=undefined;return;}
}
if((($t21=more.uvedit.over(ev$15.x,ev$15.y))!==undefined&&$t21!==false)){more.uvedit.down(ev$15);
repaint();
{$r=undefined;return;}
}
if(!(($t22=inView(ev$15.x,ev$15.y))!==undefined&&$t22!==false)){{const $i176a=(($t23=E.flagRects)===undefined||$t23===false?new T():$t23).$;if($i176a!==undefined)for(let $i176=1;;$i176++){let r$10=$i176a[$i176];if(r$10===undefined)break;let _$124=$i176;if((($t24=inRect(ev$15.x,ev$15.y,r$10))!==undefined&&$t24!==false)){setLang(r$10.id);
{$r=undefined;return;}
}
}}
{const $i177a=(($t25=E.toolbar)===undefined||$t25===false?new T():$t25).$;if($i177a!==undefined)for(let $i177=1;;$i177++){let it$7=$i177a[$i177];if(it$7===undefined)break;let _$125=$i177;if((($t26=inRect(ev$15.x,ev$15.y,it$7))!==undefined&&$t26!==false)){if((($t27=it$7.menu)!==undefined&&$t27!==false)){openMenu(it$7,E.view.y);
}else if((($t28=it$7.action)!==undefined&&$t28!==false)){later(it$7.action);
}
break;
}
}}
repaint();
{$r=undefined;return;}
}
{const $i178a=(($t29=E.toolRects)===undefined||$t29===false?new T():$t29).$;if($i178a!==undefined)for(let $i178=1;;$i178++){let r$11=$i178a[$i178];if(r$11===undefined)break;let _$126=$i178;if((($t30=inRect(ev$15.x,ev$15.y,r$11))!==undefined&&$t30!==false)){if((($t31=r$11.op)!==undefined&&$t31!==false)){later(function(){let $t1,$t2;
r$11.op();
if(((($t1=E.modal)!==undefined&&$t1!==false)&&(($t2=E.modal.x)!==undefined&&$t2!==false))){E.modal.arm=true;
}
$r=undefined;});
}else{setTool(r$11.id);
}
{$r=undefined;return;}
}
}}
if(((($t32=E.cube)!==undefined&&$t32!==false)&&(ev$15.button===$L.MouseButton.LEFT))){let c$18=E.cube;
let f$36=viewcube.hit(c$18.lay,ev$15.x,ev$15.y);
if((($t33=f$36)!==undefined&&$t33!==false)){turnCamera(f$36.face.yaw,f$36.face.pitch);
E.msg=tr("View: %s",tr(f$36.face.label));
{$r=undefined;return;}
}else if(((Math.pow(((ev$15.x-c$18.cx)),2)+Math.pow(((ev$15.y-c$18.cy)),2))<=(c$18.r*c$18.r))){turnCamera($L.math.rad(35),$L.math.rad(28));
E.msg=tr("View: diagonal");
{$r=undefined;return;}
}
}
let lx$4=(ev$15.x-E.view.x),ly$4=(ev$15.y-E.view.y);
if(((((ev$15.button===$L.MouseButton.LEFT)&&(toolMode()!=="paint"))&&(($t34=E.gizmo)!==undefined&&$t34!==false))&&!(($t35=ev$15.altKey)!==undefined&&$t35!==false))){let h$14=gizmo.hit(E.gizmo,ev$15.x,ev$15.y);
if((($t36=h$14)!==undefined&&$t36!==false)){let hi;
{const $i179a=E.gizmo.handles.$;if($i179a!==undefined)for(let $i179=1;;$i179++){let hh=$i179a[$i179];if(hh===undefined)break;let k$43=$i179;if((hh===h$14)){hi=k$43;
}
}}
let _$127;
$t38=($t37=[...$X(grabbed())])[0];$t39=$t37[1];$t40=$t37[2];E.gverts=$t38;_$127=$t39;E.grab=$t40;
E.gdrag=gizmo.begin(E.gizmo,h$14,E.gverts,E.gizmoSet,E.gzView,ev$15.x,ev$15.y);
E.gdrag.hi=hi;
E.gdrag.kind=E.gizmo.kind;
E.drag="gizmo";
repaint();
{$r=undefined;return;}
}
}
if(((ev$15.button===$L.MouseButton.RIGHT)||(ev$15.button===$L.MouseButton.MIDDLE))){E.drag=(($t41=((($t42=ev$15.shiftKey)!==undefined&&$t42!==false)?"pan":(($t43=ev$15.ctrlKey)===undefined||$t43===false?$t43:"zoom")))===undefined||$t41===false?"orbit":$t41);
{$r=undefined;return;}
}
if((ev$15.button!==$L.MouseButton.LEFT)){{$r=undefined;return;}
}
let tm$1=toolMode();
if((($t44=ev$15.altKey)!==undefined&&$t44!==false)){E.drag=((($t45=ev$15.shiftKey)!==undefined&&$t45!==false)?"pan":"orbit");
}else if((tm$1==="paint")){E.drag="paint";
E.lastPaint=new T();
paintAt(lx$4,ly$4,true);
}else if((tm$1==="cursor")){placeCursor(lx$4,ly$4);
}else if((E.mode==="edit")){if((E.smode==="face")){beginFaceSelect(lx$4,ly$4,ev$15);
}else{beginElemSelect(lx$4,ly$4,ev$15);
}
if((((E.tool==="move")&&!(($t46=E.drag)!==undefined&&$t46!==false))&&!(($t47=ev$15.shiftKey)!==undefined&&$t47!==false))){beginElemDrag();
}
}else{beginObjectSelect(lx$4,ly$4,ev$15);
if(((E.tool!=="move")&&(E.drag==="move"))){E.drag=undefined;
}
}
repaint();
$r=undefined;};
let onMouseMove=function(ev$16){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22,$t23,$t24,$t25,$t26,$t27,$t28,$t29,$t30,$t31,$t32,$t33,$t34,$t35,$t36,$t37,$t38,$t39,$t40,$t41,$t42,$t43,$t44,$t45,$t46,$t47,$t48,$t49,$t50,$t51,$t52,$t53,$t54,$t55,$t56,$t57,$t58,$t59,$t60,$t61,$t62;
if((!(($t1=spriteAlive(E.sprite))!==undefined&&$t1!==false)||!(($t2=E.view)!==undefined&&$t2!==false))){{$r=undefined;return;}
}
E.hover=new T([undefined,ev$16.x,ev$16.y]);
if((($t3=E.modal)!==undefined&&$t3!==false)){let m$20=E.modal;
if((($t4=m$20.arm)!==undefined&&$t4!==false)){if(((($t5=inView(ev$16.x,ev$16.y))!==undefined&&$t5!==false)&&(ev$16.x>((E.view.x+SHELF)+4)))){m$20.arm=undefined;
$t6=ev$16.x;$t7=ev$16.y;m$20.x=$t6;m$20.y=$t7;
}
{$r=undefined;return;}
}
updateModal();
repaint();
{$r=undefined;return;}
}
if((E.drag==="box")){$t8=ev$16.x;$t9=ev$16.y;$S_(E.box,3,$t8);$S_(E.box,4,$t9);
E.moved=true;
more.redraw();
{$r=undefined;return;}
}
if((($t10=E.fly)!==undefined&&$t10!==false)){let f$37=E.fly;
if((($t11=f$37.x)!==undefined&&$t11!==false)){more.flyLook((((ev$16.x-f$37.x))*0.006),(((ev$16.y-f$37.y))*0.006));
}
$t12=ev$16.x;$t13=ev$16.y;f$37.x=$t12;f$37.y=$t13;
{$r=undefined;return;}
}
if((E.drag==="uv")){more.uvedit.move(ev$16);
repaint();
{$r=undefined;return;}
}
if((E.drag==="tl")){return timeline.move(ev$16);
}
if((E.drag==="color")){return colors.move(ev$16);
}
if((E.drag==="gizmo")){if(((($t14=E.gverts)!==undefined&&$t14!==false)&&(($t15=E.gdrag)!==undefined&&$t15!==false))){E.msg=gizmo.update(E.gdrag,E.gverts,ev$16.x,ev$16.y,E.grid);
let half$1=selectedObj();
if((((($t16=E.gizmoSet)!==undefined&&$t16!==false)&&(($t17=half$1)!==undefined&&$t17!==false))&&(($t18=half$1.mirror)!==undefined&&$t18!==false))){{const $i180t=E.gizmoSet;for(const $i180 of $K($i180t)){let $i180v=$G($i180t,$i180);if($i180v===undefined)continue;let vi$8=$i180;if((Math.abs($G(E.gdrag.orig,vi$8).$[1])<=1e-4)){$S_($G(E.gverts,vi$8),1,0);
}
}}
}
if((($t19=E.grab)!==undefined&&$t19!==false)){poseFrom(E.gdrag.kind,E.grab,E.gverts);
}
E.moved=true;
}
repaint();
{$r=undefined;return;}
}
if(!(($t20=E.drag)!==undefined&&$t20!==false)){E.hotHandle=undefined;
if(((toolMode()!=="paint")&&(($t21=E.gizmo)!==undefined&&$t21!==false))){let h$15=gizmo.hit(E.gizmo,ev$16.x,ev$16.y);
{const $i181a=E.gizmo.handles.$;if($i181a!==undefined)for(let $i181=1;;$i181++){let hh$1=$i181a[$i181];if(hh$1===undefined)break;let k$44=$i181;if((hh$1===h$15)){E.hotHandle=k$44;
}
}}
}
E.hoverObj=undefined;
if(((($t22=inView(ev$16.x,ev$16.y))!==undefined&&$t22!==false)&&!(($t23=E.hotHandle)!==undefined&&$t23!==false))){let fid$12=more.pickable(...$X(hitAt((ev$16.x-E.view.x),(ev$16.y-E.view.y))));
if(((($t24=fid$12)!==undefined&&$t24!==false)&&(fid$12>0))){E.hoverObj=Math.floor(fid$12/render.FACE_MUL);
}
}
let sig=new T([undefined,$L.tostring(E.hotHandle),$L.tostring(E.hoverObj)]);
{const $i182a=new T([undefined,(($t25=E.toolbar)===undefined||$t25===false?new T():$t25),(($t26=E.toolRects)===undefined||$t26===false?new T():$t26),(($t27=E.flagRects)===undefined||$t27===false?new T():$t27),(($t28=E.tlButtons)===undefined||$t28===false?new T():$t28),(($t29=E.colorAreas)===undefined||$t29===false?new T():$t29),(($t30=E.listAreas)===undefined||$t30===false?new T():$t30),(($t31=E.uvBtns)===undefined||$t31===false?new T():$t31),(($t32=(($t33=E.panel)===undefined||$t33===false?$t33:E.panel.rects))===undefined||$t32===false?new T():$t32)]).$;if($i182a!==undefined)for(let $i182=1;;$i182++){let list$22=$i182a[$i182];if(list$22===undefined)break;let _$128=$i182;{const $i183a=list$22.$;if($i183a!==undefined)for(let $i183=1;;$i183++){let r$12=$i183a[$i183];if(r$12===undefined)break;let k$45=$i183;if((($t34=inRect(ev$16.x,ev$16.y,r$12))!==undefined&&$t34!==false)){$P(sig,k$45);
}
}}
$P(sig,"/");
}}
if((($t35=E.menu)!==undefined&&$t35!==false)){$P(sig,$L.tostring(menuItemAt(ev$16.x,ev$16.y)));
}
let face=(($t36=E.cube)===undefined||$t36===false?$t36:viewcube.hit(E.cube.lay,ev$16.x,ev$16.y));
$P(sig,(($t37=(($t38=face)===undefined||$t38===false?$t38:face.i))===undefined||$t37===false?"-":$t37));
if((toolMode()==="paint")){let s$14=(($t39=(($t40=E.last)===undefined||$t40===false?$t40:E.last.scale))===undefined||$t39===false?E.scale:$t39);
$P(sig,($str(Math.floor(((ev$16.x-E.view.x))/s$14))+(","+$str(Math.floor(((ev$16.y-E.view.y))/s$14)))));
}
sig=$L.table.concat(sig," ");
if((sig!==E.hoverSig)){E.hoverSig=sig;
more.redraw();
}
{$r=undefined;return;}
}
let dx$3=(ev$16.x-((($t41=E.mx)===undefined||$t41===false?ev$16.x:$t41))),dy$3=(ev$16.y-((($t42=E.my)===undefined||$t42===false?ev$16.y:$t42)));
$t43=ev$16.x;$t44=ev$16.y;E.mx=$t43;E.my=$t44;
if(((dx$3===0)&&(dy$3===0))){{$r=undefined;return;}
}
E.moved=true;
let cam$4=E.cam;
if((E.drag==="orbit")){cam$4.yaw=(cam$4.yaw-(dx$3*0.012));
cam$4.pitch=Math.max($L.math.rad((-89)),Math.min($L.math.rad(89),(cam$4.pitch+(dy$3*0.012))));
}else if((E.drag==="pan")){let S$5=E.last.S;
let k$46=(render.worldPerPixel(S$5,cam$4.dist)/E.last.scale);
cam$4.tx=((cam$4.tx-((S$5.rx*dx$3)*k$46))+((S$5.ux*dy$3)*k$46));
cam$4.ty=(cam$4.ty+((S$5.uy*dy$3)*k$46));
cam$4.tz=((cam$4.tz-((S$5.rz*dx$3)*k$46))+((S$5.uz*dy$3)*k$46));
}else if((E.drag==="zoom")){cam$4.dist=Math.max(0.1,Math.min(60,(cam$4.dist*(Math.pow(1.01,dy$3)))));
}else if((E.drag==="paint")){paintAt((ev$16.x-E.view.x),(ev$16.y-E.view.y),false);
}else if(((E.drag==="move")||(E.drag==="emove"))){let o$95=selectedObj();
if(!(($t45=o$95)!==undefined&&$t45!==false)){{$r=undefined;return;}
}
let S$6=E.last.S;
let k$47=(render.worldPerPixel(S$6,E.moveDepth)/E.last.scale);
let a$27=E.moveAcc;
$S_(a$27,1,(a$27.$[1]+((((S$6.rx*dx$3)-(S$6.ux*dy$3)))*k$47)));
$S_(a$27,2,(a$27.$[2]+((((-S$6.uy)*dy$3))*k$47)));
$S_(a$27,3,(a$27.$[3]+((((S$6.rz*dx$3)-(S$6.uz*dy$3)))*k$47)));
if((($t46=ev$16.ctrlKey)!==undefined&&$t46!==false)){$S_(a$27,2,0);
}
let step$2=E.grid;
let snap=function(v$20){return ((step$2>0)?((Math.floor(((v$20/step$2)+0.5))*step$2)):v$20);
};
let sx$2=snap(a$27.$[1]),sy$2=snap(a$27.$[2]),sz=snap(a$27.$[3]);
let only=(($t47=((E.drag==="emove")&&E.moveVerts))===undefined||$t47===false?undefined:$t47);
let mm$1=(($t48=((E.drag==="emove")&&E.mirrorMap))===undefined||$t48===false?undefined:$t48);
{const $i184a=E.moveAll.$;if($i184a!==undefined)for(let $i184=1;;$i184++){let p$28=$i184a[$i184];if(p$28===undefined)break;let i$25=$i184;let q$17=$G(E.moveOrig,i$25);
if((!(($t49=only)!==undefined&&$t49!==false)||(($t50=$G(only,i$25))!==undefined&&$t50!==false))){let mx$15=(((((($t51=E.mirror)!==undefined&&$t51!==false)||(($t52=o$95.mirror)!==undefined&&$t52!==false))&&(($t53=only)!==undefined&&$t53!==false))&&(Math.abs(q$17.$[1])<=1e-4))?0:sx$2);
$t54=(q$17.$[1]+mx$15);$t55=(q$17.$[2]+sy$2);$t56=(q$17.$[3]+sz);$S_(p$28,1,$t54);$S_(p$28,2,$t55);$S_(p$28,3,$t56);
}else if(((($t57=mm$1)!==undefined&&$t57!==false)&&(($t58=$G(mm$1,i$25))!==undefined&&$t58!==false))){$t59=(q$17.$[1]-sx$2);$t60=(q$17.$[2]+sy$2);$t61=(q$17.$[3]+sz);$S_(p$28,1,$t59);$S_(p$28,2,$t60);$S_(p$28,3,$t61);
}
}}
if((($t62=E.grab)!==undefined&&$t62!==false)){poseFrom("move",E.grab,E.moveAll);
}
}
repaint();
$r=undefined;};
let onMouseUp=function(ev$17){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21;
if((($t1=E.modal)!==undefined&&$t1!==false)){{$r=undefined;return;}
}
if((E.drag==="uv")){E.drag=undefined;
more.uvedit.up();
repaint();
{$r=undefined;return;}
}
if((E.drag==="tl")){E.drag=undefined;
timeline.up();
repaint();
{$r=undefined;return;}
}
let still=((Math.abs((ev$17.x-((($t2=E.downX)===undefined||$t2===false?ev$17.x:$t2))))+Math.abs((ev$17.y-((($t3=E.downY)===undefined||$t3===false?ev$17.y:$t3)))))<3);
if((E.drag==="box")){E.drag=undefined;
if(((($t4=E.collapse)!==undefined&&$t4!==false)&&(($t5=still)!==undefined&&$t5!==false))){selectObjs(new T([undefined,E.collapse]));
}
E.collapse=undefined;
finishBox(ev$17);
repaint();
{$r=undefined;return;}
}
if((((E.drag==="move")&&(($t6=E.collapse)!==undefined&&$t6!==false))&&(($t7=still)!==undefined&&$t7!==false))){selectObjs(new T([undefined,E.collapse]));
}
E.collapse=undefined;
if((((E.drag==="orbit")&&(E.downButton===$L.MouseButton.LEFT))&&(($t8=still)!==undefined&&$t8!==false))){E.drag=undefined;
loopSelect(ev$17.x,ev$17.y,ev$17.shiftKey);
repaint();
{$r=undefined;return;}
}
if((((E.drag==="pan")&&(E.downButton===$L.MouseButton.RIGHT))&&(($t9=still)!==undefined&&$t9!==false))){E.drag=undefined;
placeCursor((ev$17.x-E.view.x),(ev$17.y-E.view.y));
repaint();
{$r=undefined;return;}
}
if((((E.drag==="orbit")&&(E.downButton===$L.MouseButton.RIGHT))&&((Math.abs((ev$17.x-E.downX))+Math.abs((ev$17.y-E.downY)))<3))){E.drag=undefined;
openMenuAtMouse((($t10=(($t11=selectedObj())===undefined||$t11===false?$t11:menuModel()))===undefined||$t10===false?menuAdd():$t10));
{$r=undefined;return;}
}
if((((($t12=E.grab)!==undefined&&$t12!==false)&&(($t13=E.moved)!==undefined&&$t13!==false))&&((E.drag==="gizmo")||(E.drag==="move")))){let kind$5=((E.drag==="move")?"move":E.gdrag.kind);
timeline.commit(tr("3D: pose"));
if((kind$5==="scale")){E.msg=undefined;
}
E.drag=((E.drag==="gizmo")?"gizmo":undefined);
}else if((((E.drag==="gizmo")&&(($t14=E.moved)!==undefined&&$t14!==false))&&(($t15=E.gdrag)!==undefined&&$t15!==false))){let kind$6=E.gdrag.kind;
let o$96=selectedObj();
let note$2="";
if(((((kind$6==="scale")&&(($t16=o$96)!==undefined&&$t16!==false))&&($N(anim.withKids(E.model,selObjs()))===1))&&(($t17=refitUV(o$96))!==undefined&&$t17!==false))){note$2=tr(" (unwrapped for the new size)");
}
saveModel(tr((($t18=$G(($set(new T(),{move:"3D: move",scale:"3D: scale",rotate:"3D: rotate"})),kind$6))===undefined||$t18===false?"3D: edit":$t18)));
E.msg=($str(((($t19=E.msg)===undefined||$t19===false?"":$t19)))+$str(note$2));
}
if((E.drag==="gizmo")){E.gdrag=undefined;
}
if(((E.drag==="move")&&(($t20=E.moved)!==undefined&&$t20!==false))){saveModel(tr("3D: move"));
}
if(((E.drag==="emove")&&(($t21=E.moved)!==undefined&&$t21!==false))){saveModel(tr("3D: move faces"));
}
E.drag=undefined;
E.lastPaint=new T();
repaint();
$r=undefined;};
let onWheel=function(ev$18){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18;
let d$24=(($t1=ev$18.deltaY)===undefined||$t1===false?0:$t1);
if(((($t2=E.modal)!==undefined&&$t2!==false)&&(E.modal.kind==="loopcut"))){E.modal.count=Math.max(1,Math.min(9,(E.modal.count+(((d$24<0)?1:(-1))))));
updateLoopCut(E.modal);
repaint();
{$r=undefined;return;}
}
if((($t3=timeline.overTimeline())!==undefined&&$t3!==false)){return($t4=timeline.wheel(ev$18),$r=undefined,$t4);
}
if((($t5=colors.over(ev$18.x,ev$18.y))!==undefined&&$t5!==false)){return($t6=colors.wheel(ev$18),$r=undefined,$t6);
}
if((($t7=more.objlist.over(ev$18.x,ev$18.y))!==undefined&&$t7!==false)){more.objlist.wheel(ev$18);
return($t8=repaint(),$r=undefined,$t8);
}
if((($t9=more.uvedit.over(ev$18.x,ev$18.y))!==undefined&&$t9!==false)){more.uvedit.wheel(ev$18);
return($t10=repaint(),$r=undefined,$t10);
}
if((($t11=E.fly)!==undefined&&$t11!==false)){E.fly.speed=Math.max(0.2,Math.min(20,(E.fly.speed*(((d$24<0)?1.2:(1/1.2))))));
E.msg=tr("Speed %.1f",E.fly.speed);
return($t12=repaint(),$r=undefined,$t12);
}
if(((($t13=prefs.touchpad)!==undefined&&$t13!==false)&&!(($t14=ev$18.ctrlKey)!==undefined&&$t14!==false))){let cam$5=E.cam,dx$4=(($t15=ev$18.deltaX)===undefined||$t15===false?0:$t15);
if(((($t16=ev$18.shiftKey)!==undefined&&$t16!==false)&&(($t17=E.last)!==undefined&&$t17!==false))){let S$7=E.last.S,k$48=((render.worldPerPixel(E.last.S,cam$5.dist)/E.last.scale)*20);
cam$5.tx=((cam$5.tx+((S$7.rx*dx$4)*k$48))-((S$7.ux*d$24)*k$48));
cam$5.ty=(cam$5.ty-((S$7.uy*d$24)*k$48));
cam$5.tz=((cam$5.tz+((S$7.rz*dx$4)*k$48))-((S$7.uz*d$24)*k$48));
}else{cam$5.yaw=(cam$5.yaw+(dx$4*0.12));
cam$5.pitch=Math.max($L.math.rad((-89)),Math.min($L.math.rad(89),(cam$5.pitch+(d$24*0.12))));
}
return($t18=repaint(),$r=undefined,$t18);
}
E.cam.dist=Math.max(0.1,Math.min(60,(E.cam.dist*(Math.pow(1.12,d$24)))));
repaint();
$r=undefined;};
let lookFrom=function(label$6){{const $i185a=viewcube.FACES.$;if($i185a!==undefined)for(let $i185=1;;$i185++){let f$38=$i185a[$i185];if(f$38===undefined)break;let _$129=$i185;if((f$38.label===label$6)){turnCamera(f$38.yaw,f$38.pitch);
E.msg=tr("View: %s",tr(label$6));
}
}}
};
RUN.move=function(){transform("move");
$r=undefined;};
RUN.rotate=function(){transform("rotate");
};
RUN.scale=function(){transform("scale");
$r=undefined;};
RUN.paint=function(){setTool("paint");
$r=undefined;};
RUN.mode=toggleMode;
RUN.nextfile=function(){goFile(1);
};
RUN.prevfile=function(){goFile((-1));
};
RUN.extrude=doExtrude;
RUN.loopcut=startLoopCut;
RUN.delete=function(){let $t1;
if((($t1=timeline.overTimeline())!==undefined&&$t1!==false)){return timeline.deleteKeys();
}
if((E.mode==="edit")){doDeleteFaces();
}else{doDeleteObject();
}
};
more.overUV=function(){let $t1;
return (($t1=E.hover)===undefined||$t1===false?$t1:more.uvedit.over(E.hover.$[1],E.hover.$[2]));
};
RUN.all=function(){let $t1,$t2;
if(!((($t1=more.overUV())!==undefined&&$t1!==false)&&(($t2=more.uvedit.all(true))!==undefined&&$t2!==false))){selectAll();
}
$r=undefined;};
RUN.none=function(){let $t1,$t2;
if(!((($t1=more.overUV())!==undefined&&$t1!==false)&&(($t2=more.uvedit.all(false))!==undefined&&$t2!==false))){selectNone();
}
$r=undefined;};
RUN.invert=selectInvert;
RUN.linked=selectLinked;
RUN.select=function(){setTool("select");
$r=undefined;};
RUN.vert=function(){let $t1;
if((($t1=more.overUV())!==undefined&&$t1!==false)){more.uvedit.setMode("vert");
}else{setSelectMode("vert");
}
};
RUN.edge=function(){let $t1;
if((($t1=more.overUV())!==undefined&&$t1!==false)){more.uvedit.setMode("edge");
}else{setSelectMode("edge");
}
$r=undefined;};
RUN.face=function(){let $t1;
if((($t1=more.overUV())!==undefined&&$t1!==false)){more.uvedit.setMode("face");
}else{setSelectMode("face");
}
$r=undefined;};
RUN.inset=function(){let $t1;
if((($t1=timeline.posing())!==undefined&&$t1!==false)){timeline.insertKey();
}else{doInset();
}
};
RUN.bevel=doBevel;
RUN.merge=doMergeVerts;
RUN.fill=doFill;
RUN.separate=doSeparate;
RUN.hide=doHide;
RUN.unhide=doUnhide;
RUN.xray=function(){let $t1;
E.xray=!(($t1=E.xray)!==undefined&&$t1!==false);
$r=undefined;};
RUN.duplicate=doDuplicate;
RUN.copy=function(){let $t1;
if((($t1=timeline.posing())!==undefined&&$t1!==false)){timeline.copy();
}else{doCopy();
}
$r=undefined;};
RUN.paste=function(){let $t1;
if((($t1=timeline.posing())!==undefined&&$t1!==false)){timeline.paste(false);
}else{doPaste();
}
};
RUN.timeline=function(){timeline.toggle();
$r=undefined;};
RUN.play=function(){timeline.play();
$r=undefined;};
RUN.key=function(){timeline.insertKey();
$r=undefined;};
RUN.prevframe=function(){timeline.step((-1));
};
RUN.nextframe=function(){timeline.step(1);
};
RUN.prevkey=function(){timeline.jump((-1));
};
RUN.nextkey=function(){timeline.jump(1);
};
RUN.pasteflip=function(){timeline.paste(true);
};
RUN.resetpose=function(){timeline.resetPose();
};
RUN.parent=function(){timeline.parent();
$r=undefined;};
RUN.unparent=function(){timeline.unparent();
$r=undefined;};
RUN.join=doMerge;
RUN.rename=doRename;
RUN.add=function(){openMenuAtMouse(menuAdd());
$r=undefined;};
RUN.unwrap=reunwrap;
RUN.mirror=function(){let $t1;
E.mirror=!(($t1=E.mirror)!==undefined&&$t1!==false);
$r=undefined;};
RUN.frame=frameCamera;
RUN.ortho=function(){let $t1;
E.cam.ortho=!(($t1=E.cam.ortho)!==undefined&&$t1!==false);
$r=undefined;};
RUN.full=toggleFull;
RUN.fly=more.startFly;
more.slide=function(dx$5,dy$4){let $t1;
if(!(($t1=E.last)!==undefined&&$t1!==false)){{$r=undefined;return;}
}
let S$8=E.last.S,cam$6=E.cam;
let k$49=(cam$6.dist*0.06);
cam$6.tx=(cam$6.tx+((((S$8.rx*dx$5)+(S$8.ux*dy$4)))*k$49));
cam$6.ty=(cam$6.ty+((S$8.uy*dy$4)*k$49));
cam$6.tz=(cam$6.tz+((((S$8.rz*dx$5)+(S$8.uz*dy$4)))*k$49));
$r=undefined;};
{const $i186t=$set(new T(),{prevframe:new T([undefined,(-1),0]),nextframe:new T([undefined,1,0]),nextkey:new T([undefined,0,1]),prevkey:new T([undefined,0,(-1)])});for(const $i186 of $K($i186t)){let d$25=$G($i186t,$i186);if(d$25===undefined)continue;let id$4=$i186;let run=$G(RUN,id$4);
$S_(RUN,id$4,function(){let $t1;
if((($t1=E.anim)!==undefined&&$t1!==false)){run();
}else{more.slide(d$25.$[1],d$25.$[2]);
}
$r=undefined;});
}}
RUN.uvedit=function(){let $t1,$t2,$t3,$t4;
E.uv=!(($t1=E.uv)!==undefined&&$t1!==false);
if((($t2=E.uv)!==undefined&&$t2!==false)){if((($t3=E.anim)!==undefined&&$t3!==false)){timeline.toggle();
}
if(((E.mode!=="edit")&&(($t4=selectedObj())!==undefined&&$t4!==false))){toggleMode();
}
setSelectMode("face");
}
$r=undefined;};
RUN.group=function(){more.group();
$r=undefined;};
RUN.ungroup=function(){more.ungroup();
$r=undefined;};
RUN.lock=function(){more.flag(selObjs(),"locked",true);
$r=undefined;};
RUN.objlist=function(){let $t1;
E.list=!(($t1=E.list)!==undefined&&$t1!==false);
prefs.list=E.list;
$r=undefined;};
RUN.mirrormod=more.mirrorModifier;
RUN.ik=function(){let $t1,$t2,$t3;
E.ik=!(($t1=E.ik)!==undefined&&$t1!==false);
E.msg=(($t2=(($t3=E.ik)===undefined||$t3===false?$t3:tr("IK on: move a hand or foot, the parts above it bend")))===undefined||$t2===false?tr("IK off"):$t2);
$r=undefined;};
{const $i187a=new T([undefined,"front","back","right","left","top","bottom"]).$;if($i187a!==undefined)for(let $i187=1;;$i187++){let v$21=$i187a[$i187];if(v$21===undefined)break;let _$130=$i187;$S_(RUN,v$21,function(){lookFrom($S.upper(v$21));
$r=undefined;});
}}
let onKeyDown=function(ev$19){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10;
if((!(($t1=E)!==undefined&&$t1!==false)||!(($t2=spriteAlive(E.sprite))!==undefined&&$t2!==false))){{$r=undefined;return;}
}
let stop=function(){$L.pcall(function(){ev$19.stopPropagation();
$r=undefined;});
};
if((($t3=E.panel)!==undefined&&$t3!==false)){stop();
return($t4=panelKey(ev$19),$r=undefined,$t4);
}
if((($t5=E.modal)!==undefined&&$t5!==false)){stop();
return($t6=modalKey(ev$19),$r=undefined,$t6);
}
if((($t7=E.fly)!==undefined&&$t7!==false)){stop();
let k$50=keyName(ev$19);
if((($t8=$G(more.keys,k$50))!==undefined&&$t8!==false)){$S_(E.fly.keys,k$50,$L.os.clock());
}else if(((k$50==="Esc")||(chordOf(ev$19)===keyFor("fly")))){more.stopFly();
}
{$r=undefined;return;}
}
let chord$1=chordOf(ev$19);
if(!(($t9=chord$1)!==undefined&&$t9!==false)){{$r=undefined;return;}
}
if(((chord$1==="Esc")&&(($t10=E.menu)!==undefined&&$t10!==false))){stop();
E.menu=undefined;
repaint();
{$r=undefined;return;}
}
{const $i188a=ACTIONS.$;if($i188a!==undefined)for(let $i188=1;;$i188++){let a$28=$i188a[$i188];if(a$28===undefined)break;let _$131=$i188;if(((keyFor(a$28.$[1])===chord$1)||((chord$1==="Delete")&&(a$28.$[1]==="delete")))){stop();
E.menu=undefined;
later($G(RUN,a$28.$[1]));
{$r=undefined;return;}
}
}}
$r=undefined;};
let closeEditor=function(){let $t1,$t2,$t3,$t4,$t5,$t6;
if(!(($t1=E)!==undefined&&$t1!==false)){return;
}
timeline.stop();
if((($t2=E.fly)!==undefined&&$t2!==false)){E.fly.timer.stop();
}
if((($t3=E.colorListener)!==undefined&&$t3!==false)){$L.pcall(function(){$L.app.events.off(E.colorListener);
$r=undefined;});
$L.pcall(function(){$L.app.events.off(E.colorListener2);
$r=undefined;});
}
if((($t4=E.siteListener)!==undefined&&$t4!==false)){$L.pcall(function(){$L.app.events.off(E.siteListener);
$r=undefined;});
}
if(((($t5=E.sprite)!==undefined&&$t5!==false)&&(($t6=E.sprListener)!==undefined&&$t6!==false))){$L.pcall(function(){E.sprite.events.off(E.sprListener);
$r=undefined;});
}
E=undefined;
};
let bindSprite=function(spr$20){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12;
if(((($t1=E.sprite)!==undefined&&$t1!==false)&&(($t2=E.sprListener)!==undefined&&$t2!==false))){$L.pcall(function(){E.sprite.events.off(E.sprListener);
$r=undefined;});
}
timeline.stop();
E.sprite=spr$20;
E.sel=undefined;
$t3=1;$t4=1;$t5=new T();E.frame=$t3;E.clip=$t4;E.ksel=$t5;
clearSel();
loadModel(spr$20);
E.camTween=undefined;
if((($t6=E.model.view)!==undefined&&$t6!==false)){{const $i189t=E.model.view;for(const $i189 of $K($i189t)){let v$22=$G($i189t,$i189);if(v$22===undefined)continue;let k$51=$i189;$S_(E.cam,k$51,v$22);
}}
E.camOwner=true;
}else if((($t7=E.camOwner)!==undefined&&$t7!==false)){$t8=render.newCamera();$t9=undefined;E.cam=$t8;E.camOwner=$t9;
frameCamera();
}
{const $i190a=(($t10=E.model.anims)===undefined||$t10===false?new T():$t10).$;if($i190a!==undefined)for(let $i190=1;;$i190++){let c$19=$i190a[$i190];if(c$19===undefined)break;let _$132=$i190;if(((($t11=$L.next(c$19.tracks))!==undefined&&$t11!==false)&&!(($t12=E.anim)!==undefined&&$t12!==false))){timeline.toggle();
}
}}
E.texDirty=true;
E.sprListener=spr$20.events.on("change",function(){let $t1;
if(!(($t1=E)!==undefined&&$t1!==false)){{$r=undefined;return;}
}
E.texDirty=true;
let s$15=readModelString(E.sprite);
if((s$15!==E.savedStr)){loadModel(E.sprite);
}
repaint();
$r=undefined;});
$r=undefined;};
more.bindSprite=bindSprite;
let openEditor=function(plugin$1){let $t1,$t2,$t3,$t4,$t5;
let spr$21=activeSprite();
if(!(($t1=spr$21)!==undefined&&$t1!==false)){$L.app.alert($set(new T(),{title:"Aseprite3D",text:new T([undefined,tr("Open or create a sprite first, it will be the texture."),tr("A new 128x128 sprite works well.")])}));
return;
}
if(((($t2=E)!==undefined&&$t2!==false)&&(($t3=E.dlg)!==undefined&&$t3!==false))){E.dlg.close();
}
E=$set(new T(),{mode:"object",tool:"move",scale:(($t4=prefs.scale)===undefined||$t4===false?(((($t5=more.linux)!==undefined&&$t5!==false)?2:1)):$t4),light:true,grid:(1/16),fsel:new T(),vsel:new T(),esel:new T(),osel:new T(),smode:"face",frame:1,clip:1,tmp:new T(),ksel:new T(),autokey:true,cursor:new T([undefined,0,0,0]),pivot:"center",lastPaint:new T(),mirror:false,colors:(prefs.colors!==false),list:(prefs.list===true),cam:render.newCamera()});
bindSprite(spr$21);
let dlg=$L.Dialog($set(new T(),{title:"Aseprite3D",onclose:function(){closeEditor();
}}));
E.dlg=dlg;
dlg.canvas($set(new T(),{id:"view",width:600,height:380,hexpand:true,vexpand:true,onpaint:onPaint,onmousedown:onMouseDown,onmousemove:more.moving(onMouseMove),onmouseup:onMouseUp,onwheel:more.moving(onWheel),onkeydown:onKeyDown,onkeyup:more.onKeyUp,ontouchmagnify:more.onMagnify}));
E.siteListener=$L.app.events.on("sitechange",function(){let $t1,$t2,$t3,$t4,$t5;
if((!(($t1=E)!==undefined&&$t1!==false)||(($t2=E.busy)!==undefined&&$t2!==false))){{$r=undefined;return;}
}
let s$16=activeSprite();
if(((($t3=s$16)!==undefined&&$t3!==false)&&((s$16!==E.sprite)||!(($t4=spriteAlive(E.sprite))!==undefined&&$t4!==false)))){bindSprite(s$16);
setStatus(tr("Switched to %s",(($t5=((s$16.filename!=="")&&$L.app.fs.fileName(s$16.filename)))===undefined||$t5===false?tr("(new)"):$t5)));
}
E.texDirty=true;
repaint();
$r=undefined;});
let recolor=function(){let $t1,$t2;
if(((($t1=E)!==undefined&&$t1!==false)&&(($t2=E.dlg)!==undefined&&$t2!==false))){E.dlg.repaint();
}
$r=undefined;};
E.colorListener=$L.app.events.on("fgcolorchange",recolor);
E.colorListener2=$L.app.events.on("bgcolorchange",recolor);
dlg.show($set(new T(),{wait:false}));
toggleFull();
if(($N(E.model.objects)>0)){frameCamera();
}
repaint();
};
$L.init=function(plugin$2){let $t1;
loadModules(plugin$2);
timeline.init($set(new T(),{state:function(){return E;
},save:saveModel,repaint:repaint,later:later,keyFor:keyFor,selObjs:selObjs,active:selectedObj,selectedCenter:selectedCenter,toggleMode:toggleMode,export:exportAnim,ik:function(){RUN.ik();
$r=undefined;},selectObjs:function(list$23,active$2){clearSel();
selectObjs(list$23,active$2);
},openMenu:function(items$10,x$35,y$28){E.menu=$set(new T(),{owner:"timeline",items:items$10,x:x$35,y:y$28});
},color:themeColor,rect:themeRect,triangle:triangle,proj:gizmo.proj,outline:outline,showFrame:showFrame,paintKey:paintKey}),anim,tr);
colors.init($set(new T(),{state:function(){return E;
},color:themeColor,rect:themeRect,triangle:triangle,paintTool:function(){setTool("paint");
}}),tr);
more.uvedit.init($set(new T(),{state:function(){return E;
},active:selectedObj,save:saveModel,color:themeColor,rect:themeRect,icons:function(){let $t1;
return($t1=icons,$r=undefined,$t1);
},cel:function(){let $t1,$t2,$t3,$t4,$t5,$t6;
let l$11=$L.app.layer;
return($t1=(($t2=(($t3=(($t4=(($t5=(($t6=l$11)===undefined||$t6===false?$t6:l$11.isImage))===undefined||$t5===false?$t5:l$11.isEditable))===undefined||$t4===false?$t4:(l$11.sprite===E.sprite)))===undefined||$t3===false?$t3:l$11.cel(textureFrame())))===undefined||$t2===false?undefined:$t2),$r=undefined,$t1);
},pick:function(o$97,faces$1,add$2){let $t1,$t2,$t3,$t4,$t5,$t6;
if(!(($t1=o$97)!==undefined&&$t1!==false)){return($t2=clearSel(),$r=undefined,$t2);
}
let old$5=(($t3=(($t4=add$2)===undefined||$t4===false?$t4:E.fsel))===undefined||$t3===false?new T():$t3);
if((E.mode!=="edit")){E.mode="edit";
}
{const $i191a=E.model.objects.$;if($i191a!==undefined)for(let $i191=1;;$i191++){let x$36=$i191a[$i191];if(x$36===undefined)break;let i$26=$i191;if((x$36===o$97)){E.sel=i$26;
}
}}
$t5=new T();$t6="face";E.osel=$t5;E.smode=$t6;
clearSel();
{const $i192t=old$5;for(const $i192 of $K($i192t)){let $i192v=$G($i192t,$i192);if($i192v===undefined)continue;let fi$21=$i192;$S_(E.fsel,fi$21,true);
}}
{const $i193t=faces$1;for(const $i193 of $K($i193t)){let $i193v=$G($i193t,$i193);if($i193v===undefined)continue;let fi$22=$i193;$S_(E.fsel,fi$22,true);
}}
syncSel("face");
$r=undefined;}}),more.uvops,tr);
more.objlist.init($set(new T(),{state:function(){return E;
},color:themeColor,triangle:triangle,selObjs:selObjs,members:more.members,group:more.group,flag:more.flag,menu:more.groupMenu,select:function(list$24,active$3){clearSel();
if(((E.mode==="edit")&&($N(list$24)!==1))){E.mode="object";
}
selectObjs(list$24,active$3);
$r=undefined;}}),tr);
prefs=plugin$2.preferences;
lang.current=(($t1=prefs.lang)===undefined||$t1===false?"en":$t1);
let group$1="view_new";
plugin$2.newCommand($set(new T(),{id:"Aseprite3D",title:"Aseprite3D...",group:group$1,onclick:function(){openEditor(plugin$2);
}}));
};
$L.exit=function(plugin$3){let $t1,$t2;
if(((($t1=E)!==undefined&&$t1!==false)&&(($t2=E.dlg)!==undefined&&$t2!==false))){$L.pcall(function(){E.dlg.close();
$r=undefined;});
}
};
},
anim: function(){let $t1,$t2,$t3;
let A=new T();
let sqrt=$L.math.sqrt;
let qmul=function(a,b){let $t1;
return($t1=new T([undefined,((((a.$[4]*b.$[1])+(a.$[1]*b.$[4]))+(a.$[2]*b.$[3]))-(a.$[3]*b.$[2])),((((a.$[4]*b.$[2])-(a.$[1]*b.$[3]))+(a.$[2]*b.$[4]))+(a.$[3]*b.$[1])),((((a.$[4]*b.$[3])+(a.$[1]*b.$[2]))-(a.$[2]*b.$[1]))+(a.$[3]*b.$[4])),((((a.$[4]*b.$[4])-(a.$[1]*b.$[1]))-(a.$[2]*b.$[2]))-(a.$[3]*b.$[3]))]),$r=undefined,$t1);
};
let qconj=function(q){return new T([undefined,(-q.$[1]),(-q.$[2]),(-q.$[3]),q.$[4]]);
};
let qnorm=function(q$1){let l=sqrt(((((q$1.$[1]*q$1.$[1])+(q$1.$[2]*q$1.$[2]))+(q$1.$[3]*q$1.$[3]))+(q$1.$[4]*q$1.$[4])));
if((l<1e-9)){return new T([undefined,0,0,0,1]);
}
return new T([undefined,(q$1.$[1]/l),(q$1.$[2]/l),(q$1.$[3]/l),(q$1.$[4]/l)]);
};
let qmat=function(q$2){let $t1;
let x=q$2.$[1],y=q$2.$[2],z=q$2.$[3],w=q$2.$[4];
return($t1=new T([undefined,(1-(2*(((y*y)+(z*z))))),(2*(((x*y)-(z*w)))),(2*(((x*z)+(y*w)))),(2*(((x*y)+(z*w)))),(1-(2*(((x*x)+(z*z))))),(2*(((y*z)-(x*w)))),(2*(((x*z)-(y*w)))),(2*(((y*z)+(x*w)))),(1-(2*(((x*x)+(y*y)))))]),$r=undefined,$t1);
};
let matq=function(m){let $t1,$t2,$t3,$t4;
let t=((m.$[1]+m.$[5])+m.$[9]);
if((t>0)){let s=(sqrt((t+1))*2);
return($t1=qnorm(new T([undefined,(((m.$[8]-m.$[6]))/s),(((m.$[3]-m.$[7]))/s),(((m.$[4]-m.$[2]))/s),(s/4)])),$r=undefined,$t1);
}else if(((m.$[1]>m.$[5])&&(m.$[1]>m.$[9]))){let s$1=(sqrt((((1+m.$[1])-m.$[5])-m.$[9]))*2);
return($t2=qnorm(new T([undefined,(s$1/4),(((m.$[2]+m.$[4]))/s$1),(((m.$[3]+m.$[7]))/s$1),(((m.$[8]-m.$[6]))/s$1)])),$r=undefined,$t2);
}else if((m.$[5]>m.$[9])){let s$2=(sqrt((((1+m.$[5])-m.$[1])-m.$[9]))*2);
return($t3=qnorm(new T([undefined,(((m.$[2]+m.$[4]))/s$2),(s$2/4),(((m.$[6]+m.$[8]))/s$2),(((m.$[3]-m.$[7]))/s$2)])),$r=undefined,$t3);
}
let s$3=(sqrt((((1+m.$[9])-m.$[1])-m.$[5]))*2);
return($t4=qnorm(new T([undefined,(((m.$[3]+m.$[7]))/s$3),(((m.$[6]+m.$[8]))/s$3),(s$3/4),(((m.$[4]-m.$[2]))/s$3)])),$r=undefined,$t4);
};
$t1=qmul;$t2=matq;$t3=qmat;A.qmul=$t1;A.matq=$t2;A.qmat=$t3;
let mul=function(a$1,b$1){let r=new T();
for(let i=0,i$e=2;i<=i$e;i++){for(let j=1,j$e=3;j<=j$e;j++){$S_(r,((i*3)+j),((($G(a$1,((i*3)+1))*$G(b$1,j))+($G(a$1,((i*3)+2))*$G(b$1,(3+j))))+($G(a$1,((i*3)+3))*$G(b$1,(6+j)))));
}
}
return r;
};
let apply=function(m$1,x$1,y$1,z$1){return($r=[(((m$1.$[1]*x$1)+(m$1.$[2]*y$1))+(m$1.$[3]*z$1)),(((m$1.$[4]*x$1)+(m$1.$[5]*y$1))+(m$1.$[6]*z$1)),(((m$1.$[7]*x$1)+(m$1.$[8]*y$1))+(m$1.$[9]*z$1))])[0];
};
let inverse=function(m$2){let $t1,$t2,$t3;
let a$2=($t1=[...$X($L.table.unpack(m$2))])[0],b$2=$t1[1],c=$t1[2],d=$t1[3],e=$t1[4],f=$t1[5],g=$t1[6],h=$t1[7],i$1=$t1[8];
let A1=((e*i$1)-(f*h)),B1=((f*g)-(d*i$1)),C1=((d*h)-(e*g));
let det=(((a$2*A1)+(b$2*B1))+(c*C1));
if((Math.abs(det)<1e-12)){return($t2=undefined,$r=undefined,$t2);
}
return($t3=new T([undefined,(A1/det),((((c*h)-(b$2*i$1)))/det),((((b$2*f)-(c*e)))/det),(B1/det),((((a$2*i$1)-(c*g)))/det),((((c*d)-(a$2*f)))/det),(C1/det),((((b$2*g)-(a$2*h)))/det),((((a$2*e)-(b$2*d)))/det)]),$r=undefined,$t3);
};
A.inverse=inverse;
let full=function(o){let $t1;
return($t1=o,$r=undefined,$t1);
};
A.init=function(f$1){full=f$1;
};
A.rest=function(){let $t1;
return($t1=$set(new T(),{p:new T([undefined,0,0,0]),r:new T([undefined,0,0,0,1]),s:new T([undefined,1,1,1])}),$r=undefined,$t1);
};
let copyPose=function(k){let $t1;
return($t1=$set(new T(),{p:new T([undefined,k.p.$[1],k.p.$[2],k.p.$[3]]),r:new T([undefined,k.r.$[1],k.r.$[2],k.r.$[3],k.r.$[4]]),s:new T([undefined,k.s.$[1],k.s.$[2],k.s.$[3]]),tex:k.tex}),$r=undefined,$t1);
};
A.copyPose=copyPose;
A.ensure=function(model){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
let seen=new T(),top=0;
{const $i0a=model.objects.$;if($i0a!==undefined)for(let $i0=1;;$i0++){let o$1=$i0a[$i0];if(o$1===undefined)break;let _=$i0;if((($t1=o$1.id)!==undefined&&$t1!==false)){top=Math.max(top,o$1.id);
}
}}
model.lastId=Math.max((($t2=model.lastId)===undefined||$t2===false?0:$t2),top);
{const $i1a=model.objects.$;if($i1a!==undefined)for(let $i1=1;;$i1++){let o$2=$i1a[$i1];if(o$2===undefined)break;let _$1=$i1;if((!(($t3=o$2.id)!==undefined&&$t3!==false)||(($t4=$G(seen,o$2.id))!==undefined&&$t4!==false))){model.lastId=(model.lastId+1);
o$2.id=model.lastId;
}
$S_(seen,o$2.id,o$2);
}}
{const $i2a=model.objects.$;if($i2a!==undefined)for(let $i2=1;;$i2++){let o$3=$i2a[$i2];if(o$3===undefined)break;let _$2=$i2;if(((($t5=o$3.parent)!==undefined&&$t5!==false)&&(!(($t6=$G(seen,o$3.parent))!==undefined&&$t6!==false)||(o$3.parent===o$3.id)))){o$3.parent=undefined;
}
}}
{const $i3a=(($t7=model.anims)===undefined||$t7===false?new T():$t7).$;if($i3a!==undefined)for(let $i3=1;;$i3++){let c$1=$i3a[$i3];if(c$1===undefined)break;let _$3=$i3;{const $i4t=c$1.tracks;for(const $i4 of $K($i4t)){let $i4v=$G($i4t,$i4);if($i4v===undefined)continue;let id=$i4;if(((id!=="paint")&&!(($t8=$G(seen,$L.tonumber(id)))!==undefined&&$t8!==false))){$S_(c$1.tracks,id,undefined);
}
}}
}}
return seen;
};
A.byId=function(model$1){let $t1;
let m$3=new T();
{const $i5a=model$1.objects.$;if($i5a!==undefined)for(let $i5=1;;$i5++){let o$4=$i5a[$i5];if(o$4===undefined)break;let _$4=$i5;if((($t1=o$4.id)!==undefined&&$t1!==false)){$S_(m$3,o$4.id,o$4);
}
}}
return m$3;
};
A.origin=function(o$5){let $t1,$t2,$t3,$t4,$t5;
if((($t1=o$5.pivot)!==undefined&&$t1!==false)){return($t2=o$5.pivot,$r=undefined,$t2);
}
let mn=new T([undefined,$L.math.huge,$L.math.huge,$L.math.huge]),mx=new T([undefined,(-$L.math.huge),(-$L.math.huge),(-$L.math.huge)]);
{const $i6a=o$5.verts.$;if($i6a!==undefined)for(let $i6=1;;$i6++){let p=$i6a[$i6];if(p===undefined)break;let _$5=$i6;for(let k$1=1,k$1$e=3;k$1<=k$1$e;k$1++){$t3=Math.min($G(mn,k$1),$G(p,k$1));$t4=Math.max($G(mx,k$1),$G(p,k$1));$S_(mn,k$1,$t3);$S_(mx,k$1,$t4);
}
}}
return($t5=new T([undefined,(((mn.$[1]+mx.$[1]))/2),(((mn.$[2]+mx.$[2]))/2),(((mn.$[3]+mx.$[3]))/2)]),$r=undefined,$t5);
};
A.isUnder=function(model$2,o$6,id$1){let $t1,$t2,$t3,$t4;
let ids=A.byId(model$2),n=0;
while((((($t1=o$6)!==undefined&&$t1!==false)&&(($t2=o$6.parent)!==undefined&&$t2!==false))&&(n<100))){if((o$6.parent===id$1)){return true;
}
$t3=$G(ids,o$6.parent);$t4=(n+1);o$6=$t3;n=$t4;
}
return false;
};
A.withKids=function(model$3,list){let $t1,$t2,$t3,$t4;
let out=new T(),have=new T();
{const $i7a=list.$;if($i7a!==undefined)for(let $i7=1;;$i7++){let o$7=$i7a[$i7];if(o$7===undefined)break;let _$6=$i7;$S_(have,o$7,true);
}}
{const $i8a=model$3.objects.$;if($i8a!==undefined)for(let $i8=1;;$i8++){let o$8=$i8a[$i8];if(o$8===undefined)break;let _$7=$i8;let take=$G(have,o$8);
{const $i9a=list.$;if($i9a!==undefined)for(let $i9=1;;$i9++){let t$1=$i9a[$i9];if(t$1===undefined)break;let _$8=$i9;if(((!(($t1=take)!==undefined&&$t1!==false)&&(($t2=t$1.id)!==undefined&&$t2!==false))&&(($t3=A.isUnder(model$3,o$8,t$1.id))!==undefined&&$t3!==false))){take=true;
}
}}
if((($t4=take)!==undefined&&$t4!==false)){$P(out,o$8);
}
}}
return out;
};
A.tree=function(model$4){let $t1,$t2,$t3,$t4,$t5;
let out$1=new T(),kids=new T(),ids$1=A.byId(model$4);
{const $i10a=model$4.objects.$;if($i10a!==undefined)for(let $i10=1;;$i10++){let o$9=$i10a[$i10];if(o$9===undefined)break;let i$2=$i10;let p$1=(($t1=(($t2=(($t3=o$9.parent)===undefined||$t3===false?$t3:$G(ids$1,o$9.parent)))===undefined||$t2===false?$t2:o$9.parent))===undefined||$t1===false?0:$t1);
$S_(kids,p$1,(($t4=$G(kids,p$1))===undefined||$t4===false?new T():$t4));
$L.table.insert($G(kids,p$1),$set(new T(),{o:o$9,i:i$2}));
}}
let walk=function(p$2,depth){let $t1,$t2;
{const $i11a=(($t1=$G(kids,p$2))===undefined||$t1===false?new T():$t1).$;if($i11a!==undefined)for(let $i11=1;;$i11++){let e$1=$i11a[$i11];if(e$1===undefined)break;let _$9=$i11;$P(out$1,$set(new T(),{o:e$1.o,i:e$1.i,depth:depth}));
if(((($t2=e$1.o.id)!==undefined&&$t2!==false)&&(depth<100))){walk(e$1.o.id,(depth+1));
}
}}
};
walk(0,0);
return($t5=out$1,$r=undefined,$t5);
};
A.newClip=function(model$5,name){let $t1,$t2,$t3,$t4;
model$5.anims=(($t1=model$5.anims)===undefined||$t1===false?new T():$t1);
let used=new T();
{const $i12a=model$5.anims.$;if($i12a!==undefined)for(let $i12=1;;$i12++){let c$2=$i12a[$i12];if(c$2===undefined)break;let _$10=$i12;$S_(used,c$2.name,true);
}}
let n$1=name,base=name;
let i$3=2;
while((($t2=$G(used,n$1))!==undefined&&$t2!==false)){$t3=($str(base)+(" "+$str(i$3)));$t4=(i$3+1);n$1=$t3;i$3=$t4;
}
let c$3=$set(new T(),{name:n$1,len:24,fps:12,loop:true,tracks:new T()});
$L.table.insert(model$5.anims,c$3);
return($r=[c$3,$N(model$5.anims)])[0];
};
A.keys=function(clip,id$2){let $t1,$t2;
return($t1=(($t2=$G(clip.tracks,$L.tostring(id$2)))===undefined||$t2===false?new T():$t2),$r=undefined,$t1);
};
A.keyAt=function(clip$1,id$3,f$2){{const $i13a=A.keys(clip$1,id$3).$;if($i13a!==undefined)for(let $i13=1;;$i13++){let k$2=$i13a[$i13];if(k$2===undefined)break;let i$4=$i13;if((k$2.f===f$2)){return($r=[k$2,i$4])[0];
}
}}
$r=undefined;};
A.setKey=function(clip$2,id$4,f$3,pose,ease){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
let t$2=$L.tostring(id$4);
$S_(clip$2.tracks,t$2,(($t1=$G(clip$2.tracks,t$2))===undefined||$t1===false?new T():$t1));
let list$1=$G(clip$2.tracks,t$2);
let old=($t2=[...$X(A.keyAt(clip$2,id$4,f$3))])[0],i$5=$t2[1];
let k$3=copyPose(pose);
$t6=f$3;$t7=(($t3=(($t4=ease)===undefined||$t4===false?(($t5=old)===undefined||$t5===false?$t5:old.e):$t4))===undefined||$t3===false?"smooth":$t3);k$3.f=$t6;k$3.e=$t7;
if((($t8=old)!==undefined&&$t8!==false)){$S_(list$1,i$5,k$3);
}else{$P(list$1,k$3);
$L.table.sort(list$1,function(a$3,b$3){let $t1;
return($t1=(a$3.f<b$3.f),$r=undefined,$t1);
});
}
return k$3;
};
A.delKey=function(clip$3,id$5,f$4){let $t1,$t2;
let _$11=($t1=[...$X(A.keyAt(clip$3,id$5,f$4))])[0],i$6=$t1[1];
if(!(($t2=i$6)!==undefined&&$t2!==false)){return false;
}
let t$3=$L.tostring(id$5);
$L.table.remove($G(clip$3.tracks,t$3),i$6);
if(($N($G(clip$3.tracks,t$3))===0)){$S_(clip$3.tracks,t$3,undefined);
}
return true;
};
A.moveKeys=function(clip$4,keys,df){let $t1;
let taken=new T();
{const $i14a=keys.$;if($i14a!==undefined)for(let $i14=1;;$i14++){let k$4=$i14a[$i14];if(k$4===undefined)break;let _$12=$i14;let key=A.keyAt(clip$4,k$4.$[1],k$4.$[2]);
if((($t1=key)!==undefined&&$t1!==false)){A.delKey(clip$4,k$4.$[1],k$4.$[2]);
$P(taken,new T([undefined,k$4.$[1],key]));
}
}}
let out$2=new T();
{const $i15a=taken.$;if($i15a!==undefined)for(let $i15=1;;$i15++){let t$4=$i15a[$i15];if(t$4===undefined)break;let _$13=$i15;let f$5=Math.max(1,Math.min(clip$4.len,(t$4.$[2].f+df)));
A.setKey(clip$4,t$4.$[1],f$5,t$4.$[2],t$4.$[2].e);
$P(out$2,new T([undefined,t$4.$[1],f$5]));
}}
return out$2;
};
A.hasPaint=function(model$6){let $t1;
{const $i16a=(($t1=model$6.anims)===undefined||$t1===false?new T():$t1).$;if($i16a!==undefined)for(let $i16=1;;$i16++){let c$4=$i16a[$i16];if(c$4===undefined)break;let _$14=$i16;if(($N(A.keys(c$4,"paint"))>0)){return true;
}
}}
return false;
};
A.paintAt=function(clip$5,f$6){let now;
{const $i17a=A.keys(clip$5,"paint").$;if($i17a!==undefined)for(let $i17=1;;$i17++){let k$5=$i17a[$i17];if(k$5===undefined)break;let _$15=$i17;if((k$5.f<=f$6)){now=k$5;
}
}}
return now;
};
A.paintUses=function(model$7,tex){let $t1;
let n$2=0;
{const $i18a=(($t1=model$7.anims)===undefined||$t1===false?new T():$t1).$;if($i18a!==undefined)for(let $i18=1;;$i18++){let c$5=$i18a[$i18];if(c$5===undefined)break;let _$16=$i18;{const $i19a=A.keys(c$5,"paint").$;if($i19a!==undefined)for(let $i19=1;;$i19++){let k$6=$i19a[$i19];if(k$6===undefined)break;let _$17=$i19;if((k$6.tex===tex)){n$2=(n$2+1);
}
}}
}}
return n$2;
};
A.keyFrames=function(clip$6){let set=new T(),out$3=new T();
{const $i20t=clip$6.tracks;for(const $i20 of $K($i20t)){let list$2=$G($i20t,$i20);if(list$2===undefined)continue;let _$18=$i20;{const $i21a=list$2.$;if($i21a!==undefined)for(let $i21=1;;$i21++){let k$7=$i21a[$i21];if(k$7===undefined)break;let _$19=$i21;$S_(set,k$7.f,true);
}}
}}
{const $i22t=set;for(const $i22 of $K($i22t)){let $i22v=$G($i22t,$i22);if($i22v===undefined)continue;let f$7=$i22;$P(out$3,f$7);
}}
$L.table.sort(out$3);
return out$3;
};
let slope=function(v0,v1,v2,t0,t1,t2){let $t1,$t2;
let a$4=(((v1-v0))/((t1-t0))),b$4=(((v2-v1))/((t2-t1)));
if(((a$4*b$4)<=0)){return($t1=0,$r=undefined,$t1);
}
let m$4=(((v2-v0))/((t2-t0)));
let top$1=(3*Math.min(Math.abs(a$4),Math.abs(b$4)));
return($t2=Math.max((-top$1),Math.min(top$1,m$4)),$r=undefined,$t2);
};
let free=function(v0$1,v1$1,v2$1,t0$1,t1$1,t2$1){let $t1;
return($t1=(((v2$1-v0$1))/((t2$1-t0$1))),$r=undefined,$t1);
};
let channel=function(k0,k1,k2,k3,t0$2,t1$2,t2$2,t3,n$3,f$8,key$1){let $t1,$t2,$t3,$t4,$t5,$t6,$t7;
let h$1=(t2$2-t1$2);
let t$5=(((f$8-t1$2))/h$1);
let out$4=new T();
let s0=1,s2=1,s3=1;
if((key$1==="r")){let d$1=function(a$5,b$5){let $t1;
return($t1=((((a$5.$[1]*b$5.$[1])+(a$5.$[2]*b$5.$[2]))+(a$5.$[3]*b$5.$[3]))+(a$5.$[4]*b$5.$[4])),$r=undefined,$t1);
};
if(((($t1=k0)!==undefined&&$t1!==false)&&(d$1(k0.r,k1.r)<0))){s0=(-1);
}
if((d$1(k1.r,k2.r)<0)){s2=(-1);
}
if((($t2=k3)!==undefined&&$t2!==false)){s3=((d$1(k2.r,k3.r)<0)?(-s2):s2);
}
}
for(let i$7=1,i$7$e=n$3;i$7<=i$7$e;i$7++){let a$6=$G($G(k1,key$1),i$7),b$6=($G($G(k2,key$1),i$7)*s2);
if((k1.e==="linear")){$S_(out$4,i$7,(a$6+(((b$6-a$6))*t$5)));
}else{let spline=(k1.e==="spline");
let way=(($t3=(($t4=spline)===undefined||$t4===false?$t4:free))===undefined||$t3===false?slope:$t3),last=((($t5=spline)!==undefined&&$t5!==false)?(b$6-a$6):0);
let m1=((($t6=k0)!==undefined&&$t6!==false)?(way(($G($G(k0,key$1),i$7)*s0),a$6,b$6,t0$2,t1$2,t2$2)*h$1):last);
let m2=((($t7=k3)!==undefined&&$t7!==false)?(way(a$6,b$6,($G($G(k3,key$1),i$7)*s3),t1$2,t2$2,t3)*h$1):last);
let t_2=(t$5*t$5),t_3=((t$5*t$5)*t$5);
$S_(out$4,i$7,((((((((2*t_3)-(3*t_2))+1))*a$6)+((((t_3-(2*t_2))+t$5))*m1))+((((3*t_2)-(2*t_3)))*b$6))+(((t_3-t_2))*m2)));
}
}
return out$4;
};
A.sample=function(clip$7,id$6,f$9){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
let keys$1=A.keys(clip$7,id$6);
let n$4=$N(keys$1);
if((n$4===0)){return undefined;
}
if((n$4===1)){return copyPose(keys$1.$[1]);
}
let len=clip$7.len;
let at=function(i$8){let $t1,$t2;
if(((i$8>=1)&&(i$8<=n$4))){return($r=[$G(keys$1,i$8),$G(keys$1,i$8).f])[0];
}
if(!(($t1=clip$7.loop)!==undefined&&$t1!==false)){return($t2=undefined,$r=undefined,$t2);
}
if((i$8<1)){return($r=[$G(keys$1,(i$8+n$4)),($G(keys$1,(i$8+n$4)).f-len)])[0];
}
return($r=[$G(keys$1,(i$8-n$4)),($G(keys$1,(i$8-n$4)).f+len)])[0];
};
let i$9=0;
while(((i$9<n$4)&&($G(keys$1,(i$9+1)).f<=f$9))){i$9=(i$9+1);
}
let k1$1=($t1=[...$X(at(i$9))])[0],t1$3=$t1[1];
let k2$1=($t2=[...$X(at((i$9+1)))])[0],t2$3=$t2[1];
if(!(($t3=k1$1)!==undefined&&$t3!==false)){return copyPose(k2$1);
}
if(((!(($t4=k2$1)!==undefined&&$t4!==false)||(k1$1.e==="step"))||((t2$3-t1$3)<1e-6))){return copyPose(k1$1);
}
let k0$1=($t5=[...$X(at((i$9-1)))])[0],t0$3=$t5[1];
let k3$1=($t6=[...$X(at((i$9+2)))])[0],t3$1=$t6[1];
if(((($t7=k0$1)!==undefined&&$t7!==false)&&((t1$3-t0$3)<1e-6))){k0$1=undefined;
}
if(((($t8=k3$1)!==undefined&&$t8!==false)&&((t3$1-t2$3)<1e-6))){k3$1=undefined;
}
return $set(new T(),{p:channel(k0$1,k1$1,k2$1,k3$1,t0$3,t1$3,t2$3,t3$1,3,f$9,"p"),r:qnorm(channel(k0$1,k1$1,k2$1,k3$1,t0$3,t1$3,t2$3,t3$1,4,f$9,"r")),s:channel(k0$1,k1$1,k2$1,k3$1,t0$3,t1$3,t2$3,t3$1,3,f$9,"s")});
};
A.poseOf=function(clip$8,id$7,f$10,tmp){let $t1,$t2,$t3,$t4,$t5;
return (($t1=(($t2=(($t3=(($t4=tmp)===undefined||$t4===false?$t4:$G(tmp,id$7)))===undefined||$t3===false?$t3:copyPose($G(tmp,id$7))))===undefined||$t2===false?(($t5=clip$8)===undefined||$t5===false?$t5:A.sample(clip$8,id$7,f$10)):$t2))===undefined||$t1===false?A.rest():$t1);
};
A.matrices=function(model$8,clip$9,f$11,tmp$1){let ids$2=A.byId(model$8),W=new T();
let get=function(o$10,depth$1){let $t1,$t2,$t3,$t4,$t5;
if((($t1=$G(W,o$10.id))!==undefined&&$t1!==false)){return $G(W,o$10.id);
}
let k$8=A.poseOf(clip$9,o$10.id,f$11,tmp$1),P=A.origin(o$10);
let m$5=qmat(k$8.r);
for(let i$10=0,i$10$e=2;i$10<=i$10$e;i$10++){for(let j$1=1,j$1$e=3;j$1<=j$1$e;j$1++){$S_(m$5,((i$10*3)+j$1),($G(m$5,((i$10*3)+j$1))*$G(k$8.s,j$1)));
}
}
let x$2=($t2=[...$X(apply(m$5,P.$[1],P.$[2],P.$[3]))])[0],y$2=$t2[1],z$2=$t2[2];
let w$1=$set(new T(),{m:m$5,t:new T([undefined,((P.$[1]+k$8.p.$[1])-x$2),((P.$[2]+k$8.p.$[2])-y$2),((P.$[3]+k$8.p.$[3])-z$2)]),q:k$8.r});
let parent=(($t3=o$10.parent)===undefined||$t3===false?$t3:$G(ids$2,o$10.parent));
if(((($t4=parent)!==undefined&&$t4!==false)&&(depth$1<100))){let pw=get(parent,(depth$1+1));
let tx=($t5=[...$X(apply(pw.m,w$1.t.$[1],w$1.t.$[2],w$1.t.$[3]))])[0],ty=$t5[1],tz=$t5[2];
w$1=$set(new T(),{m:mul(pw.m,m$5),t:new T([undefined,(tx+pw.t.$[1]),(ty+pw.t.$[2]),(tz+pw.t.$[3])]),q:qmul(pw.q,k$8.r)});
}
$S_(W,o$10.id,w$1);
return w$1;
};
{const $i23a=model$8.objects.$;if($i23a!==undefined)for(let $i23=1;;$i23++){let o$11=$i23a[$i23];if(o$11===undefined)break;let _$20=$i23;get(o$11,0);
}}
return W;
};
A.move=function(w$2,x$3,y$3,z$3){let $t1,$t2,$t3,$t4;
$t2=($t1=[...$X(apply(w$2.m,x$3,y$3,z$3))])[0];$t3=$t1[1];$t4=$t1[2];x$3=$t2;y$3=$t3;z$3=$t4;
return($r=[(x$3+w$2.t.$[1]),(y$3+w$2.t.$[2]),(z$3+w$2.t.$[3])])[0];
};
A.toRest=function(w$3,p$3){let $t1;
let inv=inverse(w$3.m);
if(!(($t1=inv)!==undefined&&$t1!==false)){return new T([undefined,p$3.$[1],p$3.$[2],p$3.$[3]]);
}
return new T([undefined,...$X(apply(inv,(p$3.$[1]-w$3.t.$[1]),(p$3.$[2]-w$3.t.$[2]),(p$3.$[3]-w$3.t.$[3])))]);
};
A.posed=function(model$9,clip$10,f$12,tmp$2){let $t1;
let W$1=A.matrices(model$9,clip$10,f$12,tmp$2);
let out$5=$set(new T(),{objects:new T(),of:new T()});
{const $i24a=model$9.objects.$;if($i24a!==undefined)for(let $i24=1;;$i24++){let o$12=$i24a[$i24];if(o$12===undefined)break;let i$11=$i24;let w$4=$G(W$1,o$12.id);
let m$6=w$4.m,t$6=w$4.t;
let verts=new T();
let o$13=full(o$12),real=o$12;
{const $i25a=o$13.verts.$;if($i25a!==undefined)for(let $i25=1;;$i25++){let p$4=$i25a[$i25];if(p$4===undefined)break;let vi=$i25;let x$4=($t1=[...$X(apply(m$6,p$4.$[1],p$4.$[2],p$4.$[3]))])[0],y$4=$t1[1],z$4=$t1[2];
$S_(verts,vi,new T([undefined,(x$4+t$6.$[1]),(y$4+t$6.$[2]),(z$4+t$6.$[3])]));
}}
$S_(out$5.objects,i$11,$set(new T(),{verts:verts,faces:o$13.faces,doubleSided:o$13.doubleSided,hidden:o$13.hidden,source:o$13.source,nv:o$13.nv,nf:o$13.nf}));
$S_(out$5.of,real,$G(out$5.objects,i$11));
}}
return($r=[out$5,W$1])[0];
};
A.grab=function(model$10,clip$11,f$13,tmp$3,list$3){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
let ids$3=A.byId(model$10);
let W$2=A.matrices(model$10,clip$11,f$13,tmp$3);
let info=new T(),probes=new T();
{const $i26a=list$3.$;if($i26a!==undefined)for(let $i26=1;;$i26++){let o$14=$i26a[$i26];if(o$14===undefined)break;let _$21=$i26;let under=false;
{const $i27a=list$3.$;if($i27a!==undefined)for(let $i27=1;;$i27++){let t$7=$i27a[$i27];if(t$7===undefined)break;let _$22=$i27;if(((t$7!==o$14)&&(($t1=A.isUnder(model$10,o$14,t$7.id))!==undefined&&$t1!==false))){under=true;
}
}}
if(!(($t2=under)!==undefined&&$t2!==false)){let w$5=$G(W$2,o$14.id),P$1=A.origin(o$14);
let x$5=($t3=[...$X(apply(w$5.m,P$1.$[1],P$1.$[2],P$1.$[3]))])[0],y$5=$t3[1],z$5=$t3[2];
$t4=(x$5+w$5.t.$[1]);$t5=(y$5+w$5.t.$[2]);$t6=(z$5+w$5.t.$[3]);x$5=$t4;y$5=$t5;z$5=$t6;
let h$2=0.1;
{const $i28a=o$14.verts.$;if($i28a!==undefined)for(let $i28=1;;$i28++){let p$5=$i28a[$i28];if(p$5===undefined)break;let _$23=$i28;h$2=Math.max(h$2,Math.abs((p$5.$[1]-P$1.$[1])),Math.abs((p$5.$[2]-P$1.$[2])),Math.abs((p$5.$[3]-P$1.$[3])));
}}
h$2=Math.min(h$2,0.5);
let parent$1=(($t7=(($t8=o$14.parent)===undefined||$t8===false?$t8:$G(ids$3,o$14.parent)))===undefined||$t7===false?$t7:$G(W$2,o$14.parent));
$P(info,$set(new T(),{id:o$14.id,P:new T([undefined,P$1.$[1],P$1.$[2],P$1.$[3]]),h:h$2,first:$N(probes),parent:parent$1,pose:A.poseOf(clip$11,o$14.id,f$13,tmp$3),q:w$5.q}));
$P(probes,new T([undefined,x$5,y$5,z$5]));
for(let a$7=1,a$7$e=3;a$7<=a$7$e;a$7++){{const $i29a=new T([undefined,1,(-1)]).$;if($i29a!==undefined)for(let $i29=1;;$i29++){let sg=$i29a[$i29];if(sg===undefined)break;let _$24=$i29;let q$3=new T([undefined,x$5,y$5,z$5]);
$S_(q$3,a$7,($G(q$3,a$7)+(h$2*sg)));
$P(probes,q$3);
}}
}
}
}}
return($r=[probes,info])[0];
};
A.release=function(info$1,probes$1,kind){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9;
let out$6=new T();
{const $i30a=info$1.$;if($i30a!==undefined)for(let $i30=1;;$i30++){let g$1=$i30a[$i30];if(g$1===undefined)break;let _$25=$i30;let b$7=g$1.first;
let k$9=copyPose(g$1.pose);
let D=new T();
for(let a$8=1,a$8$e=3;a$8<=a$8$e;a$8++){let u=$G(probes$1,(b$7+(a$8*2))),v=$G(probes$1,((b$7+(a$8*2))+1));
for(let i$12=1,i$12$e=3;i$12<=i$12$e;i$12++){$S_(D,((((i$12-1))*3)+a$8),((($G(u,i$12)-$G(v,i$12)))/((2*g$1.h))));
}
}
if((kind==="scale")){let R=qmat(g$1.q);
for(let a$9=1,a$9$e=3;a$9<=a$9$e;a$9++){let x$6=($t1=[...$X(apply(D,$G(R,a$9),$G(R,(3+a$9)),$G(R,(6+a$9))))])[0],y$6=$t1[1],z$6=$t1[2];
$S_(k$9.s,a$9,($G(k$9.s,a$9)*sqrt((((x$6*x$6)+(y$6*y$6))+(z$6*z$6)))));
}
}else{let c$6=$G(probes$1,(b$7+1));
let x$7=c$6.$[1],y$7=c$6.$[2],z$7=c$6.$[3];
let inv$1=(($t2=g$1.parent)===undefined||$t2===false?$t2:inverse(g$1.parent.m));
if((($t3=inv$1)!==undefined&&$t3!==false)){$t5=($t4=[...$X(apply(inv$1,(x$7-g$1.parent.t.$[1]),(y$7-g$1.parent.t.$[2]),(z$7-g$1.parent.t.$[3])))])[0];$t6=$t4[1];$t7=$t4[2];x$7=$t5;y$7=$t6;z$7=$t7;
}
k$9.p=new T([undefined,(x$7-g$1.P.$[1]),(y$7-g$1.P.$[2]),(z$7-g$1.P.$[3])]);
if((kind==="rotate")){let dq=matq(D);
let pq=(($t8=(($t9=g$1.parent)===undefined||$t9===false?$t9:g$1.parent.q))===undefined||$t8===false?new T([undefined,0,0,0,1]):$t8);
k$9.r=qnorm(qmul(qmul(qconj(pq),qmul(dq,pq)),k$9.r));
}
}
$S_(out$6,g$1.id,k$9);
}}
return out$6;
};
A.flipPose=function(k$10){return $set(new T(),{p:new T([undefined,(-k$10.p.$[1]),k$10.p.$[2],k$10.p.$[3]]),r:new T([undefined,k$10.r.$[1],(-k$10.r.$[2]),(-k$10.r.$[3]),k$10.r.$[4]]),s:new T([undefined,k$10.s.$[1],k$10.s.$[2],k$10.s.$[3]])});
};
let SIDES=new T([undefined,new T([undefined,"left","right"]),new T([undefined,"sol","sag"]),new T([undefined,"l","r"])]);
A.otherSide=function(name$1){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11;
let num=(($t1=$S.match(name$1, "[ _]%d+$"))===undefined||$t1===false?"":$t1);
let base$1=$S.sub(name$1, 1,($N(name$1)-$N(num)));
{const $i31a=SIDES.$;if($i31a!==undefined)for(let $i31=1;;$i31++){let s$4=$i31a[$i31];if(s$4===undefined)break;let _$26=$i31;for(let way$1=1,way$1$e=2;way$1<=way$1$e;way$1++){let a$10=$G(s$4,way$1),b$8=$G(s$4,(3-way$1));
let tail=$S.sub(base$1, (-$N(a$10)));
let before=$S.sub(base$1, ((-$N(a$10))-1),((-$N(a$10))-1));
let split=(($t2=$S.match(before, "[%s_%.%-]"))===undefined||$t2===false?((($t3=$S.match(before, "%l"))===undefined||$t3===false?$t3:$S.match(tail, "^%u"))):$t2);
if((($S.lower(tail)===a$10)&&(($t4=split)!==undefined&&$t4!==false))){if((($t5=$S.match(tail, "^%u%l"))!==undefined&&$t5!==false)){b$8=($str($S.upper($S.sub(b$8, 1,1)))+$str($S.sub(b$8, 2)));
}else if((($t6=$S.match(tail, "^%u"))!==undefined&&$t6!==false)){b$8=$S.upper(b$8);
}
return($r=[($str($S.sub(base$1, 1,($N(base$1)-$N(a$10))))+$str(b$8)),num])[0];
}
let head=$S.sub(base$1, 1,$N(a$10)),after=$S.sub(base$1, ($N(a$10)+1),($N(a$10)+1));
split=(($t7=$S.match(after, "[%s_%.%-]"))===undefined||$t7===false?((($N(a$10)>1)&&$S.match(after, "%u"))):$t7);
if((($S.lower(head)===a$10)&&(($t8=split)!==undefined&&$t8!==false))){if((($t9=$S.match(head, "^%u%l"))!==undefined&&$t9!==false)){b$8=($str($S.upper($S.sub(b$8, 1,1)))+$str($S.sub(b$8, 2)));
}else if((($t10=$S.match(head, "^%u"))!==undefined&&$t10!==false)){b$8=$S.upper(b$8);
}
return($r=[($str(b$8)+$str($S.sub(base$1, ($N(a$10)+1)))),num])[0];
}
}
}}
return($t11=undefined,$r=undefined,$t11);
};
A.counterpart=function(model$11,o$15){let $t1;
let want=A.otherSide(o$15.name);
if(!(($t1=want)!==undefined&&$t1!==false)){return o$15;
}
{const $i32a=model$11.objects.$;if($i32a!==undefined)for(let $i32=1;;$i32++){let x$8=$i32a[$i32];if(x$8===undefined)break;let _$27=$i32;if(((x$8.name===want)||($S.gsub(x$8.name, "[ _]%d+$","")===want))){return x$8;
}
}}
return o$15;
};
let num$1=function(v$1){let $t1;
let s$5=$S.gsub($S.gsub($L.string.format("%.5f",v$1), "0+$",""), "%.$","");
return($t1=((s$5==="-0")?"0":s$5),$r=undefined,$t1);
};
let list$4=function(t$8){let $t1;
let r$1=new T();
{const $i33a=t$8.$;if($i33a!==undefined)for(let $i33=1;;$i33++){let v$2=$i33a[$i33];if(v$2===undefined)break;let i$13=$i33;$S_(r$1,i$13,num$1(v$2));
}}
return($t1=("["+($str($L.table.concat(r$1,","))+"]")),$r=undefined,$t1);
};
let str=function(s$6){return ("\""+($str($S.gsub(s$6, "[%c\"\\]",function(c$7){let $t1;
return($t1=$L.string.format("\\u%04x",...$X($S.byte(c$7))),$r=undefined,$t1);
}))+"\""));
};
A.partName=function(o$16){return ($S.gsub(o$16.name, "%s","_"));
};
A.toJson=function(model$12,paintName){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
let ids$4=A.byId(model$12),used$1=new T();
let parts=new T();
{const $i34a=A.tree(model$12).$;if($i34a!==undefined)for(let $i34=1;;$i34++){let e$2=$i34a[$i34];if(e$2===undefined)break;let _$28=$i34;let n$5=A.partName(e$2.o);
if((($t1=$G(used$1,n$5))!==undefined&&$t1!==false)){return($r=[undefined,n$5])[0];
}
$S_(used$1,n$5,true);
let parent$2=(($t2=e$2.o.parent)===undefined||$t2===false?$t2:$G(ids$4,e$2.o.parent));
$P(parts,$L.string.format("    {\"name\":%s,\"parent\":%s,\"origin\":%s}",str(n$5),str((($t3=(($t4=parent$2)===undefined||$t4===false?$t4:A.partName(parent$2)))===undefined||$t3===false?"":$t3)),list$4(A.origin(e$2.o))));
}}
let anims=new T();
{const $i35a=(($t5=model$12.anims)===undefined||$t5===false?new T():$t5).$;if($i35a!==undefined)for(let $i35=1;;$i35++){let c$8=$i35a[$i35];if(c$8===undefined)break;let _$29=$i35;let tracks=new T();
{const $i36a=A.tree(model$12).$;if($i36a!==undefined)for(let $i36=1;;$i36++){let e$3=$i36a[$i36];if(e$3===undefined)break;let _$30=$i36;let keys$2=new T();
{const $i37a=A.keys(c$8,e$3.o.id).$;if($i37a!==undefined)for(let $i37=1;;$i37++){let k$11=$i37a[$i37];if(k$11===undefined)break;let _$31=$i37;$P(keys$2,$L.string.format("          {\"f\":%d,\"p\":%s,\"r\":%s,\"s\":%s,\"e\":%s}",k$11.f,list$4(k$11.p),list$4(k$11.r),list$4(k$11.s),str(k$11.e)));
}}
if(($N(keys$2)>0)){$P(tracks,$L.string.format("        {\"part\":%s,\"keys\":[\n%s\n        ]}",str(A.partName(e$3.o)),$L.table.concat(keys$2,",\n")));
}
}}
let paint=new T();
{const $i38a=(($t6=(($t7=paintName)===undefined||$t7===false?$t7:A.keys(c$8,"paint")))===undefined||$t6===false?new T():$t6).$;if($i38a!==undefined)for(let $i38=1;;$i38++){let k$12=$i38a[$i38];if(k$12===undefined)break;let _$32=$i38;$P(paint,$L.string.format("{\"f\":%d,\"tex\":%s}",k$12.f,str(paintName(k$12.tex))));
}}
$P(anims,$L.string.format("    {\"name\":%s,\"fps\":%s,\"frames\":%d,\"loop\":%s,\"paint\":[%s],\"tracks\":[\n%s\n    ]}",str(c$8.name),num$1(c$8.fps),c$8.len,$L.tostring((c$8.loop===true)),$L.table.concat(paint,","),$L.table.concat(tracks,",\n")));
}}
return($t8=$L.string.format("{\n  \"parts\":[\n%s\n  ],\n  \"anims\":[\n%s\n  ]\n}\n",$L.table.concat(parts,",\n"),$L.table.concat(anims,",\n")),$r=undefined,$t8);
};
return A;
},
colors: function(){let P=new T();
let C$0,tr;
let WIDTH=112,PAD=6;
let TOOLS=new T([undefined,new T([undefined,"pencil","Pencil"]),new T([undefined,"eraser","Eraser"]),new T([undefined,"paint_bucket","Paint Bucket"]),new T([undefined,"eyedropper","Eyedropper"])]);
let SVW=25,SVH=16;
P.init=function(ctx,t){let $t1,$t2;
$t1=ctx;$t2=t;C$0=$t1;tr=$t2;
};
let E=function(){let $t1;
return($t1=C$0.state(),$r=undefined,$t1);
};
let rect=function(r){return $L.Rectangle(r.x,r.y,r.w,r.h);
};
let inside=function(r$1,x,y){let $t1,$t2,$t3,$t4,$t5;
return($t1=(($t2=(($t3=(($t4=(($t5=r$1)===undefined||$t5===false?$t5:(x>=r$1.x)))===undefined||$t4===false?$t4:(y>=r$1.y)))===undefined||$t3===false?$t3:(x<(r$1.x+r$1.w))))===undefined||$t2===false?$t2:(y<(r$1.y+r$1.h))),$r=undefined,$t1);
};
let clamp=function(v){return Math.max(0,Math.min(1,v));
};
let same=function(a,b){let $t1;
return($t1=((((a.red===b.red)&&(a.green===b.green))&&(a.blue===b.blue))&&(a.alpha===b.alpha)),$r=undefined,$t1);
};
P.width=function(total){let $t1,$t2,$t3,$t4;
let e=E();
return($t1=(($t2=(($t3=(($t4=e.colors)===undefined||$t4===false?$t4:(total>=420)))===undefined||$t3===false?$t3:WIDTH))===undefined||$t2===false?0:$t2),$r=undefined,$t1);
};
let palette=function(){let $t1,$t2,$t3,$t4;
let s=E().sprite;
let p=(($t1=s)===undefined||$t1===false?$t1:s.palettes.$[1]);
if((!(($t2=p)!==undefined&&$t2!==false)||(s.colorMode===$L.ColorMode.INDEXED))){return p;
}
let first=p.getColor(0);
for(let i=1,i$e=($N(p)-1);i<=i$e;i++){if(!(($t3=same(p.getColor(i),first))!==undefined&&$t3!==false)){return p;
}
}
return (($t4=(($N(p)>1)&&$L.app.defaultPalette))===undefined||$t4===false?p:$t4);
};
let entry=function(i$1){if((E().sprite.colorMode===$L.ColorMode.INDEXED)){return $L.Color($set(new T(),{index:i$1}));
}
return palette().getColor(i$1);
};
let hsv=function(){let $t1,$t2,$t3,$t4,$t5,$t6;
let e$1=E(),c=$L.app.fgColor;
let h=e$1.hsv;
if((!(($t1=h)!==undefined&&$t1!==false)||!(($t2=same(h.color,c))!==undefined&&$t2!==false))){let s$1=c.hsvSaturation,v$1=c.hsvValue;
h=$set(new T(),{h:(($t3=(($t4=(((s$1>0)&&(v$1>0))&&c.hsvHue))===undefined||$t4===false?(($t5=h)===undefined||$t5===false?$t5:h.h):$t4))===undefined||$t3===false?0:$t3),s:s$1,v:v$1,color:$L.Color(c)});
e$1.hsv=h;
}
return($t6=h,$r=undefined,$t6);
};
let setHsv=function(h$1,s$2,v$2){let $t1;
let a$1=$L.app.fgColor.alpha;
let c$1=$L.Color($set(new T(),{hue:h$1,saturation:s$2,value:v$2,alpha:(($t1=((a$1>0)&&a$1))===undefined||$t1===false?255:$t1)}));
c$1=$L.Color($set(new T(),{r:c$1.red,g:c$1.green,b:c$1.blue,a:c$1.alpha}));
E().hsv=$set(new T(),{h:h$1,s:s$2,v:v$2,color:c$1});
$L.app.fgColor=c$1;
};
let brush=function(){let $t1,$t2,$t3,$t4;
let t$1=$L.app.tool;
let ok=($t1=[...$X($L.pcall(function(){let $t1;
return($t1=$L.app.preferences.tool(t$1).brush,$r=undefined,$t1);
}))])[0],b$1=$t1[1];
return($t2=(($t3=(($t4=ok)===undefined||$t4===false?$t4:b$1))===undefined||$t3===false?undefined:$t3),$r=undefined,$t2);
};
let svImg,svHue;
let svImage=function(h$2){let $t1,$t2;
if((svHue!==h$2)){$t1=h$2;$t2=$L.Image(SVW,SVH,$L.ColorMode.RGB);svHue=$t1;svImg=$t2;
let out=new T();
for(let y$1=0,y$1$e=(SVH-1);y$1<=y$1$e;y$1++){for(let x$1=0,x$1$e=(SVW-1);x$1<=x$1$e;x$1++){let c$2=$L.Color($set(new T(),{hue:h$2,saturation:(x$1/((SVW-1))),value:(1-(y$1/((SVH-1)))),alpha:255}));
$P(out,$L.string.char(c$2.red,c$2.green,c$2.blue,255));
}
}
svImg.bytes=$L.table.concat(out);
}
return svImg;
};
let hueImg;
let hueImage=function(){let $t1;
if(!(($t1=hueImg)!==undefined&&$t1!==false)){hueImg=$L.Image(36,1,$L.ColorMode.RGB);
for(let x$2=0,x$2$e=35;x$2<=x$2$e;x$2++){hueImg.drawPixel(x$2,0,$L.Color($set(new T(),{hue:(x$2*10),saturation:1,value:1,alpha:255})));
}
}
return hueImg;
};
let frame=function(gc,r$2,on){let $t1,$t2;
gc.color=(($t1=(($t2=on)===undefined||$t2===false?$t2:$L.Color($set(new T(),{r:255,g:255,b:255}))))===undefined||$t1===false?$L.Color($set(new T(),{r:24,g:24,b:30})):$t1);
gc.strokeRect($L.Rectangle((r$2.x-1),(r$2.y-1),(r$2.w+2),(r$2.h+2)));
$r=undefined;};
P.draw=function(gc$1,x0,y0,w,h$3){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15;
let e$2=E();
e$2.colorRect=$set(new T(),{x:x0,y:y0,w:w,h:h$3});
e$2.colorAreas=new T();
let areas=e$2.colorAreas;
let area=function(id,x$3,y$2,aw,ah,tip){let $t1;
let r$3=$set(new T(),{id:id,x:x$3,y:y$2,w:aw,h:ah,tip:tip});
$P(areas,r$3);
return($t1=r$3,$r=undefined,$t1);
};
gc$1.color=C$0.color("window_face",60,60,66);
gc$1.fillRect($L.Rectangle(x0,y0,w,h$3));
let text=C$0.color("button_normal_text",230,230,235);
let th=gc$1.measureText("Ag").height;
let x$4=(x0+PAD),y$3=(y0+4),iw=(w-(PAD*2));
let tool=(($t1=$L.app.tool)===undefined||$t1===false?$t1:$L.app.tool.id);
{const $i0a=TOOLS.$;if($i0a!==undefined)for(let $i0=1;;$i0++){let t$2=$i0a[$i0];if(t$2===undefined)break;let i$2=$i0;let r$4=area("tool",(x$4+(((i$2-1))*25)),y$3,24,20,t$2.$[2]);
r$4.tool=t$2.$[1];
let on$1=((e$2.tool==="paint")&&(tool===t$2.$[1]));
let hot=(($t2=e$2.hover)===undefined||$t2===false?$t2:inside(r$4,e$2.hover.$[1],e$2.hover.$[2]));
C$0.rect(gc$1,(($t3=((($t4=on$1)!==undefined&&$t4!==false)?"buttonset_item_pushed":(($t5=hot)===undefined||$t5===false?$t5:"buttonset_item_hot")))===undefined||$t3===false?"buttonset_item_normal":$t3),rect(r$4),80,80,88);
let ok$1=$L.pcall(function(){gc$1.drawThemeImage(("tool_"+$str(t$2.$[1])),$L.Point((r$4.x+4),(r$4.y+1)));
$r=undefined;});
if(!(($t6=ok$1)!==undefined&&$t6!==false)){gc$1.color=text;
gc$1.fillText($S.match(tr(t$2.$[2]), "^[\x01-\x7fÂ-ô][\x80-¿]*"),(r$4.x+9),(r$4.y+5));
}
}}
y$3=(y$3+24);
let b$2=brush();
if((($t7=b$2)!==undefined&&$t7!==false)){let less=area("size",((x$4+iw)-48),y$3,14,14),more=area("size",((x$4+iw)-14),y$3,14,14);
$t8=(-1);$t9=1;less.d=$t8;more.d=$t9;
gc$1.color=text;
gc$1.fillText(tr("Size"),x$4,(y$3+Math.floor((((14-th))/2))));
let n=$L.tostring(b$2.size);
gc$1.fillText(n,(((x$4+iw)-24)-Math.floor((gc$1.measureText(n).width/2))),(y$3+Math.floor((((14-th))/2))));
{const $i1a=new T([undefined,less,more]).$;if($i1a!==undefined)for(let $i1=1;;$i1++){let r$5=$i1a[$i1];if(r$5===undefined)break;let _=$i1;C$0.rect(gc$1,"buttonset_item_normal",rect(r$5),80,80,88);
gc$1.color=text;
C$0.triangle(gc$1,(r$5.x+7),(r$5.y+6),3,((r$5.d<0)?"left":"right"));
}}
y$3=(y$3+18);
}
let c$3=hsv();
let sv=area("sv",x$4,(y$3+1),iw,64);
gc$1.drawImage(svImage(c$3.h),$L.Rectangle(0,0,SVW,SVH),rect(sv));
frame(gc$1,sv);
let px=Math.floor((sv.x+(c$3.s*((sv.w-1))))),py=Math.floor((sv.y+(((1-c$3.v))*((sv.h-1)))));
gc$1.color=(($t10=(((c$3.v>0.6)&&(c$3.s<0.5))&&$L.Color($set(new T(),{r:0,g:0,b:0}))))===undefined||$t10===false?$L.Color($set(new T(),{r:255,g:255,b:255})):$t10);
gc$1.strokeRect($L.Rectangle((px-2),(py-2),5,5));
y$3=(y$3+70);
let hue=area("hue",x$4,y$3,iw,9);
gc$1.drawImage(hueImage(),$L.Rectangle(0,0,36,1),rect(hue));
frame(gc$1,hue);
gc$1.color=$L.Color($set(new T(),{r:255,g:255,b:255}));
gc$1.strokeRect($L.Rectangle((Math.floor((hue.x+((c$3.h/360)*((hue.w-1)))))-1),(hue.y-1),3,(hue.h+2)));
y$3=(y$3+14);
let fg=$L.app.fgColor,bg=$L.app.bgColor;
let back=area("swap",(x$4+14),(y$3+6),24,12,"Swap Colors");
let front=$set(new T(),{x:x$4,y:y$3,w:24,h:12});
{const $i2a=new T([undefined,new T([undefined,back,bg]),new T([undefined,front,fg])]).$;if($i2a!==undefined)for(let $i2=1;;$i2++){let s$3=$i2a[$i2];if(s$3===undefined)break;let _$1=$i2;gc$1.color=$L.Color($set(new T(),{r:s$3.$[2].red,g:s$3.$[2].green,b:s$3.$[2].blue}));
gc$1.fillRect(rect(s$3.$[1]));
frame(gc$1,s$3.$[1]);
}}
gc$1.color=text;
gc$1.fillText($L.string.format("#%02x%02x%02x",fg.red,fg.green,fg.blue),(x$4+46),(y$3+Math.floor((((18-th))/2))));
y$3=(y$3+24);
let pal=palette();
if(!(($t11=pal)!==undefined&&$t11!==false)){return;
}
let n$1=$N(pal),cell=12;
let cols=Math.floor((((iw-1))/cell));
let rows=Math.max(1,Math.floor((((((y0+h$3)-4)-y$3))/cell)));
let all=Math.ceil((n$1/cols));
e$2.palRow=Math.max(0,Math.min((all-rows),(($t12=e$2.palRow)===undefined||$t12===false?0:$t12)));
area("pal",x$4,y$3,(cols*cell),(Math.min(rows,(all-e$2.palRow))*cell)).cols=cols;
let mark;
for(let i$3=(e$2.palRow*cols),i$3$e=(Math.min(n$1,(((e$2.palRow+rows))*cols))-1);i$3<=i$3$e;i$3++){let k=pal.getColor(i$3);
let at=(i$3-(e$2.palRow*cols));
let r$6=$L.Rectangle((x$4+($mod(at,cols)*cell)),(y$3+(Math.floor(at/cols)*cell)),(cell-1),(cell-1));
if((k.alpha===0)){gc$1.color=$L.Color($set(new T(),{r:110,g:110,b:118}));
gc$1.fillRect(r$6);
gc$1.color=$L.Color($set(new T(),{r:70,g:70,b:78}));
gc$1.fillRect($L.Rectangle(r$6.x,r$6.y,5,5));
gc$1.fillRect($L.Rectangle((r$6.x+5),(r$6.y+5),6,6));
}else{gc$1.color=$L.Color($set(new T(),{r:k.red,g:k.green,b:k.blue}));
gc$1.fillRect(r$6);
}
if((!(($t13=mark)!==undefined&&$t13!==false)&&(($t14=same(k,fg))!==undefined&&$t14!==false))){mark=r$6;
}
}
if((($t15=mark)!==undefined&&$t15!==false)){gc$1.color=$L.Color($set(new T(),{r:0,g:0,b:0}));
gc$1.strokeRect($L.Rectangle(mark.x,mark.y,mark.width,mark.height));
gc$1.color=$L.Color($set(new T(),{r:255,g:255,b:255}));
gc$1.strokeRect($L.Rectangle((mark.x-1),(mark.y-1),(mark.width+2),(mark.height+2)));
}
if((rows<all)){gc$1.color=$L.Color($set(new T(),{r:120,g:120,b:132}));
gc$1.fillRect($L.Rectangle(((x0+w)-4),(y$3+(((rows*cell)*e$2.palRow)/all)),2,(((rows*cell)*rows)/all)));
}
};
P.over=function(x$5,y$4){let $t1,$t2;
let e$3=E();
return($t1=(($t2=e$3.colorRect)===undefined||$t2===false?$t2:inside(e$3.colorRect,x$5,y$4)),$r=undefined,$t1);
};
let drag=function(ev){let $t1,$t2;
let e$4=E();
let r$7=e$4.cdrag.r,c$4=hsv();
let kx=clamp((((ev.x-r$7.x))/((r$7.w-1)))),ky=clamp((((ev.y-r$7.y))/((r$7.h-1))));
if((r$7.id==="sv")){setHsv(c$4.h,kx,(1-ky));
}else if((r$7.id==="hue")){setHsv(Math.min(359,(kx*360)),c$4.s,c$4.v);
}else if(((r$7.id==="pal")&&(($t1=inside(r$7,ev.x,ev.y))!==undefined&&$t1!==false))){let i$4=((((e$4.palRow+Math.floor(((ev.y-r$7.y))/12)))*r$7.cols)+Math.floor(((ev.x-r$7.x))/12));
if((i$4<$N(palette()))){if((($t2=e$4.cdrag.right)!==undefined&&$t2!==false)){$L.app.bgColor=entry(i$4);
}else{$L.app.fgColor=entry(i$4);
}
}
}
$r=undefined;};
P.down=function(ev$1){let $t1,$t2,$t3,$t4;
let e$5=E();
{const $i3a=(($t1=e$5.colorAreas)===undefined||$t1===false?new T():$t1).$;if($i3a!==undefined)for(let $i3=1;;$i3++){let r$8=$i3a[$i3];if(r$8===undefined)break;let _$2=$i3;if((($t2=inside(r$8,ev$1.x,ev$1.y))!==undefined&&$t2!==false)){if((r$8.id==="tool")){$L.app.tool=r$8.tool;
C$0.paintTool();
}else if((r$8.id==="size")){let b$3=brush();
b$3.size=Math.max(1,Math.min(64,(b$3.size+r$8.d)));
}else if((r$8.id==="swap")){let f=$L.Color($L.app.fgColor),b$4=$L.Color($L.app.bgColor);
$t3=b$4;$t4=f;$L.app.fgColor=$t3;$L.app.bgColor=$t4;
}else{e$5.drag="color";
e$5.cdrag=$set(new T(),{r:r$8,right:(ev$1.button===$L.MouseButton.RIGHT)});
drag(ev$1);
}
break;
}
}}
e$5.dlg.repaint();
$r=undefined;};
P.move=function(ev$2){drag(ev$2);
E().dlg.repaint();
$r=undefined;};
P.wheel=function(ev$3){let $t1,$t2;
let e$6=E();
e$6.palRow=(((($t1=e$6.palRow)===undefined||$t1===false?0:$t1))+(((((($t2=ev$3.deltaY)===undefined||$t2===false?0:$t2))>0)?1:(-1))));
e$6.dlg.repaint();
};
return P;
},
edit: function(){let X=new T();
let ekey=function(a,b){let $t1,$t2,$t3;
if((a>b)){$t1=b;$t2=a;a=$t1;b=$t2;
}
return($t3=((a*65536)+b),$r=undefined,$t3);
};
X.selectedVerts=function(obj,sel){let $t1;
let vs=new T();
{const $i0t=sel;for(const $i0 of $K($i0t)){let $i0v=$G($i0t,$i0);if($i0v===undefined)continue;let fi=$i0;let f=$G(obj.faces,fi);
if((($t1=f)!==undefined&&$t1!==false)){{const $i1a=f.v.$;if($i1a!==undefined)for(let $i1=1;;$i1++){let vi=$i1a[$i1];if(vi===undefined)break;let _=$i1;$S_(vs,vi,true);
}}
}
}}
return vs;
};
X.extrude=function(obj$1,sel$1,dist,faceNormal){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11;
let selList=new T();
{const $i2t=sel$1;for(const $i2 of $K($i2t)){let $i2v=$G($i2t,$i2);if($i2v===undefined)continue;let fi$1=$i2;if((($t1=$G(obj$1.faces,fi$1))!==undefined&&$t1!==false)){$P(selList,fi$1);
}
}}
$L.table.sort(selList);
if(($N(selList)===0)){return new T();
}
let nx=0,ny=0,nz=0;
{const $i3a=selList.$;if($i3a!==undefined)for(let $i3=1;;$i3++){let fi$2=$i3a[$i3];if(fi$2===undefined)break;let _$1=$i3;let a$1=($t2=[...$X(faceNormal(obj$1.verts,$G(obj$1.faces,fi$2)))])[0],b$1=$t2[1],c=$t2[2];
$t3=(nx+a$1);$t4=(ny+b$1);$t5=(nz+c);nx=$t3;ny=$t4;nz=$t5;
}}
let l=Math.sqrt((((nx*nx)+(ny*ny))+(nz*nz)));
if((l<1e-9)){return new T();
}
$t6=((nx/l)*dist);$t7=((ny/l)*dist);$t8=((nz/l)*dist);nx=$t6;ny=$t7;nz=$t8;
let count=new T();
{const $i4a=selList.$;if($i4a!==undefined)for(let $i4=1;;$i4++){let fi$3=$i4a[$i4];if(fi$3===undefined)break;let _$2=$i4;let f$1=$G(obj$1.faces,fi$3);
let n=$N(f$1.v);
for(let k=1,k$e=n;k<=k$e;k++){let key=ekey($G(f$1.v,k),$G(f$1.v,($mod(k,n)+1)));
$S_(count,key,(((($t9=$G(count,key))===undefined||$t9===false?0:$t9))+1));
}
}}
let dup=new T();
{const $i5a=selList.$;if($i5a!==undefined)for(let $i5=1;;$i5++){let fi$4=$i5a[$i5];if(fi$4===undefined)break;let _$3=$i5;{const $i6a=$G(obj$1.faces,fi$4).v.$;if($i6a!==undefined)for(let $i6=1;;$i6++){let vi$1=$i6a[$i6];if(vi$1===undefined)break;let _$4=$i6;if(!(($t10=$G(dup,vi$1))!==undefined&&$t10!==false)){let p=$G(obj$1.verts,vi$1);
$P(obj$1.verts,new T([undefined,(p.$[1]+nx),(p.$[2]+ny),(p.$[3]+nz)]));
$S_(dup,vi$1,$N(obj$1.verts));
}
}}
}}
let sides=new T();
{const $i7a=selList.$;if($i7a!==undefined)for(let $i7=1;;$i7++){let fi$5=$i7a[$i7];if(fi$5===undefined)break;let _$5=$i7;let f$2=$G(obj$1.faces,fi$5);
let n$1=$N(f$2.v);
for(let k$1=1,k$1$e=n$1;k$1<=k$1$e;k$1++){let a$2=$G(f$2.v,k$1),b$2=$G(f$2.v,($mod(k$1,n$1)+1));
if(($G(count,ekey(a$2,b$2))===1)){let side=$set(new T(),{v:new T([undefined,a$2,b$2,$G(dup,b$2),$G(dup,a$2)])});
if((($t11=f$2.uv)!==undefined&&$t11!==false)){let ua=$G(f$2.uv,k$1),ub=$G(f$2.uv,($mod(k$1,n$1)+1));
side.uv=new T([undefined,new T([undefined,ua.$[1],ua.$[2]]),new T([undefined,ub.$[1],ub.$[2]]),new T([undefined,ub.$[1],ub.$[2]]),new T([undefined,ua.$[1],ua.$[2]])]);
}
$P(obj$1.faces,side);
$P(sides,$N(obj$1.faces));
}
}
}}
{const $i8a=selList.$;if($i8a!==undefined)for(let $i8=1;;$i8++){let fi$6=$i8a[$i8];if(fi$6===undefined)break;let _$6=$i8;let f$3=$G(obj$1.faces,fi$6);
{const $i9a=f$3.v.$;if($i9a!==undefined)for(let $i9=1;;$i9++){let vi$2=$i9a[$i9];if(vi$2===undefined)break;let k$2=$i9;$S_(f$3.v,k$2,$G(dup,vi$2));
}}
}}
return sides;
};
X.deleteFaces=function(obj$2,sel$2){let $t1,$t2;
let keep=new T();
{const $i10a=obj$2.faces.$;if($i10a!==undefined)for(let $i10=1;;$i10++){let f$4=$i10a[$i10];if(f$4===undefined)break;let fi$7=$i10;if(!(($t1=$G(sel$2,fi$7))!==undefined&&$t1!==false)){$P(keep,f$4);
}
}}
obj$2.faces=keep;
let used=new T();
{const $i11a=keep.$;if($i11a!==undefined)for(let $i11=1;;$i11++){let f$5=$i11a[$i11];if(f$5===undefined)break;let _$7=$i11;{const $i12a=f$5.v.$;if($i12a!==undefined)for(let $i12=1;;$i12++){let vi$3=$i12a[$i12];if(vi$3===undefined)break;let _$8=$i12;$S_(used,vi$3,true);
}}
}}
let remap=new T(),nv=new T();
{const $i13a=obj$2.verts.$;if($i13a!==undefined)for(let $i13=1;;$i13++){let p$1=$i13a[$i13];if(p$1===undefined)break;let vi$4=$i13;if((($t2=$G(used,vi$4))!==undefined&&$t2!==false)){$P(nv,p$1);
$S_(remap,vi$4,$N(nv));
}
}}
obj$2.verts=nv;
{const $i14a=keep.$;if($i14a!==undefined)for(let $i14=1;;$i14++){let f$6=$i14a[$i14];if(f$6===undefined)break;let _$9=$i14;{const $i15a=f$6.v.$;if($i15a!==undefined)for(let $i15=1;;$i15++){let vi$5=$i15a[$i15];if(vi$5===undefined)break;let k$3=$i15;$S_(f$6.v,k$3,$G(remap,vi$5));
}}
}}
};
return X;
},
flags: function(){let F=$set(new T(),{SIZE:14});
let COLORS=$set(new T(),{w:$L.Color($set(new T(),{r:252,g:251,b:243})),r:$L.Color($set(new T(),{r:157,g:67,b:67})),b:$L.Color($set(new T(),{r:13,g:47,b:135})),g:$L.Color($set(new T(),{r:48,g:124,b:74})),y:$L.Color($set(new T(),{r:232,g:188,b:72})),k:$L.Color($set(new T(),{r:24,g:22,b:28}))});
let build=function(rows){let img=$L.Image(F.SIZE,F.SIZE,$L.ColorMode.RGB);
{const $i0a=rows.$;if($i0a!==undefined)for(let $i0=1;;$i0++){let row=$i0a[$i0];if(row===undefined)break;let y=$i0;for(let x=1,x$e=$N(row);x<=x$e;x++){img.drawPixel((x-1),(y-1),$G(COLORS,$S.sub(row, x,x)));
}
}}
return img;
};
F.en=build(new T([undefined,"rwbbbbrrwbbbww","rrwbbbrrwbbwwr","wrrwrbwrwbwrrw","brrwwwwrwwrrww","bbrrwwwrwrrwbb","wwwwwwwrwwwwbb","rrrrrrrrrrrrrr","bbrrwwrrwwrrrr","bbbwwrrrwrrbbb","bbwwrrwrwwrrbb","bwwrrwwrwwwrwb","wwrrbbwrwrwwrw","wrrbbbwrwbwwwr","rrbbbbwrwbbwww"]));
F.tr=build(new T([undefined,"rrrrrrrrrrrrrr","rrrrrrrrrrrrrr","rrrrrrrrrrrrrr","rrrwwwwwwrrrrr","rrwwrrrrrrrrrr","rwwrrrrrrrrwrr","rwwrrrrrrrwwwr","rwwrrrrrrrwwrr","rwwrrrrrrrwrwr","rrwwrrrrrrrrrr","rrwwwwrrwrrrrr","rrrrwwwwrrrrrr","rrrrrrrrrrrrrr","rrrrrrrrrrrrrr"]));
F.fr=build(new T([undefined,"bbbbbwwwwrrrrr","bbbbbwwwwrrrrr","bbbbbwwwwrrrrr","bbbbbwwwwrrrrr","bbbbbwwwwrrrrr","bbbbbwwwwrrrrr","bbbbbwwwwrrrrr","bbbbbwwwwrrrrr","bbbbbwwwwrrrrr","bbbbbwwwwrrrrr","bbbbbwwwwrrrrr","bbbbbwwwwrrrrr","bbbbbwwwwrrrrr","bbbbbwwwwrrrrr"]));
F.es=build(new T([undefined,"rrrrrrrrrrrrrr","rrrrrrrrrrrrrr","rrrrrrrrrrrrrr","rrrrrrrrrrrrrr","yyyyyyyyyyyyyy","yyyrryyyyyyyyy","yyrwwryyyyyyyy","yyrwwryyyyyyyy","yyyrryyyyyyyyy","yyyyyyyyyyyyyy","rrrrrrrrrrrrrr","rrrrrrrrrrrrrr","rrrrrrrrrrrrrr","rrrrrrrrrrrrrr"]));
F.de=build(new T([undefined,"kkkkkkkkkkkkkk","kkkkkkkkkkkkkk","kkkkkkkkkkkkkk","kkkkkkkkkkkkkk","kkkkkkkkkkkkkk","rrrrrrrrrrrrrr","rrrrrrrrrrrrrr","rrrrrrrrrrrrrr","rrrrrrrrrrrrrr","yyyyyyyyyyyyyy","yyyyyyyyyyyyyy","yyyyyyyyyyyyyy","yyyyyyyyyyyyyy","yyyyyyyyyyyyyy"]));
F.zh=build(new T([undefined,"rrrrrrrrrrrrrr","rrrrrrryrrrrrr","rrryrrrryrrrrr","rrryrrrrrrrrrr","ryyyyyrrrrrrrr","rryyyrrryrrrrr","rryryrryrrrrrr","rrrrrrrrrrrrrr","rrrrrrrrrrrrrr","rrrrrrrrrrrrrr","rrrrrrrrrrrrrr","rrrrrrrrrrrrrr","rrrrrrrrrrrrrr","rrrrrrrrrrrrrr"]));
F.it=build(new T([undefined,"gggggwwwwrrrrr","gggggwwwwrrrrr","gggggwwwwrrrrr","gggggwwwwrrrrr","gggggwwwwrrrrr","gggggwwwwrrrrr","gggggwwwwrrrrr","gggggwwwwrrrrr","gggggwwwwrrrrr","gggggwwwwrrrrr","gggggwwwwrrrrr","gggggwwwwrrrrr","gggggwwwwrrrrr","gggggwwwwrrrrr"]));
F.ru=build(new T([undefined,"wwwwwwwwwwwwww","wwwwwwwwwwwwww","wwwwwwwwwwwwww","wwwwwwwwwwwwww","wwwwwwwwwwwwww","bbbbbbbbbbbbbb","bbbbbbbbbbbbbb","bbbbbbbbbbbbbb","bbbbbbbbbbbbbb","rrrrrrrrrrrrrr","rrrrrrrrrrrrrr","rrrrrrrrrrrrrr","rrrrrrrrrrrrrr","rrrrrrrrrrrrrr"]));
F.ja=build(new T([undefined,"wwwwwwwwwwwwww","wwwwwwwwwwwwww","wwwwwwwwwwwwww","wwwwwrrrrwwwww","wwwwrrrrrrwwww","wwwrrrrrrrrwww","wwwrrrrrrrrwww","wwwrrrrrrrrwww","wwwrrrrrrrrwww","wwwwrrrrrrwwww","wwwwwrrrrwwwww","wwwwwwwwwwwwww","wwwwwwwwwwwwww","wwwwwwwwwwwwww"]));
F.ko=build(new T([undefined,"wwwwwwwwwwwwww","wwkwwwwwwwwkww","wkwkwwwwwwkwkw","kwkwwwwwwwwkwk","wkwwwrrrrwwwkw","wwwwrrrrrrwwww","wwwwrrrbbrwwww","wwwwbrrbbbwwww","wwwwbbbbbbwwww","wkwwwbbbbwwwkw","kwkwwwwwwwwkwk","wkwkwwwwwwkwkw","wwkwwwwwwwwkww","wwwwwwwwwwwwww"]));
return F;
},
font: function(){let Z=new T();
Z.wrap=function(gc){return gc;
};
return Z;
},
gizmo: function(){let G$0=new T();
let render,tr;
G$0.COLORS=new T([undefined,new T([undefined,235,70,70]),new T([undefined,90,210,90]),new T([undefined,70,130,255])]);
G$0.HOT=new T([undefined,255,220,60]);
G$0.ARROW=18;
G$0.RING_SEGS=48;
G$0.ROT_SNAP=$L.math.rad(15);
G$0.init=function(r,t){let $t1,$t2;
$t1=r;$t2=t;render=$t1;tr=$t2;
};
let axisVec=function(a){if((a===1)){return($r=[1,0,0])[0];
}else if((a===2)){return($r=[0,1,0])[0];
}
return($r=[0,0,1])[0];
};
let proj=function(V,x,y,z){let $t1,$t2,$t3;
let cx=($t1=[...$X(render.toCam(V.S,x,y,z))])[0],cy=$t1[1],cz=$t1[2];
if((cz<render.NEAR)){return($t2=undefined,$r=undefined,$t2);
}
let sx=($t3=[...$X(render.project(V.S,cx,cy,cz))])[0],sy=$t3[1];
return($r=[((sx*V.scale)+V.ox),((sy*V.scale)+V.oy)])[0];
};
G$0.proj=proj;
let screenAxis=function(V$1,p,a$1){let $t1,$t2,$t3,$t4,$t5;
let ax=($t1=[...$X(axisVec(a$1))])[0],ay=$t1[1],az=$t1[2];
let e=0.01;
let x1=($t2=[...$X(proj(V$1,p.$[1],p.$[2],p.$[3]))])[0],y1=$t2[1];
let x2=($t3=[...$X(proj(V$1,(p.$[1]+(ax*e)),(p.$[2]+(ay*e)),(p.$[3]+(az*e))))])[0],y2=$t3[1];
if((!(($t4=x1)!==undefined&&$t4!==false)||!(($t5=x2)!==undefined&&$t5!==false))){return($r=[0,0])[0];
}
return($r=[(((x2-x1))/e),(((y2-y1))/e)])[0];
};
G$0.bounds=function(verts,set){let $t1,$t2,$t3;
let mn=new T([undefined,$L.math.huge,$L.math.huge,$L.math.huge]);
let mx=new T([undefined,(-$L.math.huge),(-$L.math.huge),(-$L.math.huge)]);
{const $i0a=verts.$;if($i0a!==undefined)for(let $i0=1;;$i0++){let p$1=$i0a[$i0];if(p$1===undefined)break;let vi=$i0;if((!(($t1=set)!==undefined&&$t1!==false)||(($t2=$G(set,vi))!==undefined&&$t2!==false))){for(let k=1,k$e=3;k<=k$e;k++){if(($G(p$1,k)<$G(mn,k))){$S_(mn,k,$G(p$1,k));
}
if(($G(p$1,k)>$G(mx,k))){$S_(mx,k,$G(p$1,k));
}
}
}
}}
if((mn.$[1]===$L.math.huge)){return($t3=undefined,$r=undefined,$t3);
}
return($r=[mn,mx])[0];
};
G$0.boxEdges=function(V$2,mn$1,mx$1){let $t1,$t2,$t3,$t4,$t5;
let c=new T();
for(let i=0,i$e=7;i<=i$e;i++){let x$1=(($t1=(((((i&1)>>>0))===0)&&mn$1.$[1]))===undefined||$t1===false?mx$1.$[1]:$t1);
let y$1=(($t2=(((((i&2)>>>0))===0)&&mn$1.$[2]))===undefined||$t2===false?mx$1.$[2]:$t2);
let z$1=(($t3=(((((i&4)>>>0))===0)&&mn$1.$[3]))===undefined||$t3===false?mx$1.$[3]:$t3);
$S_(c,i,new T([undefined,...$X(proj(V$2,x$1,y$1,z$1))]));
}
let pairs_=new T([undefined,new T([undefined,0,1]),new T([undefined,2,3]),new T([undefined,4,5]),new T([undefined,6,7]),new T([undefined,0,2]),new T([undefined,1,3]),new T([undefined,4,6]),new T([undefined,5,7]),new T([undefined,0,4]),new T([undefined,1,5]),new T([undefined,2,6]),new T([undefined,3,7])]);
let out=new T();
{const $i1a=pairs_.$;if($i1a!==undefined)for(let $i1=1;;$i1++){let e$1=$i1a[$i1];if(e$1===undefined)break;let _=$i1;let a$2=$G(c,e$1.$[1]),b=$G(c,e$1.$[2]);
if(((($t4=a$2.$[1])!==undefined&&$t4!==false)&&(($t5=b.$[1])!==undefined&&$t5!==false))){$P(out,new T([undefined,a$2.$[1],a$2.$[2],b.$[1],b.$[2]]));
}
}}
return out;
};
G$0.build=function(kind,verts$1,set$1,V$3,pivot){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22;
let mn$2=($t1=[...$X(G$0.bounds(verts$1,set$1))])[0],mx$2=$t1[1];
if(!(($t2=mn$2)!==undefined&&$t2!==false)){return undefined;
}
let c$1=new T([undefined,(((mn$2.$[1]+mx$2.$[1]))/2),(((mn$2.$[2]+mx$2.$[2]))/2),(((mn$2.$[3]+mx$2.$[3]))/2)]);
let gz=$set(new T(),{kind:kind,mn:mn$2,mx:mx$2,c:c$1,handles:new T()});
if(((kind==="move")||(kind==="scale"))){for(let a$3=1,a$3$e=3;a$3<=a$3$e;a$3++){let len=($G(mx$2,a$3)-$G(mn$2,a$3));
{const $i2a=new T([undefined,1,(-1)]).$;if($i2a!==undefined)for(let $i2=1;;$i2++){let sg=$i2a[$i2];if(sg===undefined)break;let _$1=$i2;if(!((kind==="scale")&&(len<1e-6))){let fc=new T([undefined,c$1.$[1],c$1.$[2],c$1.$[3]]);
$S_(fc,a$3,(($t3=((sg>0)&&$G(mx$2,a$3)))===undefined||$t3===false?$G(mn$2,a$3):$t3));
let x$2=($t4=[...$X(proj(V$3,fc.$[1],fc.$[2],fc.$[3]))])[0],y$2=$t4[1];
if((($t5=x$2)!==undefined&&$t5!==false)){let vx=($t6=[...$X(screenAxis(V$3,fc,a$3))])[0],vy=$t6[1];
$t7=(vx*sg);$t8=(vy*sg);vx=$t7;vy=$t8;
let l=Math.sqrt(((vx*vx)+(vy*vy)));
let dx,dy;
if((l<1e-3)){$t9=0;$t10=(-1);dx=$t9;dy=$t10;
}else{$t11=(vx/l);$t12=(vy/l);dx=$t11;dy=$t12;
}
let h=$set(new T(),{axis:a$3,sign:sg,x0:x$2,y0:y$2});
if((kind==="move")){$t13=(x$2+(dx*G$0.ARROW));$t14=(y$2+(dy*G$0.ARROW));h.x1=$t13;h.y1=$t14;
}else{$t15=(x$2+(dx*12));$t16=(y$2+(dy*12));h.x1=$t15;h.y1=$t16;
}
$P(gz.handles,h);
}
}
}}
}
}else{let ext=Math.max((mx$2.$[1]-mn$2.$[1]),(mx$2.$[2]-mn$2.$[2]),(mx$2.$[3]-mn$2.$[3]));
let r$1=Math.max(0.25,(ext*0.6));
if((($t17=pivot)!==undefined&&$t17!==false)){c$1=new T([undefined,pivot.$[1],pivot.$[2],pivot.$[3]]);
gz.c=c$1;
}
for(let a$4=1,a$4$e=3;a$4<=a$4$e;a$4++){let u=new T([undefined,...$X(axisVec(($mod(a$4,3)+1)))]);
let w=new T([undefined,...$X(axisVec(($mod(((a$4+1)),3)+1)))]);
let pts=new T();
for(let i$1=0,i$1$e=G$0.RING_SEGS;i$1<=i$1$e;i$1++){let t$1=(((i$1/G$0.RING_SEGS)*$L.math.pi)*2);
let cs=Math.cos(t$1),sn=Math.sin(t$1);
let x$3=($t18=[...$X(proj(V$3,(c$1.$[1]+(r$1*(((cs*u.$[1])+(sn*w.$[1]))))),(c$1.$[2]+(r$1*(((cs*u.$[2])+(sn*w.$[2]))))),(c$1.$[3]+(r$1*(((cs*u.$[3])+(sn*w.$[3])))))))])[0],y$3=$t18[1];
$P(pts,((($t19=x$3)!==undefined&&$t19!==false)?new T([undefined,x$3,y$3]):false));
}
$P(gz.handles,$set(new T(),{axis:a$4,ring:pts}));
}
$t21=($t20=[...$X(proj(V$3,c$1.$[1],c$1.$[2],c$1.$[3]))])[0];$t22=$t20[1];gz.cx=$t21;gz.cy=$t22;
}
return gz;
};
let segDist=function(px,py,x1$1,y1$1,x2$1,y2$1){let $t1;
let dx$1=(x2$1-x1$1),dy$1=(y2$1-y1$1);
let l2=((dx$1*dx$1)+(dy$1*dy$1));
let t$2=0;
if((l2>0)){t$2=Math.max(0,Math.min(1,((((((px-x1$1))*dx$1)+(((py-y1$1))*dy$1)))/l2)));
}
let qx=((x1$1+(dx$1*t$2))-px),qy=((y1$1+(dy$1*t$2))-py);
return($t1=Math.sqrt(((qx*qx)+(qy*qy))),$r=undefined,$t1);
};
G$0.segDist=segDist;
G$0.hit=function(gz$1,x$4,y$4){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
if(!(($t1=gz$1)!==undefined&&$t1!==false)){return($t2=undefined,$r=undefined,$t2);
}
let best,bd=7;
{const $i3a=gz$1.handles.$;if($i3a!==undefined)for(let $i3=1;;$i3++){let h$1=$i3a[$i3];if(h$1===undefined)break;let _$2=$i3;let d;
if((($t3=h$1.ring)!==undefined&&$t3!==false)){d=$L.math.huge;
for(let i$2=1,i$2$e=($N(h$1.ring)-1);i$2<=i$2$e;i$2++){let a$5=$G(h$1.ring,i$2),b$1=$G(h$1.ring,(i$2+1));
if(((($t4=a$5)!==undefined&&$t4!==false)&&(($t5=b$1)!==undefined&&$t5!==false))){d=Math.min(d,segDist(x$4,y$4,a$5.$[1],a$5.$[2],b$1.$[1],b$1.$[2]));
}
}
}else if((gz$1.kind==="move")){d=segDist(x$4,y$4,h$1.x0,h$1.y0,h$1.x1,h$1.y1);
let e$2=(Math.sqrt((Math.pow(((x$4-h$1.x1)),2)+Math.pow(((y$4-h$1.y1)),2)))-3);
if((e$2<d)){d=e$2;
}
}else{d=(Math.sqrt((Math.pow(((x$4-h$1.x1)),2)+Math.pow(((y$4-h$1.y1)),2)))-2);
}
if((d<bd)){$t6=h$1;$t7=d;best=$t6;bd=$t7;
}
}}
return($t8=best,$r=undefined,$t8);
};
let col=function(c$2,a$6){let $t1,$t2;
return($t1=$L.Color($set(new T(),{r:c$2.$[1],g:c$2.$[2],b:c$2.$[3],a:(($t2=a$6)===undefined||$t2===false?255:$t2)})),$r=undefined,$t1);
};
G$0.draw=function(gc,gz$2,hot){let $t1,$t2,$t3,$t4,$t5,$t6,$t7;
if(!(($t1=gz$2)!==undefined&&$t1!==false)){return;
}
{const $i4a=gz$2.handles.$;if($i4a!==undefined)for(let $i4=1;;$i4++){let h$2=$i4a[$i4];if(h$2===undefined)break;let _$3=$i4;let c$3=(($t2=((h$2===hot)&&G$0.HOT))===undefined||$t2===false?$G(G$0.COLORS,h$2.axis):$t2);
gc.color=col(c$3);
if((($t3=h$2.ring)!==undefined&&$t3!==false)){gc.strokeWidth=((h$2===hot)?2:1);
gc.beginPath();
let pen=false;
{const $i5a=h$2.ring.$;if($i5a!==undefined)for(let $i5=1;;$i5++){let p$2=$i5a[$i5];if(p$2===undefined)break;let _$4=$i5;if((($t4=p$2)!==undefined&&$t4!==false)){if((($t5=pen)!==undefined&&$t5!==false)){gc.lineTo(p$2.$[1],p$2.$[2]);
}else{gc.moveTo(p$2.$[1],p$2.$[2]);
pen=true;
}
}else{pen=false;
}
}}
gc.stroke();
}else if((gz$2.kind==="move")){gc.strokeWidth=((h$2===hot)?2:1);
gc.beginPath();
gc.moveTo(h$2.x0,h$2.y0);
gc.lineTo(h$2.x1,h$2.y1);
gc.stroke();
let dx$2=(h$2.x1-h$2.x0),dy$2=(h$2.y1-h$2.y0);
let l$1=Math.sqrt(((dx$2*dx$2)+(dy$2*dy$2)));
if((l$1>0)){$t6=(dx$2/l$1);$t7=(dy$2/l$1);dx$2=$t6;dy$2=$t7;
}
let s=((h$2===hot)?5:4);
gc.beginPath();
gc.moveTo((h$2.x1+(dx$2*s)),(h$2.y1+(dy$2*s)));
gc.lineTo((h$2.x1-((dy$2*s)*0.6)),(h$2.y1+((dx$2*s)*0.6)));
gc.lineTo((h$2.x1+((dy$2*s)*0.6)),(h$2.y1-((dx$2*s)*0.6)));
gc.closePath();
gc.fill();
}else{gc.strokeWidth=1;
gc.beginPath();
gc.moveTo(h$2.x0,h$2.y0);
gc.lineTo(h$2.x1,h$2.y1);
gc.stroke();
let s$1=((h$2===hot)?4:3);
gc.fillRect($L.Rectangle(Math.floor((h$2.x1-s$1)),Math.floor((h$2.y1-s$1)),(s$1*2),(s$1*2)));
gc.color=$L.Color($set(new T(),{r:20,g:20,b:30,a:255}));
gc.strokeRect($L.Rectangle(Math.floor((h$2.x1-s$1)),Math.floor((h$2.y1-s$1)),(s$1*2),(s$1*2)));
}
}}
gc.strokeWidth=1;
};
G$0.begin=function(gz$3,h$3,verts$2,set$2,V$4,mx$3,my){let $t1,$t2,$t3,$t4,$t5,$t6;
let orig=new T();
{const $i6a=verts$2.$;if($i6a!==undefined)for(let $i6=1;;$i6++){let p$3=$i6a[$i6];if(p$3===undefined)break;let vi$1=$i6;$S_(orig,vi$1,new T([undefined,p$3.$[1],p$3.$[2],p$3.$[3]]));
}}
let d$1=$set(new T(),{gz:gz$3,h:h$3,orig:orig,set:set$2,mx0:mx$3,my0:my,acc:0});
if((($t1=h$3.ring)!==undefined&&$t1!==false)){d$1.a0=$L.math.atan((my-gz$3.cy),(mx$3-gz$3.cx));
d$1.prev=d$1.a0;
let ax$1=($t2=[...$X(axisVec(h$3.axis))])[0],ay$1=$t2[1],az$1=$t2[2];
let f=(((ax$1*V$4.S.fx)+(ay$1*V$4.S.fy))+(az$1*V$4.S.fz));
d$1.rsign=((f<0)?(-1):1);
}else{let fc$1=new T([undefined,gz$3.c.$[1],gz$3.c.$[2],gz$3.c.$[3]]);
$S_(fc$1,h$3.axis,(($t3=((h$3.sign>0)&&$G(gz$3.mx,h$3.axis)))===undefined||$t3===false?$G(gz$3.mn,h$3.axis):$t3));
$t5=($t4=[...$X(screenAxis(V$4,fc$1,h$3.axis))])[0];$t6=$t4[1];d$1.svx=$t5;d$1.svy=$t6;
}
return d$1;
};
let snapv=function(v,step){let $t1;
if(((($t1=step)!==undefined&&$t1!==false)&&(step>0))){return (Math.floor(((v/step)+0.5))*step);
}
return v;
};
G$0.update=function(d$2,verts$3,mx$4,my$1,grid){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22,$t23,$t24,$t25,$t26;
let h$4=d$2.h,gz$4=d$2.gz,orig$1=d$2.orig,set$3=d$2.set;
let a$7=h$4.axis;
if((($t1=h$4.ring)!==undefined&&$t1!==false)){let ang=$L.math.atan((my$1-gz$4.cy),(mx$4-gz$4.cx));
let dd=(ang-d$2.prev);
if((dd>$L.math.pi)){dd=(dd-(2*$L.math.pi));
}else if((dd<(-$L.math.pi))){dd=(dd+(2*$L.math.pi));
}
d$2.prev=ang;
d$2.acc=(d$2.acc+dd);
let th=(d$2.rsign*d$2.acc);
th=(Math.floor(((th/G$0.ROT_SNAP)+0.5))*G$0.ROT_SNAP);
let cs$1=Math.cos(th),sn$1=Math.sin(th);
let c$4=gz$4.c;
{const $i7t=orig$1;for(const $i7 of $K($i7t)){let q=$G($i7t,$i7);if(q===undefined)continue;let vi$2=$i7;if((!(($t2=set$3)!==undefined&&$t2!==false)||(($t3=$G(set$3,vi$2))!==undefined&&$t3!==false))){let x$5=(q.$[1]-c$4.$[1]),y$5=(q.$[2]-c$4.$[2]),z$2=(q.$[3]-c$4.$[3]);
let nx=x$5,ny=y$5,nz=z$2;
if((a$7===1)){$t4=((y$5*cs$1)-(z$2*sn$1));$t5=((y$5*sn$1)+(z$2*cs$1));ny=$t4;nz=$t5;
}else if((a$7===2)){$t6=((x$5*cs$1)+(z$2*sn$1));$t7=(((-x$5)*sn$1)+(z$2*cs$1));nx=$t6;nz=$t7;
}else{$t8=((x$5*cs$1)-(y$5*sn$1));$t9=((x$5*sn$1)+(y$5*cs$1));nx=$t8;ny=$t9;
}
let p$4=$G(verts$3,vi$2);
$t10=(c$4.$[1]+nx);$t11=(c$4.$[2]+ny);$t12=(c$4.$[3]+nz);$S_(p$4,1,$t10);$S_(p$4,2,$t11);$S_(p$4,3,$t12);
}
}}
return tr("Rotate %s: %dÂ°",$G((new T([undefined,"X","Y","Z"])),a$7),Math.floor(($L.math.deg(th)+0.5)));
}
let l2$1=((d$2.svx*d$2.svx)+(d$2.svy*d$2.svy));
let t$3=0;
if((l2$1>1e-9)){t$3=((((((mx$4-d$2.mx0))*d$2.svx)+(((my$1-d$2.my0))*d$2.svy)))/l2$1);
}
if((gz$4.kind==="move")){t$3=snapv(t$3,grid);
{const $i8t=orig$1;for(const $i8 of $K($i8t)){let q$1=$G($i8t,$i8);if(q$1===undefined)continue;let vi$3=$i8;if((!(($t13=set$3)!==undefined&&$t13!==false)||(($t14=$G(set$3,vi$3))!==undefined&&$t14!==false))){let p$5=$G(verts$3,vi$3);
$t15=q$1.$[1];$t16=q$1.$[2];$t17=q$1.$[3];$S_(p$5,1,$t15);$S_(p$5,2,$t16);$S_(p$5,3,$t17);
$S_(p$5,a$7,($G(q$1,a$7)+t$3));
}
}}
return tr("Move %s: %+.3f",$G((new T([undefined,"X","Y","Z"])),a$7),t$3);
}
let L0=($G(gz$4.mx,a$7)-$G(gz$4.mn,a$7));
let L=(L0+(t$3*h$4.sign));
let minL=(($t18=(($t19=((($t20=grid)===undefined||$t20===false?$t20:(grid>0))))===undefined||$t19===false?$t19:grid))===undefined||$t18===false?0.01:$t18);
L=snapv(L,grid);
if((L<minL)){L=minL;
}
let fixed=(($t21=((h$4.sign>0)&&$G(gz$4.mn,a$7)))===undefined||$t21===false?$G(gz$4.mx,a$7):$t21);
let k$1=(L/L0);
{const $i9t=orig$1;for(const $i9 of $K($i9t)){let q$2=$G($i9t,$i9);if(q$2===undefined)continue;let vi$4=$i9;if((!(($t22=set$3)!==undefined&&$t22!==false)||(($t23=$G(set$3,vi$4))!==undefined&&$t23!==false))){let p$6=$G(verts$3,vi$4);
$t24=q$2.$[1];$t25=q$2.$[2];$t26=q$2.$[3];$S_(p$6,1,$t24);$S_(p$6,2,$t25);$S_(p$6,3,$t26);
$S_(p$6,a$7,(fixed+((($G(q$2,a$7)-fixed))*k$1)));
}
}}
return tr("Scale %s: %.3f",$G((new T([undefined,"X","Y","Z"])),a$7),L);
};
return G$0;
},
glbin: function(){let I=new T();
let tr,anim;
I.init=function(t,a){let $t1,$t2;
$t1=t;$t2=a;tr=$t1;anim=$t2;
};
let floor=$L.math.floor,max=$L.math.max,min=$L.math.min,abs=$L.math.abs,sqrt=$L.math.sqrt;
let ESC=$set(new T(),{b:"\x08",f:"\x0c",n:"\n",r:"\x0d",t:"\x09"});
let decode=function(s){let $t1;
let pos=1,value;
let skip=function(){let $t1;
pos=(($t1=$S.find(s, "[^ \x09\x0d\n]",pos))===undefined||$t1===false?($N(s)+1):$t1);
return $S.sub(s, pos,pos);
};
let text=function(){let $t1,$t2,$t3,$t4,$t5;
let out=new T(),i=(pos+1);
while(true){let a$1=(($t1=$S.find(s, "[\"\\]",i))===undefined||$t1===false?$L.error("json"):$t1);
$P(out,$S.sub(s, i,(a$1-1)));
if(($S.byte(s, a$1)===34)){pos=(a$1+1);
return($t2=$L.table.concat(out),$r=undefined,$t2);
}
let c=$S.sub(s, (a$1+1),(a$1+1));
i=(a$1+2);
if((c==="u")){let code=(($t3=$L.tonumber($S.sub(s, (a$1+2),(a$1+5)),16))===undefined||$t3===false?63:$t3);
i=(a$1+6);
if((((code>=0xD800)&&(code<0xDC00))&&($S.sub(s, i,(i+1))==="\\u"))){code=((0x10000+(((((code-0xD800))<<10)>>>0)))+((((($t4=$L.tonumber($S.sub(s, (i+2),(i+5)),16))===undefined||$t4===false?0xDC00:$t4))-0xDC00)));
i=(i+6);
}
$P(out,$L.utf8.char(code));
}else{$P(out,(($t5=$G(ESC,c))===undefined||$t5===false?c:$t5));
}
}
$r=undefined;};
value=function(){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9;
let c$1=skip();
if((c$1==="\"")){return($t1=text(),$r=undefined,$t1);
}
if(((c$1==="{")||(c$1==="["))){let t$1=new T(),close=((c$1==="{")?"}":"]"),n=0;
pos=(pos+1);
if((skip()===close)){pos=(pos+1);
return($t2=t$1,$r=undefined,$t2);
}
while(true){if((c$1==="{")){skip();
let k=text();
if((skip()!==":")){$L.error("json");
}
pos=(pos+1);
$S_(t$1,k,value());
}else{n=(n+1);
$S_(t$1,n,value());
}
let d=skip();
pos=(pos+1);
if((d===close)){return($t3=t$1,$r=undefined,$t3);
}else if((d!==",")){$L.error("json");
}
}
}
let w=(($t4=$S.match(s, "^[%w%.%+%-]+",pos))===undefined||$t4===false?$L.error("json"):$t4);
pos=(pos+$N(w));
if((w==="true")){return($t5=true,$r=undefined,$t5);
}else if((w==="false")){return($t6=false,$r=undefined,$t6);
}else if((w==="null")){return($t7=undefined,$r=undefined,$t7);
}
return($t8=(($t9=$L.tonumber(w))===undefined||$t9===false?$L.error("json"):$t9),$r=undefined,$t8);
};
return($t1=value(),$r=undefined,$t1);
};
I.decode=decode;
let KINDS=$tab(new T(),[[5120,new T([undefined,"b",1,127])],[5121,new T([undefined,"B",1,255])],[5122,new T([undefined,"h",2,32767])],[5123,new T([undefined,"H",2,65535])],[5125,new T([undefined,"I4",4])],[5126,new T([undefined,"f",4])]]);
let COUNT=$set(new T(),{SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16});
let rows=function(g,i$1){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
let a$2=$G(g.json.accessors,(i$1+1));
let kind=$G(KINDS,a$2.componentType),n$1=$G(COUNT,a$2.type);
let out$1=new T();
if(!(($t1=a$2.bufferView)!==undefined&&$t1!==false)){for(let r=1,r$e=a$2.count;r<=r$e;r++){$S_(out$1,r,new T());
for(let k$1=1,k$1$e=n$1;k$1<=k$1$e;k$1++){$S_($G(out$1,r),k$1,0);
}
}
return($t2=out$1,$r=undefined,$t2);
}
let v=$G(g.json.bufferViews,(a$2.bufferView+1));
let stride=(($t3=v.byteStride)===undefined||$t3===false?(n$1*kind.$[2]):$t3);
let at=((((($t4=v.byteOffset)===undefined||$t4===false?0:$t4))+((($t5=a$2.byteOffset)===undefined||$t5===false?0:$t5)))+1),fmt=("<"+$str($S.rep(kind.$[1], n$1)));
for(let r$1=1,r$1$e=a$2.count;r$1<=r$1$e;r$1++){let row=new T([undefined,...$X($L.string.unpack(fmt,g.bin,at))]);
$S_(row,(n$1+1),undefined);
if(((($t6=a$2.normalized)!==undefined&&$t6!==false)&&(($t7=kind.$[3])!==undefined&&$t7!==false))){for(let k$2=1,k$2$e=n$1;k$2<=k$2$e;k$2++){$S_(row,k$2,max((-1),($G(row,k$2)/kind.$[3])));
}
}
$S_(out$1,r$1,row);
at=(at+stride);
}
return($t8=out$1,$r=undefined,$t8);
};
let mul=function(a$3,b){let m=new T(),x=a$3.m,y=b.m;
for(let i$2=0,i$2$e=2;i$2<=i$2$e;i$2++){for(let j=1,j$e=3;j<=j$e;j++){$S_(m,((i$2*3)+j),((($G(x,((i$2*3)+1))*$G(y,j))+($G(x,((i$2*3)+2))*$G(y,(3+j))))+($G(x,((i$2*3)+3))*$G(y,(6+j)))));
}
}
return $set(new T(),{m:m,t:new T([undefined,...$X(anim.move(a$3,b.t.$[1],b.t.$[2],b.t.$[3]))])});
};
let inverse=function(a$4){let $t1,$t2,$t3,$t4;
let m$1=anim.inverse(a$4.m);
if(!(($t1=m$1)!==undefined&&$t1!==false)){return($t2=undefined,$r=undefined,$t2);
}
let w$1=$set(new T(),{m:m$1,t:new T([undefined,0,0,0])});
let x$1=($t3=[...$X(anim.move(w$1,a$4.t.$[1],a$4.t.$[2],a$4.t.$[3]))])[0],y$1=$t3[1],z=$t3[2];
w$1.t=new T([undefined,(-x$1),(-y$1),(-z)]);
return($t4=w$1,$r=undefined,$t4);
};
let fromList=function(M){return $set(new T(),{m:new T([undefined,M.$[1],M.$[5],M.$[9],M.$[2],M.$[6],M.$[10],M.$[3],M.$[7],M.$[11]]),t:new T([undefined,M.$[13],M.$[14],M.$[15]])});
};
let fromTRS=function(p,r$2,s$1){let $t1,$t2;
let l=sqrt(((((r$2.$[1]*r$2.$[1])+(r$2.$[2]*r$2.$[2]))+(r$2.$[3]*r$2.$[3]))+(r$2.$[4]*r$2.$[4])));
if((l<1e-9)){$t1=new T([undefined,0,0,0,1]);$t2=1;r$2=$t1;l=$t2;
}
let m$2=anim.qmat(new T([undefined,(r$2.$[1]/l),(r$2.$[2]/l),(r$2.$[3]/l),(r$2.$[4]/l)]));
for(let i$3=0,i$3$e=2;i$3<=i$3$e;i$3++){for(let j$1=1,j$1$e=3;j$1<=j$1$e;j$1++){$S_(m$2,((i$3*3)+j$1),($G(m$2,((i$3*3)+j$1))*$G(s$1,j$1)));
}
}
return $set(new T(),{m:m$2,t:new T([undefined,p.$[1],p.$[2],p.$[3]])});
};
let worlds=function(g$1,over){let W=new T();
let get=function(i$4,depth){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12;
if((($t1=$G(W,i$4))!==undefined&&$t1!==false)){return $G(W,i$4);
}
let n$2=$G(g$1.json.nodes,i$4),o=(($t2=(($t3=over)===undefined||$t3===false?$t3:$G(over,i$4)))===undefined||$t2===false?new T():$t2);
let w$2;
if(((($t4=n$2.matrix)!==undefined&&$t4!==false)&&!(($t5=$L.next(o))!==undefined&&$t5!==false))){w$2=fromList(n$2.matrix);
}else{w$2=fromTRS((($t6=(($t7=o.translation)===undefined||$t7===false?n$2.translation:$t7))===undefined||$t6===false?new T([undefined,0,0,0]):$t6),(($t8=(($t9=o.rotation)===undefined||$t9===false?n$2.rotation:$t9))===undefined||$t8===false?new T([undefined,0,0,0,1]):$t8),(($t10=(($t11=o.scale)===undefined||$t11===false?n$2.scale:$t11))===undefined||$t10===false?new T([undefined,1,1,1]):$t10));
}
if(((($t12=$G(g$1.parent,i$4))!==undefined&&$t12!==false)&&(depth<200))){w$2=mul(get($G(g$1.parent,i$4),(depth+1)),w$2);
}
$S_(W,i$4,w$2);
return w$2;
};
for(let i$5=1,i$5$e=$N(g$1.json.nodes);i$5<=i$5$e;i$5++){get(i$5,0);
}
return W;
};
let srgb=function(v$1){v$1=max(0,...$X(min(1,v$1)));
return ((v$1<=0.0031308)?(v$1*12.92):((1.055*Math.pow(v$1,((1/2.4))))-0.055));
};
let lookOf=function(g$2,color,image){let $t1,$t2;
let r$3=floor(((srgb(color.$[1])*255)+0.5)),gr=floor(((srgb(color.$[2])*255)+0.5)),b$1=floor(((srgb(color.$[3])*255)+0.5));
let key=($str(((($t1=image)===undefined||$t1===false?(-1):$t1)))+(":"+($str(r$3)+(","+($str(gr)+(","+$str(b$1)))))));
if(!(($t2=$G(g$2.looks,key))!==undefined&&$t2!==false)){$S_(g$2.looks,key,$set(new T(),{image:image,r:r$3,g:gr,b:b$1}));
$L.table.insert(g$2.looks,$G(g$2.looks,key));
}
return $G(g$2.looks,key);
};
let material=function(g$3,i$6){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16;
let m$3=(($t1=(($t2=(($t3=i$6)===undefined||$t3===false?$t3:g$3.json.materials))===undefined||$t2===false?$t2:$G(g$3.json.materials,(i$6+1))))===undefined||$t1===false?new T():$t1);
let old=(($t4=m$3.extensions)===undefined||$t4===false?$t4:m$3.extensions.KHR_materials_pbrSpecularGlossiness);
let p$1=(($t5=(($t6=m$3.pbrMetallicRoughness)===undefined||$t6===false?(($t7=old)===undefined||$t7===false?$t7:$set(new T(),{baseColorFactor:old.diffuseFactor,baseColorTexture:old.diffuseTexture})):$t6))===undefined||$t5===false?new T():$t5);
let out$2=$set(new T(),{color:(($t8=p$1.baseColorFactor)===undefined||$t8===false?new T([undefined,1,1,1,1]):$t8),double:m$3.doubleSided});
let t$2=p$1.baseColorTexture;
let tex=(($t9=(($t10=t$2)===undefined||$t10===false?$t10:g$3.json.textures))===undefined||$t9===false?$t9:$G(g$3.json.textures,(t$2.index+1)));
if((($t11=tex)!==undefined&&$t11!==false)){out$2.image=tex.source;
{const $i0t=(($t12=tex.extensions)===undefined||$t12===false?new T():$t12);for(const $i0 of $K($i0t)){let e=$G($i0t,$i0);if(e===undefined)continue;let _=$i0;out$2.image=(($t13=out$2.image)===undefined||$t13===false?e.source:$t13);
}}
out$2.set=(($t14=t$2.texCoord)===undefined||$t14===false?0:$t14);
out$2.move=(($t15=t$2.extensions)===undefined||$t15===false?$t15:t$2.extensions.KHR_texture_transform);
}
return($t16=out$2,$r=undefined,$t16);
};
let normal=function(V,a$5,b$2,c$2){let $t1,$t2,$t3,$t4,$t5;
$t1=$G(V,a$5);$t2=$G(V,b$2);$t3=$G(V,c$2);a$5=$t1;b$2=$t2;c$2=$t3;
let x1=(b$2.$[1]-a$5.$[1]),y1=(b$2.$[2]-a$5.$[2]),z1=(b$2.$[3]-a$5.$[3]),x2=(c$2.$[1]-a$5.$[1]),y2=(c$2.$[2]-a$5.$[2]),z2=(c$2.$[3]-a$5.$[3]);
let x$2=((y1*z2)-(z1*y2)),y$2=((z1*x2)-(x1*z2)),z$1=((x1*y2)-(y1*x2));
let l$1=sqrt((((x$2*x$2)+(y$2*y$2))+(z$1*z$1)));
if((l$1<1e-14)){return($t4=undefined,$r=undefined,$t4);
}
return($t5=new T([undefined,(x$2/l$1),(y$2/l$1),(z$1/l$1)]),$r=undefined,$t5);
};
let dot=function(a$6,b$3){let $t1;
return($t1=(((a$6.$[1]*b$3.$[1])+(a$6.$[2]*b$3.$[2]))+(a$6.$[3]*b$3.$[3])),$r=undefined,$t1);
};
let quads=function(o$1){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14;
let V$1=o$1.verts,F=o$1.faces;
let edges=new T(),list=new T(),N=new T();
{const $i1a=F.$;if($i1a!==undefined)for(let $i1=1;;$i1++){let f=$i1a[$i1];if(f===undefined)break;let fi=$i1;$S_(N,fi,normal(V$1,f.v.$[1],f.v.$[2],f.v.$[3]));
for(let k$3=1,k$3$e=3;k$3<=k$3$e;k$3++){$S_(edges,($str($G(f.v,k$3))+(">"+$str($G(f.v,($mod(k$3,3)+1))))),new T([undefined,fi,k$3]));
}
}}
{const $i2a=F.$;if($i2a!==undefined)for(let $i2=1;;$i2++){let f$1=$i2a[$i2];if(f$1===undefined)break;let fi$1=$i2;for(let k$4=1,k$4$e=3;k$4<=k$4$e;k$4++){let a$7=$G(f$1.v,k$4),b$4=$G(f$1.v,($mod(k$4,3)+1));
let e$1=((a$7<b$4)&&$G(edges,($str(b$4)+(">"+$str(a$7)))));
if(((((((($t1=e$1)!==undefined&&$t1!==false)&&(e$1.$[1]!==fi$1))&&(($t2=$G(N,fi$1))!==undefined&&$t2!==false))&&(($t3=$G(N,e$1.$[1]))!==undefined&&$t3!==false))&&(dot($G(N,fi$1),$G(N,e$1.$[1]))>0.9999))&&($G(F,e$1.$[1]).look===f$1.look))){let p$2=$G(V$1,a$7),q=$G(V$1,b$4);
$P(list,new T([undefined,fi$1,k$4,e$1.$[1],e$1.$[2],((Math.pow(((p$2.$[1]-q.$[1])),2)+Math.pow(((p$2.$[2]-q.$[2])),2))+Math.pow(((p$2.$[3]-q.$[3])),2)),$N(list)]));
}
}
}}
$L.table.sort(list,function(x$3,y$3){let $t1,$t2;
if((abs((x$3.$[5]-y$3.$[5]))>1e-9)){return($t1=(x$3.$[5]>y$3.$[5]),$r=undefined,$t1);
}
return($t2=(x$3.$[6]<y$3.$[6]),$r=undefined,$t2);
});
let used=new T(),new$0=new T();
let near=function(f$2,i$7,h,j$2){let $t1,$t2,$t3,$t4,$t5,$t6;
if((!(($t1=f$2.uv)!==undefined&&$t1!==false)||!(($t2=h.uv)!==undefined&&$t2!==false))){return($t3=(!(($t4=f$2.uv)!==undefined&&$t4!==false)&&!(($t5=h.uv)!==undefined&&$t5!==false)),$r=undefined,$t3);
}
return($t6=((abs(($G(f$2.uv,i$7).$[1]-$G(h.uv,j$2).$[1]))<1e-4)&&(abs(($G(f$2.uv,i$7).$[2]-$G(h.uv,j$2).$[2]))<1e-4)),$r=undefined,$t6);
};
{const $i3a=list.$;if($i3a!==undefined)for(let $i3=1;;$i3++){let e$2=$i3a[$i3];if(e$2===undefined)break;let _$1=$i3;let f$3=$G(F,e$2.$[1]),h$1=$G(F,e$2.$[3]);
let a$8=e$2.$[2],b$5=($mod(e$2.$[2],3)+1),c$3=($mod(((e$2.$[2]+1)),3)+1);
let hb=e$2.$[4],ha=($mod(e$2.$[4],3)+1),d$1=($mod(((e$2.$[4]+1)),3)+1);
if((((!(($t4=$G(used,f$3))!==undefined&&$t4!==false)&&!(($t5=$G(used,h$1))!==undefined&&$t5!==false))&&(($t6=near(f$3,a$8,h$1,ha))!==undefined&&$t6!==false))&&(($t7=near(f$3,b$5,h$1,hb))!==undefined&&$t7!==false))){let v$2=new T([undefined,$G(f$3.v,a$8),$G(h$1.v,d$1),$G(f$3.v,b$5),$G(f$3.v,c$3)]);
let ok=(v$2.$[2]!==v$2.$[4]);
for(let k$5=1,k$5$e=4;k$5<=k$5$e;k$5++){let n$3=(($t8=ok)===undefined||$t8===false?$t8:normal(V$1,$G(v$2,k$5),$G(v$2,($mod(k$5,4)+1)),$G(v$2,($mod(((k$5+1)),4)+1))));
if((!(($t9=n$3)!==undefined&&$t9!==false)||(dot(n$3,$G(N,e$2.$[1]))<0.9))){ok=false;
}
}
if((($t10=ok)!==undefined&&$t10!==false)){$t12=$set(new T(),{v:v$2,uv:(($t11=f$3.uv)===undefined||$t11===false?$t11:new T([undefined,$G(f$3.uv,a$8),$G(h$1.uv,d$1),$G(f$3.uv,b$5),$G(f$3.uv,c$3)])),look:f$3.look});$t13=true;$S_(used,f$3,$t12);$S_(used,h$1,$t13);
}
}
}}
{const $i4a=F.$;if($i4a!==undefined)for(let $i4=1;;$i4++){let f$4=$i4a[$i4];if(f$4===undefined)break;let _$2=$i4;let u=$G(used,f$4);
if((u!==true)){$P(new$0,(($t14=u)===undefined||$t14===false?f$4:$t14));
}
}}
o$1.faces=new$0;
};
let points=function(g$4,prim){let $t1,$t2;
let i$8=prim.attributes.POSITION;
$S_(g$4.points,i$8,(($t1=$G(g$4.points,i$8))===undefined||$t1===false?rows(g$4,i$8):$t1));
return($t2=$G(g$4.points,i$8),$r=undefined,$t2);
};
let addPrimitive=function(g$5,o$2,prim$1,place,flip){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18;
let mode=(($t1=prim$1.mode)===undefined||$t1===false?4:$t1);
if((((mode<4)||!(($t2=prim$1.attributes)!==undefined&&$t2!==false))||!(($t3=prim$1.attributes.POSITION)!==undefined&&$t3!==false))){return;
}
let P=points(g$5,prim$1);
let mat=material(g$5,prim$1.material);
let set=(($t4=mat.image)===undefined||$t4===false?$t4:$G(prim$1.attributes,("TEXCOORD_"+$str(((($t5=(($t6=mat.move)===undefined||$t6===false?$t6:mat.move.texCoord))===undefined||$t5===false?mat.set:$t5))))));
let UV=(($t7=set)===undefined||$t7===false?$t7:rows(g$5,set));
let C$0=(($t8=prim$1.attributes.COLOR_0)===undefined||$t8===false?$t8:rows(g$5,prim$1.attributes.COLOR_0));
let idx=new T();
if((($t9=prim$1.indices)!==undefined&&$t9!==false)){{const $i5a=rows(g$5,prim$1.indices).$;if($i5a!==undefined)for(let $i5=1;;$i5++){let r$4=$i5a[$i5];if(r$4===undefined)break;let i$9=$i5;$S_(idx,i$9,(r$4.$[1]+1));
}}
}else{for(let i$10=1,i$10$e=$N(P);i$10<=i$10$e;i$10++){$S_(idx,i$10,i$10);
}
}
if((($t10=mat.double)!==undefined&&$t10!==false)){o$2.doubleSided=true;
}
if(((($t11=UV)!==undefined&&$t11!==false)&&(($t12=mat.move)!==undefined&&$t12!==false))){let off=(($t13=mat.move.offset)===undefined||$t13===false?new T([undefined,0,0]):$t13),sc=(($t14=mat.move.scale)===undefined||$t14===false?new T([undefined,1,1]):$t14);
let c$4=Math.cos((($t15=mat.move.rotation)===undefined||$t15===false?0:$t15)),s$2=Math.sin((($t16=mat.move.rotation)===undefined||$t16===false?0:$t16));
{const $i6a=UV.$;if($i6a!==undefined)for(let $i6=1;;$i6++){let q$1=$i6a[$i6];if(q$1===undefined)break;let _$3=$i6;let x$4=(q$1.$[1]*sc.$[1]),y$4=(q$1.$[2]*sc.$[2]);
$t17=(((x$4*c$4)+(y$4*s$2))+off.$[1]);$t18=(((y$4*c$4)-(x$4*s$2))+off.$[2]);$S_(q$1,1,$t17);$S_(q$1,2,$t18);
}}
}
let mn=o$2.mn,step=(50000/o$2.size),map=new T();
let part=o$2.prims;
let point=function(i$11){let $t1,$t2,$t3;
if((($t1=$G(map,i$11))!==undefined&&$t1!==false)){return $G(map,i$11);
}
let p$3=(($t2=$G(P,i$11))===undefined||$t2===false?$L.error("index"):$t2);
let key$1=$L.string.format("%d %d %d",floor(((((p$3.$[1]-mn.$[1]))*step)+0.5)),floor(((((p$3.$[2]-mn.$[2]))*step)+0.5)),...$X(floor(((((p$3.$[3]-mn.$[3]))*step)+0.5))));
if(!(($t3=$G(part,key$1))!==undefined&&$t3!==false)){$P(o$2.verts,new T([undefined,...$X(place(p$3,i$11))]));
$S_(part,key$1,$N(o$2.verts));
}
$S_(map,i$11,$G(part,key$1));
return $G(map,i$11);
};
let face=function(a$9,b$6,c$5){let $t1,$t2,$t3,$t4,$t5,$t6,$t7;
if((($t1=flip)!==undefined&&$t1!==false)){$t2=c$5;$t3=b$6;b$6=$t2;c$5=$t3;
}
let v$3=new T([undefined,point(a$9),point(b$6),point(c$5)]);
if(((((v$3.$[1]===v$3.$[2])||(v$3.$[2]===v$3.$[3]))||(v$3.$[3]===v$3.$[1]))||!(($t4=normal(o$2.verts,v$3.$[1],v$3.$[2],v$3.$[3]))!==undefined&&$t4!==false))){{$r=undefined;return;}
}
let f$5=$set(new T(),{v:v$3});
let color$1=mat.color;
if((($t5=C$0)!==undefined&&$t5!==false)){color$1=new T();
for(let k$6=1,k$6$e=3;k$6<=k$6$e;k$6++){$S_(color$1,k$6,(($G(mat.color,k$6)*((($G($G(C$0,a$9),k$6)+$G($G(C$0,b$6),k$6))+$G($G(C$0,c$5),k$6))))/3));
}
}
if((($t6=UV)!==undefined&&$t6!==false)){let u$1=floor((min($G(UV,a$9).$[1],$G(UV,b$6).$[1],$G(UV,c$5).$[1])+1e-4)),w$3=floor((min($G(UV,a$9).$[2],$G(UV,b$6).$[2],$G(UV,c$5).$[2])+1e-4));
f$5.uv=new T();
{const $i7a=new T([undefined,a$9,b$6,c$5]).$;if($i7a!==undefined)for(let $i7=1;;$i7++){let i$12=$i7a[$i7];if(i$12===undefined)break;let k$7=$i7;$S_(f$5.uv,k$7,new T([undefined,max(0,...$X(min(1,($G(UV,i$12).$[1]-u$1)))),...$X(max(0,...$X(min(1,($G(UV,i$12).$[2]-w$3)))))]));
}}
}
f$5.look=lookOf(g$5,color$1,(($t7=UV)===undefined||$t7===false?$t7:mat.image));
$P(o$2.faces,f$5);
g$5.faces=(g$5.faces+1);
$r=undefined;};
if((mode===4)){for(let i$13=1,i$13$e=($N(idx)-2);i$13<=i$13$e;i$13+=3){face($G(idx,i$13),$G(idx,(i$13+1)),$G(idx,(i$13+2)));
}
}else if((mode===5)){for(let i$14=1,i$14$e=($N(idx)-2);i$14<=i$14$e;i$14++){if(($mod(i$14,2)===1)){face($G(idx,i$14),$G(idx,(i$14+1)),$G(idx,(i$14+2)));
}else{face($G(idx,(i$14+1)),$G(idx,i$14),$G(idx,(i$14+2)));
}
}
}else{for(let i$15=2,i$15$e=($N(idx)-1);i$15<=i$15$e;i$15++){face(idx.$[1],$G(idx,i$15),$G(idx,(i$15+1)));
}
}
};
let det=function(m$4){let $t1;
return($t1=(((m$4.$[1]*(((m$4.$[5]*m$4.$[9])-(m$4.$[6]*m$4.$[8]))))-(m$4.$[2]*(((m$4.$[4]*m$4.$[9])-(m$4.$[6]*m$4.$[7])))))+(m$4.$[3]*(((m$4.$[4]*m$4.$[8])-(m$4.$[5]*m$4.$[7]))))),$r=undefined,$t1);
};
let sampler=function(g$6,s$3){let $t1;
let T$0=rows(g$6,s$3.input),V$2=rows(g$6,s$3.output);
let how=(($t1=s$3.interpolation)===undefined||$t1===false?"LINEAR":$t1);
return($r=[function(t$3,turns){let $t1,$t2,$t3,$t4,$t5;
let n$4=$N(T$0);
let i$16=1;
while(((i$16<n$4)&&($G(T$0,(i$16+1)).$[1]<=(t$3+1e-6)))){i$16=(i$16+1);
}
let cubic=(how==="CUBICSPLINE");
let val=function(k$8){let $t1,$t2;
return($t1=$G(V$2,((($t2=cubic)!==undefined&&$t2!==false)?((k$8*3)-1):k$8)),$r=undefined,$t1);
};
if((((i$16===n$4)||(t$3<=T$0.$[1].$[1]))||(how==="STEP"))){return($t1=val(i$16),$r=undefined,$t1);
}
let a$10=val(i$16),b$7=val((i$16+1)),h$2=($G(T$0,(i$16+1)).$[1]-$G(T$0,i$16).$[1]);
let x$5=(((t$3-$G(T$0,i$16).$[1]))/h$2),out$3=new T();
let sign=1;
if(((($t2=turns)!==undefined&&$t2!==false)&&!(($t3=cubic)!==undefined&&$t3!==false))){let d$2=0;
for(let k$9=1,k$9$e=4;k$9<=k$9$e;k$9++){d$2=(d$2+($G(a$10,k$9)*$G(b$7,k$9)));
}
if((d$2<0)){sign=(-1);
}
}
for(let k$10=1,k$10$e=$N(a$10);k$10<=k$10$e;k$10++){if((($t4=cubic)!==undefined&&$t4!==false)){let q$2=(x$5*x$5),c$6=((x$5*x$5)*x$5);
$S_(out$3,k$10,((((((((2*c$6)-(3*q$2))+1))*$G(a$10,k$10))+(((((c$6-(2*q$2))+x$5))*h$2)*$G($G(V$2,(i$16*3)),k$10)))+((((3*q$2)-(2*c$6)))*$G(b$7,k$10)))+((((c$6-q$2))*h$2)*$G($G(V$2,((i$16*3)+1)),k$10))));
}else{$S_(out$3,k$10,($G(a$10,k$10)+(((($G(b$7,k$10)*sign)-$G(a$10,k$10)))*x$5)));
}
}
return($t5=out$3,$r=undefined,$t5);
},T$0,how])[0];
};
let RATES=new T([undefined,8,10,12,15,20,24,25,30,60]);
let poseFrom=function(L,P$1){let $t1;
let m$5=L.m,k$11=anim.rest();
for(let j$3=1,j$3$e=3;j$3<=j$3$e;j$3++){$S_(k$11.s,j$3,sqrt(((Math.pow($G(m$5,j$3),2)+Math.pow($G(m$5,(3+j$3)),2))+Math.pow($G(m$5,(6+j$3)),2))));
}
let R=new T();
for(let i$17=0,i$17$e=2;i$17<=i$17$e;i$17++){for(let j$4=1,j$4$e=3;j$4<=j$4$e;j$4++){$S_(R,((i$17*3)+j$4),($G(m$5,((i$17*3)+j$4))/max(1e-9,$G(k$11.s,j$4))));
}
}
k$11.r=anim.matq(R);
let x$6=($t1=[...$X(anim.move(L,P$1.$[1],P$1.$[2],P$1.$[3]))])[0],y$5=$t1[1],z$2=$t1[2];
k$11.p=new T([undefined,(x$6-P$1.$[1]),(y$5-P$1.$[2]),(z$2-P$1.$[3])]);
return k$11;
};
let off$1=function(a$11,b$8,size){let d$3=0;
for(let i$18=1,i$18$e=3;i$18<=i$18$e;i$18++){d$3=max(d$3,(abs(($G(a$11.p,i$18)-$G(b$8.p,i$18)))/((size*0.002))),(abs(($G(a$11.s,i$18)-$G(b$8.s,i$18)))/0.005));
}
let q$3=abs(((((a$11.r.$[1]*b$8.r.$[1])+(a$11.r.$[2]*b$8.r.$[2]))+(a$11.r.$[3]*b$8.r.$[3]))+(a$11.r.$[4]*b$8.r.$[4])));
return max(d$3,(((1-q$3))/1e-5));
};
let fitKeys=function(poses,len,loop,size$1,hold){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10;
let clip=$set(new T(),{len:len,loop:loop,tracks:new T()});
let still=true;
for(let f$6=1,f$6$e=len;f$6<=f$6$e;f$6++){if((off$1($G(poses,f$6),anim.rest(),size$1)>1)){still=false;
break;
}
}
if((($t1=still)!==undefined&&$t1!==false)){return undefined;
}
if((($t2=hold)!==undefined&&$t2!==false)){for(let f$7=1,f$7$e=len;f$7<=f$7$e;f$7++){if(((f$7===1)||(off$1($G(poses,f$7),$G(poses,(f$7-1)),size$1)>1))){anim.setKey(clip,"x",f$7,$G(poses,f$7),"step");
}
}
return clip.tracks.x;
}
anim.setKey(clip,"x",1,poses.$[1]);
if(!(($t3=loop)!==undefined&&$t3!==false)){anim.setKey(clip,"x",len,$G(poses,len));
}
while(true){let add=new T(),worst=1,at$1;
for(let f$8=1,f$8$e=len;f$8<=f$8$e;f$8++){if((($t4=anim.keyAt(clip,"x",f$8))!==undefined&&$t4!==false)){if((($t5=at$1)!==undefined&&$t5!==false)){$P(add,at$1);
}
$t6=1;$t7=undefined;worst=$t6;at$1=$t7;
}else{let d$4=off$1($G(poses,f$8),anim.sample(clip,"x",f$8),size$1);
if((d$4>worst)){$t8=d$4;$t9=f$8;worst=$t8;at$1=$t9;
}
}
}
if((($t10=at$1)!==undefined&&$t10!==false)){$P(add,at$1);
}
if(($N(add)===0)){return clip.tracks.x;
}
{const $i8a=add.$;if($i8a!==undefined)for(let $i8=1;;$i8++){let f$9=$i8a[$i8];if(f$9===undefined)break;let _$4=$i8;anim.setKey(clip,"x",f$9,$G(poses,f$9));
}}
}
};
let clips=function(g$7,objs,W0,size$2){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21;
let out$4=new T();
{const $i9a=(($t1=g$7.json.animations)===undefined||$t1===false?new T():$t1).$;if($i9a!==undefined)for(let $i9=1;;$i9++){let a$12=$i9a[$i9];if(a$12===undefined)break;let ai=$i9;let chans=new T(),last=0,times=new T(),hold$1=true;
{const $i10a=a$12.channels.$;if($i10a!==undefined)for(let $i10=1;;$i10++){let c$7=$i10a[$i10];if(c$7===undefined)break;let _$5=$i10;if(((($t2=c$7.target.node)!==undefined&&$t2!==false)&&(c$7.target.path!=="weights"))){let fn=($t3=[...$X(sampler(g$7,$G(a$12.samplers,(c$7.sampler+1))))])[0],T$1=$t3[1],how$1=$t3[2];
$P(chans,$set(new T(),{node:(c$7.target.node+1),path:c$7.target.path,fn:fn}));
if((how$1!=="STEP")){hold$1=false;
}
{const $i11a=T$1.$;if($i11a!==undefined)for(let $i11=1;;$i11++){let t$4=$i11a[$i11];if(t$4===undefined)break;let _$6=$i11;$S_(times,t$4.$[1],true);
last=max(last,t$4.$[1]);
}}
}
}}
if(($N(chans)>0)){let x$7=(($t4=a$12.extras)===undefined||$t4===false?new T():$t4);
let fps=$L.tonumber(x$7.fps);
{const $i12a=((($t5=fps)!==undefined&&$t5!==false)?new T():RATES).$;if($i12a!==undefined)for(let $i12=1;;$i12++){let r$5=$i12a[$i12];if(r$5===undefined)break;let _$7=$i12;let all=true;
{const $i13t=times;for(const $i13 of $K($i13t)){let $i13v=$G($i13t,$i13);if($i13v===undefined)continue;let t$5=$i13;if((abs(((t$5*r$5)-floor(((t$5*r$5)+0.5))))>0.03)){all=false;
break;
}
}}
if((($t6=all)!==undefined&&$t6!==false)){fps=r$5;
break;
}
}}
fps=max(1,...$X(min(60,...$X(floor((($t7=fps)===undefined||$t7===false?30:$t7))))));
let len$1=max(1,...$X(min(998,...$X(floor(((last*fps)+0.5))))));
let poses$1=new T();
for(let f$10=1,f$10$e=(len$1+1);f$10<=f$10$e;f$10++){let over$1=new T();
{const $i14a=chans.$;if($i14a!==undefined)for(let $i14=1;;$i14++){let c$8=$i14a[$i14];if(c$8===undefined)break;let _$8=$i14;$S_(over$1,c$8.node,(($t8=$G(over$1,c$8.node))===undefined||$t8===false?new T():$t8));
$S_($G(over$1,c$8.node),c$8.path,c$8.fn(min(last,(((f$10-1))/fps)),(c$8.path==="rotation")));
}}
let W$1=worlds(g$7,over$1),D=new T();
{const $i15a=objs.$;if($i15a!==undefined)for(let $i15=1;;$i15++){let o$3=$i15a[$i15];if(o$3===undefined)break;let i$19=$i15;$S_(D,i$19,(($t9=(($t10=o$3.back)===undefined||$t10===false?$t10:mul($G(W$1,o$3.node),o$3.back)))===undefined||$t9===false?undefined:$t9));
}}
$S_(poses$1,f$10,new T());
{const $i16a=objs.$;if($i16a!==undefined)for(let $i16=1;;$i16++){let o$4=$i16a[$i16];if(o$4===undefined)break;let i$20=$i16;let L$1=$G(D,i$20);
let up=(($t11=(($t12=o$4.up)===undefined||$t12===false?$t12:$G(D,o$4.up)))===undefined||$t11===false?$t11:inverse($G(D,o$4.up)));
if(((($t13=L$1)!==undefined&&$t13!==false)&&(($t14=up)!==undefined&&$t14!==false))){L$1=mul(up,L$1);
}
$S_($G(poses$1,f$10),i$20,(($t15=(($t16=L$1)===undefined||$t16===false?$t16:poseFrom(L$1,o$4.pivot)))===undefined||$t15===false?anim.rest():$t15));
}}
}
let loop$1=x$7.loop;
if((loop$1===undefined)){loop$1=(len$1>1);
for(let i$21=1,i$21$e=$N(objs);i$21<=i$21$e;i$21++){if((off$1($G(poses$1.$[1],i$21),$G($G(poses$1,(len$1+1)),i$21),size$2)>2)){loop$1=false;
break;
}
}
}
if(!(($t17=loop$1)!==undefined&&$t17!==false)){len$1=(len$1+1);
}
let c$9=$set(new T(),{name:(($t18=(($t19=(($t20=a$12.name)===undefined||$t20===false?$t20:(a$12.name!=="")))===undefined||$t19===false?$t19:a$12.name))===undefined||$t18===false?($str(tr("Anim"))+(" "+$str(ai))):$t18),fps:fps,len:len$1,loop:loop$1,tracks:new T()});
for(let i$22=1,i$22$e=$N(objs);i$22<=i$22$e;i$22++){let mine=new T();
for(let f$11=1,f$11$e=len$1;f$11<=f$11$e;f$11++){$S_(mine,f$11,$G($G(poses$1,f$11),i$22));
}
$S_(c$9.tracks,i$22,fitKeys(mine,len$1,loop$1,size$2,hold$1));
}
$P(out$4,c$9);
}
}}
return($t21=out$4,$r=undefined,$t21);
};
I.LIMIT=30000;
I.import=function(path){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22,$t23,$t24,$t25,$t26,$t27,$t28,$t29,$t30,$t31,$t32,$t33,$t34,$t35,$t36,$t37,$t38,$t39,$t40,$t41,$t42,$t43,$t44,$t45,$t46,$t47,$t48,$t49,$t50,$t51,$t52,$t53,$t54,$t55,$t56,$t57,$t58,$t59,$t60,$t61;
let f$12=$L.io.open(path,"rb");
if(!(($t1=f$12)!==undefined&&$t1!==false)){return($r=[undefined,tr("Could not open %s",path)])[0];
}
let s$4=f$12.read("a");
f$12.close();
if(((($S.sub(s$4, 1,4)!=="glTF")||($N(s$4)<20))||($L.string.unpack("<I4",s$4,5)!==2))){return($r=[undefined,tr("This is not a .glb file")])[0];
}
let g$8=$set(new T(),{looks:new T(),parent:new T(),points:new T(),faces:0,bin:""});
let at$2=13;
while(((at$2+8)<=$N(s$4))){let n$5=($t2=[...$X($L.string.unpack("<I4c4",s$4,at$2))])[0],kind$1=$t2[1];
if((kind$1==="JSON")){g$8.json=decode(...$X($S.sub(s$4, (at$2+8),((at$2+7)+n$5))));
}else if(((kind$1==="BIN\x00")&&(g$8.bin===""))){g$8.bin=$S.sub(s$4, (at$2+8),((at$2+7)+n$5));
}
at$2=((at$2+8)+n$5);
}
let J=g$8.json;
{const $i17a=(($t3=J.extensionsRequired)===undefined||$t3===false?new T():$t3).$;if($i17a!==undefined)for(let $i17=1;;$i17++){let e$3=$i17a[$i17];if(e$3===undefined)break;let _$9=$i17;if((((($t4=$S.find(e$3, "draco"))!==undefined&&$t4!==false)||(($t5=$S.find(e$3, "meshopt"))!==undefined&&$t5!==false))||(($t6=$S.find(e$3, "basisu"))!==undefined&&$t6!==false))){return($r=[undefined,tr("This file is compressed (%s), export it without compression",e$3)])[0];
}
}}
{const $i18a=(($t7=J.buffers)===undefined||$t7===false?new T():$t7).$;if($i18a!==undefined)for(let $i18=1;;$i18++){let b$9=$i18a[$i18];if(b$9===undefined)break;let _$10=$i18;if((($t8=b$9.uri)!==undefined&&$t8!==false)){return($r=[undefined,tr("The data is in other files, export it as one .glb")])[0];
}
}}
J.nodes=(($t9=J.nodes)===undefined||$t9===false?new T():$t9);
{const $i19a=J.nodes.$;if($i19a!==undefined)for(let $i19=1;;$i19++){let n$6=$i19a[$i19];if(n$6===undefined)break;let i$23=$i19;{const $i20a=(($t10=n$6.children)===undefined||$t10===false?new T():$t10).$;if($i20a!==undefined)for(let $i20=1;;$i20++){let c$10=$i20a[$i20];if(c$10===undefined)break;let _$11=$i20;$S_(g$8.parent,(c$10+1),i$23);
}}
}}
let seen=new T(),order=new T();
let visit=function(i$24){let $t1,$t2,$t3;
if(((($t1=$G(seen,i$24))!==undefined&&$t1!==false)||!(($t2=$G(J.nodes,i$24))!==undefined&&$t2!==false))){return;
}
$S_(seen,i$24,true);
$P(order,i$24);
{const $i21a=(($t3=$G(J.nodes,i$24).children)===undefined||$t3===false?new T():$t3).$;if($i21a!==undefined)for(let $i21=1;;$i21++){let c$11=$i21a[$i21];if(c$11===undefined)break;let _$12=$i21;visit((c$11+1));
}}
};
let scene=(($t11=J.scenes)===undefined||$t11===false?$t11:$G(J.scenes,(((($t12=J.scene)===undefined||$t12===false?0:$t12))+1)));
if((($t13=scene)!==undefined&&$t13!==false)){{const $i22a=(($t14=scene.nodes)===undefined||$t14===false?new T():$t14).$;if($i22a!==undefined)for(let $i22=1;;$i22++){let i$25=$i22a[$i22];if(i$25===undefined)break;let _$13=$i22;visit((i$25+1));
}}
}else{for(let i$26=1,i$26$e=$N(J.nodes);i$26<=i$26$e;i$26++){if(!(($t15=$G(g$8.parent,i$26))!==undefined&&$t15!==false)){visit(i$26);
}
}
}
let count=0;
{const $i23a=order.$;if($i23a!==undefined)for(let $i23=1;;$i23++){let i$27=$i23a[$i23];if(i$27===undefined)break;let _$14=$i23;{const $i24a=(($t16=(($t17=$G(J.nodes,i$27).mesh)===undefined||$t17===false?$t17:$G(J.meshes,($G(J.nodes,i$27).mesh+1)).primitives))===undefined||$t16===false?new T():$t16).$;if($i24a!==undefined)for(let $i24=1;;$i24++){let p$4=$i24a[$i24];if(p$4===undefined)break;let _$15=$i24;let a$13=$G(J.accessors,(((($t18=p$4.indices)===undefined||$t18===false?p$4.attributes.POSITION:$t18))+1));
count=(count+Math.floor(((($t19=(($t20=a$13)===undefined||$t20===false?$t20:a$13.count))===undefined||$t19===false?0:$t19))/3));
}}
}}
if((count>I.LIMIT)){return($r=[undefined,tr("This model has %d triangles, it has to be under %d",count,I.LIMIT)])[0];
}
let W$2=worlds(g$8),objs$1=new T(),of=new T(),bones=false;
{const $i25a=order.$;if($i25a!==undefined)for(let $i25=1;;$i25++){let i$28=$i25a[$i25];if(i$28===undefined)break;let _$16=$i25;let n$7=$G(J.nodes,i$28);
let m$6=(($t21=n$7.mesh)===undefined||$t21===false?$t21:$G(J.meshes,(n$7.mesh+1)));
if((($t22=m$6)!==undefined&&$t22!==false)){let w$4=$G(W$2,i$28);
let o$5=$set(new T(),{name:(($t23=(($t24=n$7.name)===undefined||$t24===false?m$6.name:$t24))===undefined||$t23===false?tr("Object"):$t23),verts:new T(),faces:new T(),prims:new T(),node:i$28,pivot:new T([undefined,w$4.t.$[1],w$4.t.$[2],w$4.t.$[3]])});
let skin=(($t25=n$7.skin)===undefined||$t25===false?$t25:$G(J.skins,(n$7.skin+1)));
let joints;
if((($t26=skin)!==undefined&&$t26!==false)){$t27=true;$t28=new T();bones=$t27;joints=$t28;
let inv=(($t29=skin.inverseBindMatrices)===undefined||$t29===false?$t29:rows(g$8,skin.inverseBindMatrices));
{const $i26a=skin.joints.$;if($i26a!==undefined)for(let $i26=1;;$i26++){let j$5=$i26a[$i26];if(j$5===undefined)break;let k$12=$i26;$S_(joints,k$12,(($t30=(($t31=inv)===undefined||$t31===false?$t31:mul($G(W$2,(j$5+1)),fromList($G(inv,k$12)))))===undefined||$t30===false?$G(W$2,(j$5+1)):$t30));
}}
}
let low=new T([undefined,$L.math.huge,$L.math.huge,$L.math.huge]),size$3=1e-9;
for(let pass=1,pass$e=2;pass<=pass$e;pass++){{const $i27a=m$6.primitives.$;if($i27a!==undefined)for(let $i27=1;;$i27++){let prim$2=$i27a[$i27];if(prim$2===undefined)break;let _$17=$i27;{const $i28a=(($t32=(($t33=prim$2.attributes.POSITION)===undefined||$t33===false?$t33:points(g$8,prim$2)))===undefined||$t32===false?new T():$t32).$;if($i28a!==undefined)for(let $i28=1;;$i28++){let p$5=$i28a[$i28];if(p$5===undefined)break;let _$18=$i28;for(let k$13=1,k$13$e=3;k$13<=k$13$e;k$13++){if((pass===1)){$S_(low,k$13,min($G(low,k$13),$G(p$5,k$13)));
}else{size$3=max(size$3,($G(p$5,k$13)-$G(low,k$13)));
}
}
}}
}}
}
$t34=low;$t35=size$3;o$5.mn=$t34;o$5.size=$t35;
{const $i29a=m$6.primitives.$;if($i29a!==undefined)for(let $i29=1;;$i29++){let prim$3=$i29a[$i29];if(prim$3===undefined)break;let _$19=$i29;let place$1=function(p$6){return anim.move(w$4,p$6.$[1],p$6.$[2],p$6.$[3]);
};
if(((($t36=joints)!==undefined&&$t36!==false)&&(($t37=prim$3.attributes.JOINTS_0)!==undefined&&$t37!==false))){let Jo=rows(g$8,prim$3.attributes.JOINTS_0),We=rows(g$8,prim$3.attributes.WEIGHTS_0);
place$1=function(p$7,vi){let $t1,$t2,$t3,$t4,$t5,$t6;
let x$8=0,y$6=0,z$3=0,all$1=0;
for(let k$14=1,k$14$e=4;k$14<=k$14$e;k$14++){let b$10=$G(joints,($G($G(Jo,vi),k$14)+1)),q$4=$G($G(We,vi),k$14);
if(((($t1=b$10)!==undefined&&$t1!==false)&&(q$4>0))){let a1=($t2=[...$X(anim.move(b$10,p$7.$[1],p$7.$[2],p$7.$[3]))])[0],a2=$t2[1],a3=$t2[2];
$t3=(x$8+(a1*q$4));$t4=(y$6+(a2*q$4));$t5=(z$3+(a3*q$4));$t6=(all$1+q$4);x$8=$t3;y$6=$t4;z$3=$t5;all$1=$t6;
}
}
if((all$1<1e-6)){return anim.move(w$4,p$7.$[1],p$7.$[2],p$7.$[3]);
}
return($r=[(x$8/all$1),(y$6/all$1),(z$3/all$1)])[0];
};
}
addPrimitive(g$8,o$5,prim$3,place$1,(!(($t38=joints)!==undefined&&$t38!==false)&&(det(w$4.m)<0)));
}}
if((($t39=joints)!==undefined&&$t39!==false)){o$5.pivot=undefined;
}else{o$5.back=inverse(w$4);
}
$t40=undefined;$t41=undefined;$t42=undefined;o$5.prims=$t40;o$5.mn=$t41;o$5.size=$t42;
if(($N(o$5.faces)>0)){quads(o$5);
$P(objs$1,o$5);
$S_(of,i$28,$N(objs$1));
}
}
}}
if(($N(objs$1)===0)){return($r=[undefined,tr("No faces found in the file")])[0];
}
let mn$1=$L.math.huge,mx=(-$L.math.huge);
{const $i30a=objs$1.$;if($i30a!==undefined)for(let $i30=1;;$i30++){let o$6=$i30a[$i30];if(o$6===undefined)break;let _$20=$i30;{const $i31a=o$6.verts.$;if($i31a!==undefined)for(let $i31=1;;$i31++){let p$8=$i31a[$i31];if(p$8===undefined)break;let _$21=$i31;$t43=min(mn$1,p$8.$[1],p$8.$[2],p$8.$[3]);$t44=max(mx,p$8.$[1],p$8.$[2],p$8.$[3]);mn$1=$t43;mx=$t44;
}}
let p$9=$G(g$8.parent,o$6.node);
while(((($t45=p$9)!==undefined&&$t45!==false)&&!(($t46=$G(of,p$9))!==undefined&&$t46!==false))){p$9=$G(g$8.parent,p$9);
}
if((((($t47=o$6.back)!==undefined&&$t47!==false)&&(($t48=p$9)!==undefined&&$t48!==false))&&(($t49=$G(objs$1,$G(of,p$9)).back)!==undefined&&$t49!==false))){o$6.up=$G(of,p$9);
}
}}
let moves=clips(g$8,objs$1,W$2,...$X(max(1e-6,(mx-mn$1))));
{const $i32a=g$8.looks.$;if($i32a!==undefined)for(let $i32=1;;$i32++){let l$2=$i32a[$i32];if(l$2===undefined)break;let _$22=$i32;let im=(($t50=(($t51=l$2.image)===undefined||$t51===false?$t51:J.images))===undefined||$t50===false?$t50:$G(J.images,(l$2.image+1)));
let v$4=(($t52=(($t53=im)===undefined||$t53===false?$t53:im.bufferView))===undefined||$t52===false?$t52:$G(J.bufferViews,(im.bufferView+1)));
if((($t54=v$4)!==undefined&&$t54!==false)){let b$11=(((($t55=v$4.byteOffset)===undefined||$t55===false?0:$t55))+1);
$t57=$S.sub(g$8.bin, b$11,((b$11+v$4.byteLength)-1));$t58=$S.match(((($t56=im.mimeType)===undefined||$t56===false?"image/png":$t56)), "/(%w+)");l$2.bytes=$t57;l$2.ext=$t58;
}
}}
{const $i33a=objs$1.$;if($i33a!==undefined)for(let $i33=1;;$i33++){let o$7=$i33a[$i33];if(o$7===undefined)break;let _$23=$i33;$t59=undefined;$t60=undefined;o$7.node=$t59;o$7.back=$t60;
}}
return($t61=$set(new T(),{objs:objs$1,looks:g$8.looks,clips:moves,bones:bones}),$r=undefined,$t61);
};
let picture=function(bytes,ext,n$8){let $t1,$t2,$t3,$t4,$t5,$t6,$t7;
let path$1=$L.app.fs.joinPath($L.app.fs.tempPath,("aseprite3d_import"+($str(n$8)+("."+$str((((ext==="jpeg")?"jpg":ext)))))));
let f$13=$L.io.open(path$1,"wb");
if(!(($t1=f$13)!==undefined&&$t1!==false)){return($t2=undefined,$r=undefined,$t2);
}
f$13.write(bytes);
f$13.close();
let ok$1=($t3=[...$X($L.pcall(function(){let $t1;
return($t1=$L.Image($set(new T(),{fromFile:path$1})),$r=undefined,$t1);
}))])[0],img=$t3[1];
if((!(($t4=ok$1)!==undefined&&$t4!==false)||!(($t5=img)!==undefined&&$t5!==false))){return($t6=undefined,$r=undefined,$t6);
}
if((img.colorMode!==$L.ColorMode.RGB)){let spr=$L.Sprite($set(new T(),{fromFile:path$1}));
img=$L.Image(spr.width,spr.height,$L.ColorMode.RGB);
img.drawSprite(spr,1);
spr.close();
}
return($t7=img,$r=undefined,$t7);
};
I.atlas=function(looks,limit,swatch){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18;
let loaded=new T(),list$1=new T();
{const $i34a=looks.$;if($i34a!==undefined)for(let $i34=1;;$i34++){let l$3=$i34a[$i34];if(l$3===undefined)break;let i$29=$i34;l$3.w=undefined;
let img$1;
if((($t1=l$3.bytes)!==undefined&&$t1!==false)){if(($G(loaded,l$3.image)===undefined)){img$1=(($t2=picture(l$3.bytes,l$3.ext,i$29))===undefined||$t2===false?false:$t2);
if(((($t3=img$1)!==undefined&&$t3!==false)&&(max(img$1.width,img$1.height)>limit))){let k$15=(limit/max(img$1.width,img$1.height));
img$1.resize(max(1,...$X(floor((img$1.width*k$15)))),...$X(max(1,...$X(floor((img$1.height*k$15))))));
}
$S_(loaded,l$3.image,img$1);
}
img$1=(($t4=$G(loaded,l$3.image))===undefined||$t4===false?$t4:$G(loaded,l$3.image).clone());
if(((($t5=img$1)!==undefined&&$t5!==false)&&(((l$3.r<255)||(l$3.g<255))||(l$3.b<255)))){let pc=$L.app.pixelColor;
{const $i35=[img$1.pixels()];for(let $i35c=$i35[2];;){$r=undefined;const $i35r=$X($i35[0]($i35[1],$i35c));$i35c=$i35r[0];if($i35c===undefined)break;let it=$i35r[0];let p$10=it();
it(pc.rgba(Math.floor((pc.rgbaR(p$10)*l$3.r)/255),Math.floor((pc.rgbaG(p$10)*l$3.g)/255),Math.floor((pc.rgbaB(p$10)*l$3.b)/255),...$X(pc.rgbaA(p$10))));
}}
}
}else if((($t6=swatch)!==undefined&&$t6!==false)){img$1=$L.Image(8,8,$L.ColorMode.RGB);
img$1.clear($L.Color($set(new T(),{r:l$3.r,g:l$3.g,b:l$3.b,a:255})));
}
if((($t7=img$1)!==undefined&&$t7!==false)){$t8=img$1.width;$t9=img$1.height;l$3.w=$t8;l$3.h=$t9;
$P(list$1,$set(new T(),{l:l$3,img:img$1}));
}
}}
if(($N(list$1)===0)){return undefined;
}
$L.table.sort(list$1,function(a$14,b$12){let $t1,$t2;
if((a$14.l.h!==b$12.l.h)){return($t1=(a$14.l.h>b$12.l.h),$r=undefined,$t1);
}
return($t2=(a$14.l.w>b$12.l.w),$r=undefined,$t2);
});
let area=0,wide=0;
{const $i36a=list$1.$;if($i36a!==undefined)for(let $i36=1;;$i36++){let e$4=$i36a[$i36];if(e$4===undefined)break;let _$24=$i36;$t10=(area+(e$4.l.w*e$4.l.h));$t11=max(wide,e$4.l.w);area=$t10;wide=$t11;
}}
let W$3=wide;
while(((W$3*W$3)<area)){W$3=(W$3*2);
}
let x$9=0,y$7=0,row$1=0,right=0;
{const $i37a=list$1.$;if($i37a!==undefined)for(let $i37=1;;$i37++){let e$5=$i37a[$i37];if(e$5===undefined)break;let _$25=$i37;if(((x$9+e$5.l.w)>W$3)){$t12=0;$t13=(y$7+row$1);$t14=0;x$9=$t12;y$7=$t13;row$1=$t14;
}
$t15=x$9;$t16=y$7;e$5.l.x=$t15;e$5.l.y=$t16;
$t17=(x$9+e$5.l.w);$t18=max(row$1,e$5.l.h);x$9=$t17;row$1=$t18;
right=max(right,x$9);
}}
let out$5=$L.Image(right,(y$7+row$1),$L.ColorMode.RGB);
{const $i38a=list$1.$;if($i38a!==undefined)for(let $i38=1;;$i38++){let e$6=$i38a[$i38];if(e$6===undefined)break;let _$26=$i38;out$5.drawImage(e$6.img,$L.Point(e$6.l.x,e$6.l.y));
}}
return out$5;
};
return I;
},
glbio: function(){let G$0=new T();
let tr,anim;
G$0.init=function(t,a){let $t1,$t2;
$t1=t;$t2=a;tr=$t1;anim=$t2;
};
let floor=$L.math.floor,ceil=$L.math.ceil,abs=$L.math.abs,sqrt=$L.math.sqrt;
let num=function(v){let $t1;
if((((v!==v)||(v===$L.math.huge))||(v===(-$L.math.huge)))){v=0;
}
let s=$L.string.format("%.7g",v);
return($t1=((s==="-0")?"0":s),$r=undefined,$t1);
};
let list=function(t$1){let $t1;
let r=new T();
{const $i0a=t$1.$;if($i0a!==undefined)for(let $i0=1;;$i0++){let v$1=$i0a[$i0];if(v$1===undefined)break;let i=$i0;$S_(r,i,num(v$1));
}}
return($t1=("["+($str($L.table.concat(r,","))+"]")),$r=undefined,$t1);
};
let str=function(s$1){return ("\""+($str($S.gsub(s$1, "[%c\"\\]",function(c){let $t1;
return($t1=$L.string.format("\\u%04x",...$X($S.byte(c))),$r=undefined,$t1);
}))+"\""));
};
let normal=function(verts,v$2){let $t1,$t2;
let x=0,y=0,z=0;
for(let i$1=1,i$1$e=$N(v$2);i$1<=i$1$e;i$1++){let a$1=$G(verts,$G(v$2,i$1)),b=$G(verts,$G(v$2,($mod(i$1,$N(v$2))+1)));
x=(x+(((a$1.$[2]-b.$[2]))*((a$1.$[3]+b.$[3]))));
y=(y+(((a$1.$[3]-b.$[3]))*((a$1.$[1]+b.$[1]))));
z=(z+(((a$1.$[1]-b.$[1]))*((a$1.$[2]+b.$[2]))));
}
let l=sqrt((((x*x)+(y*y))+(z*z)));
if((l<1e-12)){return($t1=undefined,$r=undefined,$t1);
}
return($t2=new T([undefined,(x/l),(y/l),(z/l)]),$r=undefined,$t2);
};
let triangles=function(verts$1,v$3,n){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
let out=new T(),left=new T();
for(let i$2=1,i$2$e=$N(v$3);i$2<=i$2$e;i$2++){$S_(left,i$2,i$2);
}
let ax=abs(n.$[1]),ay=abs(n.$[2]),az=abs(n.$[3]);
let a$2=1,b$1=2,sign=n.$[3];
if(((ax>=ay)&&(ax>=az))){$t1=2;$t2=3;$t3=n.$[1];a$2=$t1;b$1=$t2;sign=$t3;
}else if((ay>=az)){$t4=3;$t5=1;$t6=n.$[2];a$2=$t4;b$1=$t5;sign=$t6;
}
sign=((sign<0)?(-1):1);
let side=function(i$3,j,k){let $t1;
let p=$G(verts$1,$G(v$3,i$3)),q=$G(verts$1,$G(v$3,j)),r$1=$G(verts$1,$G(v$3,k));
return($t1=(((((($G(q,a$2)-$G(p,a$2)))*(($G(r$1,b$1)-$G(p,b$1))))-((($G(q,b$1)-$G(p,b$1)))*(($G(r$1,a$2)-$G(p,a$2))))))*sign),$r=undefined,$t1);
};
while(($N(left)>3)){let cut;
for(let i$4=1,i$4$e=$N(left);i$4<=i$4$e;i$4++){let p$1=$G(left,($mod(((i$4-2)),$N(left))+1)),q$1=$G(left,i$4),r$2=$G(left,($mod(i$4,$N(left))+1));
if((side(p$1,q$1,r$2)>1e-12)){let free=true;
{const $i1a=left.$;if($i1a!==undefined)for(let $i1=1;;$i1++){let k$1=$i1a[$i1];if(k$1===undefined)break;let _=$i1;let vk=$G(v$3,k$1);
if(((((((vk!==$G(v$3,p$1))&&(vk!==$G(v$3,q$1)))&&(vk!==$G(v$3,r$2)))&&(side(p$1,q$1,k$1)>=0))&&(side(q$1,r$2,k$1)>=0))&&(side(r$2,p$1,k$1)>=0))){free=false;
break;
}
}}
if((($t7=free)!==undefined&&$t7!==false)){cut=i$4;
break;
}
}
}
cut=(($t8=cut)===undefined||$t8===false?2:$t8);
$P(out,new T([undefined,$G(left,($mod(((cut-2)),$N(left))+1)),$G(left,cut),$G(left,($mod(cut,$N(left))+1))]));
$L.table.remove(left,cut);
}
$P(out,left);
return out;
};
let CHANNELS=new T([undefined,new T([undefined,"p","translation","VEC3",3]),new T([undefined,"r","rotation","VEC4",4]),new T([undefined,"s","scale","VEC3",3])]);
let same=function(a$3,b$2,key){let $t1,$t2;
let plus=true,minus=(key==="r");
for(let i$5=1,i$5$e=$N(a$3);i$5<=i$5$e;i$5++){if((abs(($G(a$3,i$5)-$G(b$2,i$5)))>1e-6)){plus=false;
}
if((abs(($G(a$3,i$5)+$G(b$2,i$5)))>1e-6)){minus=false;
}
}
return($t1=(($t2=plus)===undefined||$t2===false?minus:$t2),$r=undefined,$t1);
};
let bake=function(clip,id,key$1){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
let keys=anim.keys(clip,id);
let last=((($t1=clip.loop)!==undefined&&$t1!==false)?(clip.len+1):Math.max(2,clip.len));
let value=function(f){let $t1,$t2,$t3;
if(((($t1=clip.loop)!==undefined&&$t1!==false)&&(f>=last))){f=1;
}
return($t2=$G(((($t3=anim.sample(clip,id,f))===undefined||$t3===false?anim.rest():$t3)),key$1),$r=undefined,$t2);
};
let marks=new T([undefined,1]),hold=($N(keys)>0);
{const $i2a=keys.$;if($i2a!==undefined)for(let $i2=1;;$i2++){let k$2=$i2a[$i2];if(k$2===undefined)break;let _$1=$i2;if(((k$2.f>1)&&(k$2.f<last))){$P(marks,k$2.f);
}
if((k$2.e!=="step")){hold=false;
}
}}
if((last>1)){$P(marks,last);
}
let frames=new T(),values=new T();
let put=function(f$1,v$4){let $t1,$t2,$t3;
let before=$G(values,$N(values));
if((((key$1==="r")&&(($t1=before)!==undefined&&$t1!==false))&&(((((before.$[1]*v$4.$[1])+(before.$[2]*v$4.$[2]))+(before.$[3]*v$4.$[3]))+(before.$[4]*v$4.$[4]))<0))){v$4=new T([undefined,(-v$4.$[1]),(-v$4.$[2]),(-v$4.$[3]),(-v$4.$[4])]);
}
$t2=f$1;$t3=v$4;$S_(frames,($N(frames)+1),$t2);$S_(values,($N(values)+1),$t3);
};
let steps=Math.max(1,...$X(ceil((60/clip.fps))));
{const $i3a=marks.$;if($i3a!==undefined)for(let $i3=1;;$i3++){let f$2=$i3a[$i3];if(f$2===undefined)break;let i$6=$i3;let v$5=value(f$2);
put(f$2,v$5);
let to=$G(marks,(i$6+1));
if(((($t2=to)!==undefined&&$t2!==false)&&!(($t3=hold)!==undefined&&$t3!==false))){let now=$G(keys,$N(keys));
{const $i4a=keys.$;if($i4a!==undefined)for(let $i4=1;;$i4++){let k$3=$i4a[$i4];if(k$3===undefined)break;let _$2=$i4;if((k$3.f<=f$2)){now=k$3;
}
}}
if((((($t4=now)!==undefined&&$t4!==false)&&(now.e==="step"))&&((($t5=clip.loop)!==undefined&&$t5!==false)||(keys.$[1].f<=f$2)))){if(!(($t6=same(v$5,value(to),key$1))!==undefined&&$t6!==false)){put((to-Math.min(0.01,(clip.fps*0.001))),v$5);
}
}else if(!(($t7=same(v$5,value(to),key$1))!==undefined&&$t7!==false)){let n$1=ceil((((to-f$2))*steps));
for(let s$2=1,s$2$e=(n$1-1);s$2<=s$2$e;s$2++){let g=(f$2+((((to-f$2))*s$2)/n$1));
put(g,value(g));
}
}
}
}}
return($r=[frames,values,((($t8=hold)!==undefined&&$t8!==false)?"STEP":"LINEAR")])[0];
};
let pngOf=function(texImg,cutout){let $t1,$t2;
let img=texImg.clone(),holes=false;
let pc=$L.app.pixelColor;
{const $i5=[img.pixels()];for(let $i5c=$i5[2];;){$r=undefined;const $i5r=$X($i5[0]($i5[1],$i5c));$i5c=$i5r[0];if($i5c===undefined)break;let it=$i5r[0];let p$2=it();
if((pc.rgbaA(p$2)<128)){if((($t1=cutout)!==undefined&&$t1!==false)){holes=true;
}else{it(pc.rgba(166,166,174,255));
}
}
}}
let path=$L.app.fs.joinPath($L.app.fs.tempPath,"aseprite3d_texture.png");
img.saveAs(path);
let f$3=$L.io.open(path,"rb");
if(!(($t2=f$3)!==undefined&&$t2!==false)){return($r=[undefined,path])[0];
}
let bytes=f$3.read("a");
f$3.close();
if(($S.sub(bytes, 1,8)!=="\x89PNG\x0d\n\x1a\n")){return($r=[undefined,path])[0];
}
return($r=[bytes,holes])[0];
};
G$0.export=function(model,path$1,texImg$1,cutout$1){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22,$t23,$t24,$t25,$t26,$t27,$t28;
if(($N(model.objects)===0)){return($r=[false,tr("Nothing to export")])[0];
}
path$1=($str($S.gsub(path$1, "%.[^%.\\/]*$",""))+".glb");
anim.ensure(model);
let bin=new T(),size=0;
let views=new T(),accessors=new T();
let view$0=function(bytes$1,target){let $t1,$t2;
$P(views,$L.string.format("{\"buffer\":0,\"byteOffset\":%d,\"byteLength\":%d%s}",size,$N(bytes$1),((($t1=target)!==undefined&&$t1!==false)?(",\"target\":"+$str(target)):"")));
bytes$1=($str(bytes$1)+$str($S.rep(("\x00"), $mod((-$N(bytes$1)),4))));
$P(bin,bytes$1);
size=(size+$N(bytes$1));
return($t2=($N(views)-1),$r=undefined,$t2);
};
let floats=function(rows,kind,n$2,target$1,range){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
let pack=$L.string.pack,fmt=("<"+$str($S.rep(("f"), n$2))),out$1=new T();
let mn=new T(),mx=new T();
{const $i6a=rows.$;if($i6a!==undefined)for(let $i6=1;;$i6++){let r$3=$i6a[$i6];if(r$3===undefined)break;let i$7=$i6;$S_(out$1,i$7,pack(fmt,...$X($L.table.unpack(r$3,1,n$2))));
if((($t1=range)!==undefined&&$t1!==false)){let s$3=new T([undefined,...$X($L.string.unpack(fmt,$G(out$1,i$7)))]);
for(let k$4=1,k$4$e=n$2;k$4<=k$4$e;k$4++){$t4=Math.min((($t2=$G(mn,k$4))===undefined||$t2===false?$G(s$3,k$4):$t2),$G(s$3,k$4));$t5=Math.max((($t3=$G(mx,k$4))===undefined||$t3===false?$G(s$3,k$4):$t3),$G(s$3,k$4));$S_(mn,k$4,$t4);$S_(mx,k$4,$t5);
}
}
}}
let extra="";
if((($t6=range)!==undefined&&$t6!==false)){for(let k$5=1,k$5$e=n$2;k$5<=k$5$e;k$5++){$t7=$L.string.format("%.9g",$G(mn,k$5));$t8=$L.string.format("%.9g",$G(mx,k$5));$S_(mn,k$5,$t7);$S_(mx,k$5,$t8);
}
extra=(",\"min\":["+($str($L.table.concat(mn,","))+("],\"max\":["+($str($L.table.concat(mx,","))+"]"))));
}
$P(accessors,$L.string.format("{\"bufferView\":%d,\"componentType\":5126,\"count\":%d,\"type\":\"%s\"%s}",view$0($L.table.concat(out$1),target$1),$N(rows),kind,extra));
return ($N(accessors)-1);
};
let png=($t1=[...$X(pngOf(texImg$1,cutout$1))])[0],holes$1=$t1[1];
if(!(($t2=png)!==undefined&&$t2!==false)){return($r=[false,tr("Could not write %s",holes$1)])[0];
}
let name=$L.app.fs.fileTitle(path$1);
let image=view$0(png);
let ids=anim.byId(model),index=new T();
{const $i7a=model.objects.$;if($i7a!==undefined)for(let $i7=1;;$i7++){let o=$i7a[$i7];if(o===undefined)break;let i$8=$i7;$S_(index,o.id,(i$8-1));
}}
let parentOf=new T();
{const $i8a=model.objects.$;if($i8a!==undefined)for(let $i8=1;;$i8++){let o$1=$i8a[$i8];if(o$1===undefined)break;let _$3=$i8;let p$3=(($t3=o$1.parent)===undefined||$t3===false?$t3:$G(ids,o$1.parent));
if(((($t4=p$3)!==undefined&&$t4!==false)&&!(($t5=anim.isUnder(model,p$3,o$1.id))!==undefined&&$t5!==false))){$S_(parentOf,o$1,p$3);
}
}}
let nodes=new T(),meshes=new T(),roots=new T(),kids=new T(),base=new T();
let materials=new T(),materialOf=new T();
let material=function(double$0){let $t1,$t2,$t3,$t4,$t5;
if(!(($t1=$G(materialOf,double$0))!==undefined&&$t1!==false)){$P(materials,$L.string.format("{\"name\":%s,\"pbrMetallicRoughness\":{\"baseColorTexture\":{\"index\":0},\"metallicFactor\":0,\"roughnessFactor\":1}%s%s}",str(((($t2=double$0)!==undefined&&$t2!==false)?($str(name)+"_double"):name)),((($t3=holes$1)!==undefined&&$t3!==false)?",\"alphaMode\":\"MASK\",\"alphaCutoff\":0.5":""),((($t4=double$0)!==undefined&&$t4!==false)?",\"doubleSided\":true":"")));
$S_(materialOf,double$0,$N(materials));
}
return($t5=($G(materialOf,double$0)-1),$r=undefined,$t5);
};
{const $i9a=model.objects.$;if($i9a!==undefined)for(let $i9=1;;$i9++){let o$2=$i9a[$i9];if(o$2===undefined)break;let _$4=$i9;let p$4=$G(parentOf,o$2);
if((($t6=p$4)!==undefined&&$t6!==false)){$S_(kids,p$4,(($t7=$G(kids,p$4))===undefined||$t7===false?new T():$t7));
$L.table.insert($G(kids,p$4),$G(index,o$2.id));
}else{$P(roots,$G(index,o$2.id));
}
}}
{const $i10a=model.objects.$;if($i10a!==undefined)for(let $i10=1;;$i10++){let o$3=$i10a[$i10];if(o$3===undefined)break;let _$5=$i10;let P=anim.origin(o$3),Q=(($t8=(($t9=$G(parentOf,o$3))===undefined||$t9===false?$t9:anim.origin($G(parentOf,o$3))))===undefined||$t8===false?new T([undefined,0,0,0]):$t8);
if(($N(o$3.verts)===0)){P=(($t10=o$3.pivot)===undefined||$t10===false?Q:$t10);
}
$S_(base,o$3,new T([undefined,(P.$[1]-Q.$[1]),(P.$[2]-Q.$[2]),(P.$[3]-Q.$[3])]));
let pos=new T(),nor=new T(),uvs=new T(),idx=new T();
{const $i11a=o$3.faces.$;if($i11a!==undefined)for(let $i11=1;;$i11++){let face=$i11a[$i11];if(face===undefined)break;let _$6=$i11;let n$3=(($N(face.v)>=3)&&normal(o$3.verts,face.v));
if((($t11=n$3)!==undefined&&$t11!==false)){let first=$N(pos);
{const $i12a=face.v.$;if($i12a!==undefined)for(let $i12=1;;$i12++){let vi=$i12a[$i12];if(vi===undefined)break;let k$6=$i12;let v$6=$G(o$3.verts,vi),uv=(($t12=(($t13=face.uv)===undefined||$t13===false?$t13:$G(face.uv,k$6)))===undefined||$t12===false?new T([undefined,0,0]):$t12);
$S_(pos,(first+k$6),new T([undefined,(v$6.$[1]-P.$[1]),(v$6.$[2]-P.$[2]),(v$6.$[3]-P.$[3])]));
$S_(nor,(first+k$6),n$3);
$S_(uvs,(first+k$6),new T([undefined,(uv.$[1]/model.texW),(uv.$[2]/model.texH)]));
}}
{const $i13a=triangles(o$3.verts,face.v,n$3).$;if($i13a!==undefined)for(let $i13=1;;$i13++){let t$2=$i13a[$i13];if(t$2===undefined)break;let _$7=$i13;for(let k$7=1,k$7$e=3;k$7<=k$7$e;k$7++){$P(idx,((first+$G(t$2,k$7))-1));
}
}}
}
}}
let meshRef="";
if(($N(idx)>0)){let big=($N(pos)>65535);
let fmt$1=((($t14=big)!==undefined&&$t14!==false)?"<I4":"<I2"),out$2=new T();
{const $i14a=idx.$;if($i14a!==undefined)for(let $i14=1;;$i14++){let v$7=$i14a[$i14];if(v$7===undefined)break;let i$9=$i14;$S_(out$2,i$9,$L.string.pack(fmt$1,v$7));
}}
let a$4=floats(pos,"VEC3",3,34962,true),b$3=floats(nor,"VEC3",3,34962),c$1=floats(uvs,"VEC2",2,34962);
$P(accessors,$L.string.format("{\"bufferView\":%d,\"componentType\":%d,\"count\":%d,\"type\":\"SCALAR\"}",view$0($L.table.concat(out$2),34963),((($t15=big)!==undefined&&$t15!==false)?5125:5123),$N(idx)));
$P(meshes,$L.string.format("{\"name\":%s,\"primitives\":[{\"attributes\":{\"POSITION\":%d,\"NORMAL\":%d,\"TEXCOORD_0\":%d},\"indices\":%d,\"material\":%d}]}",str(anim.partName(o$3)),a$4,b$3,c$1,($N(accessors)-1),material(((($t16=o$3.doubleSided)!==undefined&&$t16!==false)?true:false))));
meshRef=(",\"mesh\":"+$str(($N(meshes)-1)));
}
let children=((($t17=$G(kids,o$3))!==undefined&&$t17!==false)?(",\"children\":["+($str($L.table.concat($G(kids,o$3),","))+"]")):"");
$P(nodes,$L.string.format("{\"name\":%s,\"translation\":%s%s%s}",str(anim.partName(o$3)),list($G(base,o$3)),meshRef,children));
}}
if(($N(meshes)===0)){return($r=[false,tr("Nothing to export")])[0];
}
let anims=new T(),tracks=new T(),rest=anim.rest();
{const $i15a=(($t18=model.anims)===undefined||$t18===false?new T():$t18).$;if($i15a!==undefined)for(let $i15=1;;$i15++){let c$2=$i15a[$i15];if(c$2===undefined)break;let _$8=$i15;{const $i16a=model.objects.$;if($i16a!==undefined)for(let $i16=1;;$i16++){let o$4=$i16a[$i16];if(o$4===undefined)break;let _$9=$i16;{const $i17a=CHANNELS.$;if($i17a!==undefined)for(let $i17=1;;$i17++){let ch=$i17a[$i17];if(ch===undefined)break;let _$10=$i17;let frames$1=($t19=[...$X(bake(c$2,o$4.id,ch.$[1]))])[0],values$1=$t19[1],how=$t19[2];
let t$3=$set(new T(),{frames:frames$1,values:values$1,how:how});
$S_(tracks,c$2,(($t20=$G(tracks,c$2))===undefined||$t20===false?new T():$t20));
$S_($G(tracks,c$2),o$4,(($t21=$G($G(tracks,c$2),o$4))===undefined||$t21===false?new T():$t21));
$S_($G($G(tracks,c$2),o$4),ch.$[1],t$3);
{const $i18a=values$1.$;if($i18a!==undefined)for(let $i18=1;;$i18++){let v$8=$i18a[$i18];if(v$8===undefined)break;let _$11=$i18;if(!(($t22=same(v$8,$G(rest,ch.$[1]),ch.$[1]))!==undefined&&$t22!==false)){$S_(tracks,o$4,(($t23=$G(tracks,o$4))===undefined||$t23===false?new T():$t23));
$S_($G(tracks,o$4),ch.$[1],true);
break;
}
}}
}}
}}
}}
{const $i19a=(($t24=model.anims)===undefined||$t24===false?new T():$t24).$;if($i19a!==undefined)for(let $i19=1;;$i19++){let c$3=$i19a[$i19];if(c$3===undefined)break;let _$12=$i19;let samplers=new T(),channels=new T(),timeOf=new T();
{const $i20a=model.objects.$;if($i20a!==undefined)for(let $i20=1;;$i20++){let o$5=$i20a[$i20];if(o$5===undefined)break;let _$13=$i20;{const $i21a=CHANNELS.$;if($i21a!==undefined)for(let $i21=1;;$i21++){let ch$1=$i21a[$i21];if(ch$1===undefined)break;let _$14=$i21;if(((($t25=$G(tracks,o$5))!==undefined&&$t25!==false)&&(($t26=$G($G(tracks,o$5),ch$1.$[1]))!==undefined&&$t26!==false))){let t$4=$G($G($G(tracks,c$3),o$5),ch$1.$[1]);
let rows$1=new T(),values$2=t$4.values;
{const $i22a=t$4.frames.$;if($i22a!==undefined)for(let $i22=1;;$i22++){let f$4=$i22a[$i22];if(f$4===undefined)break;let i$10=$i22;$S_(rows$1,i$10,new T([undefined,(((f$4-1))/c$3.fps)]));
}}
let id$1=$L.table.concat(t$4.frames," ");
$S_(timeOf,id$1,(($t27=$G(timeOf,id$1))===undefined||$t27===false?floats(rows$1,"SCALAR",1,undefined,true):$t27));
if((ch$1.$[1]==="p")){values$2=new T();
{const $i23a=t$4.values.$;if($i23a!==undefined)for(let $i23=1;;$i23++){let v$9=$i23a[$i23];if(v$9===undefined)break;let i$11=$i23;$S_(values$2,i$11,new T([undefined,(v$9.$[1]+$G(base,o$5).$[1]),(v$9.$[2]+$G(base,o$5).$[2]),(v$9.$[3]+$G(base,o$5).$[3])]));
}}
}
$P(samplers,$L.string.format("{\"input\":%d,\"output\":%d,\"interpolation\":\"%s\"}",$G(timeOf,id$1),floats(values$2,ch$1.$[3],ch$1.$[4]),t$4.how));
$P(channels,$L.string.format("{\"sampler\":%d,\"target\":{\"node\":%d,\"path\":\"%s\"}}",($N(samplers)-1),$G(index,o$5.id),ch$1.$[2]));
}
}}
}}
if(($N(channels)>0)){$P(anims,$L.string.format("{\"name\":%s,\"samplers\":[%s],\"channels\":[%s],\"extras\":{\"fps\":%d,\"len\":%d,\"loop\":%s}}",str(c$3.name),$L.table.concat(samplers,","),$L.table.concat(channels,","),c$3.fps,c$3.len,$L.tostring((c$3.loop===true))));
}
}}
let json=$L.string.format(("{\"asset\":{\"version\":\"2.0\",\"generator\":\"Aseprite3D\"},\"scene\":0,\"scenes\":[{\"name\":%s,\"nodes\":[%s]}],\"nodes\":[%s],\"meshes\":[%s],\"materials\":[%s],"+("\"textures\":[{\"sampler\":0,\"source\":0}],\"samplers\":[{\"magFilter\":9728,\"minFilter\":9728,\"wrapS\":33071,\"wrapT\":33071}],\"images\":[{\"name\":%s,\"mimeType\":\"image/png\",\"bufferView\":%d}],%s"+"\"accessors\":[%s],\"bufferViews\":[%s],\"buffers\":[{\"byteLength\":%d}]}")),str(name),$L.table.concat(roots,","),$L.table.concat(nodes,","),$L.table.concat(meshes,","),$L.table.concat(materials,","),str(name),image,(($N(anims)>0)?("\"animations\":["+($str($L.table.concat(anims,","))+"],")):""),$L.table.concat(accessors,","),$L.table.concat(views,","),size);
json=($str(json)+$str($S.rep((" "), $mod((-$N(json)),4))));
let f$5=$L.io.open(path$1,"wb");
if(!(($t28=f$5)!==undefined&&$t28!==false)){return($r=[false,tr("Could not write %s",path$1)])[0];
}
f$5.write("glTF",$L.string.pack("<I4I4",2,((((12+8)+$N(json))+8)+size)),$L.string.pack("<I4",$N(json)),"JSON",json,$L.string.pack("<I4",size),"BIN\x00");
{const $i24a=bin.$;if($i24a!==undefined)for(let $i24=1;;$i24++){let b$4=$i24a[$i24];if(b$4===undefined)break;let _$15=$i24;f$5.write(b$4);
}}
f$5.close();
return($r=[true,path$1,$N(anims)])[0];
};
return G$0;
},
gubor: function(){let G$0=$set(new T(),{w:256,h:256,colors:new T([undefined,0x307299,0x2A6384,0x3E819E,0x75C1B2,0x152745])});
let PIXELS="a13b9a6za5b8a18za3za5za3za16b8a125za10za16za17b7a14b7a50b8a170b7a14b7a49b8a171b7a14b7a49b8a31cd4ca4cd3ca125b7a14b7a49b8a31de3d2a4de3dca124b7a14b7a49b8a31de3d2a4de3d2a124b7a14b7a49b8a31de3d2a4de3dca124b7a14b7a49b8a31cd4ca4d4ca125b7a14b7a49b8a41cd2ca126b7a14b7a49b8a171b7a14b7a49b8a171b7a14b7a49b8a30ea5e2a6e2a110za14b7a14b7a49b8a30e2a3e4a5ea111za14b7a14b7a49b8a31e5a2e7a111za14b7a14b7a49b8a156za14b7a14b7a49b8a153zab2a14b7a14b7a49b8a153b4a14b7a14b7a49b8a153b4a14b7a14b7a49b8a154b3a14b7a14b7a49b8a153b4a14b7a14b7a49b8a34b43a76b4a14b7a14b7a49b8a35b42a76b4a14b7a14b7a49b8a35b42a76b4a14b7a14b7a49b9a34b42a76b4a14b7a14b7a49zbabababa35b42a76b3za14b7a14b7a92b42a76b3za14b7a14b7a92b42a76b3za14b7a14b7a92b42a76b4a14b7a14b7a92b42a76b4a14b7a14b7a92b42a76b4a14b7a14b7a92b42zab3a71b4a14b7a14b7a92b42a2b4a70b4a14b7a14b7a92b42a2b5a70baba15b6a14b7a62z2a28b48a94b20a19b19a26z2a28b48a94b20a19b19a27za28b49a93b20a19b19a27z2a27b43z4ba29za64b20a19b19a49za7ba14z2a20z2ba56za44b20a19b19a119za10b2a66b20a19b19a130b3a65b20a19b19a130b3a65b20a19b19a130b3a65b20a19b19a198b20a19b19a198b20a19b19a198b20a19b19a198b20a19b19a198b20a19b19a130b3a65b20a19b19a129b4a66b19a19b20a118za9b4a21za23za20b19a19b22a6z2a7za76ba33zb3a40za4za6z2a6z2a5b2a13za13za7za7za9b4a70za20b15a21z3a122b3a42b3abaza6za5za30b8ab6a41za148b6a50b4ab3a192b7a61b2a61za192b2a256ba124b2a129ba124b2a6z2a2z5a119za59za63za9za13za106z3a56z3b4a16b2a3b2ab2a57b4a103b4a2za27b2a24zb7a13b8ab3a56b5a47za54b6a28b4a22zb7a13b12a56b5a47za54b6a28b4a21z2b8a12b12a55b6a47za54b6a27b5a21z2b7a13b12a55b6a71b4z2ba2b3a19b6a18za6zab5a10za10z3b6a14b10a35b4za16b6a17z2b2a3b7a2b3za32b9a2b4a18b7a25b6a11b4za4b3a7za3za9baza3za37b6a40b3a3b13a32b15a66b6a4b3a58b3a3b7a40b19a32b14a68b5a4b3a58b3a3b8a40b17a34b6zb6za44b7a16b4a6b2za32b2a11z4a2z4a2z5ab2z4b2za5z4a4za2za2z2a4za2za4z4a2z4b4z2b4z4a2z2a4za2za2z4a2z2a2z7a2z4b2z2b2z8a5z2a4z4a2z2a8z2a10b8a2z2a4z2a6b4za2za4z2a2za5za4z2a4za10b5a8z166a9b8z24a4z28a5b3a9z167a8zb7z25a3z29a4b3za8z47059";
G$0.pixels=function(){let $t1,$t2,$t3;
let out=new T();
{const $i0=[...$X($S.gmatch(PIXELS, "(%l)(%d*)"))];for(let $i0c=$i0[2];;){$r=undefined;const $i0r=$X($i0[0]($i0[1],$i0c));$i0c=$i0r[0];if($i0c===undefined)break;let c=$i0r[0],n=$i0r[1];let v=$G(G$0.colors,($S.byte(c)-96));
$P(out,$S.rep(((($t1=(($t2=v)===undefined||$t2===false?$t2:$L.string.char((v>>>16),(((v>>>8)&255)>>>0),((v&255)>>>0),255)))===undefined||$t1===false?"\x00\x00\x00\x00":$t1)), (($t3=$L.tonumber(n))===undefined||$t3===false?1:$t3)));
}}
return $L.table.concat(out);
};
G$0.model="return {[\"texW\"]=256,[\"version\"]=1,[\"density\"]=48.6618,[\"objects\"]={{[\"pivot\"]={0.02055,0.6268,0,},[\"name\"]=\"Body\",[\"id\"]=1,[\"faces\"]={{[\"v\"]={9,10,2,1,},[\"uv\"]={{139,59,},{134,59,},{134,64,},{138,64,},},},{[\"v\"]={10,11,3,2,},[\"uv\"]={{162,53,},{142,53,},{144,57,},{160,57,},},},{[\"v\"]={11,12,4,3,},[\"uv\"]={{104,61,},{100,61,},{100,65,},{104,65,},},},{[\"v\"]={12,13,5,4,},[\"uv\"]={{253,60,},{244,60,},{245,64,},{251,64,},},},{[\"v\"]={13,14,6,5,},[\"uv\"]={{42,61,},{38,61,},{38,65,},{42,65,},},},{[\"v\"]={14,15,7,6,},[\"uv\"]={{162,59,},{142,59,},{145,63,},{161,63,},},},{[\"v\"]={15,16,8,7,},[\"uv\"]={{80,60,},{75,60,},{76,65,},{80,65,},},},{[\"v\"]={16,9,1,8,},[\"uv\"]={{150,64,},{141,64,},{142,68,},{148,68,},},},{[\"v\"]={17,18,10,9,},[\"uv\"]={{251,1,},{246,1,},{246,18,},{251,18,},},},{[\"v\"]={18,19,11,10,},[\"uv\"]={{223,1,},{203,1,},{203,18,},{223,18,},},},{[\"v\"]={19,20,12,11,},[\"uv\"]={{187,19,},{183,19,},{183,37,},{187,37,},},},{[\"v\"]={20,21,13,12,},[\"uv\"]={{245,1,},{236,1,},{236,18,},{245,18,},},},{[\"v\"]={21,22,14,13,},[\"uv\"]={{210,19,},{206,19,},{206,37,},{210,37,},},},{[\"v\"]={22,23,15,14,},[\"uv\"]={{202,1,},{182,1,},{182,18,},{202,18,},},},{[\"v\"]={23,24,16,15,},[\"uv\"]={{199,20,},{194,20,},{194,37,},{199,37,},},},{[\"v\"]={24,17,9,16,},[\"uv\"]={{234,1,},{225,1,},{225,18,},{234,18,},},},{[\"v\"]={25,26,18,17,},[\"uv\"]={{37,60,},{33,60,},{32,65,},{37,65,},},},{[\"v\"]={26,27,19,18,},[\"uv\"]={{227,53,},{207,53,},{207,57,},{227,57,},},},{[\"v\"]={27,28,20,19,},[\"uv\"]={{19,60,},{15,60,},{15,65,},{19,65,},},},{[\"v\"]={28,29,21,20,},[\"uv\"]={{114,59,},{106,59,},{106,64,},{115,64,},},},{[\"v\"]={29,30,22,21,},[\"uv\"]={{237,60,},{233,60,},{233,65,},{237,65,},},},{[\"v\"]={30,31,23,22,},[\"uv\"]={{183,59,},{163,59,},{163,63,},{183,63,},},},{[\"v\"]={31,32,24,23,},[\"uv\"]={{85,60,},{81,60,},{81,65,},{86,65,},},},{[\"v\"]={32,25,17,24,},[\"uv\"]={{193,58,},{185,58,},{185,63,},{194,63,},},},{[\"v\"]={1,2,3,4,5,6,7,8,},[\"uv\"]={{196,41,},{193,38,},{177,38,},{174,41,},{174,47,},{177,50,},{193,50,},{196,47,},},},{[\"v\"]={32,31,30,29,28,27,26,25,},[\"uv\"]={{104,38,},{101,35,},{81,35,},{78,38,},{78,46,},{81,49,},{101,49,},{104,46,},},},},[\"verts\"]={{0.2363,0.6268,0.0617,},{0.1747,0.6268,0.1233,},{-0.1541,0.6268,0.1233,},{-0.2158,0.6268,0.0617,},{-0.2158,0.6268,-0.0617,},{-0.1541,0.6268,-0.1233,},{0.1747,0.6268,-0.1233,},{0.2363,0.6268,-0.0617,},{0.2877,0.6987,0.0925,},{0.2261,0.6987,0.1541,},{-0.185,0.6987,0.1541,},{-0.2466,0.6987,0.0925,},{-0.2466,0.6987,-0.0925,},{-0.185,0.6987,-0.1541,},{0.2261,0.6987,-0.1541,},{0.2877,0.6987,-0.0925,},{0.2877,1.0583,0.0925,},{0.2261,1.0583,0.1541,},{-0.185,1.0583,0.1541,},{-0.2466,1.0583,0.0925,},{-0.2466,1.0583,-0.0925,},{-0.185,1.0583,-0.1541,},{0.2261,1.0583,-0.1541,},{0.2877,1.0583,-0.0925,},{0.2795,1.1508,0.0884,},{0.2219,1.1508,0.1459,},{-0.1808,1.1508,0.1459,},{-0.2384,1.1508,0.0884,},{-0.2384,1.1508,-0.0884,},{-0.1808,1.1508,-0.1459,},{0.2219,1.1508,-0.1459,},{0.2795,1.1508,-0.0884,},},},{[\"pivot\"]={0.0008,1.0583,0,},[\"name\"]=\"Head\",[\"id\"]=2,[\"verts\"]={{0.2877,1.0583,0.0925,},{0.2261,1.0583,0.1541,},{-0.185,1.0583,0.1541,},{-0.2466,1.0583,0.0925,},{-0.2466,1.0583,-0.0925,},{-0.185,1.0583,-0.1541,},{0.2261,1.0583,-0.1541,},{0.2877,1.0583,-0.0925,},{0.2877,1.4385,0.0925,},{0.2261,1.4385,0.1541,},{-0.185,1.4385,0.1541,},{-0.2466,1.4385,0.0925,},{-0.2466,1.4385,-0.0925,},{-0.185,1.4385,-0.1541,},{0.2261,1.4385,-0.1541,},{0.2877,1.4385,-0.0925,},{0.2363,1.5104,0.0617,},{0.1747,1.5104,0.1233,},{-0.1541,1.5104,0.1233,},{-0.2158,1.5104,0.0617,},{-0.2158,1.5104,-0.0617,},{-0.1541,1.5104,-0.1233,},{0.1747,1.5104,-0.1233,},{0.2363,1.5104,-0.0617,},{0.0097,1.4793,0.0462,},{-0.0387,1.4502,0.1028,},{-0.1462,1.3857,0.1028,},{-0.1947,1.3566,0.0462,},{-0.1947,1.3566,-0.0462,},{-0.1462,1.3857,-0.1027,},{-0.0387,1.4502,-0.1027,},{0.0097,1.4793,-0.0462,},{-0.0345,1.5694,0.0555,},{-0.0994,1.5496,0.1233,},{-0.2212,1.5124,0.1233,},{-0.2861,1.4925,0.0555,},{-0.2861,1.4925,-0.0555,},{-0.2212,1.5124,-0.1233,},{-0.0994,1.5496,-0.1233,},{-0.0345,1.5694,-0.0555,},{-0.0514,1.6095,0.0462,},{-0.1059,1.6247,0.1028,},{-0.2147,1.6551,0.1028,},{-0.2691,1.6703,0.0462,},{-0.2691,1.6703,-0.0462,},{-0.2147,1.6551,-0.1027,},{-0.1059,1.6247,-0.1027,},{-0.0514,1.6095,-0.0462,},{-0.0505,1.6567,0.037,},{-0.08,1.691,0.0822,},{-0.1337,1.7532,0.0822,},{-0.1633,1.7874,0.037,},{-0.1633,1.7874,-0.037,},{-0.1337,1.7532,-0.0822,},{-0.08,1.691,-0.0822,},{-0.0505,1.6567,-0.037,},{0.0044,1.7116,0.0268,},{-0.0037,1.7434,0.0596,},{-0.0169,1.7953,0.0596,},{-0.025,1.8271,0.0268,},{-0.025,1.8271,-0.0268,},{-0.0169,1.7953,-0.0596,},{-0.0037,1.7434,-0.0596,},{0.0044,1.7116,-0.0268,},{0.0976,1.7389,0.0187,},{0.1004,1.759,0.039,},{0.1051,1.792,0.039,},{0.1079,1.8122,0.0187,},{0.1079,1.8122,-0.0187,},{0.1051,1.792,-0.039,},{0.1004,1.759,-0.039,},{0.0976,1.7389,-0.0187,},{0.1916,1.731,0.0067,},{0.1936,1.7363,0.0123,},{0.1969,1.7449,0.0123,},{0.1989,1.7502,0.0067,},{0.1989,1.7502,-0.0067,},{0.1969,1.7449,-0.0123,},{0.1936,1.7363,-0.0123,},{0.1916,1.731,-0.0067,},{0.2589,1.4488,0.074,},{0.2096,1.4488,0.1233,},{0.0617,1.4488,0.1233,},{0.0123,1.4488,0.074,},{0.0123,1.4488,-0.074,},{0.0617,1.4488,-0.1233,},{0.2096,1.4488,-0.1233,},{0.2589,1.4488,-0.074,},{0.2466,1.5413,0.0699,},{0.2055,1.5413,0.111,},{0.1356,1.5413,0.111,},{0.0945,1.5413,0.0699,},{0.0945,1.5413,-0.0699,},{0.1356,1.5413,-0.111,},{0.2055,1.5413,-0.111,},{0.2466,1.5413,-0.0699,},{0.2261,1.57,0.0534,},{0.1973,1.57,0.0822,},{0.1603,1.57,0.0822,},{0.1315,1.57,0.0534,},{0.1315,1.57,-0.0534,},{0.1603,1.57,-0.0822,},{0.1973,1.57,-0.0822,},{0.2261,1.57,-0.0534,},},[\"faces\"]={{[\"v\"]={9,10,2,1,},[\"uv\"]={{205,19,},{200,19,},{200,37,},{205,37,},},},{[\"v\"]={10,11,3,2,},[\"uv\"]={{148,0,},{128,0,},{128,19,},{148,19,},},},{[\"v\"]={11,12,4,3,},[\"uv\"]={{176,0,},{172,0,},{172,19,},{176,19,},},},{[\"v\"]={12,13,5,4,},[\"uv\"]={{170,0,},{161,0,},{161,19,},{170,19,},},},{[\"v\"]={13,14,6,5,},[\"uv\"]={{181,0,},{177,0,},{177,19,},{181,19,},},},{[\"v\"]={14,15,7,6,},[\"uv\"]={{127,0,},{107,0,},{107,19,},{127,19,},},},{[\"v\"]={15,16,8,7,},[\"uv\"]={{193,19,},{188,19,},{188,37,},{193,37,},},},{[\"v\"]={16,9,1,8,},[\"uv\"]={{159,0,},{150,0,},{150,19,},{159,19,},},},{[\"v\"]={17,18,10,9,},[\"uv\"]={{12,60,},{8,60,},{8,65,},{13,65,},},},{[\"v\"]={18,19,11,10,},[\"uv\"]={{225,59,},{209,59,},{207,63,},{227,63,},},},{[\"v\"]={19,20,12,11,},[\"uv\"]={{188,64,},{184,64,},{184,68,},{188,68,},},},{[\"v\"]={20,21,13,12,},[\"uv\"]={{159,65,},{153,65,},{152,68,},{161,68,},},},{[\"v\"]={21,22,14,13,},[\"uv\"]={{210,64,},{206,64,},{206,68,},{210,68,},},},{[\"v\"]={22,23,15,14,},[\"uv\"]={{62,60,},{46,60,},{43,64,},{63,64,},},},{[\"v\"]={23,24,16,15,},[\"uv\"]={{98,60,},{94,60,},{93,65,},{98,65,},},},{[\"v\"]={24,17,9,16,},[\"uv\"]={{72,60,},{66,60,},{65,64,},{74,64,},},},{[\"v\"]={1,2,3,4,5,6,7,8,},[\"uv\"]={{133,24,},{130,21,},{110,21,},{107,24,},{107,33,},{110,36,},{130,36,},{133,33,},},},{[\"v\"]={24,23,22,21,20,19,18,17,},[\"uv\"]={{255,40,},{252,37,},{236,37,},{233,40,},{233,46,},{236,49,},{252,49,},{255,46,},},},{[\"v\"]={33,34,26,25,},[\"uv\"]={{186,51,},{181,52,},{184,57,},{188,56,},},},{[\"v\"]={34,35,27,26,},[\"uv\"]={{98,25,},{92,26,},{96,33,},{101,29,},},},{[\"v\"]={35,36,28,27,},[\"uv\"]={{94,51,},{89,52,},{92,59,},{96,58,},},},{[\"v\"]={36,37,29,28,},[\"uv\"]={{238,51,},{232,51,},{233,59,},{237,59,},},},{[\"v\"]={37,38,30,29,},[\"uv\"]={{104,52,},{99,51,},{97,58,},{101,59,},},},{[\"v\"]={38,39,31,30,},[\"uv\"]={{87,52,},{81,51,},{78,55,},{83,59,},},},{[\"v\"]={39,40,32,31,},[\"uv\"]={{180,52,},{175,51,},{173,56,},{177,57,},},},{[\"v\"]={40,33,25,32,},[\"uv\"]={{127,53,},{121,53,},{122,58,},{126,58,},},},{[\"v\"]={41,42,34,33,},[\"uv\"]={{92,61,},{88,61,},{87,65,},{92,64,},},},{[\"v\"]={42,43,35,34,},[\"uv\"]={{30,53,},{25,52,},{24,59,},{30,57,},},},{[\"v\"]={43,44,36,35,},[\"uv\"]={{250,51,},{247,51,},{246,59,},{251,58,},},},{[\"v\"]={44,45,37,36,},[\"uv\"]={{244,50,},{240,50,},{239,59,},{245,59,},},},{[\"v\"]={45,46,38,37,},[\"uv\"]={{180,21,},{177,21,},{176,28,},{181,29,},},},{[\"v\"]={46,47,39,38,},[\"uv\"]={{22,52,},{17,53,},{17,57,},{23,59,},},},{[\"v\"]={47,48,40,39,},[\"uv\"]={{199,61,},{195,61,},{195,64,},{200,65,},},},{[\"v\"]={48,41,33,40,},[\"uv\"]={{69,66,},{65,66,},{64,68,},{70,68,},},},{[\"v\"]={49,50,42,41,},[\"uv\"]={{181,32,},{178,31,},{177,34,},{181,35,},},},{[\"v\"]={50,51,43,42,},[\"uv\"]={{59,55,},{56,52,},{52,56,},{57,58,},},},{[\"v\"]={51,52,44,43,},[\"uv\"]={{7,54,},{5,52,},{1,58,},{5,59,},},},{[\"v\"]={52,53,45,44,},[\"uv\"]={{42,52,},{38,52,},{38,59,},{42,59,},},},{[\"v\"]={53,54,46,45,},[\"uv\"]={{11,52,},{9,54,},{11,59,},{15,58,},},},{[\"v\"]={54,55,47,46,},[\"uv\"]={{63,52,},{60,55,},{62,58,},{67,56,},},},{[\"v\"]={55,56,48,47,},[\"uv\"]={{24,61,},{21,62,},{21,65,},{25,64,},},},{[\"v\"]={56,49,41,48,},[\"uv\"]={{122,65,},{118,65,},{118,68,},{122,68,},},},{[\"v\"]={57,58,50,49,},[\"uv\"]={{31,62,},{30,61,},{26,63,},{29,65,},},},{[\"v\"]={58,59,51,50,},[\"uv\"]={{120,55,},{120,52,},{114,54,},{116,58,},},},{[\"v\"]={59,60,52,51,},[\"uv\"]={{76,54,},{75,51,},{69,54,},{70,57,},},},{[\"v\"]={60,61,53,52,},[\"uv\"]={{105,25,},{103,25,},{102,32,},{106,32,},},},{[\"v\"]={61,62,54,53,},[\"uv\"]={{106,52,},{105,55,},{111,58,},{112,55,},},},{[\"v\"]={62,63,55,54,},[\"uv\"]={{190,51,},{190,54,},{194,57,},{196,53,},},},{[\"v\"]={63,64,56,55,},[\"uv\"]={{2,61,},{1,62,},{3,65,},{6,63,},},},{[\"v\"]={64,57,49,56,},[\"uv\"]={{231,61,},{229,61,},{228,65,},{232,65,},},},{[\"v\"]={65,66,58,57,},[\"uv\"]={{175,66,},{175,65,},{170,66,},{171,68,},},},{[\"v\"]={66,67,59,58,},[\"uv\"]={{217,66,},{218,65,},{212,65,},{212,67,},},},{[\"v\"]={67,68,60,59,},[\"uv\"]={{226,67,},{226,66,},{220,65,},{220,67,},},},{[\"v\"]={68,69,61,60,},[\"uv\"]={{253,7,},{255,7,},{255,1,},{253,1,},},},{[\"v\"]={69,70,62,61,},[\"uv\"]={{50,67,},{50,68,},{56,68,},{56,66,},},},{[\"v\"]={70,71,63,62,},[\"uv\"]={{57,66,},{58,67,},{63,68,},{63,66,},},},{[\"v\"]={71,72,64,63,},[\"uv\"]={{163,65,},{163,66,},{167,68,},{168,66,},},},{[\"v\"]={72,65,57,64,},[\"uv\"]={{255,16,},{253,16,},{253,20,},{255,20,},},},{[\"v\"]={73,74,66,65,},[\"uv\"]={{116,68,},{116,67,},{112,66,},{112,67,},},},{[\"v\"]={74,75,67,66,},[\"uv\"]={{110,68,},{110,68,},{105,66,},{105,67,},},},{[\"v\"]={75,76,68,67,},[\"uv\"]={{181,68,},{182,68,},{178,64,},{177,66,},},},{[\"v\"]={76,77,69,68,},[\"uv\"]={{253,14,},{253,14,},{254,9,},{252,9,},},},{[\"v\"]={77,78,70,69,},[\"uv\"]={{189,68,},{190,68,},{194,66,},{193,64,},},},{[\"v\"]={78,79,71,70,},[\"uv\"]={{44,68,},{44,68,},{49,67,},{49,66,},},},{[\"v\"]={79,80,72,71,},[\"uv\"]={{124,67,},{124,68,},{128,67,},{128,66,},},},{[\"v\"]={80,73,65,72,},[\"uv\"]={{253,26,},{253,26,},{254,22,},{252,22,},},},{[\"v\"]={80,79,78,77,76,75,74,73,},[\"uv\"]={{254,70,},{255,70,},{255,69,},{254,69,},{254,69,},{253,69,},{253,70,},{254,70,},},},{[\"v\"]={89,90,82,81,},[\"uv\"]={{205,61,},{202,61,},{202,65,},{205,65,},},},{[\"v\"]={90,91,83,82,},[\"uv\"]={{132,59,},{129,59,},{125,64,},{132,64,},},},{[\"v\"]={91,92,84,83,},[\"uv\"]={{134,53,},{132,53,},{129,58,},{132,58,},},},{[\"v\"]={92,93,85,84,},[\"uv\"]={{50,52,},{44,52,},{43,58,},{51,58,},},},{[\"v\"]={93,94,86,85,},[\"uv\"]={{138,53,},{136,53,},{138,58,},{141,58,},},},{[\"v\"]={94,95,87,86,},[\"uv\"]={{167,52,},{164,52,},{164,57,},{171,57,},},},{[\"v\"]={95,96,88,87,},[\"uv\"]={{242,61,},{239,61,},{239,65,},{242,65,},},},{[\"v\"]={96,89,81,88,},[\"uv\"]={{123,59,},{117,59,},{116,64,},{124,64,},},},{[\"v\"]={97,98,90,89,},[\"uv\"]={{231,57,},{229,57,},{228,59,},{231,59,},},},{[\"v\"]={98,99,91,90,},[\"uv\"]={{139,66,},{137,66,},{136,68,},{139,68,},},},{[\"v\"]={99,100,92,91,},[\"uv\"]={{255,55,},{253,55,},{253,57,},{255,57,},},},{[\"v\"]={100,101,93,92,},[\"uv\"]={{35,66,},{29,66,},{29,68,},{35,68,},},},{[\"v\"]={101,102,94,93,},[\"uv\"]={{19,67,},{17,67,},{17,69,},{19,69,},},},{[\"v\"]={102,103,95,94,},[\"uv\"]={{10,67,},{8,67,},{8,69,},{11,69,},},},{[\"v\"]={103,104,96,95,},[\"uv\"]={{251,66,},{249,66,},{249,68,},{252,68,},},},{[\"v\"]={104,97,89,96,},[\"uv\"]={{82,66,},{76,66,},{76,68,},{82,68,},},},{[\"v\"]={104,103,102,101,100,99,98,97,},[\"uv\"]={{36,52,},{35,51,},{33,51,},{31,52,},{31,58,},{33,59,},{35,59,},{36,58,},},},},[\"parent\"]=1,},{[\"pivot\"]={-0.25565,1.171,0,},[\"name\"]=\"Upper Arm R\",[\"id\"]=3,[\"verts\"]={{-0.205661,1.23267,0.0277,},{-0.205645,1.19874,0.0617,},{-0.205655,1.14326,0.0617,},{-0.205639,1.10933,0.0277,},{-0.205639,1.10933,-0.0277,},{-0.205655,1.14326,-0.0617,},{-0.205645,1.19874,-0.0617,},{-0.205661,1.23267,-0.0277,},{-0.478596,1.22556,0.0245221,},{-0.478596,1.19553,0.0545353,},{-0.478596,1.14647,0.0545353,},{-0.478596,1.11647,0.0245221,},{-0.478596,1.11647,-0.0245221,},{-0.478596,1.14647,-0.0545353,},{-0.478596,1.19553,-0.0545353,},{-0.478596,1.22556,-0.0245221,},},[\"faces\"]={{[\"v\"]={9,10,2,1,},[\"uv\"]={{229,19,},{231,21,},{213,36,},{212,34,},},},{[\"v\"]={10,11,3,2,},[\"uv\"]={{148,38,},{150,40,},{130,51,},{128,49,},},},{[\"v\"]={11,12,4,3,},[\"uv\"]={{152,20,},{154,22,},{135,36,},{134,35,},},},{[\"v\"]={12,13,5,4,},[\"uv\"]={{92,0,},{94,0,},{94,23,},{92,23,},},},{[\"v\"]={13,14,6,5,},[\"uv\"]={{155,22,},{157,20,},{175,35,},{174,36,},},},{[\"v\"]={14,15,7,6,},[\"uv\"]={{105,40,},{107,38,},{127,49,},{125,51,},},},{[\"v\"]={15,16,8,7,},[\"uv\"]={{232,21,},{234,19,},{251,34,},{250,36,},},},{[\"v\"]={16,9,1,8,},[\"uv\"]={{100,0,},{102,0,},{102,23,},{100,23,},},},{[\"v\"]={1,2,3,4,5,6,7,8,},[\"uv\"]={{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},},},{[\"v\"]={16,15,14,13,12,11,10,9,},[\"uv\"]={{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},},},},[\"parent\"]=1,},{[\"pivot\"]={-0.457596,1.163,0,},[\"name\"]=\"Lower Arm R\",[\"id\"]=4,[\"verts\"]={{-0.436596,1.22498,0.0242608,},{-0.436596,1.19527,0.0539687,},{-0.436596,1.14673,0.0539687,},{-0.436596,1.11704,0.0242608,},{-0.436596,1.11704,-0.0242608,},{-0.436596,1.14673,-0.0539687,},{-0.436596,1.19527,-0.0539687,},{-0.436596,1.22498,-0.0242608,},{-0.668105,1.21913,0.0216461,},{-0.668105,1.19263,0.0480738,},{-0.668105,1.14936,0.0480738,},{-0.668105,1.12291,0.0216461,},{-0.668105,1.12291,-0.0216461,},{-0.668105,1.14936,-0.0480738,},{-0.668105,1.19263,-0.0480738,},{-0.668105,1.21913,-0.0216461,},},[\"faces\"]={{[\"v\"]={9,10,2,1,},[\"uv\"]={{229,19,},{231,21,},{213,36,},{212,34,},},},{[\"v\"]={10,11,3,2,},[\"uv\"]={{148,38,},{150,40,},{130,51,},{128,49,},},},{[\"v\"]={11,12,4,3,},[\"uv\"]={{152,20,},{154,22,},{135,36,},{134,35,},},},{[\"v\"]={12,13,5,4,},[\"uv\"]={{92,0,},{94,0,},{94,23,},{92,23,},},},{[\"v\"]={13,14,6,5,},[\"uv\"]={{155,22,},{157,20,},{175,35,},{174,36,},},},{[\"v\"]={14,15,7,6,},[\"uv\"]={{105,40,},{107,38,},{127,49,},{125,51,},},},{[\"v\"]={15,16,8,7,},[\"uv\"]={{232,21,},{234,19,},{251,34,},{250,36,},},},{[\"v\"]={16,9,1,8,},[\"uv\"]={{100,0,},{102,0,},{102,23,},{100,23,},},},{[\"v\"]={1,2,3,4,5,6,7,8,},[\"uv\"]={{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},},},{[\"v\"]={16,15,14,13,12,11,10,9,},[\"uv\"]={{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},},},},[\"parent\"]=3,},{[\"pivot\"]={-0.654105,1.171,0,},[\"name\"]=\"Hand R\",[\"id\"]=5,[\"verts\"]={{-0.640105,1.22135,0.0226416,},{-0.640105,1.19363,0.0502957,},{-0.640105,1.14837,0.0502957,},{-0.640105,1.12069,0.0226416,},{-0.640105,1.12069,-0.0226416,},{-0.640105,1.14837,-0.0502957,},{-0.640105,1.19363,-0.0502957,},{-0.640105,1.22135,-0.0226416,},{-0.678034,1.22036,0.0222,},{-0.678013,1.19318,0.0493,},{-0.677994,1.14881,0.0493,},{-0.678061,1.12168,0.0222,},{-0.678061,1.12168,-0.0222,},{-0.677994,1.14881,-0.0493,},{-0.678013,1.19318,-0.0493,},{-0.678034,1.22036,-0.0222,},{-0.70953,1.20178,0.0139,},{-0.709473,1.1849,0.0308,},{-0.709571,1.1571,0.0308,},{-0.709514,1.14022,0.0139,},{-0.709514,1.14022,-0.0139,},{-0.709571,1.1571,-0.0308,},{-0.709473,1.1849,-0.0308,},{-0.70953,1.20178,-0.0139,},},[\"faces\"]={{[\"v\"]={9,10,2,1,},[\"uv\"]={{229,19,},{231,21,},{213,36,},{212,34,},},},{[\"v\"]={10,11,3,2,},[\"uv\"]={{148,38,},{150,40,},{130,51,},{128,49,},},},{[\"v\"]={11,12,4,3,},[\"uv\"]={{152,20,},{154,22,},{135,36,},{134,35,},},},{[\"v\"]={12,13,5,4,},[\"uv\"]={{92,0,},{94,0,},{94,23,},{92,23,},},},{[\"v\"]={13,14,6,5,},[\"uv\"]={{155,22,},{157,20,},{175,35,},{174,36,},},},{[\"v\"]={14,15,7,6,},[\"uv\"]={{105,40,},{107,38,},{127,49,},{125,51,},},},{[\"v\"]={15,16,8,7,},[\"uv\"]={{232,21,},{234,19,},{251,34,},{250,36,},},},{[\"v\"]={16,9,1,8,},[\"uv\"]={{100,0,},{102,0,},{102,23,},{100,23,},},},{[\"v\"]={17,18,10,9,},[\"uv\"]={{229,19,},{231,21,},{213,36,},{212,34,},},},{[\"v\"]={18,19,11,10,},[\"uv\"]={{148,38,},{150,40,},{130,51,},{128,49,},},},{[\"v\"]={19,20,12,11,},[\"uv\"]={{152,20,},{154,22,},{135,36,},{134,35,},},},{[\"v\"]={20,21,13,12,},[\"uv\"]={{92,0,},{94,0,},{94,23,},{92,23,},},},{[\"v\"]={21,22,14,13,},[\"uv\"]={{155,22,},{157,20,},{175,35,},{174,36,},},},{[\"v\"]={22,23,15,14,},[\"uv\"]={{105,40,},{107,38,},{127,49,},{125,51,},},},{[\"v\"]={23,24,16,15,},[\"uv\"]={{232,21,},{234,19,},{251,34,},{250,36,},},},{[\"v\"]={24,17,9,16,},[\"uv\"]={{100,0,},{102,0,},{102,23,},{100,23,},},},{[\"v\"]={1,2,3,4,5,6,7,8,},[\"uv\"]={{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},},},{[\"v\"]={24,23,22,21,20,19,18,17,},[\"uv\"]={{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},{212,34,},},},},[\"parent\"]=4,},{[\"pivot\"]={0.27965,1.17175,0,},[\"name\"]=\"Upper Arm L\",[\"id\"]=6,[\"verts\"]={{0.229632,1.11011,0.0277,},{0.229636,1.14402,0.0617,},{0.229664,1.19948,0.0617,},{0.229668,1.23339,0.0277,},{0.229668,1.23339,-0.0277,},{0.229664,1.19948,-0.0617,},{0.229636,1.14402,-0.0617,},{0.229632,1.11011,-0.0277,},{0.490477,1.11725,0.02451,},{0.490477,1.14725,0.0545081,},{0.490477,1.19628,0.0545081,},{0.490477,1.22623,0.02451,},{0.490477,1.22623,-0.02451,},{0.490477,1.19628,-0.0545081,},{0.490477,1.14725,-0.0545081,},{0.490477,1.11725,-0.02451,},},[\"faces\"]={{[\"v\"]={9,10,2,1,},[\"uv\"]={{59,36,},{61,34,},{77,49,},{76,50,},},},{[\"v\"]={10,11,3,2,},[\"uv\"]={{211,40,},{213,38,},{231,50,},{230,51,},},},{[\"v\"]={11,12,4,3,},[\"uv\"]={{1,36,},{2,34,},{19,49,},{17,50,},},},{[\"v\"]={12,13,5,4,},[\"uv\"]={{104,1,},{106,1,},{106,23,},{104,23,},},},{[\"v\"]={13,14,6,5,},[\"uv\"]={{57,34,},{58,36,},{42,50,},{40,49,},},},{[\"v\"]={14,15,7,6,},[\"uv\"]={{170,38,},{172,40,},{153,51,},{152,50,},},},{[\"v\"]={15,16,8,7,},[\"uv\"]={{37,34,},{39,36,},{22,50,},{21,49,},},},{[\"v\"]={16,9,1,8,},[\"uv\"]={{96,1,},{98,1,},{98,23,},{96,23,},},},{[\"v\"]={1,2,3,4,5,6,7,8,},[\"uv\"]={{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},},},{[\"v\"]={16,15,14,13,12,11,10,9,},[\"uv\"]={{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},},},},[\"parent\"]=1,},{[\"pivot\"]={0.469477,1.16375,0,},[\"name\"]=\"Lower Arm L\",[\"id\"]=7,[\"verts\"]={{0.448477,1.11777,0.024273,},{0.448477,1.14748,0.0539961,},{0.448477,1.19605,0.0539961,},{0.448477,1.22572,0.024273,},{0.448477,1.22572,-0.024273,},{0.448477,1.19605,-0.0539961,},{0.448477,1.14748,-0.0539961,},{0.448477,1.11777,-0.024273,},{0.670555,1.12367,0.0216386,},{0.670555,1.15015,0.0480567,},{0.670555,1.1934,0.0480567,},{0.670555,1.21981,0.0216386,},{0.670555,1.21981,-0.0216386,},{0.670555,1.1934,-0.0480567,},{0.670555,1.15015,-0.0480567,},{0.670555,1.12367,-0.0216386,},},[\"faces\"]={{[\"v\"]={9,10,2,1,},[\"uv\"]={{59,36,},{61,34,},{77,49,},{76,50,},},},{[\"v\"]={10,11,3,2,},[\"uv\"]={{211,40,},{213,38,},{231,50,},{230,51,},},},{[\"v\"]={11,12,4,3,},[\"uv\"]={{1,36,},{2,34,},{19,49,},{17,50,},},},{[\"v\"]={12,13,5,4,},[\"uv\"]={{104,1,},{106,1,},{106,23,},{104,23,},},},{[\"v\"]={13,14,6,5,},[\"uv\"]={{57,34,},{58,36,},{42,50,},{40,49,},},},{[\"v\"]={14,15,7,6,},[\"uv\"]={{170,38,},{172,40,},{153,51,},{152,50,},},},{[\"v\"]={15,16,8,7,},[\"uv\"]={{37,34,},{39,36,},{22,50,},{21,49,},},},{[\"v\"]={16,9,1,8,},[\"uv\"]={{96,1,},{98,1,},{98,23,},{96,23,},},},{[\"v\"]={1,2,3,4,5,6,7,8,},[\"uv\"]={{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},},},{[\"v\"]={16,15,14,13,12,11,10,9,},[\"uv\"]={{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},},},},[\"parent\"]=6,},{[\"pivot\"]={0.656555,1.17175,0,},[\"name\"]=\"Hand L\",[\"id\"]=8,[\"verts\"]={{0.642555,1.12142,0.0226502,},{0.642555,1.14914,0.050315,},{0.642555,1.19442,0.050315,},{0.642555,1.22206,0.0226502,},{0.642555,1.22206,-0.0226502,},{0.642555,1.19442,-0.050315,},{0.642555,1.14914,-0.050315,},{0.642555,1.12142,-0.0226502,},{0.67937,1.12243,0.0222,},{0.679324,1.14959,0.0493,},{0.679302,1.19397,0.0493,},{0.679309,1.22105,0.0222,},{0.679309,1.22105,-0.0222,},{0.679302,1.19397,-0.0493,},{0.679324,1.14959,-0.0493,},{0.67937,1.12243,-0.0222,},{0.709321,1.14092,0.0139,},{0.70928,1.15785,0.0308,},{0.70931,1.18565,0.0308,},{0.70927,1.20258,0.0139,},{0.70927,1.20258,-0.0139,},{0.70931,1.18565,-0.0308,},{0.70928,1.15785,-0.0308,},{0.709321,1.14092,-0.0139,},},[\"faces\"]={{[\"v\"]={9,10,2,1,},[\"uv\"]={{59,36,},{61,34,},{77,49,},{76,50,},},},{[\"v\"]={10,11,3,2,},[\"uv\"]={{211,40,},{213,38,},{231,50,},{230,51,},},},{[\"v\"]={11,12,4,3,},[\"uv\"]={{1,36,},{2,34,},{19,49,},{17,50,},},},{[\"v\"]={12,13,5,4,},[\"uv\"]={{104,1,},{106,1,},{106,23,},{104,23,},},},{[\"v\"]={13,14,6,5,},[\"uv\"]={{57,34,},{58,36,},{42,50,},{40,49,},},},{[\"v\"]={14,15,7,6,},[\"uv\"]={{170,38,},{172,40,},{153,51,},{152,50,},},},{[\"v\"]={15,16,8,7,},[\"uv\"]={{37,34,},{39,36,},{22,50,},{21,49,},},},{[\"v\"]={16,9,1,8,},[\"uv\"]={{96,1,},{98,1,},{98,23,},{96,23,},},},{[\"v\"]={17,18,10,9,},[\"uv\"]={{59,36,},{61,34,},{77,49,},{76,50,},},},{[\"v\"]={18,19,11,10,},[\"uv\"]={{211,40,},{213,38,},{231,50,},{230,51,},},},{[\"v\"]={19,20,12,11,},[\"uv\"]={{1,36,},{2,34,},{19,49,},{17,50,},},},{[\"v\"]={20,21,13,12,},[\"uv\"]={{104,1,},{106,1,},{106,23,},{104,23,},},},{[\"v\"]={21,22,14,13,},[\"uv\"]={{57,34,},{58,36,},{42,50,},{40,49,},},},{[\"v\"]={22,23,15,14,},[\"uv\"]={{170,38,},{172,40,},{153,51,},{152,50,},},},{[\"v\"]={23,24,16,15,},[\"uv\"]={{37,34,},{39,36,},{22,50,},{21,49,},},},{[\"v\"]={24,17,9,16,},[\"uv\"]={{96,1,},{98,1,},{98,23,},{96,23,},},},{[\"v\"]={1,2,3,4,5,6,7,8,},[\"uv\"]={{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},},},{[\"v\"]={24,23,22,21,20,19,18,17,},[\"uv\"]={{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},{76,50,},},},},[\"parent\"]=7,},{[\"pivot\"]={-0.1192,0.6987,0,},[\"name\"]=\"Leg R\",[\"id\"]=9,[\"faces\"]={{[\"v\"]={9,10,2,1,},[\"uv\"]={{242,67,},{239,67,},{240,68,},{242,68,},},},{[\"v\"]={10,11,3,2,},[\"uv\"]={{41,66,},{37,66,},{37,68,},{41,68,},},},{[\"v\"]={11,12,4,3,},[\"uv\"]={{104,66,},{101,66,},{102,68,},{104,68,},},},{[\"v\"]={12,13,5,4,},[\"uv\"]={{232,66,},{228,66,},{228,68,},{232,68,},},},{[\"v\"]={13,14,6,5,},[\"uv\"]={{215,68,},{212,68,},{212,70,},{214,70,},},},{[\"v\"]={14,15,7,6,},[\"uv\"]={{238,66,},{234,66,},{234,68,},{238,68,},},},{[\"v\"]={15,16,8,7,},[\"uv\"]={{205,67,},{202,67,},{202,68,},{204,68,},},},{[\"v\"]={16,9,1,8,},[\"uv\"]={{134,66,},{130,66,},{130,68,},{134,68,},},},{[\"v\"]={17,18,10,9,},[\"uv\"]={{78,1,},{76,1,},{75,33,},{78,33,},},},{[\"v\"]={18,19,11,10,},[\"uv\"]={{34,1,},{29,1,},{29,33,},{33,33,},},},{[\"v\"]={19,20,12,11,},[\"uv\"]={{90,1,},{88,1,},{87,33,},{90,33,},},},{[\"v\"]={20,21,13,12,},[\"uv\"]={{6,0,},{0,0,},{1,33,},{5,33,},},},{[\"v\"]={21,22,14,13,},[\"uv\"]={{73,1,},{71,1,},{71,33,},{74,33,},},},{[\"v\"]={22,23,15,14,},[\"uv\"]={{54,1,},{49,1,},{50,33,},{54,33,},},},{[\"v\"]={23,24,16,15,},[\"uv\"]={{63,1,},{61,1,},{61,33,},{64,33,},},},{[\"v\"]={24,17,9,16,},[\"uv\"]={{41,0,},{35,0,},{36,33,},{40,33,},},},{[\"v\"]={24,23,22,21,20,19,18,17,},[\"uv\"]={{207,40,},{205,39,},{200,39,},{198,40,},{198,46,},{200,48,},{205,48,},{207,46,},},},},[\"verts\"]={{-0.0575,0,0.037,},{-0.0863,0,0.0658,},{-0.1603,0,0.0658,},{-0.1891,0,0.037,},{-0.1891,0,-0.037,},{-0.1603,0,-0.0658,},{-0.0863,0,-0.0658,},{-0.0575,0,-0.037,},{-0.037,0.0308,0.0493,},{-0.074,0.0308,0.0863,},{-0.1726,0.0308,0.0863,},{-0.2096,0.0308,0.0493,},{-0.2096,0.0308,-0.0493,},{-0.1726,0.0308,-0.0863,},{-0.074,0.0308,-0.0863,},{-0.037,0.0308,-0.0493,},{-0.0288,0.6987,0.0555,},{-0.0658,0.6987,0.0925,},{-0.1726,0.6987,0.0925,},{-0.2096,0.6987,0.0555,},{-0.2096,0.6987,-0.0555,},{-0.1726,0.6987,-0.0925,},{-0.0658,0.6987,-0.0925,},{-0.0288,0.6987,-0.0555,},},},{[\"pivot\"]={0.1469,0.6987,0,},[\"name\"]=\"Leg L\",[\"id\"]=10,[\"faces\"]={{[\"v\"]={9,10,2,1,},[\"uv\"]={{255,33,},{252,33,},{252,35,},{254,35,},},},{[\"v\"]={10,11,3,2,},[\"uv\"]={{100,66,},{95,66,},{96,68,},{99,68,},},},{[\"v\"]={11,12,4,3,},[\"uv\"]={{219,68,},{216,68,},{216,70,},{218,70,},},},{[\"v\"]={12,13,5,4,},[\"uv\"]={{94,67,},{90,67,},{90,68,},{94,68,},},},{[\"v\"]={13,14,6,5,},[\"uv\"]={{31,69,},{28,69,},{29,71,},{31,71,},},},{[\"v\"]={14,15,7,6,},[\"uv\"]={{88,66,},{83,66,},{84,68,},{87,68,},},},{[\"v\"]={15,16,8,7,},[\"uv\"]={{255,51,},{252,51,},{253,53,},{255,53,},},},{[\"v\"]={16,9,1,8,},[\"uv\"]={{200,66,},{196,66,},{196,68,},{200,68,},},},{[\"v\"]={17,18,10,9,},[\"uv\"]={{58,0,},{56,0,},{56,33,},{59,33,},},},{[\"v\"]={18,19,11,10,},[\"uv\"]={{13,1,},{7,1,},{8,33,},{13,33,},},},{[\"v\"]={19,20,12,11,},[\"uv\"]={{68,0,},{66,0,},{66,33,},{69,33,},},},{[\"v\"]={20,21,13,12,},[\"uv\"]={{20,0,},{14,0,},{15,33,},{19,33,},},},{[\"v\"]={21,22,14,13,},[\"uv\"]={{86,0,},{84,0,},{83,33,},{86,33,},},},{[\"v\"]={22,23,15,14,},[\"uv\"]={{27,1,},{21,1,},{21,33,},{26,33,},},},{[\"v\"]={23,24,16,15,},[\"uv\"]={{82,0,},{80,0,},{79,33,},{82,33,},},},{[\"v\"]={24,17,9,16,},[\"uv\"]={{48,0,},{42,0,},{43,33,},{47,33,},},},{[\"v\"]={24,23,22,21,20,19,18,17,},[\"uv\"]={{206,51,},{205,50,},{199,50,},{198,51,},{198,57,},{199,59,},{205,59,},{206,57,},},},},[\"verts\"]={{0.2199,0,0.037,},{0.1911,0,0.0658,},{0.1171,0,0.0658,},{0.0884,0,0.037,},{0.0884,0,-0.037,},{0.1171,0,-0.0658,},{0.1911,0,-0.0658,},{0.2199,0,-0.037,},{0.2404,0.0308,0.0493,},{0.2034,0.0308,0.0863,},{0.1048,0.0308,0.0863,},{0.0678,0.0308,0.0493,},{0.0678,0.0308,-0.0493,},{0.1048,0.0308,-0.0863,},{0.2034,0.0308,-0.0863,},{0.2404,0.0308,-0.0493,},{0.2343,0.6987,0.0555,},{0.1973,0.6987,0.0925,},{0.0904,0.6987,0.0925,},{0.0534,0.6987,0.0555,},{0.0534,0.6987,-0.0555,},{0.0904,0.6987,-0.0925,},{0.1973,0.6987,-0.0925,},{0.2343,0.6987,-0.0555,},},},},[\"nextId\"]=11,[\"lastId\"]=10,[\"view\"]={[\"tx\"]=0,[\"ty\"]=0.92,[\"ortho\"]=false,[\"fov\"]=0.872665,[\"dist\"]=2.9,[\"pitch\"]=0.244346,[\"yaw\"]=0.488692,[\"tz\"]=0,},[\"texH\"]=256,[\"anims\"]={{[\"name\"]=\"walk\",[\"tracks\"]={[\"2\"]={{[\"r\"]={0,0.0348995,0,0.999391,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=1,[\"p\"]={0,0,0,},},{[\"r\"]={0,-0.0348995,0,0.999391,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=9,[\"p\"]={0,0,0,},},},[\"3\"]={{[\"r\"]={-0.217205,0.169699,0.591812,0.757485,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=1,[\"p\"]={0,0,0,},},{[\"r\"]={0.217205,-0.169699,0.591812,0.757485,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=9,[\"p\"]={0,0,0,},},},[\"4\"]={{[\"r\"]={0,0.156434,0,0.987688,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=1,[\"p\"]={0,0,0,},},{[\"r\"]={0,0.156434,0,0.987688,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=9,[\"p\"]={0,0,0,},},},[\"1\"]={{[\"r\"]={0,-0.052336,0,0.99863,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=1,[\"p\"]={0,-0.02,0,},},{[\"r\"]={0,0,0,1,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=5,[\"p\"]={0,0.015,0,},},{[\"r\"]={0,0.052336,0,0.99863,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=9,[\"p\"]={0,-0.02,0,},},{[\"r\"]={0,0,0,1,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=13,[\"p\"]={0,0.015,0,},},},[\"6\"]={{[\"r\"]={0.217205,0.169699,-0.591812,0.757485,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=1,[\"p\"]={0,0,0,},},{[\"r\"]={-0.217205,-0.169699,-0.591812,0.757485,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=9,[\"p\"]={0,0,0,},},},[\"7\"]={{[\"r\"]={0,-0.156434,0,0.987688,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=1,[\"p\"]={0,0,0,},},{[\"r\"]={0,-0.156434,0,0.987688,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=9,[\"p\"]={0,0,0,},},},[\"10\"]={{[\"r\"]={-0.258819,0,0,0.965926,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=1,[\"p\"]={0,0,0,},},{[\"r\"]={0.258819,0,0,0.965926,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=9,[\"p\"]={0,0,0,},},},[\"9\"]={{[\"r\"]={0.258819,0,0,0.965926,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=1,[\"p\"]={0,0,0,},},{[\"r\"]={-0.258819,0,0,0.965926,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=9,[\"p\"]={0,0,0,},},},},[\"len\"]=16,[\"loop\"]=true,[\"fps\"]=16,},{[\"name\"]=\"idle\",[\"tracks\"]={[\"2\"]={{[\"r\"]={0,0,0,1,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=1,[\"p\"]={0,0,0,},},{[\"r\"]={0.0174524,0,0,0.999848,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=19,[\"p\"]={0,0,0,},},},[\"3\"]={{[\"r\"]={0,0,0.615661,0.788011,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=1,[\"p\"]={0,0,0,},},{[\"r\"]={0,0,0.587785,0.809017,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=19,[\"p\"]={0,0,0,},},},[\"4\"]={{[\"r\"]={0,0.104528,0,0.994522,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=1,[\"p\"]={0,0,0,},},{[\"r\"]={0,0.139173,0,0.990268,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=19,[\"p\"]={0,0,0,},},},[\"6\"]={{[\"r\"]={0,0,-0.615661,0.788011,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=1,[\"p\"]={0,0,0,},},{[\"r\"]={0,0,-0.587785,0.809017,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=19,[\"p\"]={0,0,0,},},},[\"7\"]={{[\"r\"]={0,-0.104528,0,0.994522,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=1,[\"p\"]={0,0,0,},},{[\"r\"]={0,-0.139173,0,0.990268,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=19,[\"p\"]={0,0,0,},},},[\"1\"]={{[\"r\"]={0,0,0,1,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=1,[\"p\"]={0,-0,0,},},{[\"r\"]={0,0,0,1,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=19,[\"p\"]={0,-0.012,0,},},},},[\"len\"]=36,[\"loop\"]=true,[\"fps\"]=12,},{[\"name\"]=\"wave\",[\"tracks\"]={[\"2\"]={{[\"r\"]={0,0,-0.052336,0.99863,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=1,[\"p\"]={0,0,0,},},},[\"3\"]={{[\"r\"]={0,0,-0.325568,0.945519,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=1,[\"p\"]={0,0,0,},},},[\"4\"]={{[\"r\"]={0,0,-0.515038,0.857167,},[\"s\"]={1,1,1,},[\"e\"]=\"spline\",[\"f\"]=1,[\"p\"]={0,0,0,},},{[\"r\"]={0,0,-0.0871557,0.996195,},[\"s\"]={1,1,1,},[\"e\"]=\"spline\",[\"f\"]=7,[\"p\"]={0,0,0,},},{[\"r\"]={0,0,-0.515038,0.857167,},[\"s\"]={1,1,1,},[\"e\"]=\"spline\",[\"f\"]=13,[\"p\"]={0,0,0,},},{[\"r\"]={0,0,-0.0871557,0.996195,},[\"s\"]={1,1,1,},[\"e\"]=\"spline\",[\"f\"]=19,[\"p\"]={0,0,0,},},},[\"6\"]={{[\"r\"]={0,0,-0.615661,0.788011,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=1,[\"p\"]={0,0,0,},},},[\"7\"]={{[\"r\"]={0,-0.104528,0,0.994522,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=1,[\"p\"]={0,0,0,},},},[\"1\"]={{[\"r\"]={0,0,0,1,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=1,[\"p\"]={0,0,0,},},},},[\"len\"]=24,[\"loop\"]=true,[\"fps\"]=12,},{[\"name\"]=\"dance\",[\"tracks\"]={[\"2\"]={{[\"r\"]={0.00729154,-0.0693743,-0.104274,0.992099,},[\"s\"]={1,1,1,},[\"e\"]=\"spline\",[\"f\"]=1,[\"p\"]={0,0,0,},},{[\"r\"]={0.00729154,0.0693743,0.104274,0.992099,},[\"s\"]={1,1,1,},[\"e\"]=\"spline\",[\"f\"]=9,[\"p\"]={0,0,0,},},},[\"3\"]={{[\"r\"]={0,0,-0.34202,0.939693,},[\"s\"]={1,1,1,},[\"e\"]=\"spline\",[\"f\"]=1,[\"p\"]={0,0,0,},},{[\"r\"]={0,0,0.300706,0.953717,},[\"s\"]={1,1,1,},[\"e\"]=\"spline\",[\"f\"]=9,[\"p\"]={0,0,0,},},},[\"4\"]={{[\"r\"]={0,0,-0.422618,0.906308,},[\"s\"]={1,1,1,},[\"e\"]=\"spline\",[\"f\"]=1,[\"p\"]={0,0,0,},},{[\"r\"]={0,0,0.382683,0.92388,},[\"s\"]={1,1,1,},[\"e\"]=\"spline\",[\"f\"]=9,[\"p\"]={0,0,0,},},},[\"10\"]={{[\"r\"]={0,0,0,1,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=1,[\"p\"]={0,0,0,},},{[\"r\"]={-0.139173,0,0,0.990268,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=9,[\"p\"]={0,0,0,},},},[\"6\"]={{[\"r\"]={0,0,-0.300706,0.953717,},[\"s\"]={1,1,1,},[\"e\"]=\"spline\",[\"f\"]=1,[\"p\"]={0,0,0,},},{[\"r\"]={0,0,0.34202,0.939693,},[\"s\"]={1,1,1,},[\"e\"]=\"spline\",[\"f\"]=9,[\"p\"]={0,0,0,},},},[\"7\"]={{[\"r\"]={0,0,-0.382683,0.92388,},[\"s\"]={1,1,1,},[\"e\"]=\"spline\",[\"f\"]=1,[\"p\"]={0,0,0,},},{[\"r\"]={0,0,0.422618,0.906308,},[\"s\"]={1,1,1,},[\"e\"]=\"spline\",[\"f\"]=9,[\"p\"]={0,0,0,},},},[\"9\"]={{[\"r\"]={-0.139173,0,0,0.990268,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=1,[\"p\"]={0,0,0,},},{[\"r\"]={0,0,0,1,},[\"s\"]={1,1,1,},[\"e\"]=\"smooth\",[\"f\"]=9,[\"p\"]={0,0,0,},},},[\"1\"]={{[\"r\"]={0.00743995,0.121642,0.0605935,0.990695,},[\"s\"]={1,1,1,},[\"e\"]=\"spline\",[\"f\"]=1,[\"p\"]={0.035,-0.03,0,},},{[\"r\"]={0,0,0,1,},[\"s\"]={1,1,1,},[\"e\"]=\"spline\",[\"f\"]=5,[\"p\"]={0,0.02,0,},},{[\"r\"]={0.00743995,-0.121642,-0.0605935,0.990695,},[\"s\"]={1,1,1,},[\"e\"]=\"spline\",[\"f\"]=9,[\"p\"]={-0.035,-0.03,0,},},{[\"r\"]={0,0,0,1,},[\"s\"]={1,1,1,},[\"e\"]=\"spline\",[\"f\"]=13,[\"p\"]={0,0.02,0,},},},},[\"len\"]=16,[\"loop\"]=true,[\"fps\"]=12,},},}";
return G$0;
},
icons: function(){let I=$set(new T(),{SIZE:16});
let COLORS=$set(new T(),{w:$L.Color($set(new T(),{r:235,g:235,b:235})),d:$L.Color($set(new T(),{r:130,g:130,b:138})),g:$L.Color($set(new T(),{r:110,g:210,b:170})),o:$L.Color($set(new T(),{r:245,g:160,b:70})),r:$L.Color($set(new T(),{r:235,g:85,b:85})),b:$L.Color($set(new T(),{r:90,g:150,b:250})),k:$L.Color($set(new T(),{r:40,g:40,b:48}))});
let build=function(rows){let $t1;
let img=$L.Image(I.SIZE,I.SIZE,$L.ColorMode.RGB);
{const $i0a=rows.$;if($i0a!==undefined)for(let $i0=1;;$i0++){let row=$i0a[$i0];if(row===undefined)break;let y=$i0;for(let x=1,x$e=$N(row);x<=x$e;x++){let c=$G(COLORS,$S.sub(row, x,x));
if((($t1=c)!==undefined&&$t1!==false)){img.drawPixel((x-1),(y-1),c);
}
}
}}
return img;
};
I.select=build(new T([undefined,"................",".dd..dd..ddd....",".d.........d....","................","................",".d....w....d....",".d....ww...d....","......www.......","......wwww......",".d....wwwwww....",".d....wwwwwww...",".dd..dwwwwwwww..","......wwwwww....","......ww.www....","......w..wwww...","..........w....."]));
I.cursor=build(new T([undefined,".......ww.......",".......ww.......",".......ww.......","......wrrw......",".....r....r.....","....w......w....","...w........w...","wwwr........rwww","wwwr........rwww","...w........w...","....w......w....",".....r....r.....","......wrrw......",".......ww.......",".......ww.......",".......ww......."]));
I.move=build(new T([undefined,".......gg.......","......gggg......",".....gggggg.....",".......ww.......",".......ww.......","..g....ww....g..",".gg....ww....gg.","gggwwwwwwwwwwggg","gggwwwwwwwwwwggg",".gg....ww....gg.","..g....ww....g..",".......ww.......",".......ww.......",".....gggggg.....","......gggg......",".......gg......."]));
I.rotate=build(new T([undefined,"..........g.....","........ggg.....","......ggggg.....","....wwwggggw....","...www...ggww...","...ww.....gww...","..ww........ww..","..ww........ww..","..ww........ww..","..ww........ww..","...wwg.....ww...","...wwgg...www...",".....ggggwww....",".....ggggg......",".....ggg........",".....g.........."]));
I.scale=build(new T([undefined,"................","..........ggggg.","..........ggggg.","...........gggg.","..........ggggg.",".........ggg.gg.","........ggg.....",".wwwwwwggg......",".wddddddg.......",".wd....dw.......",".wd....dw.......",".wd....dw.......",".wd....dw.......",".wddddddw.......",".wwwwwwww.......","................"]));
I.paint=build(new T([undefined,".............w..","............www.","...........wwwd.","..........wwwd..",".........wwwd...","........wwwd....",".......wwwd.....",".....gg.wd......","....ggggd.......","...gggggg.......","...gggggg.......","..gggggg........","..gggggg........",".gggg...........",".g..............","................"]));
I.extrude=build(new T([undefined,"................",".......gg.......","......gggg......",".....gggggg.....",".......gg.......",".......gg.......",".......gg.......",".......gg.......","................","..wwwwwwwwwwww..","..wwwwwwwwwwww..","..w..........w..","..w..........w..","..w..........w..","..wwwwwwwwwwww..","................"]));
I.inset=build(new T([undefined,"................",".wwwwwwwwwwwwww.",".wd..........dw.",".w.d........d.w.",".w............w.",".w...gggggg...w.",".w...gggggg...w.",".w...gggggg...w.",".w...gggggg...w.",".w...gggggg...w.",".w...gggggg...w.",".w............w.",".w.d........d.w.",".wd..........dw.",".wwwwwwwwwwwwww.","................"]));
I.bevel=build(new T([undefined,"................",".d.d.gwgwwwwwww.","....ggg.......w.",".d.ggg........w.","..ggg.........w.",".ggg..........w.","ggg...........w.",".g............w.",".w............w.",".w............w.",".w............w.",".w............w.",".w............w.",".w............w.",".wwwwwwwwwwwwww.","................"]));
I.loopcut=build(new T([undefined,".......oo.......",".......oo.......",".wwwwwwoowwwwww.",".w.....oo.....w.",".w.....oo.....w.",".w.....oo.....w.",".w.....oo.....w.",".w.....oo.....w.",".w.....oo.....w.",".w.....oo.....w.",".w.....oo.....w.",".w.....oo.....w.",".w.....oo.....w.",".wwwwwwoowwwwww.",".......oo.......",".......oo......."]));
I.vert=build(new T([undefined,"................",".ooooo..........",".ooooo..........",".oooooddddddd...",".ooooo......d...",".ooooo......d...","...d........d...","...d........d...","...d........d...","...d........d...","...d........d...","...d........d...","...dddddddddd...","................","................","................"]));
I.edge=build(new T([undefined,"................","................","..ooo...........","..ooodddddddd...","..ooo.......d...","..ooo.......d...","..ooo.......d...","..ooo.......d...","..ooo.......d...","..ooo.......d...","..ooo.......d...","..ooo.......d...","..ooodddddddd...","..ooo...........","................","................"]));
I.face=build(new T([undefined,"................","................","................","...wwwwwwwwww...","...woooooooow...","...woooooooow...","...woooooooow...","...woooooooow...","...woooooooow...","...woooooooow...","...woooooooow...","...woooooooow...","...wwwwwwwwww...","................","................","................"]));
I.pivot=build(new T([undefined,"................",".dddddddddddddd.",".d............d.",".d............d.",".d............d.",".d.....oo.....d.",".d....oooo....d.",".d...ookkoo...d.",".d...ookkoo...d.",".d....oooo....d.",".d.....oo.....d.",".d............d.",".d............d.",".d............d.",".dddddddddddddd.","................"]));
I.xray=build(new T([undefined,"................",".....bbbbbbbbbb.",".....b........b.",".....b........b.",".....b........b.",".wwwwbwwwww...b.",".w...bddddw...b.",".w...bddddw...b.",".w...bddddw...b.",".w...bddddw...b.",".w...bbbbbbbbbb.",".w........w.....",".w........w.....",".w........w.....",".wwwwwwwwww.....","................"]));
return I;
},
ik: function(){let K$0=new T();
let anim;
K$0.init=function(a){anim=a;
};
let sub=function(a$1,b){let $t1;
return($t1=new T([undefined,(a$1.$[1]-b.$[1]),(a$1.$[2]-b.$[2]),(a$1.$[3]-b.$[3])]),$r=undefined,$t1);
};
let len=function(a$2){let $t1;
return($t1=Math.sqrt((((a$2.$[1]*a$2.$[1])+(a$2.$[2]*a$2.$[2]))+(a$2.$[3]*a$2.$[3]))),$r=undefined,$t1);
};
let conj=function(q){return new T([undefined,(-q.$[1]),(-q.$[2]),(-q.$[3]),q.$[4]]);
};
let norm=function(q$1){let l=Math.sqrt((((Math.pow(q$1.$[1],2)+Math.pow(q$1.$[2],2))+Math.pow(q$1.$[3],2))+Math.pow(q$1.$[4],2)));
return new T([undefined,(q$1.$[1]/l),(q$1.$[2]/l),(q$1.$[3]/l),(q$1.$[4]/l)]);
};
let between=function(a$3,b$1){let la=len(a$3),lb=len(b$1);
if(((la<1e-6)||(lb<1e-6))){return new T([undefined,0,0,0,1]);
}
let d=(((((a$3.$[1]*b$1.$[1])+(a$3.$[2]*b$1.$[2]))+(a$3.$[3]*b$1.$[3])))/((la*lb)));
if((d<(-0.9999))){let x=((Math.abs(a$3.$[1])<(0.9*la))?new T([undefined,1,0,0]):new T([undefined,0,1,0]));
return norm(new T([undefined,((a$3.$[2]*x.$[3])-(a$3.$[3]*x.$[2])),((a$3.$[3]*x.$[1])-(a$3.$[1]*x.$[3])),((a$3.$[1]*x.$[2])-(a$3.$[2]*x.$[1])),0]));
}
return norm(new T([undefined,((((a$3.$[2]*b$1.$[3])-(a$3.$[3]*b$1.$[2])))/((la*lb))),((((a$3.$[3]*b$1.$[1])-(a$3.$[1]*b$1.$[3])))/((la*lb))),((((a$3.$[1]*b$1.$[2])-(a$3.$[2]*b$1.$[1])))/((la*lb))),(1+d)]));
};
K$0.chain=function(model,o){let $t1,$t2,$t3,$t4,$t5;
let ids=anim.byId(model),out=new T();
let p=(($t1=o.parent)===undefined||$t1===false?$t1:$G(ids,o.parent));
while(((((($t2=p)!==undefined&&$t2!==false)&&(($t3=p.parent)!==undefined&&$t3!==false))&&(($t4=$G(ids,p.parent))!==undefined&&$t4!==false))&&($N(out)<2))){$P(out,p);
p=$G(ids,p.parent);
}
return($t5=out,$r=undefined,$t5);
};
K$0.solve=function(model$1,clip,f,tmp,o$1,target){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11;
let chain=K$0.chain(model$1,o$1);
if(($N(chain)===0)){return false;
}
let ids$1=anim.byId(model$1);
let W=anim.matrices(model$1,clip,f,tmp);
let keep=$G(W,o$1.id).q;
let P=anim.origin(o$1);
let at=function(part,w){let $t1;
let q$2=anim.origin(part);
return($t1=new T([undefined,...$X(anim.move($G(w,part.id),q$2.$[1],q$2.$[2],q$2.$[3]))]),$r=undefined,$t1);
};
let turn=function(j,from,to){let $t1;
let w$1=anim.matrices(model$1,clip,f,tmp);
let pq=$G(w$1,j.parent).q;
let k=anim.poseOf(clip,j.id,f,tmp);
k.r=norm(anim.qmul(anim.qmul(conj(pq),anim.qmul(between(from,to),pq)),k.r));
$S_(tmp,j.id,k);
return($t1=anim.matrices(model$1,clip,f,tmp),$r=undefined,$t1);
};
if(($N(chain)===1)){let a$4=at(chain.$[1],W);
turn(chain.$[1],sub(new T([undefined,...$X(anim.move($G(W,o$1.id),P.$[1],P.$[2],P.$[3]))]),a$4),...$X(sub(target,a$4)));
}else{let a$5=at(chain.$[2],W),b$2=at(chain.$[1],W),c=at(o$1,W);
let l1=len(...$X(sub(b$2,a$5))),l2=len(...$X(sub(c,b$2)));
let d$1=sub(target,a$5);
let dist=len(d$1);
if((((l1<1e-6)||(l2<1e-6))||(dist<1e-6))){return false;
}
for(let i=1,i$e=3;i<=i$e;i++){$S_(d$1,i,($G(d$1,i)/dist));
}
dist=Math.max((Math.abs((l1-l2))+1e-4),Math.min(((l1+l2)-1e-4),dist));
let across=function(v){let k$1=(((v.$[1]*d$1.$[1])+(v.$[2]*d$1.$[2]))+(v.$[3]*d$1.$[3]));
v=new T([undefined,(v.$[1]-(d$1.$[1]*k$1)),(v.$[2]-(d$1.$[2]*k$1)),(v.$[3]-(d$1.$[3]*k$1))]);
return($r=[v,...$X(len(v))])[0];
};
let e=sub(c,a$5);
let el=len(e);
let k$2=((el>1e-6)?(((((((b$2.$[1]-a$5.$[1]))*e.$[1])+(((b$2.$[2]-a$5.$[2]))*e.$[2]))+(((b$2.$[3]-a$5.$[3]))*e.$[3])))/((el*el))):0);
let side=new T([undefined,((b$2.$[1]-a$5.$[1])-(e.$[1]*k$2)),((b$2.$[2]-a$5.$[2])-(e.$[2]*k$2)),((b$2.$[3]-a$5.$[3])-(e.$[3]*k$2))]);
let pole=($t1=[...$X(across(side))])[0],pl=$t1[1];
if(((len(side)<(l1*1e-3))||(pl<1e-6))){$t3=($t2=[...$X(across(new T([undefined,0,0,1])))])[0];$t4=$t2[1];pole=$t3;pl=$t4;
}
if((pl<1e-3)){$t6=($t5=[...$X(across(new T([undefined,0,1,0])))])[0];$t7=$t5[1];pole=$t6;pl=$t7;
}
let x$1=(((((l1*l1)-(l2*l2))+(dist*dist)))/((2*dist)));
let h=Math.sqrt(Math.max(0,((l1*l1)-(x$1*x$1))));
let elbow=new T(),tip=new T();
for(let i$1=1,i$1$e=3;i$1<=i$1$e;i$1++){$t8=(($G(d$1,i$1)*x$1)+(($G(pole,i$1)/pl)*h));$t9=($G(a$5,i$1)+($G(d$1,i$1)*dist));$S_(elbow,i$1,$t8);$S_(tip,i$1,$t9);
}
W=turn(chain.$[2],sub(b$2,a$5),elbow);
$t10=at(chain.$[1],W);$t11=at(o$1,W);b$2=$t10;c=$t11;
turn(chain.$[1],sub(c,b$2),...$X(sub(tip,b$2)));
}
W=anim.matrices(model$1,clip,f,tmp);
let k$3=anim.poseOf(clip,o$1.id,f,tmp);
k$3.r=norm(anim.qmul(conj($G(W,$G(ids$1,o$1.parent).id).q),keep));
$S_(tmp,o$1.id,k$3);
return true;
};
return K$0;
},
lang: function(){let L=$tab(new T(),[["current","en"]]);
L.list=new T([undefined,$tab(new T(),[["id","en"],["name","English"]]),$tab(new T(),[["id","tr"],["name","TÃ¼rkÃ§e"]]),$tab(new T(),[["id","fr"],["name","FranÃ§ais"]]),$tab(new T(),[["id","es"],["name","EspaÃ±ol"]]),$tab(new T(),[["id","de"],["name","Deutsch"]]),$tab(new T(),[["id","it"],["name","Italiano"]]),$tab(new T(),[["id","ru"],["name","Ð\xa0Ñ\x83Ñ\x81Ñ\x81ÐºÐ¸Ð¹ (Russian)"]]),$tab(new T(),[["id","zh"],["name","ä¸\xadæ\x96\x87 (Chinese)"]]),$tab(new T(),[["id","ja"],["name","æ\x97¥æ\x9c¬èª\x9e (Japanese)"]]),$tab(new T(),[["id","ko"],["name","í\x95\x9cêµ\xadì\x96´ (Korean)"]])]);
let TR=$tab(new T(),[["Edit","DÃ¼zenle"],["Object","Nesne"],["Paint","Boya"],["Move","TaÅ\x9fÄ±"],["Scale","Boyut"],["Rotate","DÃ¶ndÃ¼r"],["Cancel","Ä°ptal"],["OK","Tamam"],["Join","BirleÅ\x9ftir"],["Unwrap","UV'leri AÃ§"],["Export","DÄ±Å\x9fa Aktar"],["Import","Ä°Ã§e Aktar"],["off","kapalÄ±"],["Cube","KÃ¼p"],["Plane","DÃ¼zlem"],["Seconds","Saniye"],["Background","Arka plan"],["Show","GÃ¶ster"],["Opacity","SaydamlÄ±k"],["Touchpad","Touchpad"],["IK","IK"],["Copy","Kopyala"],["Paste","YapÄ±Å\x9ftÄ±r"],["Duplicate","Ã\x87oÄ\x9falt"],["Perspective","Perspektif"],["Orthographic","Ortografik"],["Lighting","IÅ\x9fÄ±k"],["Add","Ekle"],["File","Dosya"],["Ortho","Orto"],["View","GÃ¶rÃ¼nÃ¼m"],["Cylinder","Silindir"],["FRONT","Ã\x96N"],["BACK","ARKA"],["RIGHT","SAÄ\x9e"],["LEFT","SOL"],["TOP","Ã\x9cST"],["BOTTOM","ALT"],["Delete","Sil"],["Rename","Ad Ver"],["Fullscreen","Tam Ekran"],["Close","Kapat"],["Inset","Ä°Ã§e Al"],["Bevel","Kenar KÄ±r"],["Fill","Doldur"],["Separate","AyÄ±r"],["Hide","Gizle"],["Subdivide","BÃ¶l"],["Mesh","Ã\x96rgÃ¼"],["Select","SeÃ§"],["Cone","Koni"],["Sphere","KÃ¼re"],["Torus","Halka"],["Timeline","Zaman Ã\x87izelgesi"],["Pencil","Kalem"],["Eraser","Silgi"],["Eyedropper","DamlalÄ±k"],["Size","Boyut"],["Play","Oynat"],["Pose","Poz"],["Animation","Animasyon"],["Anim","Anim"],["Loop","DÃ¶ngÃ¼"],["Smooth","YumuÅ\x9fak"],["Linear","DoÄ\x9frusal"],["Hold","Sabit"],["Animations","Animasyonlar"],["Extrude","Ã\x87Ä±kart"],["Group","Grup"],["Lock","Kilitle"],["Objects","Objeler"],["Spline","Spline"],["Ungroup","Grubu Boz"],["Fill failed: %s","Doldurma hatasÄ±: %s"],["Paint failed: %s","Boyama hatasÄ±: %s"],["Added %s (low on space, unwrapped at %d px/unit)","%s eklendi (yer azdÄ±, %d px/birim ile aÃ§Ä±ldÄ±)"],["Added %s","%s eklendi"],["%d faces cut","%d yÃ¼z kesildi"],["Copied %s, Ctrl+V to paste","%s kopyalandÄ±: Ctrl+V ile yapÄ±Å\x9ftÄ±r"],["Pasted %s (shares the same texture)","%s yapÄ±Å\x9ftÄ±rÄ±ldÄ± (aynÄ± dokuyu paylaÅ\x9fÄ±r)"],["Pasted %s with its texture","%s yapÄ±Å\x9ftÄ±rÄ±ldÄ± (dokusuyla birlikte)"],["Name: %s","Ad: %s"],["Join %s into:","%s Å\x9funun iÃ§ine katÄ±lsÄ±n:"],["Joined %s into %s","%s, %s iÃ§ine katÄ±ldÄ±"],["Deleted %s","%s silindi"],["Unwrap %s again?","%s iÃ§in UV'ler baÅ\x9ftan aÃ§Ä±lsÄ±n mÄ±?"],["Unwrap the whole model again?","TÃ¼m model iÃ§in UV'ler baÅ\x9ftan aÃ§Ä±lsÄ±n mÄ±?"],["Unwrapped (%d px/unit)","UV aÃ§Ä±ldÄ± (%d px/birim)"],["UV Layout","UV rehberi"],["Exported: %s","DÄ±Å\x9fa aktarÄ±ldÄ±: %s"],[", unwrapped (%d px/unit)",", UV aÃ§Ä±ldÄ± (%d px/birim)"],[", no room for UVs, make the sprite bigger",", UV'ye yer yok: sprite'Ä± bÃ¼yÃ¼t"],["Imported: %d objects, %d faces%s","Ä°Ã§e aktarÄ±ldÄ±: %d nesne, %d yÃ¼z%s"],["%d px/unit","%d px/birim"],["New shapes unwrap at %d px/unit","Yeni Å\x9fekiller %d px/birim ile aÃ§Ä±lÄ±r"],["Pixel Size %d","Piksel boyutu %d"],["Cylinder (%d sides)","Silindir (%d kenar)"],["Error: %s","Hata: %s"],["View: %s","BakÄ±Å\x9f: %s"],["View: diagonal","BakÄ±Å\x9f: Ã§apraz"],["Switched to %s","Sprite deÄ\x9fiÅ\x9fti: %s"],["(new)","(yeni)"],["3D: move","3D: nesne taÅ\x9fÄ±"],["3D: scale","3D: boyut"],["3D: rotate","3D: dÃ¶ndÃ¼r"],["3D: edit","3D: dÃ¼zenle"],["3D: fill face","3D: yÃ¼zÃ¼ doldur"],["3D: add shape","3D: Å\x9fekil ekle"],["3D: loop cut","3D: halka kes"],["3D: delete faces","3D: yÃ¼z sil"],["3D: duplicate","3D: Ã§oÄ\x9falt"],["3D: paste","3D: yapÄ±Å\x9ftÄ±r"],["3D: rename","3D: ad ver"],["3D: join","3D: birleÅ\x9ftir"],["3D: delete object","3D: nesne sil"],["3D: unwrap","3D: UV aÃ§"],["3D: UV layout","3D: UV rehberi"],["3D: import OBJ","3D: OBJ iÃ§e aktar"],["3D: move faces","3D: yÃ¼z taÅ\x9fÄ±"],["Open this model's sprite tab to paint on it.","Boyamak iÃ§in bu modelin sprite'Ä± aÃ§Ä±k sekme olmalÄ±."],["No room left on the texture for this shape.","Dokuda bu Å\x9fekle yer kalmadÄ±."],["Make the sprite bigger (Sprite > Canvas Size) or lower px/unit.","Sprite'Ä± bÃ¼yÃ¼t (Sprite > Canvas Size) ya da px/birim deÄ\x9ferini dÃ¼Å\x9fÃ¼r."],["Extruded, but no texture space for the sides so edge pixels were stretched","Extrude: yan yÃ¼zlere dokuda yer yok, kenar pikselleri uzatÄ±ldÄ±"],["Nothing copied yet, select an object and press Ctrl+C","Pano boÅ\x9f: Ã¶nce bir nesne seÃ§ip Ctrl+C"],["No texture space, make the sprite bigger or lower px/unit","Dokuda yer yok: sprite'Ä± bÃ¼yÃ¼t ya da UV yoÄ\x9funluÄ\x9funu dÃ¼Å\x9fÃ¼r"],["Rename Object","Nesne adÄ±"],["Select the object to join first","Ã\x96nce katÄ±lacak nesneyi seÃ§"],["No other object to join with","BirleÅ\x9ftirecek baÅ\x9fka nesne yok"],["Paint on the texture may end up in different places.","Dokudaki boyalarÄ±n yeri modelde kayabilir."],["No texture space. Make the sprite bigger or lower px/unit.","Dokuda yer yok. Sprite'Ä± bÃ¼yÃ¼t ya da px/birim deÄ\x9ferini dÃ¼Å\x9fÃ¼r."],["UV layout layer added (hide it before painting)","UV rehberi katmanÄ± Ã§izildi (boyamadan Ã¶nce gizleyebilirsin)"],["Export OBJ","OBJ DÄ±Å\x9fa Aktar"],["File:","Dosya:"],["The .mtl and texture .png are saved next to it.","YanÄ±na .mtl ve doku .png de yazÄ±lÄ±r."],["Import OBJ","OBJ Ä°Ã§e Aktar"],["Use UVs from the file (unwraps if there are none)","Dosyadaki UV'leri kullan (yoksa otomatik aÃ§Ä±lÄ±r)"],["Fit to ~1.5 units and place on the floor","Boyutu ~1.5 birime sÄ±Ä\x9fdÄ±r ve zemine oturt"],["Import Wavefront (.obj)...","OBJ Ä°Ã§e Aktar..."],["Export Wavefront (.obj)...","OBJ DÄ±Å\x9fa Aktar..."],["Fly Around","UÃ§arak Gez"],["UV Editor","UV DÃ¼zenleyici"],["Turn 90Â°","90Â° Ã\x87evir"],["Flip Y","Y Ã\x87evir"],["x 1/2","x 1/2"],["x 2","x 2"],["Move Paint","BoyayÄ± TaÅ\x9fÄ±"],["3D: move uv","3D: uv taÅ\x9fÄ±"],["Click a face in the texture first","Ã\x96nce dokuda bir yÃ¼ze tÄ±kla"],["It does not fit in the texture","Dokuya sÄ±Ä\x9fmÄ±yor"],["Export Turning GIF","DÃ¶nen GIF DÄ±Å\x9fa Aktar"],["Export Turning GIF...","DÃ¶nen GIF DÄ±Å\x9fa Aktar..."],["Play the animation: %s","Animasyonu oynat: %s"],["Reference Image","Referans Resmi"],["Reference Image...","Referans Resmi..."],["Add Picture...","Resim Ekle..."],["3D: reference","3D: referans"],["Two fingers turn, Shift moves, Ctrl or pinch zooms","Ä°ki parmak Ã§evirir, Shift kaydÄ±rÄ±r, Ctrl ya da kÄ±stÄ±rma yakÄ±nlaÅ\x9ftÄ±rÄ±r"],["Fly: WASD moves, Q / E down and up, wheel speed, click or Esc stops","UÃ§uÅ\x9f: WASD gezer, Q / E aÅ\x9faÄ\x9fÄ± yukarÄ±, tekerlek hÄ±z, tÄ±k ya da Esc bitirir"],["Speed %.1f","HÄ±z %.1f"],["IK on: move a hand or foot, the parts above it bend","IK aÃ§Ä±k: eli ya da ayaÄ\x9fÄ± taÅ\x9fÄ±, Ã¼stÃ¼ndeki parÃ§alar bÃ¼kÃ¼lÃ¼r"],["IK off","IK kapalÄ±"],["Export GLB","GLB DÄ±Å\x9fa Aktar"],["Model, texture and animations in one file.","Model, doku ve animasyonlar tek dosyada."],["Paint keys are not included.","Boyama anahtarlarÄ± dahil deÄ\x9fil."],["Export glTF (.glb)...","GLB DÄ±Å\x9fa Aktar..."],["Nothing to export","DÄ±Å\x9fa aktarÄ±lacak bir Å\x9fey yok"],["Extrude Faces","Extrude"],["Rename...","Ad Ver..."],["Join...","BirleÅ\x9ftir..."],["Rotate 90Â° on Y","Y'de 90Â° DÃ¶ndÃ¼r"],["Delete Object","Nesneyi Sil"],["UV Layout Layer","UV Rehberi KatmanÄ±"],["Frame All","Modele Odakla"],["Reset View","KamerayÄ± SÄ±fÄ±rla"],["Alpha Clip","Å\x9eeffaf = delik"],["Edit Mode","DÃ¼zenle Modu"],["Object Mode","Nesne Modu"],["Mirror X","Ayna X"],["Add a shape from the Add menu","Ekle menÃ¼sÃ¼nden Å\x9fekil ekle"],["Right drag: orbit Â· Wheel: zoom","SaÄ\x9f tÄ±k: kamera Â· Tekerlek: yakÄ±nlaÅ\x9f"],["The model's sprite was closed. Switch to a sprite tab.","Modelin sprite'Ä± kapandÄ±. Bir sprite sekmesine geÃ§."],[" (unwrapped for the new size)"," (UV yeni boyuta gÃ¶re aÃ§Ä±ldÄ±)"],["Open or create a sprite first, it will be the texture.","Ã\x96nce dokusu olacak bir sprite aÃ§ ya da oluÅ\x9ftur."],["A new 128x128 sprite works well.","Ã\x96rn. 128x128 yeni sprite."],["Rotate %s: %dÂ°","DÃ¶ndÃ¼r %s: %dÂ°"],["Move %s: %+.3f","TaÅ\x9fÄ± %s: %+.3f"],["Scale %s: %.3f","Boyut %s: %.3f"],["Could not write %s","YazÄ±lamadÄ±: %s"],["Could not open %s","AÃ§Ä±lamadÄ±: %s"],["No faces found in the file","Dosyada yÃ¼z bulunamadÄ±"],["Object / Edit Mode","Nesne / DÃ¼zenle Modu"],["Loop Cut","Halka Kes"],["Perspective / Ortho","Perspektif / Orto"],["Front View","Ã\x96nden Bak"],["Back View","Arkadan Bak"],["Right View","SaÄ\x9fdan Bak"],["Left View","Soldan Bak"],["Top View","Ã\x9cstten Bak"],["Bottom View","Alttan Bak"],["Pick a face first: Tab for Edit Mode, then click one (Shift to select more).","Ã\x96nce bir yÃ¼z seÃ§: Tab ile DÃ¼zenle Modu'na geÃ§, bir yÃ¼ze tÄ±kla (Shift: Ã§oklu seÃ§im)."],["Click an object first","Ã\x96nce bir nesneye tÄ±kla"],["Keyboard Shortcuts...","KÄ±sayollar..."],["X/Y/Z: axis, type a number, click: confirm, Esc: cancel","X/Y/Z: eksen, sayÄ± yazÄ±labilir, tÄ±k: onayla, Esc: vazgeÃ§"],["Click an object to select it Â· Right click: menu Â· Right drag: orbit","SeÃ§mek iÃ§in nesneye tÄ±kla Â· SaÄ\x9f tÄ±k: menÃ¼ Â· SaÄ\x9f tÄ±kla sÃ¼rÃ¼kle: kamera"],["%s | Verts %d Faces %d | %s move, %s rotate, %s scale, %s %s","%s | KÃ¶Å\x9fe %d YÃ¼z %d | %s taÅ\x9fÄ±, %s dÃ¶ndÃ¼r, %s boyut, %s %s"],["Click a shortcut, then press the new key","Bir kÄ±sayola tÄ±kla, sonra yeni tuÅ\x9fa bas"],["Reset all","Hepsini sÄ±fÄ±rla"],["Press a key, Backspace: no shortcut, Esc: cancel","Bir tuÅ\x9fa bas, Backspace: kÄ±sayolsuz, Esc: vazgeÃ§"],["%s was used by %s, that one has no key now","%s tuÅ\x9fu %s iÃ§indi, onun artÄ±k tuÅ\x9fu yok"],["Select Box","Kutu SeÃ§"],["3D Cursor","3D Ä°mleÃ§"],["Vertex Select","KÃ¶Å\x9fe SeÃ§"],["Edge Select","Kenar SeÃ§"],["Face Select","YÃ¼z SeÃ§"],["Select All","TÃ¼mÃ¼nÃ¼ SeÃ§"],["Select None","SeÃ§imi KaldÄ±r"],["Invert Selection","SeÃ§imi Ters Ã\x87evir"],["Select Linked","BaÄ\x9flÄ± OlanÄ± SeÃ§"],["Inset Faces","YÃ¼zÃ¼ Ä°Ã§e Al"],["Bevel Edges","KenarÄ± KÄ±r"],["Merge at Center","Ortada BirleÅ\x9ftir"],["Merge by Distance","YakÄ±nlarÄ± BirleÅ\x9ftir"],["Show Hidden","Gizlileri GÃ¶ster"],["Bridge Faces","YÃ¼zleri KÃ¶prÃ¼le"],["Flip Normals","YÃ¼zleri Ters Ã\x87evir"],["Flip X","X'te Ã\x87evir"],["Symmetrize X","X'te Simetrik Yap"],["Cursor to Selected","Ä°mleci SeÃ§iliye GÃ¶tÃ¼r"],["Selected to Cursor","SeÃ§iliyi Ä°mlece GÃ¶tÃ¼r"],["Reset Cursor","Ä°mleci SÄ±fÄ±rla"],["Pivot: Center","Merkez: Orta"],["Pivot: 3D Cursor","Merkez: 3D Ä°mleÃ§"],["Pivot Point","DÃ¶nme Merkezi"],["Nothing selected","Bir Å\x9fey seÃ§ili deÄ\x9fil"],["Select something in Edit Mode first","Ã\x96nce DÃ¼zenle Modu'nda bir Å\x9fey seÃ§"],["Select at least two points","En az iki kÃ¶Å\x9fe seÃ§"],["%d points merged","%d kÃ¶Å\x9fe birleÅ\x9fti"],["No points close enough to merge","BirleÅ\x9fecek kadar yakÄ±n kÃ¶Å\x9fe yok"],["Select at least three points or an open edge","En az Ã¼Ã§ kÃ¶Å\x9fe ya da aÃ§Ä±k bir kenar seÃ§"],["%d faces added","%d yÃ¼z eklendi"],["Select two faces with the same number of corners","KÃ¶Å\x9fe sayÄ±sÄ± aynÄ± iki yÃ¼z seÃ§"],["Can't separate the whole object","Nesnenin tamamÄ± ayrÄ±lamaz"],["Copied the +X side to -X","+X tarafÄ± -X'e kopyalandÄ±"],["Nothing on the +X side (right of the blue line)","+X tarafÄ±nda (mavi Ã§izginin saÄ\x9fÄ±) bir Å\x9fey yok"],["Can't inset the whole object","Nesnenin tamamÄ± iÃ§e alÄ±namaz"],["Select one or more edges to bevel","KÄ±rmak iÃ§in bir ya da daha Ã§ok kenar seÃ§"],["%d hidden, %s shows them again","%d gizlendi, %s geri getirir"],["%d selected","%d seÃ§ili"],["%d objects","%d nesne"],["Move the mouse or type a number, click: confirm, Esc: cancel","Fareyi oynat ya da sayÄ± yaz, tÄ±k: onayla, Esc: vazgeÃ§"],["%d cuts (wheel), click a face to cut, Esc: cancel","%d kesik (tekerlek), kesmek iÃ§in yÃ¼ze tÄ±kla, Esc: vazgeÃ§"],["3D: merge","3D: birleÅ\x9ftir"],["3D: fill","3D: doldur"],["3D: bridge","3D: kÃ¶prÃ¼le"],["3D: subdivide","3D: bÃ¶l"],["3D: flip normals","3D: yÃ¼z Ã§evir"],["3D: separate","3D: ayÄ±r"],["3D: symmetrize","3D: simetrik yap"],["3D: inset","3D: iÃ§e al"],["3D: bevel","3D: kenar kÄ±r"],["3D: hide","3D: gizle"],["3D: show","3D: gÃ¶ster"],["3D: flip","3D: Ã§evir"],["Color Panel","Renk Paneli"],["Paint Bucket","Boya KovasÄ±"],["Swap Colors","Renkleri DeÄ\x9fiÅ\x9ftir"],["Next File","Sonraki Dosya"],["Previous File","Ã\x96nceki Dosya"],["Open Files","AÃ§Ä±k Dosyalar"],["More Files (%d/%d)","DiÄ\x9fer Dosyalar (%d/%d)"],["3D: paint key","3D: boyama anahtarÄ±"],["Paint key at frame %d","%d. kareye boyama anahtarÄ± kondu"],["Insert Key","Anahtar Koy"],["Previous Frame","Ã\x96nceki Kare"],["Next Frame","Sonraki Kare"],["Previous Key","Ã\x96nceki Anahtar"],["Next Key","Sonraki Anahtar"],["Paste Pose Flipped","Pozu Ters YapÄ±Å\x9ftÄ±r"],["Reset Pose","Pozu SÄ±fÄ±rla"],["Set Parent","Ebeveyne BaÄ\x9fla"],["Clear Parent","BaÄ\x9fÄ± Kopar"],["Pose Mode","Poz Modu"],["Export Animation (.json)...","Animasyonu DÄ±Å\x9fa Aktar (.json)..."],["Export Animation","Animasyonu DÄ±Å\x9fa Aktar"],["Two parts are called %s, rename one first","Ä°ki parÃ§anÄ±n adÄ± da %s, Ã¶nce birini deÄ\x9fiÅ\x9ftir"],["All animations go in one file. Export the model itself as .obj.","BÃ¼tÃ¼n animasyonlar tek dosyaya yazÄ±lÄ±r. Modeli ayrÄ±ca .obj olarak ver."],["%s | %s move, %s rotate, %s scale: makes a key | %s play | %s copy the pose","%s | %s taÅ\x9fÄ±, %s dÃ¶ndÃ¼r, %s boyut: anahtar koyar | %s oynat | %s pozu kopyala"],["Open the timeline first (%s)","Ã\x96nce zaman Ã§izelgesini aÃ§ (%s)"],["Not saved yet, press %s to key this pose","HenÃ¼z kaydedilmedi, anahtar koymak iÃ§in %s"],["%d keys at frame %d","%d anahtar, kare %d"],["%d keys deleted","%d anahtar silindi"],["No key here","Burada anahtar yok"],["%d keys copied","%d anahtar kopyalandÄ±"],["Pose of %d parts copied","%d parÃ§anÄ±n pozu kopyalandÄ±"],["Nothing to paste, copy a pose first","YapÄ±Å\x9ftÄ±racak bir Å\x9fey yok, Ã¶nce poz kopyala"],["Select the parts, then Shift click the parent last","Ã\x96nce parÃ§alarÄ± seÃ§, en son Shift ile ebeveyne tÄ±kla"],["%s is already under %s","%s zaten %s parÃ§asÄ±na baÄ\x9flÄ±"],["%d parts now follow %s","%d parÃ§a artÄ±k %s ile hareket ediyor"],["This part now turns around the orange dot","ParÃ§a artÄ±k turuncu noktanÄ±n etrafÄ±nda dÃ¶ner"],["Name:","Ad:"],["Frames:","Kare sayÄ±sÄ±:"],["FPS:","FPS:"],["New Animation","Yeni Animasyon"],["New Animation...","Yeni Animasyon..."],["Duplicate Animation...","Animasyonu Ã\x87oÄ\x9falt..."],["Animation Settings...","Animasyon AyarlarÄ±..."],["Animation Settings","Animasyon AyarlarÄ±"],["Delete Animation","Animasyonu Sil"],["Delete Keys","AnahtarlarÄ± Sil"],["Select All Keys","TÃ¼m AnahtarlarÄ± SeÃ§"],["Onion Skin","SoÄ\x9fan ZarÄ±"],["Auto Key","Otomatik Anahtar"],["Copy Pose","Pozu Kopyala"],["Paste Pose","Pozu YapÄ±Å\x9ftÄ±r"],["Origin to 3D Cursor","DÃ¶nme NoktasÄ±: 3D Ä°mleÃ§"],["Origin to Selected","DÃ¶nme NoktasÄ±: SeÃ§ili"],["Origin to Center","DÃ¶nme NoktasÄ±: Orta"],["3D: insert key","3D: anahtar koy"],["3D: delete keys","3D: anahtar sil"],["3D: key type","3D: anahtar tÃ¼rÃ¼"],["3D: paste pose","3D: poz yapÄ±Å\x9ftÄ±r"],["3D: reset pose","3D: pozu sÄ±fÄ±rla"],["3D: parent","3D: ebeveyne baÄ\x9fla"],["3D: clear parent","3D: baÄ\x9fÄ± kopar"],["3D: origin","3D: dÃ¶nme noktasÄ±"],["3D: new animation","3D: yeni animasyon"],["3D: delete animation","3D: animasyon sil"],["3D: animation settings","3D: animasyon ayarlarÄ±"],["3D: move keys","3D: anahtar taÅ\x9fÄ±"],["3D: pose","3D: poz"],["%d objects in %s","%d obje, grup: %s"],["%s is locked","%s kilitli"],[", bones are not supported, it stands still",", kemikler desteklenmiyor, model sabit durur"],["3D: extrude","3D: Ã§Ä±kart"],["3D: group","3D: grup"],["3D: import GLB","3D: GLB al"],["3D: lock","3D: kilit"],["3D: mirror","3D: ayna"],["Apply Mirror","AynayÄ± Uygula"],["Biggest texture:","En bÃ¼yÃ¼k doku:"],["Both halves are real now","ArtÄ±k iki yarÄ± da gerÃ§ek"],["Bring the textures and colors too","DokularÄ± ve renkleri de getir"],["Could not read %s","%s okunamadÄ±"],["Example Model: %s","Ã\x96rnek Model: %s"],["Grid %s","Izgara %s"],["Import GLB","GLB Al"],["Import glTF (.glb)...","glTF Al (.glb)..."],["Mirror Modifier","Ayna (yarÄ±sÄ±nÄ± yap)"],["Mirror off","Ayna kapalÄ±"],["Model one half, the other side of the blue line makes itself","Bir yarÄ±sÄ±nÄ± yap, mavi Ã§izginin Ã¶bÃ¼r yanÄ± kendiliÄ\x9finden oluÅ\x9fur"],["Object List","Obje Listesi"],["Press %s to play, the animations are in the timeline","Oynatmak iÃ§in %s, animasyonlar zaman Ã§izelgesinde"],["Rename Group","Grubun AdÄ±nÄ± DeÄ\x9fiÅ\x9ftir"],["The data is in other files, export it as one .glb","Veriler baÅ\x9fka dosyalarda, tek bir .glb olarak dÄ±Å\x9fa aktar"],["This file is compressed (%s), export it without compression","Bu dosya sÄ±kÄ±Å\x9ftÄ±rÄ±lmÄ±Å\x9f (%s), sÄ±kÄ±Å\x9ftÄ±rmasÄ±z dÄ±Å\x9fa aktar"],["This is not a .glb file","Bu bir .glb dosyasÄ± deÄ\x9fil"],["This model has %d triangles, it has to be under %d","Bu modelde %d Ã¼Ã§gen var, %d sayÄ±sÄ±nÄ±n altÄ±nda olmalÄ±"],["This object has no mirror","Bu objede ayna yok"],["Unlock All","TÃ¼m Kilitleri AÃ§"]]);
let FR=$tab(new T(),[["Edit","Ã\x89dition"],["Object","Objet"],["Paint","Peindre"],["Move","DÃ©placer"],["Scale","Ã\x89chelle"],["Rotate","Pivoter"],["Cancel","Annuler"],["OK","OK"],["Join","Joindre"],["Unwrap","DÃ©plier"],["Export","Exporter"],["Import","Importer"],["off","dÃ©sactivÃ©"],["Cube","Cube"],["Plane","Plan"],["Seconds","Secondes"],["Background","Fond"],["Show","Afficher"],["Opacity","OpacitÃ©"],["Touchpad","PavÃ© tactile"],["IK","IK"],["Copy","Copier"],["Paste","Coller"],["Duplicate","Dupliquer"],["Perspective","Perspective"],["Orthographic","Orthographique"],["Lighting","Ã\x89clairage"],["Add","Ajouter"],["File","Fichier"],["Ortho","Ortho"],["View","Vue"],["Cylinder","Cylindre"],["FRONT","AVANT"],["BACK","ARRIÃ\x88RE"],["RIGHT","DROITE"],["LEFT","GAUCHE"],["TOP","HAUT"],["BOTTOM","BAS"],["Delete","Supprimer"],["Rename","Renommer"],["Fullscreen","Plein Ã©cran"],["Close","Fermer"],["Inset","Incruster"],["Bevel","Biseau"],["Fill","Remplir"],["Separate","SÃ©parer"],["Hide","Masquer"],["Subdivide","Subdiviser"],["Mesh","Maillage"],["Select","SÃ©lection"],["Cone","CÃ´ne"],["Sphere","SphÃ¨re"],["Torus","Tore"],["Timeline","Timeline"],["Pencil","Crayon"],["Eraser","Gomme"],["Eyedropper","Pipette"],["Size","Taille"],["Play","Lecture"],["Pose","Pose"],["Animation","Animation"],["Anim","Anim"],["Loop","Boucle"],["Smooth","Lisse"],["Linear","LinÃ©aire"],["Hold","Constant"],["Animations","Animations"],["Extrude","Extruder"],["Group","Groupe"],["Lock","Verrouiller"],["Objects","Objets"],["Spline","Spline"],["Ungroup","DÃ©grouper"],["Grid %s","Grille %s"],["Fill failed: %s","Ã\x89chec du remplissage : %s"],["Paint failed: %s","Ã\x89chec de la peinture : %s"],["Added %s (low on space, unwrapped at %d px/unit)","%s ajoutÃ© (peu de place, dÃ©pliÃ© Ã\xa0 %d px/unitÃ©)"],["Added %s","%s ajoutÃ©"],["%d faces cut","%d faces coupÃ©es"],["Copied %s, Ctrl+V to paste","%s copiÃ©, Ctrl+V pour coller"],["Pasted %s (shares the same texture)","%s collÃ© (partage la mÃªme texture)"],["Pasted %s with its texture","%s collÃ© avec sa texture"],["Name: %s","Nom : %s"],["Join %s into:","Joindre %s Ã\xa0 :"],["Joined %s into %s","%s joint Ã\xa0 %s"],["Deleted %s","%s supprimÃ©"],["Unwrap %s again?","DÃ©plier %s Ã\xa0 nouveau ?"],["Unwrap the whole model again?","DÃ©plier tout le modÃ¨le Ã\xa0 nouveau ?"],["Unwrapped (%d px/unit)","DÃ©pliÃ© (%d px/unitÃ©)"],["UV Layout","Plan UV"],["Exported: %s","ExportÃ© : %s"],[", unwrapped (%d px/unit)",", dÃ©pliÃ© (%d px/unitÃ©)"],[", no room for UVs, make the sprite bigger",", pas de place pour les UV, agrandis le sprite"],["Imported: %d objects, %d faces%s","ImportÃ© : %d objets, %d faces%s"],["%d px/unit","%d px/unitÃ©"],["New shapes unwrap at %d px/unit","Les nouvelles formes sont dÃ©pliÃ©es Ã\xa0 %d px/unitÃ©"],["Pixel Size %d","Taille de pixel %d"],["Cylinder (%d sides)","Cylindre (%d cÃ´tÃ©s)"],["Error: %s","Erreur : %s"],["View: %s","Vue : %s"],["View: diagonal","Vue : diagonale"],["Switched to %s","Sprite actif : %s"],["(new)","(nouveau)"],["3D: move","3D : dÃ©placer"],["3D: scale","3D : redimensionner"],["3D: rotate","3D : pivoter"],["3D: edit","3D : modifier"],["3D: fill face","3D : remplir la face"],["3D: add shape","3D : ajouter une forme"],["3D: loop cut","3D : couper une boucle"],["3D: delete faces","3D : supprimer des faces"],["3D: duplicate","3D : dupliquer"],["3D: paste","3D : coller"],["3D: rename","3D : renommer"],["3D: join","3D : joindre"],["3D: delete object","3D : supprimer l'objet"],["3D: unwrap","3D : dÃ©plier les UV"],["3D: UV layout","3D : plan UV"],["3D: import OBJ","3D : importer un OBJ"],["3D: move faces","3D : dÃ©placer des faces"],["Open this model's sprite tab to paint on it.","Ouvre l'onglet du sprite de ce modÃ¨le pour peindre dessus."],["No room left on the texture for this shape.","Plus de place sur la texture pour cette forme."],["Make the sprite bigger (Sprite > Canvas Size) or lower px/unit.","Agrandis le sprite (Sprite > Canvas Size) ou baisse les px/unitÃ©."],["Extruded, but no texture space for the sides so edge pixels were stretched","ExtrudÃ©, mais sans place sur la texture pour les cÃ´tÃ©s : pixels du bord Ã©tirÃ©s"],["Nothing copied yet, select an object and press Ctrl+C","Rien de copiÃ©, sÃ©lectionne un objet et appuie sur Ctrl+C"],["No texture space, make the sprite bigger or lower px/unit","Plus de place sur la texture, agrandis le sprite ou baisse les px/unitÃ©"],["Rename Object","Renommer l'objet"],["Select the object to join first","SÃ©lectionne d'abord l'objet Ã\xa0 joindre"],["No other object to join with","Aucun autre objet Ã\xa0 joindre"],["Paint on the texture may end up in different places.","La peinture sur la texture peut se retrouver ailleurs."],["No texture space. Make the sprite bigger or lower px/unit.","Plus de place sur la texture. Agrandis le sprite ou baisse les px/unitÃ©."],["UV layout layer added (hide it before painting)","Calque du plan UV ajoutÃ© (masque-le avant de peindre)"],["Export OBJ","Exporter en OBJ"],["File:","Fichier :"],["The .mtl and texture .png are saved next to it.","Le .mtl et la texture .png sont enregistrÃ©s Ã\xa0 cÃ´tÃ©."],["Import OBJ","Importer un OBJ"],["Use UVs from the file (unwraps if there are none)","Utiliser les UV du fichier (dÃ©plie s'il n'y en a pas)"],["Fit to ~1.5 units and place on the floor","Ajuster Ã\xa0 ~1.5 unitÃ© et poser au sol"],["Import Wavefront (.obj)...","Importer Wavefront (.obj)..."],["Export Wavefront (.obj)...","Exporter Wavefront (.obj)..."],["Fly Around","Voler"],["UV Editor","Ã\x89diteur UV"],["Turn 90Â°","Tourner 90Â°"],["Flip Y","Retourner Y"],["x 1/2","x 1/2"],["x 2","x 2"],["Move Paint","DÃ©placer la peinture"],["3D: move uv","3D : dÃ©placer uv"],["Click a face in the texture first","Clique d'abord une face dans la texture"],["It does not fit in the texture","Ã\x87a ne rentre pas dans la texture"],["Export Turning GIF","Exporter un GIF tournant"],["Export Turning GIF...","Exporter un GIF tournant..."],["Play the animation: %s","Jouer l'animation : %s"],["Reference Image","Image de rÃ©fÃ©rence"],["Reference Image...","Image de rÃ©fÃ©rence..."],["Add Picture...","Ajouter une image..."],["3D: reference","3D : rÃ©fÃ©rence"],["Two fingers turn, Shift moves, Ctrl or pinch zooms","Deux doigts tournent, Shift dÃ©place, Ctrl ou pincer zoome"],["Fly: WASD moves, Q / E down and up, wheel speed, click or Esc stops","Vol : WASD bouge, Q / E bas et haut, molette vitesse, clic ou Esc arrÃªte"],["Speed %.1f","Vitesse %.1f"],["IK on: move a hand or foot, the parts above it bend","IK activÃ© : dÃ©place une main ou un pied, le reste plie"],["IK off","IK dÃ©sactivÃ©"],["Export GLB","Exporter en GLB"],["Model, texture and animations in one file.","ModÃ¨le, texture et animations dans un seul fichier."],["Paint keys are not included.","Les clÃ©s de peinture ne sont pas incluses."],["Export glTF (.glb)...","Exporter glTF (.glb)..."],["Nothing to export","Rien Ã\xa0 exporter"],["Extrude Faces","Extruder les faces"],["Rename...","Renommer..."],["Join...","Joindre..."],["Rotate 90Â° on Y","Pivoter de 90Â° sur Y"],["Delete Object","Supprimer l'objet"],["UV Layout Layer","Calque du plan UV"],["Frame All","Tout cadrer"],["Reset View","RÃ©initialiser la vue"],["Alpha Clip","DÃ©coupe alpha"],["Edit Mode","Mode Ã\x89dition"],["Object Mode","Mode Objet"],["Mirror X","Miroir X"],["Add a shape from the Add menu","Ajoute une forme depuis le menu Ajouter"],["Right drag: orbit Â· Wheel: zoom","Glisser droit : orbite Â· Molette : zoom"],["The model's sprite was closed. Switch to a sprite tab.","Le sprite du modÃ¨le a Ã©tÃ© fermÃ©. Va sur un onglet de sprite."],[" (unwrapped for the new size)"," (dÃ©pliÃ© pour la nouvelle taille)"],["Open or create a sprite first, it will be the texture.","Ouvre ou crÃ©e d'abord un sprite, il servira de texture."],["A new 128x128 sprite works well.","Un nouveau sprite de 128x128 convient bien."],["Rotate %s: %dÂ°","Pivoter %s : %dÂ°"],["Move %s: %+.3f","DÃ©placer %s : %+.3f"],["Scale %s: %.3f","Ã\x89chelle %s : %.3f"],["Could not write %s","Impossible d'Ã©crire %s"],["Could not open %s","Impossible d'ouvrir %s"],["No faces found in the file","Aucune face trouvÃ©e dans le fichier"],["Object / Edit Mode","Mode Objet / Ã\x89dition"],["Loop Cut","Couper une boucle"],["Perspective / Ortho","Perspective / Ortho"],["Front View","Vue de face"],["Back View","Vue arriÃ¨re"],["Right View","Vue de droite"],["Left View","Vue de gauche"],["Top View","Vue du dessus"],["Bottom View","Vue du dessous"],["Pick a face first: Tab for Edit Mode, then click one (Shift to select more).","Choisis d'abord une face : Tab pour le mode Ã\x89dition, puis clique dessus (Maj pour en ajouter)."],["Click an object first","Clique d'abord sur un objet"],["Keyboard Shortcuts...","Raccourcis clavier..."],["X/Y/Z: axis, type a number, click: confirm, Esc: cancel","X/Y/Z : axe, tape un nombre, clic : valider, Ã\x89chap : annuler"],["Click an object to select it Â· Right click: menu Â· Right drag: orbit","Clique sur un objet pour le sÃ©lectionner Â· Clic droit : menu Â· Glisser droit : orbite"],["%s | Verts %d Faces %d | %s move, %s rotate, %s scale, %s %s","%s | Sommets %d Faces %d | %s dÃ©placer, %s pivoter, %s Ã©chelle, %s %s"],["Click a shortcut, then press the new key","Clique sur un raccourci, puis appuie sur la nouvelle touche"],["Reset all","Tout rÃ©initialiser"],["Press a key, Backspace: no shortcut, Esc: cancel","Appuie sur une touche, Retour arriÃ¨re : aucun raccourci, Ã\x89chap : annuler"],["%s was used by %s, that one has no key now","%s Ã©tait utilisÃ© par %s, qui n'a plus de touche"],["Select Box","SÃ©lection rectangle"],["3D Cursor","Curseur 3D"],["Vertex Select","SÃ©lection de sommets"],["Edge Select","SÃ©lection d'arÃªtes"],["Face Select","SÃ©lection de faces"],["Select All","Tout sÃ©lectionner"],["Select None","Tout dÃ©sÃ©lectionner"],["Invert Selection","Inverser la sÃ©lection"],["Select Linked","SÃ©lectionner les Ã©lÃ©ments liÃ©s"],["Inset Faces","Incruster les faces"],["Bevel Edges","Biseauter les arÃªtes"],["Merge at Center","Fusionner au centre"],["Merge by Distance","Fusionner par distance"],["Show Hidden","Afficher les Ã©lÃ©ments masquÃ©s"],["Bridge Faces","Relier les faces"],["Flip Normals","Inverser les normales"],["Flip X","Retourner sur X"],["Symmetrize X","SymÃ©triser sur X"],["Cursor to Selected","Curseur vers la sÃ©lection"],["Selected to Cursor","SÃ©lection vers le curseur"],["Reset Cursor","RÃ©initialiser le curseur"],["Pivot: Center","Pivot : centre"],["Pivot: 3D Cursor","Pivot : curseur 3D"],["Pivot Point","Point de pivot"],["Nothing selected","Rien de sÃ©lectionnÃ©"],["Select something in Edit Mode first","SÃ©lectionne d'abord quelque chose en mode Ã\x89dition"],["Select at least two points","SÃ©lectionne au moins deux points"],["%d points merged","%d points fusionnÃ©s"],["No points close enough to merge","Aucun point assez proche pour fusionner"],["Select at least three points or an open edge","SÃ©lectionne au moins trois points ou une arÃªte ouverte"],["%d faces added","%d faces ajoutÃ©es"],["Select two faces with the same number of corners","SÃ©lectionne deux faces avec le mÃªme nombre de coins"],["Can't separate the whole object","Impossible de sÃ©parer l'objet entier"],["Copied the +X side to -X","CÃ´tÃ© +X copiÃ© vers -X"],["Nothing on the +X side (right of the blue line)","Rien du cÃ´tÃ© +X (Ã\xa0 droite de la ligne bleue)"],["Can't inset the whole object","Impossible d'incruster l'objet entier"],["Select one or more edges to bevel","SÃ©lectionne une ou plusieurs arÃªtes Ã\xa0 biseauter"],["%d hidden, %s shows them again","%d masquÃ©s, %s pour les rÃ©afficher"],["%d selected","%d sÃ©lectionnÃ©s"],["%d objects","%d objets"],["Move the mouse or type a number, click: confirm, Esc: cancel","Bouge la souris ou tape un nombre, clic : valider, Ã\x89chap : annuler"],["%d cuts (wheel), click a face to cut, Esc: cancel","%d coupes (molette), clique sur une face pour couper, Ã\x89chap : annuler"],["3D: merge","3D : fusionner"],["3D: fill","3D : remplir"],["3D: bridge","3D : relier"],["3D: subdivide","3D : subdiviser"],["3D: flip normals","3D : inverser les normales"],["3D: separate","3D : sÃ©parer"],["3D: symmetrize","3D : symÃ©triser"],["3D: inset","3D : incruster"],["3D: bevel","3D : biseauter"],["3D: hide","3D : masquer"],["3D: show","3D : afficher"],["3D: flip","3D : retourner"],["Color Panel","Panneau de couleurs"],["Paint Bucket","Pot de peinture"],["Swap Colors","Ã\x89changer les couleurs"],["Next File","Fichier suivant"],["Previous File","Fichier prÃ©cÃ©dent"],["Open Files","Fichiers ouverts"],["More Files (%d/%d)","Autres fichiers (%d/%d)"],["3D: paint key","3D : clÃ© de peinture"],["Paint key at frame %d","ClÃ© de peinture Ã\xa0 l'image %d"],["Insert Key","InsÃ©rer une clÃ©"],["Previous Frame","Image prÃ©cÃ©dente"],["Next Frame","Image suivante"],["Previous Key","ClÃ© prÃ©cÃ©dente"],["Next Key","ClÃ© suivante"],["Paste Pose Flipped","Coller la pose inversÃ©e"],["Reset Pose","RÃ©initialiser la pose"],["Set Parent","DÃ©finir le parent"],["Clear Parent","Retirer le parent"],["Pose Mode","Mode Pose"],["Export Animation (.json)...","Exporter l'animation (.json)..."],["Export Animation","Exporter l'animation"],["Two parts are called %s, rename one first","Deux parties s'appellent %s, renommes-en une d'abord"],["All animations go in one file. Export the model itself as .obj.","Toutes les animations vont dans un seul fichier. Exporte le modÃ¨le lui-mÃªme en .obj."],["%s | %s move, %s rotate, %s scale: makes a key | %s play | %s copy the pose","%s | %s dÃ©placer, %s pivoter, %s Ã©chelle : crÃ©e une clÃ© | %s lecture | %s copier la pose"],["Open the timeline first (%s)","Ouvre d'abord la timeline (%s)"],["Not saved yet, press %s to key this pose","Pas encore enregistrÃ©, appuie sur %s pour crÃ©er une clÃ©"],["%d keys at frame %d","%d clÃ©s Ã\xa0 l'image %d"],["%d keys deleted","%d clÃ©s supprimÃ©es"],["No key here","Aucune clÃ© ici"],["%d keys copied","%d clÃ©s copiÃ©es"],["Pose of %d parts copied","Pose de %d parties copiÃ©e"],["Nothing to paste, copy a pose first","Rien Ã\xa0 coller, copie d'abord une pose"],["Select the parts, then Shift click the parent last","SÃ©lectionne les parties, puis Maj+clic sur le parent en dernier"],["%s is already under %s","%s est dÃ©jÃ\xa0 sous %s"],["%d parts now follow %s","%d parties suivent maintenant %s"],["This part now turns around the orange dot","Cette partie tourne maintenant autour du point orange"],["Name:","Nom :"],["Frames:","Images :"],["FPS:","FPS :"],["New Animation","Nouvelle animation"],["New Animation...","Nouvelle animation..."],["Duplicate Animation...","Dupliquer l'animation..."],["Animation Settings...","RÃ©glages de l'animation..."],["Animation Settings","RÃ©glages de l'animation"],["Delete Animation","Supprimer l'animation"],["Delete Keys","Supprimer les clÃ©s"],["Select All Keys","SÃ©lectionner toutes les clÃ©s"],["Onion Skin","Pelure d'oignon"],["Auto Key","ClÃ© auto"],["Copy Pose","Copier la pose"],["Paste Pose","Coller la pose"],["Origin to 3D Cursor","Origine au curseur 3D"],["Origin to Selected","Origine Ã\xa0 la sÃ©lection"],["Origin to Center","Origine au centre"],["3D: insert key","3D : insÃ©rer une clÃ©"],["3D: delete keys","3D : supprimer des clÃ©s"],["3D: key type","3D : type de clÃ©"],["3D: paste pose","3D : coller la pose"],["3D: reset pose","3D : rÃ©initialiser la pose"],["3D: parent","3D : dÃ©finir le parent"],["3D: clear parent","3D : retirer le parent"],["3D: origin","3D : origine"],["3D: new animation","3D : nouvelle animation"],["3D: delete animation","3D : supprimer l'animation"],["3D: animation settings","3D : rÃ©glages de l'animation"],["3D: move keys","3D : dÃ©placer des clÃ©s"],["3D: pose","3D : pose"],["%d objects in %s","%d objets dans %s"],["%s is locked","%s est verrouillÃ©"],[", bones are not supported, it stands still",", les os ne sont pas pris en charge, il reste immobile"],["3D: extrude","3D : extruder"],["3D: group","3D : groupe"],["3D: import GLB","3D : importer GLB"],["3D: lock","3D : verrou"],["3D: mirror","3D : miroir"],["Apply Mirror","Appliquer le miroir"],["Biggest texture:","Texture maximale :"],["Both halves are real now","Les deux moitiÃ©s sont rÃ©elles maintenant"],["Bring the textures and colors too","Importer aussi les textures et couleurs"],["Could not read %s","Impossible de lire %s"],["Example Model: %s","ModÃ¨le d'exemple : %s"],["Import GLB","Importer GLB"],["Import glTF (.glb)...","Importer glTF (.glb)..."],["Mirror Modifier","Modificateur miroir"],["Mirror off","Miroir dÃ©sactivÃ©"],["Model one half, the other side of the blue line makes itself","ModÃ©lisez une moitiÃ©, l'autre cÃ´tÃ© de la ligne bleue se fait tout seul"],["Object List","Liste des objets"],["Press %s to play, the animations are in the timeline","%s pour lire, les animations sont dans la timeline"],["Rename Group","Renommer le groupe"],["The data is in other files, export it as one .glb","Les donnÃ©es sont dans d'autres fichiers, exportez en un seul .glb"],["This file is compressed (%s), export it without compression","Ce fichier est compressÃ© (%s), exportez-le sans compression"],["This is not a .glb file","Ce n'est pas un fichier .glb"],["This model has %d triangles, it has to be under %d","Ce modÃ¨le a %d triangles, il en faut moins de %d"],["This object has no mirror","Cet objet n'a pas de miroir"],["Unlock All","Tout dÃ©verrouiller"]]);
let ES=$tab(new T(),[["Edit","EdiciÃ³n"],["Object","Objeto"],["Paint","Pintar"],["Move","Mover"],["Scale","Escalar"],["Rotate","Rotar"],["Cancel","Cancelar"],["OK","Aceptar"],["Join","Unir"],["Unwrap","Desplegar"],["Export","Exportar"],["Import","Importar"],["off","desactivada"],["Cube","Cubo"],["Plane","Plano"],["Seconds","Segundos"],["Background","Fondo"],["Show","Mostrar"],["Opacity","Opacidad"],["Touchpad","Panel tÃ¡ctil"],["IK","IK"],["Copy","Copiar"],["Paste","Pegar"],["Duplicate","Duplicar"],["Perspective","Perspectiva"],["Orthographic","OrtogrÃ¡fica"],["Lighting","IluminaciÃ³n"],["Add","AÃ±adir"],["File","Archivo"],["Ortho","Orto"],["View","Vista"],["Cylinder","Cilindro"],["FRONT","FRENTE"],["BACK","ATRÃ\x81S"],["RIGHT","DERECHA"],["LEFT","IZQ."],["TOP","ARRIBA"],["BOTTOM","ABAJO"],["Delete","Eliminar"],["Rename","Renombrar"],["Fullscreen","Pantalla completa"],["Close","Cerrar"],["Inset","Insertar"],["Bevel","Biselar"],["Fill","Rellenar"],["Separate","Separar"],["Hide","Ocultar"],["Subdivide","Subdividir"],["Mesh","Malla"],["Select","Seleccionar"],["Cone","Cono"],["Sphere","Esfera"],["Torus","Toro"],["Timeline","LÃ\xadnea de tiempo"],["Pencil","LÃ¡piz"],["Eraser","Goma"],["Eyedropper","Cuentagotas"],["Size","TamaÃ±o"],["Play","Reproducir"],["Pose","Pose"],["Animation","AnimaciÃ³n"],["Anim","Anim"],["Loop","Bucle"],["Smooth","Suave"],["Linear","Lineal"],["Hold","Constante"],["Animations","Animaciones"],["Extrude","Extruir"],["Group","Grupo"],["Lock","Bloquear"],["Objects","Objetos"],["Spline","Spline"],["Ungroup","Desagrupar"],["Grid %s","CuadrÃ\xadcula %s"],["Fill failed: %s","Error al rellenar: %s"],["Paint failed: %s","Error al pintar: %s"],["Added %s (low on space, unwrapped at %d px/unit)","%s aÃ±adido (poco espacio, desplegado a %d px/unidad)"],["Added %s","%s aÃ±adido"],["%d faces cut","%d caras cortadas"],["Copied %s, Ctrl+V to paste","%s copiado, Ctrl+V para pegar"],["Pasted %s (shares the same texture)","%s pegado (comparte la misma textura)"],["Pasted %s with its texture","%s pegado con su textura"],["Name: %s","Nombre: %s"],["Join %s into:","Unir %s a:"],["Joined %s into %s","%s unido a %s"],["Deleted %s","%s eliminado"],["Unwrap %s again?","Â¿Desplegar %s otra vez?"],["Unwrap the whole model again?","Â¿Desplegar todo el modelo otra vez?"],["Unwrapped (%d px/unit)","Desplegado (%d px/unidad)"],["UV Layout","Plano UV"],["Exported: %s","Exportado: %s"],[", unwrapped (%d px/unit)",", desplegado (%d px/unidad)"],[", no room for UVs, make the sprite bigger",", no hay sitio para los UV, agranda el sprite"],["Imported: %d objects, %d faces%s","Importado: %d objetos, %d caras%s"],["%d px/unit","%d px/unidad"],["New shapes unwrap at %d px/unit","Las formas nuevas se despliegan a %d px/unidad"],["Pixel Size %d","TamaÃ±o de pÃ\xadxel %d"],["Cylinder (%d sides)","Cilindro (%d lados)"],["Error: %s","Error: %s"],["View: %s","Vista: %s"],["View: diagonal","Vista: diagonal"],["Switched to %s","Sprite activo: %s"],["(new)","(nuevo)"],["3D: move","3D: mover"],["3D: scale","3D: escalar"],["3D: rotate","3D: rotar"],["3D: edit","3D: editar"],["3D: fill face","3D: rellenar cara"],["3D: add shape","3D: aÃ±adir forma"],["3D: loop cut","3D: corte de bucle"],["3D: delete faces","3D: eliminar caras"],["3D: duplicate","3D: duplicar"],["3D: paste","3D: pegar"],["3D: rename","3D: renombrar"],["3D: join","3D: unir"],["3D: delete object","3D: eliminar objeto"],["3D: unwrap","3D: desplegar UV"],["3D: UV layout","3D: plano UV"],["3D: import OBJ","3D: importar OBJ"],["3D: move faces","3D: mover caras"],["Open this model's sprite tab to paint on it.","Abre la pestaÃ±a del sprite de este modelo para pintar en Ã©l."],["No room left on the texture for this shape.","No queda sitio en la textura para esta forma."],["Make the sprite bigger (Sprite > Canvas Size) or lower px/unit.","Agranda el sprite (Sprite > Canvas Size) o baja los px/unidad."],["Extruded, but no texture space for the sides so edge pixels were stretched","Extruido, pero sin sitio en la textura para los lados: se estiraron los pÃ\xadxeles del borde"],["Nothing copied yet, select an object and press Ctrl+C","AÃºn no hay nada copiado, selecciona un objeto y pulsa Ctrl+C"],["No texture space, make the sprite bigger or lower px/unit","No hay sitio en la textura, agranda el sprite o baja los px/unidad"],["Rename Object","Renombrar objeto"],["Select the object to join first","Selecciona primero el objeto que quieres unir"],["No other object to join with","No hay otro objeto al que unir"],["Paint on the texture may end up in different places.","La pintura de la textura puede acabar en otro sitio."],["No texture space. Make the sprite bigger or lower px/unit.","No hay sitio en la textura. Agranda el sprite o baja los px/unidad."],["UV layout layer added (hide it before painting)","Capa del plano UV aÃ±adida (ocÃºltala antes de pintar)"],["Export OBJ","Exportar OBJ"],["File:","Archivo:"],["The .mtl and texture .png are saved next to it.","El .mtl y la textura .png se guardan al lado."],["Import OBJ","Importar OBJ"],["Use UVs from the file (unwraps if there are none)","Usar los UV del archivo (despliega si no hay)"],["Fit to ~1.5 units and place on the floor","Ajustar a ~1.5 unidades y apoyar en el suelo"],["Import Wavefront (.obj)...","Importar Wavefront (.obj)..."],["Export Wavefront (.obj)...","Exportar Wavefront (.obj)..."],["Fly Around","Volar"],["UV Editor","Editor UV"],["Turn 90Â°","Girar 90Â°"],["Flip Y","Voltear Y"],["x 1/2","x 1/2"],["x 2","x 2"],["Move Paint","Mover pintura"],["3D: move uv","3D: mover uv"],["Click a face in the texture first","Primero haz clic en una cara de la textura"],["It does not fit in the texture","No cabe en la textura"],["Export Turning GIF","Exportar GIF giratorio"],["Export Turning GIF...","Exportar GIF giratorio..."],["Play the animation: %s","Reproducir la animaciÃ³n: %s"],["Reference Image","Imagen de referencia"],["Reference Image...","Imagen de referencia..."],["Add Picture...","AÃ±adir imagen..."],["3D: reference","3D: referencia"],["Two fingers turn, Shift moves, Ctrl or pinch zooms","Dos dedos giran, Shift mueve, Ctrl o pellizcar acerca"],["Fly: WASD moves, Q / E down and up, wheel speed, click or Esc stops","Vuelo: WASD mueve, Q / E abajo y arriba, rueda velocidad, clic o Esc termina"],["Speed %.1f","Velocidad %.1f"],["IK on: move a hand or foot, the parts above it bend","IK activado: mueve una mano o un pie, lo de arriba se dobla"],["IK off","IK desactivado"],["Export GLB","Exportar GLB"],["Model, texture and animations in one file.","Modelo, textura y animaciones en un archivo."],["Paint keys are not included.","Las claves de pintura no se incluyen."],["Export glTF (.glb)...","Exportar glTF (.glb)..."],["Nothing to export","Nada que exportar"],["Extrude Faces","Extruir caras"],["Rename...","Renombrar..."],["Join...","Unir..."],["Rotate 90Â° on Y","Rotar 90Â° en Y"],["Delete Object","Eliminar objeto"],["UV Layout Layer","Capa del plano UV"],["Frame All","Encuadrar todo"],["Reset View","Restablecer vista"],["Alpha Clip","Recorte alfa"],["Edit Mode","Modo EdiciÃ³n"],["Object Mode","Modo Objeto"],["Mirror X","Espejo X"],["Add a shape from the Add menu","AÃ±ade una forma desde el menÃº AÃ±adir"],["Right drag: orbit Â· Wheel: zoom","Arrastrar derecho: orbitar Â· Rueda: zoom"],["The model's sprite was closed. Switch to a sprite tab.","Se cerrÃ³ el sprite del modelo. Ve a una pestaÃ±a de sprite."],[" (unwrapped for the new size)"," (desplegado para el nuevo tamaÃ±o)"],["Open or create a sprite first, it will be the texture.","Abre o crea primero un sprite, serÃ¡ la textura."],["A new 128x128 sprite works well.","Un sprite nuevo de 128x128 va bien."],["Rotate %s: %dÂ°","Rotar %s: %dÂ°"],["Move %s: %+.3f","Mover %s: %+.3f"],["Scale %s: %.3f","Escalar %s: %.3f"],["Could not write %s","No se pudo escribir %s"],["Could not open %s","No se pudo abrir %s"],["No faces found in the file","No hay caras en el archivo"],["Object / Edit Mode","Modo Objeto / EdiciÃ³n"],["Loop Cut","Corte de bucle"],["Perspective / Ortho","Perspectiva / Orto"],["Front View","Vista frontal"],["Back View","Vista trasera"],["Right View","Vista derecha"],["Left View","Vista izquierda"],["Top View","Vista superior"],["Bottom View","Vista inferior"],["Pick a face first: Tab for Edit Mode, then click one (Shift to select more).","Elige primero una cara: Tab para el modo EdiciÃ³n y haz clic en una (MayÃºs para aÃ±adir mÃ¡s)."],["Click an object first","Haz clic primero en un objeto"],["Keyboard Shortcuts...","Atajos de teclado..."],["X/Y/Z: axis, type a number, click: confirm, Esc: cancel","X/Y/Z: eje, escribe un nÃºmero, clic: confirmar, Esc: cancelar"],["Click an object to select it Â· Right click: menu Â· Right drag: orbit","Haz clic en un objeto para seleccionarlo Â· Clic derecho: menÃº Â· Arrastrar derecho: orbitar"],["%s | Verts %d Faces %d | %s move, %s rotate, %s scale, %s %s","%s | VÃ©rtices %d Caras %d | %s mover, %s rotar, %s escalar, %s %s"],["Click a shortcut, then press the new key","Haz clic en un atajo y pulsa la nueva tecla"],["Reset all","Restablecer todo"],["Press a key, Backspace: no shortcut, Esc: cancel","Pulsa una tecla, Retroceso: sin atajo, Esc: cancelar"],["%s was used by %s, that one has no key now","%s lo usaba %s, que ahora no tiene tecla"],["Select Box","SelecciÃ³n de caja"],["3D Cursor","Cursor 3D"],["Vertex Select","SelecciÃ³n de vÃ©rtices"],["Edge Select","SelecciÃ³n de aristas"],["Face Select","SelecciÃ³n de caras"],["Select All","Seleccionar todo"],["Select None","No seleccionar nada"],["Invert Selection","Invertir selecciÃ³n"],["Select Linked","Seleccionar conectado"],["Inset Faces","Insertar caras"],["Bevel Edges","Biselar aristas"],["Merge at Center","Fusionar en el centro"],["Merge by Distance","Fusionar por distancia"],["Show Hidden","Mostrar ocultos"],["Bridge Faces","Unir caras con puente"],["Flip Normals","Invertir normales"],["Flip X","Voltear en X"],["Symmetrize X","Simetrizar en X"],["Cursor to Selected","Cursor a la selecciÃ³n"],["Selected to Cursor","SelecciÃ³n al cursor"],["Reset Cursor","Restablecer cursor"],["Pivot: Center","Pivote: centro"],["Pivot: 3D Cursor","Pivote: cursor 3D"],["Pivot Point","Punto de pivote"],["Nothing selected","Nada seleccionado"],["Select something in Edit Mode first","Selecciona primero algo en modo EdiciÃ³n"],["Select at least two points","Selecciona al menos dos puntos"],["%d points merged","%d puntos fusionados"],["No points close enough to merge","No hay puntos lo bastante cerca para fusionar"],["Select at least three points or an open edge","Selecciona al menos tres puntos o una arista abierta"],["%d faces added","%d caras aÃ±adidas"],["Select two faces with the same number of corners","Selecciona dos caras con el mismo nÃºmero de esquinas"],["Can't separate the whole object","No se puede separar el objeto entero"],["Copied the +X side to -X","Lado +X copiado a -X"],["Nothing on the +X side (right of the blue line)","No hay nada en el lado +X (a la derecha de la lÃ\xadnea azul)"],["Can't inset the whole object","No se puede insertar el objeto entero"],["Select one or more edges to bevel","Selecciona una o mÃ¡s aristas para biselar"],["%d hidden, %s shows them again","%d ocultos, %s los vuelve a mostrar"],["%d selected","%d seleccionados"],["%d objects","%d objetos"],["Move the mouse or type a number, click: confirm, Esc: cancel","Mueve el ratÃ³n o escribe un nÃºmero, clic: confirmar, Esc: cancelar"],["%d cuts (wheel), click a face to cut, Esc: cancel","%d cortes (rueda), haz clic en una cara para cortar, Esc: cancelar"],["3D: merge","3D: fusionar"],["3D: fill","3D: rellenar"],["3D: bridge","3D: puente"],["3D: subdivide","3D: subdividir"],["3D: flip normals","3D: invertir normales"],["3D: separate","3D: separar"],["3D: symmetrize","3D: simetrizar"],["3D: inset","3D: insertar"],["3D: bevel","3D: biselar"],["3D: hide","3D: ocultar"],["3D: show","3D: mostrar"],["3D: flip","3D: voltear"],["Color Panel","Panel de color"],["Paint Bucket","Cubo de pintura"],["Swap Colors","Intercambiar colores"],["Next File","Archivo siguiente"],["Previous File","Archivo anterior"],["Open Files","Archivos abiertos"],["More Files (%d/%d)","MÃ¡s archivos (%d/%d)"],["3D: paint key","3D: clave de pintura"],["Paint key at frame %d","Clave de pintura en el fotograma %d"],["Insert Key","Insertar clave"],["Previous Frame","Fotograma anterior"],["Next Frame","Fotograma siguiente"],["Previous Key","Clave anterior"],["Next Key","Clave siguiente"],["Paste Pose Flipped","Pegar pose invertida"],["Reset Pose","Restablecer pose"],["Set Parent","Asignar padre"],["Clear Parent","Quitar padre"],["Pose Mode","Modo Pose"],["Export Animation (.json)...","Exportar animaciÃ³n (.json)..."],["Export Animation","Exportar animaciÃ³n"],["Two parts are called %s, rename one first","Hay dos partes llamadas %s, renombra una primero"],["All animations go in one file. Export the model itself as .obj.","Todas las animaciones van en un archivo. Exporta el modelo aparte como .obj."],["%s | %s move, %s rotate, %s scale: makes a key | %s play | %s copy the pose","%s | %s mover, %s rotar, %s escalar: crea una clave | %s reproducir | %s copiar la pose"],["Open the timeline first (%s)","Abre primero la lÃ\xadnea de tiempo (%s)"],["Not saved yet, press %s to key this pose","AÃºn sin guardar, pulsa %s para crear una clave con esta pose"],["%d keys at frame %d","%d claves en el fotograma %d"],["%d keys deleted","%d claves eliminadas"],["No key here","AquÃ\xad no hay ninguna clave"],["%d keys copied","%d claves copiadas"],["Pose of %d parts copied","Pose de %d partes copiada"],["Nothing to paste, copy a pose first","Nada que pegar, copia primero una pose"],["Select the parts, then Shift click the parent last","Selecciona las partes y al final haz MayÃºs+clic en el padre"],["%s is already under %s","%s ya depende de %s"],["%d parts now follow %s","%d partes siguen ahora a %s"],["This part now turns around the orange dot","Esta parte gira ahora alrededor del punto naranja"],["Name:","Nombre:"],["Frames:","Fotogramas:"],["FPS:","FPS:"],["New Animation","Nueva animaciÃ³n"],["New Animation...","Nueva animaciÃ³n..."],["Duplicate Animation...","Duplicar animaciÃ³n..."],["Animation Settings...","Ajustes de animaciÃ³n..."],["Animation Settings","Ajustes de animaciÃ³n"],["Delete Animation","Eliminar animaciÃ³n"],["Delete Keys","Eliminar claves"],["Select All Keys","Seleccionar todas las claves"],["Onion Skin","Papel cebolla"],["Auto Key","Clave automÃ¡tica"],["Copy Pose","Copiar pose"],["Paste Pose","Pegar pose"],["Origin to 3D Cursor","Origen al cursor 3D"],["Origin to Selected","Origen a la selecciÃ³n"],["Origin to Center","Origen al centro"],["3D: insert key","3D: insertar clave"],["3D: delete keys","3D: eliminar claves"],["3D: key type","3D: tipo de clave"],["3D: paste pose","3D: pegar pose"],["3D: reset pose","3D: restablecer pose"],["3D: parent","3D: asignar padre"],["3D: clear parent","3D: quitar padre"],["3D: origin","3D: origen"],["3D: new animation","3D: nueva animaciÃ³n"],["3D: delete animation","3D: eliminar animaciÃ³n"],["3D: animation settings","3D: ajustes de animaciÃ³n"],["3D: move keys","3D: mover claves"],["3D: pose","3D: pose"],["%d objects in %s","%d objetos en %s"],["%s is locked","%s estÃ¡ bloqueado"],[", bones are not supported, it stands still",", los huesos no son compatibles, se queda quieto"],["3D: extrude","3D: extruir"],["3D: group","3D: grupo"],["3D: import GLB","3D: importar GLB"],["3D: lock","3D: bloqueo"],["3D: mirror","3D: espejo"],["Apply Mirror","Aplicar espejo"],["Biggest texture:","Textura mÃ¡xima:"],["Both halves are real now","Ahora las dos mitades son reales"],["Bring the textures and colors too","Traer tambiÃ©n texturas y colores"],["Could not read %s","No se pudo leer %s"],["Example Model: %s","Modelo de ejemplo: %s"],["Import GLB","Importar GLB"],["Import glTF (.glb)...","Importar glTF (.glb)..."],["Mirror Modifier","Modificador espejo"],["Mirror off","Espejo desactivado"],["Model one half, the other side of the blue line makes itself","Modela una mitad, el otro lado de la lÃ\xadnea azul se hace solo"],["Object List","Lista de objetos"],["Press %s to play, the animations are in the timeline","Pulsa %s para reproducir, las animaciones estÃ¡n en la lÃ\xadnea de tiempo"],["Rename Group","Renombrar grupo"],["The data is in other files, export it as one .glb","Los datos estÃ¡n en otros archivos, expÃ³rtalo como un solo .glb"],["This file is compressed (%s), export it without compression","Este archivo estÃ¡ comprimido (%s), expÃ³rtalo sin compresiÃ³n"],["This is not a .glb file","Esto no es un archivo .glb"],["This model has %d triangles, it has to be under %d","Este modelo tiene %d triÃ¡ngulos, deben ser menos de %d"],["This object has no mirror","Este objeto no tiene espejo"],["Unlock All","Desbloquear todo"]]);
let DE=$tab(new T(),[["Edit","Bearbeiten"],["Object","Objekt"],["Paint","Malen"],["Move","Bewegen"],["Scale","Skalieren"],["Rotate","Drehen"],["Cancel","Abbrechen"],["OK","OK"],["Join","Verbinden"],["Unwrap","Abwickeln"],["Export","Exportieren"],["Import","Importieren"],["off","aus"],["Cube","WÃ¼rfel"],["Plane","Ebene"],["Seconds","Sekunden"],["Background","Hintergrund"],["Show","Anzeigen"],["Opacity","Deckkraft"],["Touchpad","Touchpad"],["IK","IK"],["Copy","Kopieren"],["Paste","EinfÃ¼gen"],["Duplicate","Duplizieren"],["Perspective","Perspektive"],["Orthographic","Orthografisch"],["Lighting","Beleuchtung"],["Add","HinzufÃ¼gen"],["File","Datei"],["Ortho","Ortho"],["View","Ansicht"],["Cylinder","Zylinder"],["FRONT","VORNE"],["BACK","HINTEN"],["RIGHT","RECHTS"],["LEFT","LINKS"],["TOP","OBEN"],["BOTTOM","UNTEN"],["Delete","LÃ¶schen"],["Rename","Umbenennen"],["Fullscreen","Vollbild"],["Close","SchlieÃ\x9fen"],["Inset","EinrÃ¼cken"],["Bevel","AbschrÃ¤gen"],["Fill","FÃ¼llen"],["Separate","Trennen"],["Hide","Ausblenden"],["Subdivide","Unterteilen"],["Mesh","Netz"],["Select","Auswahl"],["Cone","Kegel"],["Sphere","Kugel"],["Torus","Torus"],["Timeline","Zeitleiste"],["Pencil","Stift"],["Eraser","Radierer"],["Eyedropper","Pipette"],["Size","GrÃ¶Ã\x9fe"],["Play","Abspielen"],["Pose","Pose"],["Animation","Animation"],["Anim","Anim"],["Loop","Schleife"],["Smooth","Weich"],["Linear","Linear"],["Hold","Halten"],["Animations","Animationen"],["Extrude","Extrudieren"],["Group","Gruppe"],["Lock","Sperren"],["Objects","Objekte"],["Spline","Spline"],["Ungroup","Gruppe auflÃ¶sen"],["Grid %s","Raster %s"],["Fill failed: %s","FÃ¼llen fehlgeschlagen: %s"],["Paint failed: %s","Malen fehlgeschlagen: %s"],["Added %s (low on space, unwrapped at %d px/unit)","%s hinzugefÃ¼gt (wenig Platz, abgewickelt mit %d px/Einheit)"],["Added %s","%s hinzugefÃ¼gt"],["%d faces cut","%d FlÃ¤chen geschnitten"],["Copied %s, Ctrl+V to paste","%s kopiert, Strg+V zum EinfÃ¼gen"],["Pasted %s (shares the same texture)","%s eingefÃ¼gt (nutzt dieselbe Textur)"],["Pasted %s with its texture","%s mit Textur eingefÃ¼gt"],["Name: %s","Name: %s"],["Join %s into:","%s verbinden mit:"],["Joined %s into %s","%s mit %s verbunden"],["Deleted %s","%s gelÃ¶scht"],["Unwrap %s again?","%s neu abwickeln?"],["Unwrap the whole model again?","Ganzes Modell neu abwickeln?"],["Unwrapped (%d px/unit)","Abgewickelt (%d px/Einheit)"],["UV Layout","UV-Layout"],["Exported: %s","Exportiert: %s"],[", unwrapped (%d px/unit)",", abgewickelt (%d px/Einheit)"],[", no room for UVs, make the sprite bigger",", kein Platz fÃ¼r UVs, mach das Sprite grÃ¶Ã\x9fer"],["Imported: %d objects, %d faces%s","Importiert: %d Objekte, %d FlÃ¤chen%s"],["%d px/unit","%d px/Einheit"],["New shapes unwrap at %d px/unit","Neue Formen werden mit %d px/Einheit abgewickelt"],["Pixel Size %d","PixelgrÃ¶Ã\x9fe %d"],["Cylinder (%d sides)","Zylinder (%d Seiten)"],["Error: %s","Fehler: %s"],["View: %s","Ansicht: %s"],["View: diagonal","Ansicht: diagonal"],["Switched to %s","Gewechselt zu %s"],["(new)","(neu)"],["3D: move","3D: bewegen"],["3D: scale","3D: skalieren"],["3D: rotate","3D: drehen"],["3D: edit","3D: bearbeiten"],["3D: fill face","3D: FlÃ¤che fÃ¼llen"],["3D: add shape","3D: Form hinzufÃ¼gen"],["3D: loop cut","3D: Schleifenschnitt"],["3D: delete faces","3D: FlÃ¤chen lÃ¶schen"],["3D: duplicate","3D: duplizieren"],["3D: paste","3D: einfÃ¼gen"],["3D: rename","3D: umbenennen"],["3D: join","3D: verbinden"],["3D: delete object","3D: Objekt lÃ¶schen"],["3D: unwrap","3D: UVs abwickeln"],["3D: UV layout","3D: UV-Layout"],["3D: import OBJ","3D: OBJ importieren"],["3D: move faces","3D: FlÃ¤chen bewegen"],["Open this model's sprite tab to paint on it.","Ã\x96ffne den Sprite-Tab dieses Modells, um darauf zu malen."],["No room left on the texture for this shape.","Auf der Textur ist kein Platz mehr fÃ¼r diese Form."],["Make the sprite bigger (Sprite > Canvas Size) or lower px/unit.","Mach das Sprite grÃ¶Ã\x9fer (Sprite > Canvas Size) oder senke px/Einheit."],["Extruded, but no texture space for the sides so edge pixels were stretched","Extrudiert, aber kein Texturplatz fÃ¼r die Seiten: Randpixel wurden gestreckt"],["Nothing copied yet, select an object and press Ctrl+C","Noch nichts kopiert, wÃ¤hle ein Objekt und drÃ¼cke Strg+C"],["No texture space, make the sprite bigger or lower px/unit","Kein Texturplatz, mach das Sprite grÃ¶Ã\x9fer oder senke px/Einheit"],["Rename Object","Objekt umbenennen"],["Select the object to join first","WÃ¤hle zuerst das Objekt zum Verbinden"],["No other object to join with","Kein anderes Objekt zum Verbinden"],["Paint on the texture may end up in different places.","Gemaltes auf der Textur kann an anderer Stelle landen."],["No texture space. Make the sprite bigger or lower px/unit.","Kein Texturplatz. Mach das Sprite grÃ¶Ã\x9fer oder senke px/Einheit."],["UV layout layer added (hide it before painting)","UV-Layout-Ebene hinzugefÃ¼gt (vor dem Malen ausblenden)"],["Export OBJ","OBJ exportieren"],["File:","Datei:"],["The .mtl and texture .png are saved next to it.","Die .mtl und die Textur-.png werden daneben gespeichert."],["Import OBJ","OBJ importieren"],["Use UVs from the file (unwraps if there are none)","UVs aus der Datei nutzen (sonst wird abgewickelt)"],["Fit to ~1.5 units and place on the floor","Auf ~1.5 Einheiten anpassen und auf den Boden stellen"],["Import Wavefront (.obj)...","Wavefront importieren (.obj)..."],["Export Wavefront (.obj)...","Wavefront exportieren (.obj)..."],["Fly Around","Umherfliegen"],["UV Editor","UV-Editor"],["Turn 90Â°","90Â° drehen"],["Flip Y","Y spiegeln"],["x 1/2","x 1/2"],["x 2","x 2"],["Move Paint","Farbe mitnehmen"],["3D: move uv","3D: UV verschieben"],["Click a face in the texture first","Klicke zuerst eine FlÃ¤che in der Textur an"],["It does not fit in the texture","Passt nicht in die Textur"],["Export Turning GIF","Drehendes GIF exportieren"],["Export Turning GIF...","Drehendes GIF exportieren..."],["Play the animation: %s","Animation abspielen: %s"],["Reference Image","Referenzbild"],["Reference Image...","Referenzbild..."],["Add Picture...","Bild hinzufÃ¼gen..."],["3D: reference","3D: Referenz"],["Two fingers turn, Shift moves, Ctrl or pinch zooms","Zwei Finger drehen, Shift verschiebt, Strg oder Ziehen zoomt"],["Fly: WASD moves, Q / E down and up, wheel speed, click or Esc stops","Flug: WASD bewegt, Q / E runter und hoch, Rad Tempo, Klick oder Esc beendet"],["Speed %.1f","Tempo %.1f"],["IK on: move a hand or foot, the parts above it bend","IK an: Hand oder FuÃ\x9f bewegen, die Teile darÃ¼ber beugen sich"],["IK off","IK aus"],["Export GLB","GLB exportieren"],["Model, texture and animations in one file.","Modell, Textur und Animationen in einer Datei."],["Paint keys are not included.","Mal-Keyframes sind nicht enthalten."],["Export glTF (.glb)...","glTF exportieren (.glb)..."],["Nothing to export","Nichts zu exportieren"],["Extrude Faces","FlÃ¤chen extrudieren"],["Rename...","Umbenennen..."],["Join...","Verbinden..."],["Rotate 90Â° on Y","Um 90Â° auf Y drehen"],["Delete Object","Objekt lÃ¶schen"],["UV Layout Layer","UV-Layout-Ebene"],["Frame All","Alles einpassen"],["Reset View","Ansicht zurÃ¼cksetzen"],["Alpha Clip","Alpha-Ausschnitt"],["Edit Mode","Bearbeitungsmodus"],["Object Mode","Objektmodus"],["Mirror X","Spiegeln X"],["Add a shape from the Add menu","FÃ¼ge Ã¼ber das MenÃ¼ HinzufÃ¼gen eine Form hinzu"],["Right drag: orbit Â· Wheel: zoom","Rechts ziehen: drehen Â· Mausrad: Zoom"],["The model's sprite was closed. Switch to a sprite tab.","Das Sprite des Modells wurde geschlossen. Wechsle zu einem Sprite-Tab."],[" (unwrapped for the new size)"," (fÃ¼r die neue GrÃ¶Ã\x9fe abgewickelt)"],["Open or create a sprite first, it will be the texture.","Ã\x96ffne oder erstelle zuerst ein Sprite, es wird die Textur."],["A new 128x128 sprite works well.","Ein neues Sprite mit 128x128 passt gut."],["Rotate %s: %dÂ°","Drehen %s: %dÂ°"],["Move %s: %+.3f","Bewegen %s: %+.3f"],["Scale %s: %.3f","Skalieren %s: %.3f"],["Could not write %s","%s konnte nicht geschrieben werden"],["Could not open %s","%s konnte nicht geÃ¶ffnet werden"],["No faces found in the file","Keine FlÃ¤chen in der Datei gefunden"],["Object / Edit Mode","Objekt- / Bearbeitungsmodus"],["Loop Cut","Schleifenschnitt"],["Perspective / Ortho","Perspektive / Ortho"],["Front View","Vorderansicht"],["Back View","RÃ¼ckansicht"],["Right View","Ansicht von rechts"],["Left View","Ansicht von links"],["Top View","Draufsicht"],["Bottom View","Untersicht"],["Pick a face first: Tab for Edit Mode, then click one (Shift to select more).","WÃ¤hle zuerst eine FlÃ¤che: Tab fÃ¼r den Bearbeitungsmodus, dann anklicken (Umschalt fÃ¼r mehrere)."],["Click an object first","Klicke zuerst ein Objekt an"],["Keyboard Shortcuts...","TastenkÃ¼rzel..."],["X/Y/Z: axis, type a number, click: confirm, Esc: cancel","X/Y/Z: Achse, Zahl eingeben, Klick: bestÃ¤tigen, Esc: abbrechen"],["Click an object to select it Â· Right click: menu Â· Right drag: orbit","Objekt anklicken zum AuswÃ¤hlen Â· Rechtsklick: MenÃ¼ Â· Rechts ziehen: drehen"],["%s | Verts %d Faces %d | %s move, %s rotate, %s scale, %s %s","%s | Punkte %d FlÃ¤chen %d | %s bewegen, %s drehen, %s skalieren, %s %s"],["Click a shortcut, then press the new key","Klicke ein KÃ¼rzel an und drÃ¼cke die neue Taste"],["Reset all","Alle zurÃ¼cksetzen"],["Press a key, Backspace: no shortcut, Esc: cancel","Taste drÃ¼cken, RÃ¼cktaste: kein KÃ¼rzel, Esc: abbrechen"],["%s was used by %s, that one has no key now","%s gehÃ¶rte zu %s, das hat jetzt keine Taste"],["Select Box","Rechteckauswahl"],["3D Cursor","3D-Cursor"],["Vertex Select","Punktauswahl"],["Edge Select","Kantenauswahl"],["Face Select","FlÃ¤chenauswahl"],["Select All","Alles auswÃ¤hlen"],["Select None","Auswahl aufheben"],["Invert Selection","Auswahl umkehren"],["Select Linked","Verbundenes auswÃ¤hlen"],["Inset Faces","FlÃ¤chen einrÃ¼cken"],["Bevel Edges","Kanten abschrÃ¤gen"],["Merge at Center","In der Mitte verschmelzen"],["Merge by Distance","Nach Abstand verschmelzen"],["Show Hidden","Ausgeblendetes zeigen"],["Bridge Faces","FlÃ¤chen Ã¼berbrÃ¼cken"],["Flip Normals","Normalen umkehren"],["Flip X","Auf X spiegeln"],["Symmetrize X","Auf X symmetrisieren"],["Cursor to Selected","Cursor zur Auswahl"],["Selected to Cursor","Auswahl zum Cursor"],["Reset Cursor","Cursor zurÃ¼cksetzen"],["Pivot: Center","Drehpunkt: Mitte"],["Pivot: 3D Cursor","Drehpunkt: 3D-Cursor"],["Pivot Point","Drehpunkt"],["Nothing selected","Nichts ausgewÃ¤hlt"],["Select something in Edit Mode first","WÃ¤hle zuerst etwas im Bearbeitungsmodus"],["Select at least two points","WÃ¤hle mindestens zwei Punkte"],["%d points merged","%d Punkte verschmolzen"],["No points close enough to merge","Keine Punkte nah genug zum Verschmelzen"],["Select at least three points or an open edge","WÃ¤hle mindestens drei Punkte oder eine offene Kante"],["%d faces added","%d FlÃ¤chen hinzugefÃ¼gt"],["Select two faces with the same number of corners","WÃ¤hle zwei FlÃ¤chen mit gleich vielen Ecken"],["Can't separate the whole object","Das ganze Objekt kann nicht getrennt werden"],["Copied the +X side to -X","Seite +X nach -X kopiert"],["Nothing on the +X side (right of the blue line)","Nichts auf der +X-Seite (rechts der blauen Linie)"],["Can't inset the whole object","Das ganze Objekt kann nicht eingerÃ¼ckt werden"],["Select one or more edges to bevel","WÃ¤hle eine oder mehrere Kanten zum AbschrÃ¤gen"],["%d hidden, %s shows them again","%d ausgeblendet, %s zeigt sie wieder"],["%d selected","%d ausgewÃ¤hlt"],["%d objects","%d Objekte"],["Move the mouse or type a number, click: confirm, Esc: cancel","Maus bewegen oder Zahl eingeben, Klick: bestÃ¤tigen, Esc: abbrechen"],["%d cuts (wheel), click a face to cut, Esc: cancel","%d Schnitte (Mausrad), FlÃ¤che anklicken zum Schneiden, Esc: abbrechen"],["3D: merge","3D: verschmelzen"],["3D: fill","3D: fÃ¼llen"],["3D: bridge","3D: Ã¼berbrÃ¼cken"],["3D: subdivide","3D: unterteilen"],["3D: flip normals","3D: Normalen umkehren"],["3D: separate","3D: trennen"],["3D: symmetrize","3D: symmetrisieren"],["3D: inset","3D: einrÃ¼cken"],["3D: bevel","3D: abschrÃ¤gen"],["3D: hide","3D: ausblenden"],["3D: show","3D: einblenden"],["3D: flip","3D: spiegeln"],["Color Panel","Farbpalette"],["Paint Bucket","Farbeimer"],["Swap Colors","Farben tauschen"],["Next File","NÃ¤chste Datei"],["Previous File","Vorherige Datei"],["Open Files","Offene Dateien"],["More Files (%d/%d)","Weitere Dateien (%d/%d)"],["3D: paint key","3D: Mal-Keyframe"],["Paint key at frame %d","Mal-Keyframe in Bild %d"],["Insert Key","Keyframe einfÃ¼gen"],["Previous Frame","Vorheriges Bild"],["Next Frame","NÃ¤chstes Bild"],["Previous Key","Vorheriger Keyframe"],["Next Key","NÃ¤chster Keyframe"],["Paste Pose Flipped","Pose gespiegelt einfÃ¼gen"],["Reset Pose","Pose zurÃ¼cksetzen"],["Set Parent","Elternteil setzen"],["Clear Parent","Elternteil lÃ¶sen"],["Pose Mode","Posenmodus"],["Export Animation (.json)...","Animation exportieren (.json)..."],["Export Animation","Animation exportieren"],["Two parts are called %s, rename one first","Zwei Teile heiÃ\x9fen %s, benenne zuerst eines um"],["All animations go in one file. Export the model itself as .obj.","Alle Animationen kommen in eine Datei. Exportiere das Modell selbst als .obj."],["%s | %s move, %s rotate, %s scale: makes a key | %s play | %s copy the pose","%s | %s bewegen, %s drehen, %s skalieren: setzt Keyframe | %s abspielen | %s Pose kopieren"],["Open the timeline first (%s)","Ã\x96ffne zuerst die Zeitleiste (%s)"],["Not saved yet, press %s to key this pose","Noch nicht gespeichert, %s setzt einen Keyframe fÃ¼r diese Pose"],["%d keys at frame %d","%d Keyframes in Bild %d"],["%d keys deleted","%d Keyframes gelÃ¶scht"],["No key here","Hier ist kein Keyframe"],["%d keys copied","%d Keyframes kopiert"],["Pose of %d parts copied","Pose von %d Teilen kopiert"],["Nothing to paste, copy a pose first","Nichts zum EinfÃ¼gen, kopiere zuerst eine Pose"],["Select the parts, then Shift click the parent last","WÃ¤hle die Teile, dann zuletzt das Elternteil mit Umschalt+Klick"],["%s is already under %s","%s gehÃ¶rt schon zu %s"],["%d parts now follow %s","%d Teile folgen jetzt %s"],["This part now turns around the orange dot","Dieses Teil dreht sich jetzt um den orangen Punkt"],["Name:","Name:"],["Frames:","Bilder:"],["FPS:","FPS:"],["New Animation","Neue Animation"],["New Animation...","Neue Animation..."],["Duplicate Animation...","Animation duplizieren..."],["Animation Settings...","Animationseinstellungen..."],["Animation Settings","Animationseinstellungen"],["Delete Animation","Animation lÃ¶schen"],["Delete Keys","Keyframes lÃ¶schen"],["Select All Keys","Alle Keyframes auswÃ¤hlen"],["Onion Skin","Zwiebelhaut"],["Auto Key","Auto-Keyframe"],["Copy Pose","Pose kopieren"],["Paste Pose","Pose einfÃ¼gen"],["Origin to 3D Cursor","Ursprung zum 3D-Cursor"],["Origin to Selected","Ursprung zur Auswahl"],["Origin to Center","Ursprung zur Mitte"],["3D: insert key","3D: Keyframe einfÃ¼gen"],["3D: delete keys","3D: Keyframes lÃ¶schen"],["3D: key type","3D: Keyframe-Typ"],["3D: paste pose","3D: Pose einfÃ¼gen"],["3D: reset pose","3D: Pose zurÃ¼cksetzen"],["3D: parent","3D: Elternteil setzen"],["3D: clear parent","3D: Elternteil lÃ¶sen"],["3D: origin","3D: Ursprung"],["3D: new animation","3D: neue Animation"],["3D: delete animation","3D: Animation lÃ¶schen"],["3D: animation settings","3D: Animationseinstellungen"],["3D: move keys","3D: Keyframes verschieben"],["3D: pose","3D: Pose"],["%d objects in %s","%d Objekte in %s"],["%s is locked","%s ist gesperrt"],[", bones are not supported, it stands still",", Knochen werden nicht unterstÃ¼tzt, es steht still"],["3D: extrude","3D: extrudieren"],["3D: group","3D: Gruppe"],["3D: import GLB","3D: GLB importieren"],["3D: lock","3D: Sperre"],["3D: mirror","3D: Spiegel"],["Apply Mirror","Spiegel anwenden"],["Biggest texture:","GrÃ¶Ã\x9fte Textur:"],["Both halves are real now","Beide HÃ¤lften sind jetzt echt"],["Bring the textures and colors too","Texturen und Farben mitnehmen"],["Could not read %s","%s konnte nicht gelesen werden"],["Example Model: %s","Beispielmodell: %s"],["Import GLB","GLB importieren"],["Import glTF (.glb)...","glTF importieren (.glb)..."],["Mirror Modifier","Spiegel-Modifikator"],["Mirror off","Spiegel aus"],["Model one half, the other side of the blue line makes itself","Modelliere eine HÃ¤lfte, die andere Seite der blauen Linie entsteht von selbst"],["Object List","Objektliste"],["Press %s to play, the animations are in the timeline","%s spielt ab, die Animationen sind in der Zeitleiste"],["Rename Group","Gruppe umbenennen"],["The data is in other files, export it as one .glb","Die Daten liegen in anderen Dateien, exportiere es als eine .glb"],["This file is compressed (%s), export it without compression","Diese Datei ist komprimiert (%s), exportiere sie ohne Kompression"],["This is not a .glb file","Das ist keine .glb-Datei"],["This model has %d triangles, it has to be under %d","Dieses Modell hat %d Dreiecke, es mÃ¼ssen unter %d sein"],["This object has no mirror","Dieses Objekt hat keinen Spiegel"],["Unlock All","Alle entsperren"]]);
let ZH=$tab(new T(),[["Edit","ç¼\x96è¾\x91"],["Object","ç\x89©ä½\x93"],["Paint","ç»\x98å\x88¶"],["Move","ç§»å\x8a¨"],["Scale","ç¼©æ\x94¾"],["Rotate","æ\x97\x8bè½¬"],["Cancel","å\x8f\x96æ¶\x88"],["OK","ç¡®å®\x9a"],["Join","å\x90\x88å¹¶"],["Unwrap","å±\x95å¼\x80"],["Export","å¯¼å\x87º"],["Import","å¯¼å\x85¥"],["off","å\x85³é\x97\xad"],["Cube","ç«\x8bæ\x96¹ä½\x93"],["Plane","å¹³é\x9d¢"],["Seconds","ç§\x92"],["Background","è\x83\x8cæ\x99¯"],["Show","æ\x98¾ç¤º"],["Opacity","ä¸\x8dé\x80\x8fæ\x98\x8eåº¦"],["Touchpad","è§¦æ\x91¸æ\x9d¿"],["IK","IK"],["Copy","å¤\x8då\x88¶"],["Paste","ç²\x98è´´"],["Duplicate","å\x88\x9bå»ºå\x89¯æ\x9c¬"],["Perspective","é\x80\x8fè§\x86"],["Orthographic","æ\xad£äº¤"],["Lighting","å\x85\x89ç\x85§"],["Add","æ·»å\x8a\xa0"],["File","æ\x96\x87ä»¶"],["Ortho","æ\xad£äº¤"],["View","è§\x86å\x9b¾"],["Cylinder","å\x9c\x86æ\x9f±"],["FRONT","å\x89\x8d"],["BACK","å\x90\x8e"],["RIGHT","å\x8f³"],["LEFT","å·¦"],["TOP","ä¸\x8a"],["BOTTOM","ä¸\x8b"],["Delete","å\x88\xa0é\x99¤"],["Rename","é\x87\x8då\x91½å\x90\x8d"],["Fullscreen","å\x85¨å±\x8f"],["Close","å\x85³é\x97\xad"],["Inset","å\x86\x85æ\x8f\x92"],["Bevel","å\x80\x92è§\x92"],["Fill","å¡«å\x85\x85"],["Separate","å\x88\x86ç¦»"],["Hide","é\x9a\x90è\x97\x8f"],["Subdivide","ç»\x86å\x88\x86"],["Mesh","ç½\x91æ\xa0¼"],["Select","é\x80\x89æ\x8b©"],["Cone","å\x9c\x86é\x94¥"],["Sphere","ç\x90\x83ä½\x93"],["Torus","å\x9c\x86ç\x8e¯"],["Timeline","æ\x97¶é\x97´è½´"],["Pencil","é\x93\x85ç¬\x94"],["Eraser","æ©¡ç\x9a®"],["Eyedropper","å\x90¸ç®¡"],["Size","å¤§å°\x8f"],["Play","æ\x92\xadæ\x94¾"],["Pose","å§¿æ\x80\x81"],["Animation","å\x8a¨ç\x94»"],["Anim","å\x8a¨ç\x94»"],["Loop","å¾ªç\x8e¯"],["Smooth","å¹³æ»\x91"],["Linear","çº¿æ\x80§"],["Hold","ä¿\x9dæ\x8c\x81"],["Animations","å\x8a¨ç\x94»"],["Extrude","æ\x8c¤å\x87º"],["Group","å\x88\x86ç»\x84"],["Lock","é\x94\x81å®\x9a"],["Objects","ç\x89©ä½\x93"],["Spline","æ\xa0·æ\x9d¡"],["Ungroup","å\x8f\x96æ¶\x88å\x88\x86ç»\x84"],["Grid %s","ç½\x91æ\xa0¼ %s"],["Fill failed: %s","å¡«å\x85\x85å¤±è´¥ï¼\x9a%s"],["Paint failed: %s","ç»\x98å\x88¶å¤±è´¥ï¼\x9a%s"],["Added %s (low on space, unwrapped at %d px/unit)","å·²æ·»å\x8a\xa0 %sï¼\x88ç©ºé\x97´ä¸\x8dè¶³ï¼\x8cæ\x8c\x89 %d å\x83\x8fç´\xa0/å\x8d\x95ä½\x8då±\x95å¼\x80ï¼\x89"],["Added %s","å·²æ·»å\x8a\xa0 %s"],["%d faces cut","å·²å\x88\x87å\x89² %d ä¸ªé\x9d¢"],["Copied %s, Ctrl+V to paste","å·²å¤\x8då\x88¶ %sï¼\x8cæ\x8c\x89 Ctrl+V ç²\x98è´´"],["Pasted %s (shares the same texture)","å·²ç²\x98è´´ %sï¼\x88å\x85±ç\x94¨å\x90\x8cä¸\x80çº¹ç\x90\x86ï¼\x89"],["Pasted %s with its texture","å·²ç²\x98è´´ %s å\x8f\x8aå\x85¶çº¹ç\x90\x86"],["Name: %s","å\x90\x8dç§°ï¼\x9a%s"],["Join %s into:","å°\x86 %s å\x90\x88å¹¶å\x88°ï¼\x9a"],["Joined %s into %s","å·²å°\x86 %s å\x90\x88å¹¶å\x88° %s"],["Deleted %s","å·²å\x88\xa0é\x99¤ %s"],["Unwrap %s again?","é\x87\x8dæ\x96°å±\x95å¼\x80 %sï¼\x9f"],["Unwrap the whole model again?","é\x87\x8dæ\x96°å±\x95å¼\x80æ\x95´ä¸ªæ¨¡å\x9e\x8bï¼\x9f"],["Unwrapped (%d px/unit)","å·²å±\x95å¼\x80ï¼\x88%d å\x83\x8fç´\xa0/å\x8d\x95ä½\x8dï¼\x89"],["UV Layout","UV å¸\x83å±\x80"],["Exported: %s","å·²å¯¼å\x87ºï¼\x9a%s"],[", unwrapped (%d px/unit)","ï¼\x8cå·²å±\x95å¼\x80ï¼\x88%d å\x83\x8fç´\xa0/å\x8d\x95ä½\x8dï¼\x89"],[", no room for UVs, make the sprite bigger","ï¼\x8cUV ç©ºé\x97´ä¸\x8dè¶³ï¼\x8cè¯·æ\x94¾å¤§ç²¾ç\x81µ"],["Imported: %d objects, %d faces%s","å·²å¯¼å\x85¥ï¼\x9a%d ä¸ªç\x89©ä½\x93ï¼\x8c%d ä¸ªé\x9d¢%s"],["%d px/unit","%d å\x83\x8fç´\xa0/å\x8d\x95ä½\x8d"],["New shapes unwrap at %d px/unit","æ\x96°å½¢ç\x8a¶æ\x8c\x89 %d å\x83\x8fç´\xa0/å\x8d\x95ä½\x8då±\x95å¼\x80"],["Pixel Size %d","å\x83\x8fç´\xa0å¤§å°\x8f %d"],["Cylinder (%d sides)","å\x9c\x86æ\x9f±ï¼\x88%d è¾¹ï¼\x89"],["Error: %s","é\x94\x99è¯¯ï¼\x9a%s"],["View: %s","è§\x86å\x9b¾ï¼\x9a%s"],["View: diagonal","è§\x86å\x9b¾ï¼\x9aæ\x96\x9cè§\x92"],["Switched to %s","å·²å\x88\x87æ\x8d¢å\x88° %s"],["(new)","ï¼\x88æ\x96°å»ºï¼\x89"],["3D: move","3Dï¼\x9aç§»å\x8a¨"],["3D: scale","3Dï¼\x9aç¼©æ\x94¾"],["3D: rotate","3Dï¼\x9aæ\x97\x8bè½¬"],["3D: edit","3Dï¼\x9aç¼\x96è¾\x91"],["3D: fill face","3Dï¼\x9aå¡«å\x85\x85é\x9d¢"],["3D: add shape","3Dï¼\x9aæ·»å\x8a\xa0å½¢ç\x8a¶"],["3D: loop cut","3Dï¼\x9aç\x8e¯å\x88\x87"],["3D: delete faces","3Dï¼\x9aå\x88\xa0é\x99¤é\x9d¢"],["3D: duplicate","3Dï¼\x9aå¤\x8då\x88¶å\x89¯æ\x9c¬"],["3D: paste","3Dï¼\x9aç²\x98è´´"],["3D: rename","3Dï¼\x9aé\x87\x8då\x91½å\x90\x8d"],["3D: join","3Dï¼\x9aå\x90\x88å¹¶"],["3D: delete object","3Dï¼\x9aå\x88\xa0é\x99¤ç\x89©ä½\x93"],["3D: unwrap","3Dï¼\x9aå±\x95å¼\x80 UV"],["3D: UV layout","3Dï¼\x9aUV å¸\x83å±\x80"],["3D: import OBJ","3Dï¼\x9aå¯¼å\x85¥ OBJ"],["3D: move faces","3Dï¼\x9aç§»å\x8a¨é\x9d¢"],["Open this model's sprite tab to paint on it.","è¯·æ\x89\x93å¼\x80æ\xad¤æ¨¡å\x9e\x8bç\x9a\x84ç²¾ç\x81µæ\xa0\x87ç\xad¾é¡µå\x86\x8dç»\x98å\x88¶ã\x80\x82"],["No room left on the texture for this shape.","çº¹ç\x90\x86ä¸\x8aæ²¡æ\x9c\x89ç©ºé\x97´æ\x94¾ç½®æ\xad¤å½¢ç\x8a¶ã\x80\x82"],["Make the sprite bigger (Sprite > Canvas Size) or lower px/unit.","è¯·æ\x94¾å¤§ç²¾ç\x81µï¼\x88Sprite > Canvas Sizeï¼\x89æ\x88\x96é\x99\x8dä½\x8eå\x83\x8fç´\xa0/å\x8d\x95ä½\x8dã\x80\x82"],["Extruded, but no texture space for the sides so edge pixels were stretched","å·²æ\x8c¤å\x87ºï¼\x8cä½\x86ä¾§é\x9d¢æ²¡æ\x9c\x89çº¹ç\x90\x86ç©ºé\x97´ï¼\x8cè¾¹ç¼\x98å\x83\x8fç´\xa0è¢«æ\x8b\x89ä¼¸"],["Nothing copied yet, select an object and press Ctrl+C","å°\x9aæ\x9cªå¤\x8då\x88¶ï¼\x8cè¯·é\x80\x89æ\x8b©ç\x89©ä½\x93å¹¶æ\x8c\x89 Ctrl+C"],["No texture space, make the sprite bigger or lower px/unit","çº¹ç\x90\x86ç©ºé\x97´ä¸\x8dè¶³ï¼\x8cè¯·æ\x94¾å¤§ç²¾ç\x81µæ\x88\x96é\x99\x8dä½\x8eå\x83\x8fç´\xa0/å\x8d\x95ä½\x8d"],["Rename Object","é\x87\x8då\x91½å\x90\x8dç\x89©ä½\x93"],["Select the object to join first","è¯·å\x85\x88é\x80\x89æ\x8b©è¦\x81å\x90\x88å¹¶ç\x9a\x84ç\x89©ä½\x93"],["No other object to join with","æ²¡æ\x9c\x89å\x85¶ä»\x96å\x8f¯å\x90\x88å¹¶ç\x9a\x84ç\x89©ä½\x93"],["Paint on the texture may end up in different places.","çº¹ç\x90\x86ä¸\x8aç\x9a\x84ç»\x98å\x88¶å\x86\x85å®¹å\x8f¯è\x83½ä¼\x9aé\x94\x99ä½\x8dã\x80\x82"],["No texture space. Make the sprite bigger or lower px/unit.","çº¹ç\x90\x86ç©ºé\x97´ä¸\x8dè¶³ã\x80\x82è¯·æ\x94¾å¤§ç²¾ç\x81µæ\x88\x96é\x99\x8dä½\x8eå\x83\x8fç´\xa0/å\x8d\x95ä½\x8dã\x80\x82"],["UV layout layer added (hide it before painting)","å·²æ·»å\x8a\xa0 UV å¸\x83å±\x80å\x9b¾å±\x82ï¼\x88ç»\x98å\x88¶å\x89\x8dè¯·é\x9a\x90è\x97\x8fï¼\x89"],["Export OBJ","å¯¼å\x87º OBJ"],["File:","æ\x96\x87ä»¶ï¼\x9a"],["The .mtl and texture .png are saved next to it.",".mtl å\x92\x8cçº¹ç\x90\x86 .png ä¼\x9aä¿\x9då\xad\x98å\x9c¨å\x90\x8cä¸\x80ä½\x8dç½®ã\x80\x82"],["Import OBJ","å¯¼å\x85¥ OBJ"],["Use UVs from the file (unwraps if there are none)","ä½¿ç\x94¨æ\x96\x87ä»¶ä¸\xadç\x9a\x84 UVï¼\x88æ²¡æ\x9c\x89å\x88\x99è\x87ªå\x8a¨å±\x95å¼\x80ï¼\x89"],["Fit to ~1.5 units and place on the floor","ç¼©æ\x94¾å\x88°çº¦ 1.5 å\x8d\x95ä½\x8då¹¶æ\x94¾å\x9c¨å\x9c°é\x9d¢ä¸\x8a"],["Import Wavefront (.obj)...","å¯¼å\x85¥ Wavefront (.obj)..."],["Export Wavefront (.obj)...","å¯¼å\x87º Wavefront (.obj)..."],["Fly Around","è\x87ªç\x94±ç§»å\x8a¨"],["UV Editor","UV ç¼\x96è¾\x91"],["Turn 90Â°","æ\x97\x8bè½¬ 90Â°"],["Flip Y","ç¿»è½¬ Y"],["x 1/2","x 1/2"],["x 2","x 2"],["Move Paint","ç§»å\x8a¨ç»\x98å\x88¶"],["3D: move uv","3Dï¼\x9aç§»å\x8a¨ UV"],["Click a face in the texture first","è¯·å\x85\x88å\x9c¨çº¹ç\x90\x86ä¸\xadç\x82¹å\x87»ä¸\x80ä¸ªé\x9d¢"],["It does not fit in the texture","çº¹ç\x90\x86ç©ºé\x97´ä¸\x8dè¶³"],["Export Turning GIF","å¯¼å\x87ºæ\x97\x8bè½¬ GIF"],["Export Turning GIF...","å¯¼å\x87ºæ\x97\x8bè½¬ GIF..."],["Play the animation: %s","æ\x92\xadæ\x94¾å\x8a¨ç\x94»ï¼\x9a%s"],["Reference Image","å\x8f\x82è\x80\x83å\x9b¾"],["Reference Image...","å\x8f\x82è\x80\x83å\x9b¾..."],["Add Picture...","æ·»å\x8a\xa0å\x9b¾ç\x89\x87..."],["3D: reference","3Dï¼\x9aå\x8f\x82è\x80\x83å\x9b¾"],["Two fingers turn, Shift moves, Ctrl or pinch zooms","å\x8f\x8cæ\x8c\x87æ\x97\x8bè½¬ï¼\x8cShift ç§»å\x8a¨ï¼\x8cCtrl ç¼©æ\x94¾"],["Fly: WASD moves, Q / E down and up, wheel speed, click or Esc stops","WASD ç§»å\x8a¨ï¼\x8cQ / E ä¸\x8bå\x92\x8cä¸\x8aï¼\x8cæ»\x9aè½®é\x80\x9fåº¦ï¼\x8cç\x82¹å\x87»æ\x88\x96 Esc å\x81\x9cæ\xad¢"],["Speed %.1f","é\x80\x9fåº¦ %.1f"],["IK on: move a hand or foot, the parts above it bend","IK å¼\x80ï¼\x9aç§»å\x8a¨æ\x89\x8bæ\x88\x96è\x84\x9aï¼\x8cä¸\x8aé\x9d¢ç\x9a\x84ç\x89©ä½\x93ä¼\x9aæ\x97\x8bè½¬"],["IK off","IK å\x85³"],["Export GLB","å¯¼å\x87º GLB"],["Model, texture and animations in one file.","æ¨¡å\x9e\x8bï¼\x8cçº¹ç\x90\x86å\x92\x8cå\x8a¨ç\x94»ä¿\x9då\xad\x98å\x9c¨ä¸\x80ä¸ªæ\x96\x87ä»¶ä¸\xadã\x80\x82"],["Paint keys are not included.","ç»\x98å\x88¶å\x85³é\x94®å¸§ä¸\x8dä¼\x9aå¯¼å\x87ºã\x80\x82"],["Export glTF (.glb)...","å¯¼å\x87º glTF (.glb)..."],["Nothing to export","æ²¡æ\x9c\x89å\x8f¯å¯¼å\x87ºç\x9a\x84ç\x89©ä½\x93"],["Extrude Faces","æ\x8c¤å\x87ºé\x9d¢"],["Rename...","é\x87\x8då\x91½å\x90\x8d..."],["Join...","å\x90\x88å¹¶..."],["Rotate 90Â° on Y","ç»\x95 Y è½´æ\x97\x8bè½¬ 90Â°"],["Delete Object","å\x88\xa0é\x99¤ç\x89©ä½\x93"],["UV Layout Layer","UV å¸\x83å±\x80å\x9b¾å±\x82"],["Frame All","æ\x98¾ç¤ºå\x85¨é\x83¨"],["Reset View","é\x87\x8dç½®è§\x86å\x9b¾"],["Alpha Clip","é\x80\x8fæ\x98\x8eè£\x81å\x89ª"],["Edit Mode","ç¼\x96è¾\x91æ¨¡å¼\x8f"],["Object Mode","ç\x89©ä½\x93æ¨¡å¼\x8f"],["Mirror X","X é\x95\x9cå\x83\x8f"],["Add a shape from the Add menu","ä»\x8eâ\x80\x9cæ·»å\x8a\xa0â\x80\x9dè\x8f\x9cå\x8d\x95æ·»å\x8a\xa0å½¢ç\x8a¶"],["Right drag: orbit Â· Wheel: zoom","å\x8f³é\x94®æ\x8b\x96å\x8a¨ï¼\x9aæ\x97\x8bè½¬è§\x86è§\x92 Â· æ»\x9aè½®ï¼\x9aç¼©æ\x94¾"],["The model's sprite was closed. Switch to a sprite tab.","æ¨¡å\x9e\x8bç\x9a\x84ç²¾ç\x81µå·²å\x85³é\x97\xadã\x80\x82è¯·å\x88\x87æ\x8d¢å\x88°ä¸\x80ä¸ªç²¾ç\x81µæ\xa0\x87ç\xad¾é¡µã\x80\x82"],[" (unwrapped for the new size)","ï¼\x88å·²æ\x8c\x89æ\x96°å°ºå¯¸å±\x95å¼\x80ï¼\x89"],["Open or create a sprite first, it will be the texture.","è¯·å\x85\x88æ\x89\x93å¼\x80æ\x88\x96æ\x96°å»ºä¸\x80ä¸ªç²¾ç\x81µï¼\x8cå®\x83å°\x86ä½\x9cä¸ºçº¹ç\x90\x86ã\x80\x82"],["A new 128x128 sprite works well.","æ\x96°å»º 128x128 ç\x9a\x84ç²¾ç\x81µå°±å¾\x88å\x90\x88é\x80\x82ã\x80\x82"],["Rotate %s: %dÂ°","æ\x97\x8bè½¬ %sï¼\x9a%dÂ°"],["Move %s: %+.3f","ç§»å\x8a¨ %sï¼\x9a%+.3f"],["Scale %s: %.3f","ç¼©æ\x94¾ %sï¼\x9a%.3f"],["Could not write %s","æ\x97\xa0æ³\x95å\x86\x99å\x85¥ %s"],["Could not open %s","æ\x97\xa0æ³\x95æ\x89\x93å¼\x80 %s"],["No faces found in the file","æ\x96\x87ä»¶ä¸\xadæ²¡æ\x9c\x89æ\x89¾å\x88°é\x9d¢"],["Object / Edit Mode","ç\x89©ä½\x93 / ç¼\x96è¾\x91æ¨¡å¼\x8f"],["Loop Cut","ç\x8e¯å\x88\x87"],["Perspective / Ortho","é\x80\x8fè§\x86 / æ\xad£äº¤"],["Front View","å\x89\x8dè§\x86å\x9b¾"],["Back View","å\x90\x8eè§\x86å\x9b¾"],["Right View","å\x8f³è§\x86å\x9b¾"],["Left View","å·¦è§\x86å\x9b¾"],["Top View","é¡¶è§\x86å\x9b¾"],["Bottom View","åº\x95è§\x86å\x9b¾"],["Pick a face first: Tab for Edit Mode, then click one (Shift to select more).","è¯·å\x85\x88é\x80\x89æ\x8b©ä¸\x80ä¸ªé\x9d¢ï¼\x9aæ\x8c\x89 Tab è¿\x9bå\x85¥ç¼\x96è¾\x91æ¨¡å¼\x8få\x90\x8eç\x82¹å\x87»ï¼\x88æ\x8c\x89ä½\x8f Shift å\x8f¯å¤\x9aé\x80\x89ï¼\x89ã\x80\x82"],["Click an object first","è¯·å\x85\x88ç\x82¹å\x87»ä¸\x80ä¸ªç\x89©ä½\x93"],["Keyboard Shortcuts...","é\x94®ç\x9b\x98å¿«æ\x8d·é\x94®..."],["X/Y/Z: axis, type a number, click: confirm, Esc: cancel","X/Y/Zï¼\x9aè½´ï¼\x8cå\x8f¯è¾\x93å\x85¥æ\x95°å\xad\x97ï¼\x8cç\x82¹å\x87»ï¼\x9aç¡®è®¤ï¼\x8cEscï¼\x9aå\x8f\x96æ¶\x88"],["Click an object to select it Â· Right click: menu Â· Right drag: orbit","ç\x82¹å\x87»ç\x89©ä½\x93è¿\x9bè¡\x8cé\x80\x89æ\x8b© Â· å\x8f³é\x94®ï¼\x9aè\x8f\x9cå\x8d\x95 Â· å\x8f³é\x94®æ\x8b\x96å\x8a¨ï¼\x9aæ\x97\x8bè½¬è§\x86è§\x92"],["%s | Verts %d Faces %d | %s move, %s rotate, %s scale, %s %s","%s | é¡¶ç\x82¹ %d é\x9d¢ %d | %s ç§»å\x8a¨ï¼\x8c%s æ\x97\x8bè½¬ï¼\x8c%s ç¼©æ\x94¾ï¼\x8c%s %s"],["Click a shortcut, then press the new key","ç\x82¹å\x87»ä¸\x80ä¸ªå¿«æ\x8d·é\x94®ï¼\x8cç\x84¶å\x90\x8eæ\x8c\x89ä¸\x8bæ\x96°æ\x8c\x89é\x94®"],["Reset all","å\x85¨é\x83¨é\x87\x8dç½®"],["Press a key, Backspace: no shortcut, Esc: cancel","æ\x8c\x89ä¸\x8bæ\x8c\x89é\x94®ï¼\x8cé\x80\x80æ\xa0¼ï¼\x9aæ\x97\xa0å¿«æ\x8d·é\x94®ï¼\x8cEscï¼\x9aå\x8f\x96æ¶\x88"],["%s was used by %s, that one has no key now","%s å\x8e\x9fç\x94¨äº\x8e %sï¼\x8cå\x90\x8eè\x80\x85ç\x8e°å\x9c¨æ²¡æ\x9c\x89æ\x8c\x89é\x94®"],["Select Box","æ¡\x86é\x80\x89"],["3D Cursor","3D æ¸¸æ\xa0\x87"],["Vertex Select","é\x80\x89æ\x8b©é¡¶ç\x82¹"],["Edge Select","é\x80\x89æ\x8b©è¾¹"],["Face Select","é\x80\x89æ\x8b©é\x9d¢"],["Select All","å\x85¨é\x80\x89"],["Select None","å\x8f\x96æ¶\x88é\x80\x89æ\x8b©"],["Invert Selection","å\x8f\x8dé\x80\x89"],["Select Linked","é\x80\x89æ\x8b©ç\x9b¸è¿\x9eå\x85\x83ç´\xa0"],["Inset Faces","å\x86\x85æ\x8f\x92é\x9d¢"],["Bevel Edges","è¾¹å\x80\x92è§\x92"],["Merge at Center","å\x90\x88å¹¶å\x88°ä¸\xadå¿\x83"],["Merge by Distance","æ\x8c\x89è·\x9dç¦»å\x90\x88å¹¶"],["Show Hidden","æ\x98¾ç¤ºé\x9a\x90è\x97\x8fé¡¹"],["Bridge Faces","æ¡¥æ\x8e¥é\x9d¢"],["Flip Normals","ç¿»è½¬æ³\x95çº¿"],["Flip X","X ç¿»è½¬"],["Symmetrize X","X å¯¹ç§°å\x8c\x96"],["Cursor to Selected","æ¸¸æ\xa0\x87å\x88°æ\x89\x80é\x80\x89"],["Selected to Cursor","æ\x89\x80é\x80\x89å\x88°æ¸¸æ\xa0\x87"],["Reset Cursor","é\x87\x8dç½®æ¸¸æ\xa0\x87"],["Pivot: Center","è½´å¿\x83ï¼\x9aä¸\xadå¿\x83"],["Pivot: 3D Cursor","è½´å¿\x83ï¼\x9a3D æ¸¸æ\xa0\x87"],["Pivot Point","è½´å¿\x83ç\x82¹"],["Nothing selected","æ\x9cªé\x80\x89æ\x8b©ä»»ä½\x95å\x86\x85å®¹"],["Select something in Edit Mode first","è¯·å\x85\x88å\x9c¨ç¼\x96è¾\x91æ¨¡å¼\x8fä¸\xadé\x80\x89æ\x8b©"],["Select at least two points","è¯·è\x87³å°\x91é\x80\x89æ\x8b©ä¸¤ä¸ªç\x82¹"],["%d points merged","å·²å\x90\x88å¹¶ %d ä¸ªç\x82¹"],["No points close enough to merge","æ²¡æ\x9c\x89è¶³å¤\x9fæ\x8e¥è¿\x91ç\x9a\x84ç\x82¹å\x8f¯å\x90\x88å¹¶"],["Select at least three points or an open edge","è¯·è\x87³å°\x91é\x80\x89æ\x8b©ä¸\x89ä¸ªç\x82¹æ\x88\x96ä¸\x80æ\x9d¡å¼\x80æ\x94¾è¾¹"],["%d faces added","å·²æ·»å\x8a\xa0 %d ä¸ªé\x9d¢"],["Select two faces with the same number of corners","è¯·é\x80\x89æ\x8b©ä¸¤ä¸ªè§\x92æ\x95°ç\x9b¸å\x90\x8cç\x9a\x84é\x9d¢"],["Can't separate the whole object","ä¸\x8dè\x83½å\x88\x86ç¦»æ\x95´ä¸ªç\x89©ä½\x93"],["Copied the +X side to -X","å·²å°\x86 +X ä¾§å¤\x8då\x88¶å\x88° -X"],["Nothing on the +X side (right of the blue line)","+X ä¾§ï¼\x88è\x93\x9dçº¿å\x8f³ä¾§ï¼\x89æ²¡æ\x9c\x89å\x86\x85å®¹"],["Can't inset the whole object","ä¸\x8dè\x83½å\x86\x85æ\x8f\x92æ\x95´ä¸ªç\x89©ä½\x93"],["Select one or more edges to bevel","è¯·é\x80\x89æ\x8b©ä¸\x80æ\x9d¡æ\x88\x96å¤\x9aæ\x9d¡è¦\x81å\x80\x92è§\x92ç\x9a\x84è¾¹"],["%d hidden, %s shows them again","å·²é\x9a\x90è\x97\x8f %d ä¸ªï¼\x8cæ\x8c\x89 %s é\x87\x8dæ\x96°æ\x98¾ç¤º"],["%d selected","å·²é\x80\x89æ\x8b© %d ä¸ª"],["%d objects","%d ä¸ªç\x89©ä½\x93"],["Move the mouse or type a number, click: confirm, Esc: cancel","ç§»å\x8a¨é¼\xa0æ\xa0\x87æ\x88\x96è¾\x93å\x85¥æ\x95°å\xad\x97ï¼\x8cç\x82¹å\x87»ï¼\x9aç¡®è®¤ï¼\x8cEscï¼\x9aå\x8f\x96æ¶\x88"],["%d cuts (wheel), click a face to cut, Esc: cancel","%d æ¬¡å\x88\x87å\x89²ï¼\x88æ»\x9aè½®ï¼\x89ï¼\x8cç\x82¹å\x87»é\x9d¢è¿\x9bè¡\x8cå\x88\x87å\x89²ï¼\x8cEscï¼\x9aå\x8f\x96æ¶\x88"],["3D: merge","3Dï¼\x9aå\x90\x88å¹¶ç\x82¹"],["3D: fill","3Dï¼\x9aå¡«å\x85\x85"],["3D: bridge","3Dï¼\x9aæ¡¥æ\x8e¥"],["3D: subdivide","3Dï¼\x9aç»\x86å\x88\x86"],["3D: flip normals","3Dï¼\x9aç¿»è½¬æ³\x95çº¿"],["3D: separate","3Dï¼\x9aå\x88\x86ç¦»"],["3D: symmetrize","3Dï¼\x9aå¯¹ç§°å\x8c\x96"],["3D: inset","3Dï¼\x9aå\x86\x85æ\x8f\x92"],["3D: bevel","3Dï¼\x9aå\x80\x92è§\x92"],["3D: hide","3Dï¼\x9aé\x9a\x90è\x97\x8f"],["3D: show","3Dï¼\x9aæ\x98¾ç¤º"],["3D: flip","3Dï¼\x9aç¿»è½¬"],["Color Panel","é¢\x9cè\x89²é\x9d¢æ\x9d¿"],["Paint Bucket","æ²¹æ¼\x86æ¡¶"],["Swap Colors","äº¤æ\x8d¢é¢\x9cè\x89²"],["Next File","ä¸\x8bä¸\x80ä¸ªæ\x96\x87ä»¶"],["Previous File","ä¸\x8aä¸\x80ä¸ªæ\x96\x87ä»¶"],["Open Files","æ\x89\x93å¼\x80ç\x9a\x84æ\x96\x87ä»¶"],["More Files (%d/%d)","æ\x9b´å¤\x9aæ\x96\x87ä»¶ï¼\x88%d/%dï¼\x89"],["3D: paint key","3Dï¼\x9aç»\x98å\x88¶å\x85³é\x94®å¸§"],["Paint key at frame %d","å·²å\x9c¨ç¬¬ %d å¸§æ·»å\x8a\xa0ç»\x98å\x88¶å\x85³é\x94®å¸§"],["Insert Key","æ\x8f\x92å\x85¥å\x85³é\x94®å¸§"],["Previous Frame","ä¸\x8aä¸\x80å¸§"],["Next Frame","ä¸\x8bä¸\x80å¸§"],["Previous Key","ä¸\x8aä¸\x80ä¸ªå\x85³é\x94®å¸§"],["Next Key","ä¸\x8bä¸\x80ä¸ªå\x85³é\x94®å¸§"],["Paste Pose Flipped","é\x95\x9cå\x83\x8fç²\x98è´´å§¿æ\x80\x81"],["Reset Pose","é\x87\x8dç½®å§¿æ\x80\x81"],["Set Parent","è®¾ç½®ç\x88¶çº§"],["Clear Parent","æ¸\x85é\x99¤ç\x88¶çº§"],["Pose Mode","å§¿æ\x80\x81æ¨¡å¼\x8f"],["Export Animation (.json)...","å¯¼å\x87ºå\x8a¨ç\x94» (.json)..."],["Export Animation","å¯¼å\x87ºå\x8a¨ç\x94»"],["Two parts are called %s, rename one first","æ\x9c\x89ä¸¤ä¸ªé\x83¨ä»¶é\x83½å\x8f« %sï¼\x8cè¯·å\x85\x88é\x87\x8då\x91½å\x90\x8då\x85¶ä¸\xadä¸\x80ä¸ª"],["All animations go in one file. Export the model itself as .obj.","æ\x89\x80æ\x9c\x89å\x8a¨ç\x94»ä¿\x9då\xad\x98å\x9c¨ä¸\x80ä¸ªæ\x96\x87ä»¶ä¸\xadã\x80\x82æ¨¡å\x9e\x8bæ\x9c¬èº«è¯·å¯¼å\x87ºä¸º .objã\x80\x82"],["%s | %s move, %s rotate, %s scale: makes a key | %s play | %s copy the pose","%s | %s ç§»å\x8a¨ï¼\x8c%s æ\x97\x8bè½¬ï¼\x8c%s ç¼©æ\x94¾ï¼\x9aå\x88\x9bå»ºå\x85³é\x94®å¸§ | %s æ\x92\xadæ\x94¾ | %s å¤\x8då\x88¶å§¿æ\x80\x81"],["Open the timeline first (%s)","è¯·å\x85\x88æ\x89\x93å¼\x80æ\x97¶é\x97´è½´ï¼\x88%sï¼\x89"],["Not saved yet, press %s to key this pose","å°\x9aæ\x9cªä¿\x9då\xad\x98ï¼\x8cæ\x8c\x89 %s ä¸ºæ\xad¤å§¿æ\x80\x81æ·»å\x8a\xa0å\x85³é\x94®å¸§"],["%d keys at frame %d","%d ä¸ªå\x85³é\x94®å¸§ï¼\x8cä½\x8däº\x8eç¬¬ %d å¸§"],["%d keys deleted","å·²å\x88\xa0é\x99¤ %d ä¸ªå\x85³é\x94®å¸§"],["No key here","è¿\x99é\x87\x8cæ²¡æ\x9c\x89å\x85³é\x94®å¸§"],["%d keys copied","å·²å¤\x8då\x88¶ %d ä¸ªå\x85³é\x94®å¸§"],["Pose of %d parts copied","å·²å¤\x8då\x88¶ %d ä¸ªé\x83¨ä»¶ç\x9a\x84å§¿æ\x80\x81"],["Nothing to paste, copy a pose first","æ²¡æ\x9c\x89å\x8f¯ç²\x98è´´ç\x9a\x84å\x86\x85å®¹ï¼\x8cè¯·å\x85\x88å¤\x8då\x88¶å§¿æ\x80\x81"],["Select the parts, then Shift click the parent last","å\x85\x88é\x80\x89æ\x8b©é\x83¨ä»¶ï¼\x8cæ\x9c\x80å\x90\x8eæ\x8c\x89ä½\x8f Shift ç\x82¹å\x87»ç\x88¶çº§"],["%s is already under %s","%s å·²ç»\x8få\x9c¨ %s ä¹\x8bä¸\x8b"],["%d parts now follow %s","%d ä¸ªé\x83¨ä»¶ç\x8e°å\x9c¨è·\x9fé\x9a\x8f %s"],["This part now turns around the orange dot","æ\xad¤é\x83¨ä»¶ç\x8e°å\x9c¨ç»\x95æ©\x99è\x89²ç\x82¹æ\x97\x8bè½¬"],["Name:","å\x90\x8dç§°ï¼\x9a"],["Frames:","å¸§æ\x95°ï¼\x9a"],["FPS:","FPSï¼\x9a"],["New Animation","æ\x96°å»ºå\x8a¨ç\x94»"],["New Animation...","æ\x96°å»ºå\x8a¨ç\x94»..."],["Duplicate Animation...","å¤\x8då\x88¶å\x8a¨ç\x94»..."],["Animation Settings...","å\x8a¨ç\x94»è®¾ç½®..."],["Animation Settings","å\x8a¨ç\x94»è®¾ç½®"],["Delete Animation","å\x88\xa0é\x99¤å\x8a¨ç\x94»"],["Delete Keys","å\x88\xa0é\x99¤å\x85³é\x94®å¸§"],["Select All Keys","é\x80\x89æ\x8b©æ\x89\x80æ\x9c\x89å\x85³é\x94®å¸§"],["Onion Skin","æ´\x8bè\x91±ç\x9a®"],["Auto Key","è\x87ªå\x8a¨å\x85³é\x94®å¸§"],["Copy Pose","å¤\x8då\x88¶å§¿æ\x80\x81"],["Paste Pose","ç²\x98è´´å§¿æ\x80\x81"],["Origin to 3D Cursor","å\x8e\x9fç\x82¹å\x88° 3D æ¸¸æ\xa0\x87"],["Origin to Selected","å\x8e\x9fç\x82¹å\x88°æ\x89\x80é\x80\x89"],["Origin to Center","å\x8e\x9fç\x82¹å\x88°ä¸\xadå¿\x83"],["3D: insert key","3Dï¼\x9aæ\x8f\x92å\x85¥å\x85³é\x94®å¸§"],["3D: delete keys","3Dï¼\x9aå\x88\xa0é\x99¤å\x85³é\x94®å¸§"],["3D: key type","3Dï¼\x9aå\x85³é\x94®å¸§ç±»å\x9e\x8b"],["3D: paste pose","3Dï¼\x9aç²\x98è´´å§¿æ\x80\x81"],["3D: reset pose","3Dï¼\x9aé\x87\x8dç½®å§¿æ\x80\x81"],["3D: parent","3Dï¼\x9aè®¾ç½®ç\x88¶çº§"],["3D: clear parent","3Dï¼\x9aæ¸\x85é\x99¤ç\x88¶çº§"],["3D: origin","3Dï¼\x9aå\x8e\x9fç\x82¹"],["3D: new animation","3Dï¼\x9aæ\x96°å»ºå\x8a¨ç\x94»"],["3D: delete animation","3Dï¼\x9aå\x88\xa0é\x99¤å\x8a¨ç\x94»"],["3D: animation settings","3Dï¼\x9aå\x8a¨ç\x94»è®¾ç½®"],["3D: move keys","3Dï¼\x9aç§»å\x8a¨å\x85³é\x94®å¸§"],["3D: pose","3Dï¼\x9aå§¿æ\x80\x81"],["%d objects in %s","%d ä¸ªç\x89©ä½\x93å\x9c¨ %s"],["%s is locked","%s å·²é\x94\x81å®\x9a"],[", bones are not supported, it stands still","ï¼\x8cä¸\x8dæ\x94¯æ\x8c\x81éª¨éª¼ï¼\x8cæ¨¡å\x9e\x8bä¿\x9dæ\x8c\x81é\x9d\x99æ\xad¢"],["3D: extrude","3Dï¼\x9aæ\x8c¤å\x87º"],["3D: group","3Dï¼\x9aå\x88\x86ç»\x84"],["3D: import GLB","3Dï¼\x9aå¯¼å\x85¥ GLB"],["3D: lock","3Dï¼\x9aé\x94\x81å®\x9a"],["3D: mirror","3Dï¼\x9aé\x95\x9cå\x83\x8f"],["Apply Mirror","åº\x94ç\x94¨é\x95\x9cå\x83\x8f"],["Biggest texture:","æ\x9c\x80å¤§çº¹ç\x90\x86ï¼\x9a"],["Both halves are real now","ä¸¤å\x8d\x8aç\x8e°å\x9c¨é\x83½æ\x98¯ç\x9c\x9få®\x9eç\x9a\x84äº\x86"],["Bring the textures and colors too","å\x90\x8cæ\x97¶å¯¼å\x85¥çº¹ç\x90\x86å\x92\x8cé¢\x9cè\x89²"],["Could not read %s","æ\x97\xa0æ³\x95è¯»å\x8f\x96 %s"],["Example Model: %s","ç¤ºä¾\x8bæ¨¡å\x9e\x8bï¼\x9a%s"],["Import GLB","å¯¼å\x85¥ GLB"],["Import glTF (.glb)...","å¯¼å\x85¥ glTF (.glb)..."],["Mirror Modifier","é\x95\x9cå\x83\x8fä¿®æ\x94¹å\x99¨"],["Mirror off","é\x95\x9cå\x83\x8få·²å\x85³é\x97\xad"],["Model one half, the other side of the blue line makes itself","å\x8fªå\x81\x9aä¸\x80å\x8d\x8aï¼\x8cè\x93\x9dçº¿å\x8f¦ä¸\x80ä¾§ä¼\x9aè\x87ªå\x8a¨ç\x94\x9fæ\x88\x90"],["Object List","ç\x89©ä½\x93å\x88\x97è¡¨"],["Press %s to play, the animations are in the timeline","æ\x8c\x89 %s æ\x92\xadæ\x94¾ï¼\x8cå\x8a¨ç\x94»å\x9c¨æ\x97¶é\x97´è½´é\x87\x8c"],["Rename Group","é\x87\x8då\x91½å\x90\x8då\x88\x86ç»\x84"],["The data is in other files, export it as one .glb","æ\x95°æ\x8d®å\x9c¨å\x85¶ä»\x96æ\x96\x87ä»¶é\x87\x8cï¼\x8cè¯·å¯¼å\x87ºä¸ºå\x8d\x95ä¸ª .glb"],["This file is compressed (%s), export it without compression","æ\xad¤æ\x96\x87ä»¶å·²å\x8e\x8bç¼© (%s)ï¼\x8cè¯·ä¸\x8då\x8e\x8bç¼©å¯¼å\x87º"],["This is not a .glb file","è¿\x99ä¸\x8dæ\x98¯ .glb æ\x96\x87ä»¶"],["This model has %d triangles, it has to be under %d","æ\xad¤æ¨¡å\x9e\x8bæ\x9c\x89 %d ä¸ªä¸\x89è§\x92å½¢ï¼\x8cå¿\x85é¡»å°\x91äº\x8e %d"],["This object has no mirror","æ\xad¤ç\x89©ä½\x93æ²¡æ\x9c\x89é\x95\x9cå\x83\x8f"],["Unlock All","å\x85¨é\x83¨è§£é\x94\x81"]]);
let IT=$tab(new T(),[["Edit","Modifica"],["Object","Oggetto"],["Paint","Dipingi"],["Move","Sposta"],["Scale","Scala"],["Rotate","Ruota"],["Cancel","Annulla"],["OK","OK"],["Join","Unisci"],["Unwrap","Crea UV"],["Export","Esporta"],["Import","Importa"],["off","no"],["Cube","Cubo"],["Plane","Piano"],["Seconds","Secondi"],["Background","Sfondo"],["Show","Mostra"],["Opacity","OpacitÃ\xa0"],["Touchpad","Touchpad"],["IK","IK"],["Copy","Copia"],["Paste","Incolla"],["Duplicate","Duplica"],["Perspective","Prospettiva"],["Orthographic","Ortografica"],["Lighting","Illuminazione"],["Add","Aggiungi"],["File","File"],["Ortho","Orto"],["View","Vista"],["Cylinder","Cilindro"],["FRONT","FRONTE"],["BACK","RETRO"],["RIGHT","DX"],["LEFT","SX"],["TOP","SOPRA"],["BOTTOM","SOTTO"],["Delete","Elimina"],["Rename","Rinomina"],["Fullscreen","Schermo intero"],["Close","Chiudi"],["Inset","Inserimento"],["Bevel","Smusso"],["Fill","Riempi"],["Separate","Separa"],["Hide","Nascondi"],["Subdivide","Suddividi"],["Mesh","Mesh"],["Select","Seleziona"],["Cone","Cono"],["Sphere","Sfera"],["Torus","Toro"],["Timeline","Timeline"],["Pencil","Matita"],["Eraser","Gomma"],["Eyedropper","Contagocce"],["Size","Misura"],["Play","Riproduci"],["Pose","Posa"],["Animation","Animazione"],["Anim","Anim"],["Loop","Ciclo"],["Smooth","Morbido"],["Linear","Lineare"],["Hold","Fisso"],["Animations","Animazioni"],["Extrude","Estrudi"],["Group","Gruppo"],["Lock","Blocca"],["Objects","Oggetti"],["Spline","Spline"],["Ungroup","Separa dal gruppo"],["Fill failed: %s","Riempimento non riuscito: %s"],["Paint failed: %s","Pittura non riuscita: %s"],["Added %s (low on space, unwrapped at %d px/unit)","Aggiunto %s (poco spazio, UV a %d px/unitÃ\xa0)"],["Added %s","Aggiunto %s"],["%d faces cut","%d facce tagliate"],["Copied %s, Ctrl+V to paste","Copiato %s, Ctrl+V per incollare"],["Pasted %s (shares the same texture)","Incollato %s (usa la stessa texture)"],["Pasted %s with its texture","Incollato %s con la sua texture"],["Name: %s","Nome: %s"],["Join %s into:","Unisci %s a:"],["Joined %s into %s","%s unito a %s"],["Deleted %s","Eliminato %s"],["Unwrap %s again?","Rifare le UV di %s?"],["Unwrap the whole model again?","Rifare le UV di tutto il modello?"],["Unwrapped (%d px/unit)","UV rifatte (%d px/unitÃ\xa0)"],["UV Layout","Griglia UV"],["Exported: %s","Esportato: %s"],[", unwrapped (%d px/unit)",", UV create (%d px/unitÃ\xa0)"],[", no room for UVs, make the sprite bigger",", non c'Ã¨ spazio per le UV, ingrandisci lo sprite"],["Imported: %d objects, %d faces%s","Importati: %d oggetti, %d facce%s"],["%d px/unit","%d px/unitÃ\xa0"],["New shapes unwrap at %d px/unit","Le nuove forme usano %d px/unitÃ\xa0"],["Pixel Size %d","Dimensione pixel %d"],["Cylinder (%d sides)","Cilindro (%d lati)"],["Error: %s","Errore: %s"],["View: %s","Vista: %s"],["View: diagonal","Vista: diagonale"],["Switched to %s","Passato a %s"],["(new)","(nuovo)"],["3D: move","3D: sposta"],["3D: scale","3D: scala"],["3D: rotate","3D: ruota"],["3D: edit","3D: modifica"],["3D: fill face","3D: riempi faccia"],["3D: add shape","3D: aggiungi forma"],["3D: loop cut","3D: taglio ad anello"],["3D: delete faces","3D: elimina facce"],["3D: duplicate","3D: duplica"],["3D: paste","3D: incolla"],["3D: rename","3D: rinomina"],["3D: join","3D: unisci"],["3D: delete object","3D: elimina oggetto"],["3D: unwrap","3D: UV"],["3D: UV layout","3D: griglia UV"],["3D: import OBJ","3D: importa OBJ"],["3D: move faces","3D: sposta facce"],["Open this model's sprite tab to paint on it.","Apri la scheda dello sprite di questo modello per dipingerlo."],["No room left on the texture for this shape.","Non c'Ã¨ piÃ¹ spazio nella texture per questa forma."],["Make the sprite bigger (Sprite > Canvas Size) or lower px/unit.","Ingrandisci lo sprite (Sprite > Canvas Size) o abbassa px/unitÃ\xa0."],["Extruded, but no texture space for the sides so edge pixels were stretched","Estruso, ma senza spazio nella texture per i lati: i pixel del bordo sono stirati"],["Nothing copied yet, select an object and press Ctrl+C","Niente da incollare, seleziona un oggetto e premi Ctrl+C"],["No texture space, make the sprite bigger or lower px/unit","Non c'Ã¨ spazio nella texture, ingrandisci lo sprite o abbassa px/unitÃ\xa0"],["Rename Object","Rinomina oggetto"],["Select the object to join first","Seleziona prima l'oggetto da unire"],["No other object to join with","Non c'Ã¨ un altro oggetto a cui unirlo"],["Paint on the texture may end up in different places.","I colori nella texture potrebbero finire in altri punti."],["No texture space. Make the sprite bigger or lower px/unit.","Non c'Ã¨ spazio nella texture. Ingrandisci lo sprite o abbassa px/unitÃ\xa0."],["UV layout layer added (hide it before painting)","Livello con la griglia UV aggiunto (nascondilo prima di dipingere)"],["Export OBJ","Esporta OBJ"],["File:","File:"],["The .mtl and texture .png are saved next to it.","Il .mtl e la texture .png vengono salvati accanto."],["Import OBJ","Importa OBJ"],["Use UVs from the file (unwraps if there are none)","Usa le UV del file (se mancano vengono create)"],["Fit to ~1.5 units and place on the floor","Adatta a ~1,5 unitÃ\xa0 e appoggia a terra"],["Import Wavefront (.obj)...","Importa Wavefront (.obj)..."],["Export Wavefront (.obj)...","Esporta Wavefront (.obj)..."],["Fly Around","Vola"],["UV Editor","Editor UV"],["Turn 90Â°","Ruota 90Â°"],["Flip Y","Specchia Y"],["x 1/2","x 1/2"],["x 2","x 2"],["Move Paint","Sposta colori"],["3D: move uv","3D: sposta UV"],["Click a face in the texture first","Clicca prima una faccia nella texture"],["It does not fit in the texture","Non entra nella texture"],["Export Turning GIF","Esporta GIF rotante"],["Export Turning GIF...","Esporta GIF rotante..."],["Play the animation: %s","Riproduci l'animazione: %s"],["Reference Image","Immagine di riferimento"],["Reference Image...","Immagine di riferimento..."],["Add Picture...","Aggiungi immagine..."],["3D: reference","3D: riferimento"],["Two fingers turn, Shift moves, Ctrl or pinch zooms","Due dita ruotano, Shift sposta, Ctrl o pizzico per lo zoom"],["Fly: WASD moves, Q / E down and up, wheel speed, click or Esc stops","Volo: WASD per muoverti, Q / E giÃ¹ e su, rotella velocitÃ\xa0, clic o Esc per uscire"],["Speed %.1f","VelocitÃ\xa0 %.1f"],["IK on: move a hand or foot, the parts above it bend","IK attiva: sposta una mano o un piede, le parti sopra si piegano"],["IK off","IK disattivata"],["Export GLB","Esporta GLB"],["Model, texture and animations in one file.","Modello, texture e animazioni in un solo file."],["Paint keys are not included.","I keyframe di pittura non sono inclusi."],["Export glTF (.glb)...","Esporta glTF (.glb)..."],["Nothing to export","Niente da esportare"],["Extrude Faces","Estrudi facce"],["Rename...","Rinomina..."],["Join...","Unisci..."],["Rotate 90Â° on Y","Ruota 90Â° su Y"],["Delete Object","Elimina oggetto"],["UV Layout Layer","Livello griglia UV"],["Frame All","Inquadra tutto"],["Reset View","Reimposta vista"],["Alpha Clip","Ritaglio alfa"],["Edit Mode","Modifica"],["Object Mode","Oggetti"],["Mirror X","Specchio X"],["Add a shape from the Add menu","Aggiungi una forma dal menu Aggiungi"],["Right drag: orbit Â· Wheel: zoom","Trascina col destro: ruota vista Â· Rotella: zoom"],["The model's sprite was closed. Switch to a sprite tab.","Lo sprite del modello Ã¨ stato chiuso. Passa a un'altra scheda."],[" (unwrapped for the new size)"," (UV rifatte per la nuova misura)"],["Open or create a sprite first, it will be the texture.","Apri o crea prima uno sprite, sarÃ\xa0 la texture."],["A new 128x128 sprite works well.","Un nuovo sprite 128x128 va bene."],["Rotate %s: %dÂ°","Ruota %s: %dÂ°"],["Move %s: %+.3f","Sposta %s: %+.3f"],["Scale %s: %.3f","Scala %s: %.3f"],["Could not write %s","Impossibile scrivere %s"],["Could not open %s","Impossibile aprire %s"],["No faces found in the file","Nessuna faccia trovata nel file"],["Object / Edit Mode","Oggetti / Modifica"],["Loop Cut","Taglio ad anello"],["Perspective / Ortho","Prospettiva / orto"],["Front View","Vista frontale"],["Back View","Vista da dietro"],["Right View","Vista da destra"],["Left View","Vista da sinistra"],["Top View","Vista dall'alto"],["Bottom View","Vista dal basso"],["Pick a face first: Tab for Edit Mode, then click one (Shift to select more).","Scegli prima una faccia: Tab per Modifica, poi cliccane una (Shift per altre)."],["Click an object first","Clicca prima un oggetto"],["Keyboard Shortcuts...","Scorciatoie da tastiera..."],["X/Y/Z: axis, type a number, click: confirm, Esc: cancel","X/Y/Z: asse, scrivi un numero, clic: conferma, Esc: annulla"],["Click an object to select it Â· Right click: menu Â· Right drag: orbit","Clicca un oggetto per selezionarlo Â· Clic destro: menu Â· Trascina col destro: ruota vista"],["%s | Verts %d Faces %d | %s move, %s rotate, %s scale, %s %s","%s | Vertici %d Facce %d | %s sposta, %s ruota, %s scala, %s %s"],["Click a shortcut, then press the new key","Clicca una scorciatoia, poi premi il nuovo tasto"],["Reset all","Ripristina tutto"],["Press a key, Backspace: no shortcut, Esc: cancel","Premi un tasto, Backspace: nessuna scorciatoia, Esc: annulla"],["%s was used by %s, that one has no key now","%s era usato da %s, che ora non ha un tasto"],["Select Box","Selezione a riquadro"],["3D Cursor","Cursore 3D"],["Vertex Select","Seleziona vertici"],["Edge Select","Seleziona spigoli"],["Face Select","Seleziona facce"],["Select All","Seleziona tutto"],["Select None","Deseleziona tutto"],["Invert Selection","Inverti selezione"],["Select Linked","Seleziona collegati"],["Inset Faces","Inserisci facce"],["Bevel Edges","Smussa spigoli"],["Merge at Center","Unisci al centro"],["Merge by Distance","Unisci per distanza"],["Show Hidden","Mostra nascosti"],["Bridge Faces","Collega facce"],["Flip Normals","Inverti normali"],["Flip X","Specchia X"],["Symmetrize X","Simmetrizza X"],["Cursor to Selected","Cursore sulla selezione"],["Selected to Cursor","Selezione sul cursore"],["Reset Cursor","Reimposta cursore"],["Pivot: Center","Perno: centro"],["Pivot: 3D Cursor","Perno: cursore 3D"],["Pivot Point","Punto di perno"],["Nothing selected","Niente di selezionato"],["Select something in Edit Mode first","Seleziona prima qualcosa in Modifica"],["Select at least two points","Seleziona almeno due punti"],["%d points merged","%d punti uniti"],["No points close enough to merge","Nessun punto abbastanza vicino da unire"],["Select at least three points or an open edge","Seleziona almeno tre punti o uno spigolo aperto"],["%d faces added","%d facce aggiunte"],["Select two faces with the same number of corners","Seleziona due facce con lo stesso numero di angoli"],["Can't separate the whole object","Non puoi separare tutto l'oggetto"],["Copied the +X side to -X","Lato +X copiato su -X"],["Nothing on the +X side (right of the blue line)","Niente sul lato +X (a destra della linea blu)"],["Can't inset the whole object","Non puoi inserire tutto l'oggetto"],["Select one or more edges to bevel","Seleziona uno o piÃ¹ spigoli da smussare"],["%d hidden, %s shows them again","%d nascosti, %s li mostra di nuovo"],["%d selected","%d selezionati"],["%d objects","%d oggetti"],["Move the mouse or type a number, click: confirm, Esc: cancel","Muovi il mouse o scrivi un numero, clic: conferma, Esc: annulla"],["%d cuts (wheel), click a face to cut, Esc: cancel","%d tagli (rotella), clicca una faccia per tagliare, Esc: annulla"],["3D: merge","3D: unisci punti"],["3D: fill","3D: riempi"],["3D: bridge","3D: collega"],["3D: subdivide","3D: suddividi"],["3D: flip normals","3D: inverti normali"],["3D: separate","3D: separa"],["3D: symmetrize","3D: simmetrizza"],["3D: inset","3D: inserimento"],["3D: bevel","3D: smusso"],["3D: hide","3D: nascondi"],["3D: show","3D: mostra"],["3D: flip","3D: specchia"],["Color Panel","Pannello colori"],["Paint Bucket","Secchiello"],["Swap Colors","Scambia colori"],["Next File","File successivo"],["Previous File","File precedente"],["Open Files","File aperti"],["More Files (%d/%d)","Altri file (%d/%d)"],["3D: paint key","3D: keyframe di pittura"],["Paint key at frame %d","Keyframe di pittura al fotogramma %d"],["Insert Key","Inserisci keyframe"],["Previous Frame","Fotogramma precedente"],["Next Frame","Fotogramma successivo"],["Previous Key","Keyframe precedente"],["Next Key","Keyframe successivo"],["Paste Pose Flipped","Incolla posa specchiata"],["Reset Pose","Reimposta posa"],["Set Parent","Imposta genitore"],["Clear Parent","Rimuovi genitore"],["Pose Mode","Posa"],["Export Animation (.json)...","Esporta animazione (.json)..."],["Export Animation","Esporta animazione"],["Two parts are called %s, rename one first","Due parti si chiamano %s, rinominane una"],["All animations go in one file. Export the model itself as .obj.","Tutte le animazioni vanno in un file. Esporta il modello come .obj."],["%s | %s move, %s rotate, %s scale: makes a key | %s play | %s copy the pose","%s | %s sposta, %s ruota, %s scala: crea un keyframe | %s riproduci | %s copia la posa"],["Open the timeline first (%s)","Apri prima la timeline (%s)"],["Not saved yet, press %s to key this pose","Non ancora salvata, premi %s per fissare la posa"],["%d keys at frame %d","%d keyframe al fotogramma %d"],["%d keys deleted","%d keyframe eliminati"],["No key here","Nessun keyframe qui"],["%d keys copied","%d keyframe copiati"],["Pose of %d parts copied","Posa di %d parti copiata"],["Nothing to paste, copy a pose first","Niente da incollare, copia prima una posa"],["Select the parts, then Shift click the parent last","Seleziona le parti, poi Shift clic sul genitore per ultimo"],["%s is already under %s","%s Ã¨ giÃ\xa0 sotto %s"],["%d parts now follow %s","%d parti ora seguono %s"],["This part now turns around the orange dot","Ora questa parte gira attorno al punto arancione"],["Name:","Nome:"],["Frames:","Fotogrammi:"],["FPS:","FPS:"],["New Animation","Nuova animazione"],["New Animation...","Nuova animazione..."],["Duplicate Animation...","Duplica animazione..."],["Animation Settings...","Impostazioni animazione..."],["Animation Settings","Impostazioni animazione"],["Delete Animation","Elimina animazione"],["Delete Keys","Elimina keyframe"],["Select All Keys","Seleziona tutti i keyframe"],["Onion Skin","Onion skin"],["Auto Key","Auto keyframe"],["Copy Pose","Copia posa"],["Paste Pose","Incolla posa"],["Origin to 3D Cursor","Origine sul cursore 3D"],["Origin to Selected","Origine sulla selezione"],["Origin to Center","Origine al centro"],["3D: insert key","3D: inserisci keyframe"],["3D: delete keys","3D: elimina keyframe"],["3D: key type","3D: tipo di keyframe"],["3D: paste pose","3D: incolla posa"],["3D: reset pose","3D: reimposta posa"],["3D: parent","3D: genitore"],["3D: clear parent","3D: rimuovi genitore"],["3D: origin","3D: origine"],["3D: new animation","3D: nuova animazione"],["3D: delete animation","3D: elimina animazione"],["3D: animation settings","3D: impostazioni animazione"],["3D: move keys","3D: sposta keyframe"],["3D: pose","3D: posa"],["%d objects in %s","%d oggetti in %s"],["%s is locked","%s Ã¨ bloccato"],[", bones are not supported, it stands still",", le ossa non sono supportate, resta fermo"],["3D: extrude","3D: estrudi"],["3D: group","3D: gruppo"],["3D: import GLB","3D: importa GLB"],["3D: lock","3D: blocco"],["3D: mirror","3D: specchio"],["Apply Mirror","Applica specchio"],["Biggest texture:","Texture massima:"],["Both halves are real now","Ora le due metÃ\xa0 sono reali"],["Bring the textures and colors too","Importa anche texture e colori"],["Could not read %s","Impossibile leggere %s"],["Example Model: %s","Modello di esempio: %s"],["Grid %s","Griglia %s"],["Import GLB","Importa GLB"],["Import glTF (.glb)...","Importa glTF (.glb)..."],["Mirror Modifier","Modificatore specchio"],["Mirror off","Specchio disattivato"],["Model one half, the other side of the blue line makes itself","Modella una metÃ\xa0, l'altro lato della linea blu si crea da solo"],["Object List","Elenco oggetti"],["Press %s to play, the animations are in the timeline","Premi %s per riprodurre, le animazioni sono nella timeline"],["Rename Group","Rinomina gruppo"],["The data is in other files, export it as one .glb","I dati sono in altri file, esportalo come un unico .glb"],["This file is compressed (%s), export it without compression","Questo file Ã¨ compresso (%s), esportalo senza compressione"],["This is not a .glb file","Questo non Ã¨ un file .glb"],["This model has %d triangles, it has to be under %d","Questo modello ha %d triangoli, devono essere meno di %d"],["This object has no mirror","Questo oggetto non ha uno specchio"],["Unlock All","Sblocca tutto"]]);
let RU=$tab(new T(),[["Edit","Ð\x9fÑ\x80Ð°Ð²ÐºÐ°"],["Object","Ð\x9eÐ±Ñ\x8aÐµÐºÑ\x82"],["Paint","Ð\xa0Ð¸Ñ\x81Ð¾Ð²Ð°Ð½Ð¸Ðµ"],["Move","Ð\x9fÐµÑ\x80ÐµÐ¼ÐµÑ\x89ÐµÐ½Ð¸Ðµ"],["Scale","Ð\x9cÐ°Ñ\x81Ñ\x88Ñ\x82Ð°Ð±"],["Rotate","Ð\x9fÐ¾Ð²Ð¾Ñ\x80Ð¾Ñ\x82"],["Cancel","Ð\x9eÑ\x82Ð¼ÐµÐ½Ð°"],["OK","OK"],["Join","Ð\x9eÐ±Ñ\x8aÐµÐ´Ð¸Ð½Ð¸Ñ\x82Ñ\x8c"],["Unwrap","Ð\xa0Ð°Ð·Ð²ÐµÑ\x80Ð½Ñ\x83Ñ\x82Ñ\x8c"],["Export","Ð\xadÐºÑ\x81Ð¿Ð¾Ñ\x80Ñ\x82"],["Import","Ð\x98Ð¼Ð¿Ð¾Ñ\x80Ñ\x82"],["off","Ð²Ñ\x8bÐºÐ»"],["Cube","Ð\x9aÑ\x83Ð±"],["Plane","Ð\x9fÐ»Ð¾Ñ\x81ÐºÐ¾Ñ\x81Ñ\x82Ñ\x8c"],["Seconds","Ð¡ÐµÐºÑ\x83Ð½Ð´Ñ\x8b"],["Background","Ð¤Ð¾Ð½"],["Show","Ð\x9fÐ¾ÐºÐ°Ð·Ñ\x8bÐ²Ð°Ñ\x82Ñ\x8c"],["Opacity","Ð\x9dÐµÐ¿Ñ\x80Ð¾Ð·Ñ\x80Ð°Ñ\x87Ð½Ð¾Ñ\x81Ñ\x82Ñ\x8c"],["Touchpad","Ð¢Ð°Ñ\x87Ð¿Ð°Ð´"],["IK","IK"],["Copy","Ð\x9aÐ¾Ð¿Ð¸Ñ\x80Ð¾Ð²Ð°Ñ\x82Ñ\x8c"],["Paste","Ð\x92Ñ\x81Ñ\x82Ð°Ð²Ð¸Ñ\x82Ñ\x8c"],["Duplicate","Ð\x94Ñ\x83Ð±Ð»Ð¸Ñ\x80Ð¾Ð²Ð°Ñ\x82Ñ\x8c"],["Perspective","Ð\x9fÐµÑ\x80Ñ\x81Ð¿ÐµÐºÑ\x82Ð¸Ð²Ð°"],["Orthographic","Ð\x9eÑ\x80Ñ\x82Ð¾Ð³Ñ\x80Ð°Ñ\x84Ð¸Ñ\x8f"],["Lighting","Ð\x9eÑ\x81Ð²ÐµÑ\x89ÐµÐ½Ð¸Ðµ"],["Add","Ð\x94Ð¾Ð±Ð°Ð²Ð¸Ñ\x82Ñ\x8c"],["File","Ð¤Ð°Ð¹Ð»"],["Ortho","Ð\x9eÑ\x80Ñ\x82Ð¾"],["View","Ð\x92Ð¸Ð´"],["Cylinder","Ð¦Ð¸Ð»Ð¸Ð½Ð´Ñ\x80"],["FRONT","Ð\x9fÐ\x95Ð\xa0Ð\x95Ð\x94"],["BACK","Ð\x97Ð\x90Ð\x94"],["RIGHT","Ð\x9fÐ\xa0Ð\x90Ð\x92Ð\x9e"],["LEFT","Ð\x9bÐ\x95Ð\x92Ð\x9e"],["TOP","Ð\x92Ð\x95Ð\xa0Ð¥"],["BOTTOM","Ð\x9dÐ\x98Ð\x97"],["Delete","Ð£Ð´Ð°Ð»Ð¸Ñ\x82Ñ\x8c"],["Rename","Ð\x9fÐµÑ\x80ÐµÐ¸Ð¼ÐµÐ½Ð¾Ð²Ð°Ñ\x82Ñ\x8c"],["Fullscreen","Ð\x92Ð¾ Ð²ÐµÑ\x81Ñ\x8c Ñ\x8dÐºÑ\x80Ð°Ð½"],["Close","Ð\x97Ð°ÐºÑ\x80Ñ\x8bÑ\x82Ñ\x8c"],["Inset","Ð\x92Ñ\x81Ñ\x82Ð°Ð²ÐºÐ°"],["Bevel","Ð¤Ð°Ñ\x81ÐºÐ°"],["Fill","Ð\x97Ð°Ð¿Ð¾Ð»Ð½Ð¸Ñ\x82Ñ\x8c"],["Separate","Ð\x9eÑ\x82Ð´ÐµÐ»Ð¸Ñ\x82Ñ\x8c"],["Hide","Ð¡ÐºÑ\x80Ñ\x8bÑ\x82Ñ\x8c"],["Subdivide","Ð\x9fÐ¾Ð´Ñ\x80Ð°Ð·Ð´ÐµÐ»Ð¸Ñ\x82Ñ\x8c"],["Mesh","Ð¡ÐµÑ\x82ÐºÐ°"],["Select","Ð\x92Ñ\x8bÐ±Ð¾Ñ\x80"],["Cone","Ð\x9aÐ¾Ð½Ñ\x83Ñ\x81"],["Sphere","Ð¡Ñ\x84ÐµÑ\x80Ð°"],["Torus","Ð¢Ð¾Ñ\x80"],["Timeline","Ð¢Ð°Ð¹Ð¼Ð»Ð°Ð¹Ð½"],["Pencil","Ð\x9aÐ°Ñ\x80Ð°Ð½Ð´Ð°Ñ\x88"],["Eraser","Ð\x9bÐ°Ñ\x81Ñ\x82Ð¸Ðº"],["Eyedropper","Ð\x9fÐ¸Ð¿ÐµÑ\x82ÐºÐ°"],["Size","Ð\xa0Ð°Ð·Ð¼ÐµÑ\x80"],["Play","Ð\x92Ð¾Ñ\x81Ð¿Ñ\x80Ð¾Ð¸Ð·Ð²ÐµÑ\x81Ñ\x82Ð¸"],["Pose","Ð\x9fÐ¾Ð·Ð°"],["Animation","Ð\x90Ð½Ð¸Ð¼Ð°Ñ\x86Ð¸Ñ\x8f"],["Anim","Ð\x90Ð½Ð¸Ð¼"],["Loop","Ð¦Ð¸ÐºÐ»"],["Smooth","Ð\x9fÐ»Ð°Ð²Ð½Ð¾"],["Linear","Ð\x9bÐ¸Ð½ÐµÐ¹Ð½Ð¾"],["Hold","Ð£Ð´ÐµÑ\x80Ð¶Ð°Ð½Ð¸Ðµ"],["Animations","Ð\x90Ð½Ð¸Ð¼Ð°Ñ\x86Ð¸Ð¸"],["Extrude","Ð\x92Ñ\x8bÐ´Ð°Ð²Ð¸Ñ\x82Ñ\x8c"],["Group","Ð\x93Ñ\x80Ñ\x83Ð¿Ð¿Ð°"],["Lock","Ð\x97Ð°Ð±Ð»Ð¾ÐºÐ¸Ñ\x80Ð¾Ð²Ð°Ñ\x82Ñ\x8c"],["Objects","Ð\x9eÐ±Ñ\x8aÐµÐºÑ\x82Ñ\x8b"],["Spline","Ð¡Ð¿Ð»Ð°Ð¹Ð½"],["Ungroup","Ð\xa0Ð°Ð·Ð³Ñ\x80Ñ\x83Ð¿Ð¿Ð¸Ñ\x80Ð¾Ð²Ð°Ñ\x82Ñ\x8c"],["Fill failed: %s","Ð\x9dÐµ Ñ\x83Ð´Ð°Ð»Ð¾Ñ\x81Ñ\x8c Ð·Ð°Ð»Ð¸Ñ\x82Ñ\x8c: %s"],["Paint failed: %s","Ð\x9dÐµ Ñ\x83Ð´Ð°Ð»Ð¾Ñ\x81Ñ\x8c Ð½Ð°Ñ\x80Ð¸Ñ\x81Ð¾Ð²Ð°Ñ\x82Ñ\x8c: %s"],["Added %s (low on space, unwrapped at %d px/unit)","Ð\x94Ð¾Ð±Ð°Ð²Ð»ÐµÐ½Ð¾: %s (Ð¼Ð°Ð»Ð¾ Ð¼ÐµÑ\x81Ñ\x82Ð°, Ñ\x80Ð°Ð·Ð²Ñ\x91Ñ\x80Ñ\x82ÐºÐ° %d px/ÐµÐ´.)"],["Added %s","Ð\x94Ð¾Ð±Ð°Ð²Ð»ÐµÐ½Ð¾: %s"],["%d faces cut","Ð\xa0Ð°Ð·Ñ\x80ÐµÐ·Ð°Ð½Ð¾ Ð³Ñ\x80Ð°Ð½ÐµÐ¹: %d"],["Copied %s, Ctrl+V to paste","Ð¡ÐºÐ¾Ð¿Ð¸Ñ\x80Ð¾Ð²Ð°Ð½Ð¾: %s, Ð²Ñ\x81Ñ\x82Ð°Ð²Ð¸Ñ\x82Ñ\x8c: Ctrl+V"],["Pasted %s (shares the same texture)","Ð\x92Ñ\x81Ñ\x82Ð°Ð²Ð»ÐµÐ½Ð¾: %s (Ñ\x82Ð° Ð¶Ðµ Ñ\x82ÐµÐºÑ\x81Ñ\x82Ñ\x83Ñ\x80Ð°)"],["Pasted %s with its texture","Ð\x92Ñ\x81Ñ\x82Ð°Ð²Ð»ÐµÐ½Ð¾: %s Ð²Ð¼ÐµÑ\x81Ñ\x82Ðµ Ñ\x81 Ñ\x82ÐµÐºÑ\x81Ñ\x82Ñ\x83Ñ\x80Ð¾Ð¹"],["Name: %s","Ð\x98Ð¼Ñ\x8f: %s"],["Join %s into:","Ð\x9fÑ\x80Ð¸Ñ\x81Ð¾ÐµÐ´Ð¸Ð½Ð¸Ñ\x82Ñ\x8c %s Ðº:"],["Joined %s into %s","%s Ñ\x82ÐµÐ¿ÐµÑ\x80Ñ\x8c Ñ\x87Ð°Ñ\x81Ñ\x82Ñ\x8c %s"],["Deleted %s","Ð£Ð´Ð°Ð»ÐµÐ½Ð¾: %s"],["Unwrap %s again?","Ð\xa0Ð°Ð·Ð²ÐµÑ\x80Ð½Ñ\x83Ñ\x82Ñ\x8c %s Ð·Ð°Ð½Ð¾Ð²Ð¾?"],["Unwrap the whole model again?","Ð\xa0Ð°Ð·Ð²ÐµÑ\x80Ð½Ñ\x83Ñ\x82Ñ\x8c Ð²Ñ\x81Ñ\x8e Ð¼Ð¾Ð´ÐµÐ»Ñ\x8c Ð·Ð°Ð½Ð¾Ð²Ð¾?"],["Unwrapped (%d px/unit)","Ð\xa0Ð°Ð·Ð²Ñ\x91Ñ\x80Ð½Ñ\x83Ñ\x82Ð¾ (%d px/ÐµÐ´.)"],["UV Layout","Ð¡ÐµÑ\x82ÐºÐ° UV"],["Exported: %s","Ð\xadÐºÑ\x81Ð¿Ð¾Ñ\x80Ñ\x82Ð¸Ñ\x80Ð¾Ð²Ð°Ð½Ð¾: %s"],[", unwrapped (%d px/unit)",", Ñ\x80Ð°Ð·Ð²Ñ\x91Ñ\x80Ð½Ñ\x83Ñ\x82Ð¾ (%d px/ÐµÐ´.)"],[", no room for UVs, make the sprite bigger",", Ð½ÐµÑ\x82 Ð¼ÐµÑ\x81Ñ\x82Ð° Ð´Ð»Ñ\x8f UV, Ñ\x83Ð²ÐµÐ»Ð¸Ñ\x87Ñ\x8cÑ\x82Ðµ Ñ\x81Ð¿Ñ\x80Ð°Ð¹Ñ\x82"],["Imported: %d objects, %d faces%s","Ð\x98Ð¼Ð¿Ð¾Ñ\x80Ñ\x82Ð¸Ñ\x80Ð¾Ð²Ð°Ð½Ð¾: Ð¾Ð±Ñ\x8aÐµÐºÑ\x82Ð¾Ð² %d, Ð³Ñ\x80Ð°Ð½ÐµÐ¹ %d%s"],["%d px/unit","%d px/ÐµÐ´."],["New shapes unwrap at %d px/unit","Ð\x9dÐ¾Ð²Ñ\x8bÐµ Ñ\x84Ð¸Ð³Ñ\x83Ñ\x80Ñ\x8b: %d px/ÐµÐ´."],["Pixel Size %d","Ð\xa0Ð°Ð·Ð¼ÐµÑ\x80 Ð¿Ð¸ÐºÑ\x81ÐµÐ»Ñ\x8f %d"],["Cylinder (%d sides)","Ð¦Ð¸Ð»Ð¸Ð½Ð´Ñ\x80 (%d Ð³Ñ\x80Ð°Ð½ÐµÐ¹)"],["Error: %s","Ð\x9eÑ\x88Ð¸Ð±ÐºÐ°: %s"],["View: %s","Ð\x92Ð¸Ð´: %s"],["View: diagonal","Ð\x92Ð¸Ð´: Ð¿Ð¾ Ð´Ð¸Ð°Ð³Ð¾Ð½Ð°Ð»Ð¸"],["Switched to %s","Ð\x9eÑ\x82ÐºÑ\x80Ñ\x8bÑ\x82Ð¾: %s"],["(new)","(Ð½Ð¾Ð²Ñ\x8bÐ¹)"],["3D: move","3D: Ð¿ÐµÑ\x80ÐµÐ¼ÐµÑ\x89ÐµÐ½Ð¸Ðµ"],["3D: scale","3D: Ð¼Ð°Ñ\x81Ñ\x88Ñ\x82Ð°Ð±"],["3D: rotate","3D: Ð¿Ð¾Ð²Ð¾Ñ\x80Ð¾Ñ\x82"],["3D: edit","3D: Ð¿Ñ\x80Ð°Ð²ÐºÐ°"],["3D: fill face","3D: Ð·Ð°Ð»Ð¸Ð²ÐºÐ° Ð³Ñ\x80Ð°Ð½Ð¸"],["3D: add shape","3D: Ð½Ð¾Ð²Ð°Ñ\x8f Ñ\x84Ð¸Ð³Ñ\x83Ñ\x80Ð°"],["3D: loop cut","3D: Ñ\x80Ð°Ð·Ñ\x80ÐµÐ· Ð¿ÐµÑ\x82Ð»Ñ\x91Ð¹"],["3D: delete faces","3D: Ñ\x83Ð´Ð°Ð»ÐµÐ½Ð¸Ðµ Ð³Ñ\x80Ð°Ð½ÐµÐ¹"],["3D: duplicate","3D: Ð´Ñ\x83Ð±Ð»Ð¸Ñ\x80Ð¾Ð²Ð°Ð½Ð¸Ðµ"],["3D: paste","3D: Ð²Ñ\x81Ñ\x82Ð°Ð²ÐºÐ°"],["3D: rename","3D: Ð¿ÐµÑ\x80ÐµÐ¸Ð¼ÐµÐ½Ð¾Ð²Ð°Ð½Ð¸Ðµ"],["3D: join","3D: Ð¾Ð±Ñ\x8aÐµÐ´Ð¸Ð½ÐµÐ½Ð¸Ðµ"],["3D: delete object","3D: Ñ\x83Ð´Ð°Ð»ÐµÐ½Ð¸Ðµ Ð¾Ð±Ñ\x8aÐµÐºÑ\x82Ð°"],["3D: unwrap","3D: Ñ\x80Ð°Ð·Ð²Ñ\x91Ñ\x80Ñ\x82ÐºÐ°"],["3D: UV layout","3D: Ñ\x81ÐµÑ\x82ÐºÐ° UV"],["3D: import OBJ","3D: Ð¸Ð¼Ð¿Ð¾Ñ\x80Ñ\x82 OBJ"],["3D: move faces","3D: Ð¿ÐµÑ\x80ÐµÐ¼ÐµÑ\x89ÐµÐ½Ð¸Ðµ Ð³Ñ\x80Ð°Ð½ÐµÐ¹"],["Open this model's sprite tab to paint on it.","Ð§Ñ\x82Ð¾Ð±Ñ\x8b Ñ\x80Ð¸Ñ\x81Ð¾Ð²Ð°Ñ\x82Ñ\x8c, Ð¾Ñ\x82ÐºÑ\x80Ð¾Ð¹Ñ\x82Ðµ Ð²ÐºÐ»Ð°Ð´ÐºÑ\x83 Ñ\x81Ð¾ Ñ\x81Ð¿Ñ\x80Ð°Ð¹Ñ\x82Ð¾Ð¼ Ñ\x8dÑ\x82Ð¾Ð¹ Ð¼Ð¾Ð´ÐµÐ»Ð¸."],["No room left on the texture for this shape.","Ð\x9dÐ° Ñ\x82ÐµÐºÑ\x81Ñ\x82Ñ\x83Ñ\x80Ðµ Ð½ÐµÑ\x82 Ð¼ÐµÑ\x81Ñ\x82Ð° Ð´Ð»Ñ\x8f Ñ\x8dÑ\x82Ð¾Ð¹ Ñ\x84Ð¸Ð³Ñ\x83Ñ\x80Ñ\x8b."],["Make the sprite bigger (Sprite > Canvas Size) or lower px/unit.","Ð£Ð²ÐµÐ»Ð¸Ñ\x87Ñ\x8cÑ\x82Ðµ Ñ\x81Ð¿Ñ\x80Ð°Ð¹Ñ\x82 (Sprite > Canvas Size) Ð¸Ð»Ð¸ Ñ\x83Ð¼ÐµÐ½Ñ\x8cÑ\x88Ð¸Ñ\x82Ðµ px/ÐµÐ´."],["Extruded, but no texture space for the sides so edge pixels were stretched","Ð\x92Ñ\x8bÐ´Ð°Ð²Ð»ÐµÐ½Ð¾, Ð½Ð¾ Ð´Ð»Ñ\x8f Ð±Ð¾ÐºÐ¾Ð² Ð½ÐµÑ\x82 Ð¼ÐµÑ\x81Ñ\x82Ð° Ð½Ð° Ñ\x82ÐµÐºÑ\x81Ñ\x82Ñ\x83Ñ\x80Ðµ, ÐºÑ\x80Ð°Ð¹Ð½Ð¸Ðµ Ð¿Ð¸ÐºÑ\x81ÐµÐ»Ð¸ Ñ\x80Ð°Ñ\x81Ñ\x82Ñ\x8fÐ½Ñ\x83Ñ\x82Ñ\x8b"],["Nothing copied yet, select an object and press Ctrl+C","Ð\x9dÐ¸Ñ\x87ÐµÐ³Ð¾ Ð½Ðµ Ñ\x81ÐºÐ¾Ð¿Ð¸Ñ\x80Ð¾Ð²Ð°Ð½Ð¾: Ð²Ñ\x8bÐ±ÐµÑ\x80Ð¸Ñ\x82Ðµ Ð¾Ð±Ñ\x8aÐµÐºÑ\x82 Ð¸ Ð½Ð°Ð¶Ð¼Ð¸Ñ\x82Ðµ Ctrl+C"],["No texture space, make the sprite bigger or lower px/unit","Ð\x9dÐµÑ\x82 Ð¼ÐµÑ\x81Ñ\x82Ð° Ð½Ð° Ñ\x82ÐµÐºÑ\x81Ñ\x82Ñ\x83Ñ\x80Ðµ: Ñ\x83Ð²ÐµÐ»Ð¸Ñ\x87Ñ\x8cÑ\x82Ðµ Ñ\x81Ð¿Ñ\x80Ð°Ð¹Ñ\x82 Ð¸Ð»Ð¸ Ñ\x83Ð¼ÐµÐ½Ñ\x8cÑ\x88Ð¸Ñ\x82Ðµ px/ÐµÐ´."],["Rename Object","Ð\x9fÐµÑ\x80ÐµÐ¸Ð¼ÐµÐ½Ð¾Ð²Ð°Ñ\x82Ñ\x8c Ð¾Ð±Ñ\x8aÐµÐºÑ\x82"],["Select the object to join first","Ð¡Ð½Ð°Ñ\x87Ð°Ð»Ð° Ð²Ñ\x8bÐ±ÐµÑ\x80Ð¸Ñ\x82Ðµ Ð¾Ð±Ñ\x8aÐµÐºÑ\x82"],["No other object to join with","Ð\x9dÐµ Ñ\x81 Ñ\x87ÐµÐ¼ Ð¾Ð±Ñ\x8aÐµÐ´Ð¸Ð½Ñ\x8fÑ\x82Ñ\x8c"],["Paint on the texture may end up in different places.","Ð\xa0Ð¸Ñ\x81Ñ\x83Ð½Ð¾Ðº Ð½Ð° Ñ\x82ÐµÐºÑ\x81Ñ\x82Ñ\x83Ñ\x80Ðµ Ð¼Ð¾Ð¶ÐµÑ\x82 Ñ\x81Ð¼ÐµÑ\x81Ñ\x82Ð¸Ñ\x82Ñ\x8cÑ\x81Ñ\x8f."],["No texture space. Make the sprite bigger or lower px/unit.","Ð\x9dÐµÑ\x82 Ð¼ÐµÑ\x81Ñ\x82Ð° Ð½Ð° Ñ\x82ÐµÐºÑ\x81Ñ\x82Ñ\x83Ñ\x80Ðµ. Ð£Ð²ÐµÐ»Ð¸Ñ\x87Ñ\x8cÑ\x82Ðµ Ñ\x81Ð¿Ñ\x80Ð°Ð¹Ñ\x82 Ð¸Ð»Ð¸ Ñ\x83Ð¼ÐµÐ½Ñ\x8cÑ\x88Ð¸Ñ\x82Ðµ px/ÐµÐ´."],["UV layout layer added (hide it before painting)","Ð\x94Ð¾Ð±Ð°Ð²Ð»ÐµÐ½ Ñ\x81Ð»Ð¾Ð¹ Ñ\x81 Ñ\x81ÐµÑ\x82ÐºÐ¾Ð¹ UV (Ñ\x81ÐºÑ\x80Ð¾Ð¹Ñ\x82Ðµ ÐµÐ³Ð¾ Ð¿ÐµÑ\x80ÐµÐ´ Ñ\x80Ð¸Ñ\x81Ð¾Ð²Ð°Ð½Ð¸ÐµÐ¼)"],["Export OBJ","Ð\xadÐºÑ\x81Ð¿Ð¾Ñ\x80Ñ\x82 OBJ"],["File:","Ð¤Ð°Ð¹Ð»:"],["The .mtl and texture .png are saved next to it.","Ð¤Ð°Ð¹Ð»Ñ\x8b .mtl Ð¸ .png Ñ\x81Ð¾Ñ\x85Ñ\x80Ð°Ð½Ñ\x8fÑ\x8eÑ\x82Ñ\x81Ñ\x8f Ñ\x80Ñ\x8fÐ´Ð¾Ð¼."],["Import OBJ","Ð\x98Ð¼Ð¿Ð¾Ñ\x80Ñ\x82 OBJ"],["Use UVs from the file (unwraps if there are none)","Ð\x92Ð·Ñ\x8fÑ\x82Ñ\x8c UV Ð¸Ð· Ñ\x84Ð°Ð¹Ð»Ð° (ÐµÑ\x81Ð»Ð¸ Ð¸Ñ\x85 Ð½ÐµÑ\x82, Ñ\x80Ð°Ð·Ð²ÐµÑ\x80Ð½Ñ\x83Ñ\x82Ñ\x8c)"],["Fit to ~1.5 units and place on the floor","Ð\x9fÐ¾Ð´Ð¾Ð³Ð½Ð°Ñ\x82Ñ\x8c Ð´Ð¾ ~1,5 ÐµÐ´. Ð¸ Ð¿Ð¾Ñ\x81Ñ\x82Ð°Ð²Ð¸Ñ\x82Ñ\x8c Ð½Ð° Ð¿Ð¾Ð»"],["Import Wavefront (.obj)...","Ð\x98Ð¼Ð¿Ð¾Ñ\x80Ñ\x82 Wavefront (.obj)..."],["Export Wavefront (.obj)...","Ð\xadÐºÑ\x81Ð¿Ð¾Ñ\x80Ñ\x82 Wavefront (.obj)..."],["Fly Around","Ð\x9fÐ¾Ð»Ñ\x91Ñ\x82"],["UV Editor","Ð\xa0ÐµÐ´Ð°ÐºÑ\x82Ð¾Ñ\x80 UV"],["Turn 90Â°","Ð\x9fÐ¾Ð²ÐµÑ\x80Ð½Ñ\x83Ñ\x82Ñ\x8c 90Â°"],["Flip Y","Ð\x9eÑ\x82Ñ\x80Ð°Ð·Ð¸Ñ\x82Ñ\x8c Y"],["x 1/2","x 1/2"],["x 2","x 2"],["Move Paint","Ð¡ Ñ\x80Ð¸Ñ\x81Ñ\x83Ð½ÐºÐ¾Ð¼"],["3D: move uv","3D: Ð¿ÐµÑ\x80ÐµÐ¼ÐµÑ\x89ÐµÐ½Ð¸Ðµ UV"],["Click a face in the texture first","Ð¡Ð½Ð°Ñ\x87Ð°Ð»Ð° Ñ\x89Ñ\x91Ð»ÐºÐ½Ð¸Ñ\x82Ðµ Ð³Ñ\x80Ð°Ð½Ñ\x8c Ð½Ð° Ñ\x82ÐµÐºÑ\x81Ñ\x82Ñ\x83Ñ\x80Ðµ"],["It does not fit in the texture","Ð\x9dÐµ Ð¿Ð¾Ð¼ÐµÑ\x89Ð°ÐµÑ\x82Ñ\x81Ñ\x8f Ð½Ð° Ñ\x82ÐµÐºÑ\x81Ñ\x82Ñ\x83Ñ\x80Ðµ"],["Export Turning GIF","Ð\xadÐºÑ\x81Ð¿Ð¾Ñ\x80Ñ\x82 GIF Ñ\x81 Ð²Ñ\x80Ð°Ñ\x89ÐµÐ½Ð¸ÐµÐ¼"],["Export Turning GIF...","Ð\xadÐºÑ\x81Ð¿Ð¾Ñ\x80Ñ\x82 GIF Ñ\x81 Ð²Ñ\x80Ð°Ñ\x89ÐµÐ½Ð¸ÐµÐ¼..."],["Play the animation: %s","Ð¡ Ð°Ð½Ð¸Ð¼Ð°Ñ\x86Ð¸ÐµÐ¹: %s"],["Reference Image","Ð\xa0ÐµÑ\x84ÐµÑ\x80ÐµÐ½Ñ\x81"],["Reference Image...","Ð\xa0ÐµÑ\x84ÐµÑ\x80ÐµÐ½Ñ\x81..."],["Add Picture...","Ð\x94Ð¾Ð±Ð°Ð²Ð¸Ñ\x82Ñ\x8c ÐºÐ°Ñ\x80Ñ\x82Ð¸Ð½ÐºÑ\x83..."],["3D: reference","3D: Ñ\x80ÐµÑ\x84ÐµÑ\x80ÐµÐ½Ñ\x81"],["Two fingers turn, Shift moves, Ctrl or pinch zooms","Ð\x94Ð²Ð° Ð¿Ð°Ð»Ñ\x8cÑ\x86Ð° Ð²Ñ\x80Ð°Ñ\x89Ð°Ñ\x8eÑ\x82, Shift Ð´Ð²Ð¸Ð³Ð°ÐµÑ\x82, Ctrl Ð¸Ð»Ð¸ Ñ\x89Ð¸Ð¿Ð¾Ðº Ð¼ÐµÐ½Ñ\x8fÐµÑ\x82 Ð¼Ð°Ñ\x81Ñ\x88Ñ\x82Ð°Ð±"],["Fly: WASD moves, Q / E down and up, wheel speed, click or Esc stops","Ð\x9fÐ¾Ð»Ñ\x91Ñ\x82: WASD Ð´Ð²Ð¸Ð¶ÐµÐ½Ð¸Ðµ, Q / E Ð²Ð½Ð¸Ð· Ð¸ Ð²Ð²ÐµÑ\x80Ñ\x85, ÐºÐ¾Ð»ÐµÑ\x81Ð¾ Ñ\x81ÐºÐ¾Ñ\x80Ð¾Ñ\x81Ñ\x82Ñ\x8c, Ñ\x89ÐµÐ»Ñ\x87Ð¾Ðº Ð¸Ð»Ð¸ Esc Ð²Ñ\x8bÑ\x85Ð¾Ð´"],["Speed %.1f","Ð¡ÐºÐ¾Ñ\x80Ð¾Ñ\x81Ñ\x82Ñ\x8c %.1f"],["IK on: move a hand or foot, the parts above it bend","IK Ð²ÐºÐ»Ñ\x8eÑ\x87ÐµÐ½Ð°: Ð´Ð²Ð¸Ð³Ð°Ð¹Ñ\x82Ðµ ÐºÐ¸Ñ\x81Ñ\x82Ñ\x8c Ð¸Ð»Ð¸ Ñ\x81Ñ\x82Ð¾Ð¿Ñ\x83, Ñ\x87Ð°Ñ\x81Ñ\x82Ð¸ Ð²Ñ\x8bÑ\x88Ðµ Ñ\x81Ð³Ð¸Ð±Ð°Ñ\x8eÑ\x82Ñ\x81Ñ\x8f"],["IK off","IK Ð²Ñ\x8bÐºÐ»Ñ\x8eÑ\x87ÐµÐ½Ð°"],["Export GLB","Ð\xadÐºÑ\x81Ð¿Ð¾Ñ\x80Ñ\x82 GLB"],["Model, texture and animations in one file.","Ð\x9cÐ¾Ð´ÐµÐ»Ñ\x8c, Ñ\x82ÐµÐºÑ\x81Ñ\x82Ñ\x83Ñ\x80Ð° Ð¸ Ð°Ð½Ð¸Ð¼Ð°Ñ\x86Ð¸Ð¸ Ð² Ð¾Ð´Ð½Ð¾Ð¼ Ñ\x84Ð°Ð¹Ð»Ðµ."],["Paint keys are not included.","Ð\x9aÐ»Ñ\x8eÑ\x87Ð¸ Ñ\x80Ð¸Ñ\x81Ñ\x83Ð½ÐºÐ° Ð½Ðµ Ð²ÐºÐ»Ñ\x8eÑ\x87Ð°Ñ\x8eÑ\x82Ñ\x81Ñ\x8f."],["Export glTF (.glb)...","Ð\xadÐºÑ\x81Ð¿Ð¾Ñ\x80Ñ\x82 glTF (.glb)..."],["Nothing to export","Ð\x9dÐµÑ\x87ÐµÐ³Ð¾ Ñ\x8dÐºÑ\x81Ð¿Ð¾Ñ\x80Ñ\x82Ð¸Ñ\x80Ð¾Ð²Ð°Ñ\x82Ñ\x8c"],["Extrude Faces","Ð\x92Ñ\x8bÐ´Ð°Ð²Ð¸Ñ\x82Ñ\x8c Ð³Ñ\x80Ð°Ð½Ð¸"],["Rename...","Ð\x9fÐµÑ\x80ÐµÐ¸Ð¼ÐµÐ½Ð¾Ð²Ð°Ñ\x82Ñ\x8c..."],["Join...","Ð\x9eÐ±Ñ\x8aÐµÐ´Ð¸Ð½Ð¸Ñ\x82Ñ\x8c..."],["Rotate 90Â° on Y","Ð\x9fÐ¾Ð²ÐµÑ\x80Ð½Ñ\x83Ñ\x82Ñ\x8c 90Â° Ð¿Ð¾ Y"],["Delete Object","Ð£Ð´Ð°Ð»Ð¸Ñ\x82Ñ\x8c Ð¾Ð±Ñ\x8aÐµÐºÑ\x82"],["UV Layout Layer","Ð¡Ð»Ð¾Ð¹ Ñ\x81 Ñ\x81ÐµÑ\x82ÐºÐ¾Ð¹ UV"],["Frame All","Ð\x9fÐ¾ÐºÐ°Ð·Ð°Ñ\x82Ñ\x8c Ð²Ñ\x81Ñ\x91"],["Reset View","Ð¡Ð±Ñ\x80Ð¾Ñ\x81Ð¸Ñ\x82Ñ\x8c Ð²Ð¸Ð´"],["Alpha Clip","Ð\x9fÑ\x80Ð¾Ð·Ñ\x80Ð°Ñ\x87Ð½Ð¾Ñ\x81Ñ\x82Ñ\x8c"],["Edit Mode","Ð\x9fÑ\x80Ð°Ð²ÐºÐ°"],["Object Mode","Ð\x9eÐ±Ñ\x8aÐµÐºÑ\x82Ñ\x8b"],["Mirror X","Ð\x97ÐµÑ\x80ÐºÐ°Ð»Ð¾ X"],["Add a shape from the Add menu","Ð\x94Ð¾Ð±Ð°Ð²Ñ\x8cÑ\x82Ðµ Ñ\x84Ð¸Ð³Ñ\x83Ñ\x80Ñ\x83 Ð¸Ð· Ð¼ÐµÐ½Ñ\x8e Â«Ð\x94Ð¾Ð±Ð°Ð²Ð¸Ñ\x82Ñ\x8cÂ»"],["Right drag: orbit Â· Wheel: zoom","Ð\x9fÑ\x80Ð°Ð²Ð°Ñ\x8f ÐºÐ½Ð¾Ð¿ÐºÐ°: Ð²Ñ\x80Ð°Ñ\x89ÐµÐ½Ð¸Ðµ Â· Ð\x9aÐ¾Ð»ÐµÑ\x81Ð¾: Ð¼Ð°Ñ\x81Ñ\x88Ñ\x82Ð°Ð±"],["The model's sprite was closed. Switch to a sprite tab.","Ð¡Ð¿Ñ\x80Ð°Ð¹Ñ\x82 Ð¼Ð¾Ð´ÐµÐ»Ð¸ Ð·Ð°ÐºÑ\x80Ñ\x8bÑ\x82. Ð\x9fÐµÑ\x80ÐµÐ¹Ð´Ð¸Ñ\x82Ðµ Ð½Ð° Ð²ÐºÐ»Ð°Ð´ÐºÑ\x83 Ñ\x81Ð¾ Ñ\x81Ð¿Ñ\x80Ð°Ð¹Ñ\x82Ð¾Ð¼."],[" (unwrapped for the new size)"," (Ñ\x80Ð°Ð·Ð²Ñ\x91Ñ\x80Ð½Ñ\x83Ñ\x82Ð¾ Ð¿Ð¾Ð´ Ð½Ð¾Ð²Ñ\x8bÐ¹ Ñ\x80Ð°Ð·Ð¼ÐµÑ\x80)"],["Open or create a sprite first, it will be the texture.","Ð¡Ð½Ð°Ñ\x87Ð°Ð»Ð° Ð¾Ñ\x82ÐºÑ\x80Ð¾Ð¹Ñ\x82Ðµ Ð¸Ð»Ð¸ Ñ\x81Ð¾Ð·Ð´Ð°Ð¹Ñ\x82Ðµ Ñ\x81Ð¿Ñ\x80Ð°Ð¹Ñ\x82, Ð¾Ð½ Ñ\x81Ñ\x82Ð°Ð½ÐµÑ\x82 Ñ\x82ÐµÐºÑ\x81Ñ\x82Ñ\x83Ñ\x80Ð¾Ð¹."],["A new 128x128 sprite works well.","Ð\x9fÐ¾Ð´Ð¾Ð¹Ð´Ñ\x91Ñ\x82 Ð½Ð¾Ð²Ñ\x8bÐ¹ Ñ\x81Ð¿Ñ\x80Ð°Ð¹Ñ\x82 128x128."],["Rotate %s: %dÂ°","Ð\x9fÐ¾Ð²Ð¾Ñ\x80Ð¾Ñ\x82 %s: %dÂ°"],["Move %s: %+.3f","Ð¡Ð´Ð²Ð¸Ð³ %s: %+.3f"],["Scale %s: %.3f","Ð\x9cÐ°Ñ\x81Ñ\x88Ñ\x82Ð°Ð± %s: %.3f"],["Could not write %s","Ð\x9dÐµ Ñ\x83Ð´Ð°Ð»Ð¾Ñ\x81Ñ\x8c Ð·Ð°Ð¿Ð¸Ñ\x81Ð°Ñ\x82Ñ\x8c %s"],["Could not open %s","Ð\x9dÐµ Ñ\x83Ð´Ð°Ð»Ð¾Ñ\x81Ñ\x8c Ð¾Ñ\x82ÐºÑ\x80Ñ\x8bÑ\x82Ñ\x8c %s"],["No faces found in the file","Ð\x92 Ñ\x84Ð°Ð¹Ð»Ðµ Ð½ÐµÑ\x82 Ð³Ñ\x80Ð°Ð½ÐµÐ¹"],["Object / Edit Mode","Ð\x9eÐ±Ñ\x8aÐµÐºÑ\x82Ñ\x8b / Ð¿Ñ\x80Ð°Ð²ÐºÐ°"],["Loop Cut","Ð\xa0Ð°Ð·Ñ\x80ÐµÐ· Ð¿ÐµÑ\x82Ð»Ñ\x91Ð¹"],["Perspective / Ortho","Ð\x9fÐµÑ\x80Ñ\x81Ð¿ÐµÐºÑ\x82Ð¸Ð²Ð° / Ð¾Ñ\x80Ñ\x82Ð¾"],["Front View","Ð\x92Ð¸Ð´ Ñ\x81Ð¿ÐµÑ\x80ÐµÐ´Ð¸"],["Back View","Ð\x92Ð¸Ð´ Ñ\x81Ð·Ð°Ð´Ð¸"],["Right View","Ð\x92Ð¸Ð´ Ñ\x81Ð¿Ñ\x80Ð°Ð²Ð°"],["Left View","Ð\x92Ð¸Ð´ Ñ\x81Ð»ÐµÐ²Ð°"],["Top View","Ð\x92Ð¸Ð´ Ñ\x81Ð²ÐµÑ\x80Ñ\x85Ñ\x83"],["Bottom View","Ð\x92Ð¸Ð´ Ñ\x81Ð½Ð¸Ð·Ñ\x83"],["Pick a face first: Tab for Edit Mode, then click one (Shift to select more).","Ð¡Ð½Ð°Ñ\x87Ð°Ð»Ð° Ð²Ñ\x8bÐ±ÐµÑ\x80Ð¸Ñ\x82Ðµ Ð³Ñ\x80Ð°Ð½Ñ\x8c: Tab Ð´Ð»Ñ\x8f Ð¿Ñ\x80Ð°Ð²ÐºÐ¸, Ð·Ð°Ñ\x82ÐµÐ¼ Ñ\x89ÐµÐ»Ñ\x87Ð¾Ðº (Shift, Ñ\x87Ñ\x82Ð¾Ð±Ñ\x8b Ð´Ð¾Ð±Ð°Ð²Ð¸Ñ\x82Ñ\x8c)."],["Click an object first","Ð¡Ð½Ð°Ñ\x87Ð°Ð»Ð° Ñ\x89Ñ\x91Ð»ÐºÐ½Ð¸Ñ\x82Ðµ Ð¾Ð±Ñ\x8aÐµÐºÑ\x82"],["Keyboard Shortcuts...","Ð\x93Ð¾Ñ\x80Ñ\x8fÑ\x87Ð¸Ðµ ÐºÐ»Ð°Ð²Ð¸Ñ\x88Ð¸..."],["X/Y/Z: axis, type a number, click: confirm, Esc: cancel","X/Y/Z: Ð¾Ñ\x81Ñ\x8c, Ð²Ð²ÐµÐ´Ð¸Ñ\x82Ðµ Ñ\x87Ð¸Ñ\x81Ð»Ð¾, Ñ\x89ÐµÐ»Ñ\x87Ð¾Ðº: Ð³Ð¾Ñ\x82Ð¾Ð²Ð¾, Esc: Ð¾Ñ\x82Ð¼ÐµÐ½Ð°"],["Click an object to select it Â· Right click: menu Â· Right drag: orbit","Ð©Ñ\x91Ð»ÐºÐ½Ð¸Ñ\x82Ðµ Ð¾Ð±Ñ\x8aÐµÐºÑ\x82, Ñ\x87Ñ\x82Ð¾Ð±Ñ\x8b Ð²Ñ\x8bÐ±Ñ\x80Ð°Ñ\x82Ñ\x8c Â· Ð\x9fÑ\x80Ð°Ð²Ñ\x8bÐ¹ Ñ\x89ÐµÐ»Ñ\x87Ð¾Ðº: Ð¼ÐµÐ½Ñ\x8e Â· Ð\x9fÑ\x80Ð°Ð²Ð°Ñ\x8f ÐºÐ½Ð¾Ð¿ÐºÐ°: Ð²Ñ\x80Ð°Ñ\x89ÐµÐ½Ð¸Ðµ"],["%s | Verts %d Faces %d | %s move, %s rotate, %s scale, %s %s","%s | Ð\x92ÐµÑ\x80Ñ\x88Ð¸Ð½ %d Ð\x93Ñ\x80Ð°Ð½ÐµÐ¹ %d | %s Ñ\x81Ð´Ð²Ð¸Ð³, %s Ð¿Ð¾Ð²Ð¾Ñ\x80Ð¾Ñ\x82, %s Ð¼Ð°Ñ\x81Ñ\x88Ñ\x82Ð°Ð±, %s %s"],["Click a shortcut, then press the new key","Ð©Ñ\x91Ð»ÐºÐ½Ð¸Ñ\x82Ðµ ÐºÐ¾Ð¼Ð°Ð½Ð´Ñ\x83 Ð¸ Ð½Ð°Ð¶Ð¼Ð¸Ñ\x82Ðµ Ð½Ð¾Ð²Ñ\x83Ñ\x8e ÐºÐ»Ð°Ð²Ð¸Ñ\x88Ñ\x83"],["Reset all","Ð¡Ð±Ñ\x80Ð¾Ñ\x81Ð¸Ñ\x82Ñ\x8c Ð²Ñ\x81Ñ\x91"],["Press a key, Backspace: no shortcut, Esc: cancel","Ð\x9dÐ°Ð¶Ð¼Ð¸Ñ\x82Ðµ ÐºÐ»Ð°Ð²Ð¸Ñ\x88Ñ\x83, Backspace: Ð±ÐµÐ· ÐºÐ»Ð°Ð²Ð¸Ñ\x88Ð¸, Esc: Ð¾Ñ\x82Ð¼ÐµÐ½Ð°"],["%s was used by %s, that one has no key now","%s Ð±Ñ\x8bÐ»Ð¾ Ñ\x83 Â«%sÂ», Ñ\x82ÐµÐ¿ÐµÑ\x80Ñ\x8c Ñ\x82Ð°Ð¼ Ð½ÐµÑ\x82 ÐºÐ»Ð°Ð²Ð¸Ñ\x88Ð¸"],["Select Box","Ð\x92Ñ\x8bÐ´ÐµÐ»ÐµÐ½Ð¸Ðµ Ñ\x80Ð°Ð¼ÐºÐ¾Ð¹"],["3D Cursor","3D-ÐºÑ\x83Ñ\x80Ñ\x81Ð¾Ñ\x80"],["Vertex Select","Ð\x92Ñ\x8bÐ±Ð¾Ñ\x80 Ð²ÐµÑ\x80Ñ\x88Ð¸Ð½"],["Edge Select","Ð\x92Ñ\x8bÐ±Ð¾Ñ\x80 Ñ\x80Ñ\x91Ð±ÐµÑ\x80"],["Face Select","Ð\x92Ñ\x8bÐ±Ð¾Ñ\x80 Ð³Ñ\x80Ð°Ð½ÐµÐ¹"],["Select All","Ð\x92Ñ\x8bÐ±Ñ\x80Ð°Ñ\x82Ñ\x8c Ð²Ñ\x81Ñ\x91"],["Select None","Ð¡Ð½Ñ\x8fÑ\x82Ñ\x8c Ð²Ñ\x8bÐ´ÐµÐ»ÐµÐ½Ð¸Ðµ"],["Invert Selection","Ð\x9eÐ±Ñ\x80Ð°Ñ\x82Ð¸Ñ\x82Ñ\x8c Ð²Ñ\x8bÐ´ÐµÐ»ÐµÐ½Ð¸Ðµ"],["Select Linked","Ð\x92Ñ\x8bÐ±Ñ\x80Ð°Ñ\x82Ñ\x8c Ñ\x81Ð²Ñ\x8fÐ·Ð°Ð½Ð½Ð¾Ðµ"],["Inset Faces","Ð\x92Ñ\x81Ñ\x82Ð°Ð²ÐºÐ° Ð³Ñ\x80Ð°Ð½ÐµÐ¹"],["Bevel Edges","Ð¤Ð°Ñ\x81ÐºÐ° Ñ\x80Ñ\x91Ð±ÐµÑ\x80"],["Merge at Center","Ð¡Ð»Ð¸Ñ\x82Ñ\x8c Ð² Ñ\x86ÐµÐ½Ñ\x82Ñ\x80Ðµ"],["Merge by Distance","Ð¡Ð»Ð¸Ñ\x82Ñ\x8c Ð¿Ð¾ Ñ\x80Ð°Ñ\x81Ñ\x81Ñ\x82Ð¾Ñ\x8fÐ½Ð¸Ñ\x8e"],["Show Hidden","Ð\x9fÐ¾ÐºÐ°Ð·Ð°Ñ\x82Ñ\x8c Ñ\x81ÐºÑ\x80Ñ\x8bÑ\x82Ð¾Ðµ"],["Bridge Faces","Ð¡Ð¾ÐµÐ´Ð¸Ð½Ð¸Ñ\x82Ñ\x8c Ð³Ñ\x80Ð°Ð½Ð¸"],["Flip Normals","Ð\x92Ñ\x8bÐ²ÐµÑ\x80Ð½Ñ\x83Ñ\x82Ñ\x8c Ð½Ð¾Ñ\x80Ð¼Ð°Ð»Ð¸"],["Flip X","Ð\x9eÑ\x82Ñ\x80Ð°Ð·Ð¸Ñ\x82Ñ\x8c X"],["Symmetrize X","Ð¡Ð¸Ð¼Ð¼ÐµÑ\x82Ñ\x80Ð¸Ñ\x8f X"],["Cursor to Selected","Ð\x9aÑ\x83Ñ\x80Ñ\x81Ð¾Ñ\x80 Ðº Ð²Ñ\x8bÐ±Ñ\x80Ð°Ð½Ð½Ð¾Ð¼Ñ\x83"],["Selected to Cursor","Ð\x92Ñ\x8bÐ±Ñ\x80Ð°Ð½Ð½Ð¾Ðµ Ðº ÐºÑ\x83Ñ\x80Ñ\x81Ð¾Ñ\x80Ñ\x83"],["Reset Cursor","Ð¡Ð±Ñ\x80Ð¾Ñ\x81Ð¸Ñ\x82Ñ\x8c ÐºÑ\x83Ñ\x80Ñ\x81Ð¾Ñ\x80"],["Pivot: Center","Ð\x9eÐ¿Ð¾Ñ\x80Ð°: Ñ\x86ÐµÐ½Ñ\x82Ñ\x80"],["Pivot: 3D Cursor","Ð\x9eÐ¿Ð¾Ñ\x80Ð°: 3D-ÐºÑ\x83Ñ\x80Ñ\x81Ð¾Ñ\x80"],["Pivot Point","Ð¢Ð¾Ñ\x87ÐºÐ° Ð¾Ð¿Ð¾Ñ\x80Ñ\x8b"],["Nothing selected","Ð\x9dÐ¸Ñ\x87ÐµÐ³Ð¾ Ð½Ðµ Ð²Ñ\x8bÐ±Ñ\x80Ð°Ð½Ð¾"],["Select something in Edit Mode first","Ð¡Ð½Ð°Ñ\x87Ð°Ð»Ð° Ð²Ñ\x8bÐ±ÐµÑ\x80Ð¸Ñ\x82Ðµ Ñ\x87Ñ\x82Ð¾-Ð½Ð¸Ð±Ñ\x83Ð´Ñ\x8c Ð² Ñ\x80ÐµÐ¶Ð¸Ð¼Ðµ Ð¿Ñ\x80Ð°Ð²ÐºÐ¸"],["Select at least two points","Ð\x92Ñ\x8bÐ±ÐµÑ\x80Ð¸Ñ\x82Ðµ Ñ\x85Ð¾Ñ\x82Ñ\x8f Ð±Ñ\x8b Ð´Ð²Ðµ Ñ\x82Ð¾Ñ\x87ÐºÐ¸"],["%d points merged","Ð¡Ð»Ð¸Ñ\x82Ð¾ Ñ\x82Ð¾Ñ\x87ÐµÐº: %d"],["No points close enough to merge","Ð\x9dÐµÑ\x82 Ð´Ð¾Ñ\x81Ñ\x82Ð°Ñ\x82Ð¾Ñ\x87Ð½Ð¾ Ð±Ð»Ð¸Ð·ÐºÐ¸Ñ\x85 Ñ\x82Ð¾Ñ\x87ÐµÐº"],["Select at least three points or an open edge","Ð\x92Ñ\x8bÐ±ÐµÑ\x80Ð¸Ñ\x82Ðµ Ñ\x85Ð¾Ñ\x82Ñ\x8f Ð±Ñ\x8b Ñ\x82Ñ\x80Ð¸ Ñ\x82Ð¾Ñ\x87ÐºÐ¸ Ð¸Ð»Ð¸ Ð¾Ñ\x82ÐºÑ\x80Ñ\x8bÑ\x82Ð¾Ðµ Ñ\x80ÐµÐ±Ñ\x80Ð¾"],["%d faces added","Ð\x94Ð¾Ð±Ð°Ð²Ð»ÐµÐ½Ð¾ Ð³Ñ\x80Ð°Ð½ÐµÐ¹: %d"],["Select two faces with the same number of corners","Ð\x92Ñ\x8bÐ±ÐµÑ\x80Ð¸Ñ\x82Ðµ Ð´Ð²Ðµ Ð³Ñ\x80Ð°Ð½Ð¸ Ñ\x81 Ñ\x80Ð°Ð²Ð½Ñ\x8bÐ¼ Ñ\x87Ð¸Ñ\x81Ð»Ð¾Ð¼ Ñ\x83Ð³Ð»Ð¾Ð²"],["Can't separate the whole object","Ð\x9dÐµÐ»Ñ\x8cÐ·Ñ\x8f Ð¾Ñ\x82Ð´ÐµÐ»Ð¸Ñ\x82Ñ\x8c Ð²ÐµÑ\x81Ñ\x8c Ð¾Ð±Ñ\x8aÐµÐºÑ\x82"],["Copied the +X side to -X","Ð¡Ñ\x82Ð¾Ñ\x80Ð¾Ð½Ð° +X Ñ\x81ÐºÐ¾Ð¿Ð¸Ñ\x80Ð¾Ð²Ð°Ð½Ð° Ð½Ð° -X"],["Nothing on the +X side (right of the blue line)","Ð\x9dÐ° Ñ\x81Ñ\x82Ð¾Ñ\x80Ð¾Ð½Ðµ +X Ð½Ð¸Ñ\x87ÐµÐ³Ð¾ Ð½ÐµÑ\x82 (Ñ\x81Ð¿Ñ\x80Ð°Ð²Ð° Ð¾Ñ\x82 Ñ\x81Ð¸Ð½ÐµÐ¹ Ð»Ð¸Ð½Ð¸Ð¸)"],["Can't inset the whole object","Ð\x9dÐµÐ»Ñ\x8cÐ·Ñ\x8f Ñ\x81Ð´ÐµÐ»Ð°Ñ\x82Ñ\x8c Ð²Ñ\x81Ñ\x82Ð°Ð²ÐºÑ\x83 Ð½Ð° Ð²ÐµÑ\x81Ñ\x8c Ð¾Ð±Ñ\x8aÐµÐºÑ\x82"],["Select one or more edges to bevel","Ð\x92Ñ\x8bÐ±ÐµÑ\x80Ð¸Ñ\x82Ðµ Ñ\x80Ñ\x91Ð±Ñ\x80Ð° Ð´Ð»Ñ\x8f Ñ\x84Ð°Ñ\x81ÐºÐ¸"],["%d hidden, %s shows them again","Ð¡ÐºÑ\x80Ñ\x8bÑ\x82Ð¾: %d, Ð¿Ð¾ÐºÐ°Ð·Ð°Ñ\x82Ñ\x8c Ñ\x81Ð½Ð¾Ð²Ð°: %s"],["%d selected","Ð\x92Ñ\x8bÐ±Ñ\x80Ð°Ð½Ð¾: %d"],["%d objects","Ð\x9eÐ±Ñ\x8aÐµÐºÑ\x82Ð¾Ð²: %d"],["Move the mouse or type a number, click: confirm, Esc: cancel","Ð\x94Ð²Ð¸Ð³Ð°Ð¹Ñ\x82Ðµ Ð¼Ñ\x8bÑ\x88Ñ\x8c Ð¸Ð»Ð¸ Ð²Ð²ÐµÐ´Ð¸Ñ\x82Ðµ Ñ\x87Ð¸Ñ\x81Ð»Ð¾, Ñ\x89ÐµÐ»Ñ\x87Ð¾Ðº: Ð³Ð¾Ñ\x82Ð¾Ð²Ð¾, Esc: Ð¾Ñ\x82Ð¼ÐµÐ½Ð°"],["%d cuts (wheel), click a face to cut, Esc: cancel","Ð\xa0Ð°Ð·Ñ\x80ÐµÐ·Ð¾Ð²: %d (ÐºÐ¾Ð»ÐµÑ\x81Ð¾), Ñ\x89Ñ\x91Ð»ÐºÐ½Ð¸Ñ\x82Ðµ Ð³Ñ\x80Ð°Ð½Ñ\x8c, Esc: Ð¾Ñ\x82Ð¼ÐµÐ½Ð°"],["3D: merge","3D: Ñ\x81Ð»Ð¸Ñ\x8fÐ½Ð¸Ðµ"],["3D: fill","3D: Ð·Ð°Ð¿Ð¾Ð»Ð½ÐµÐ½Ð¸Ðµ"],["3D: bridge","3D: Ñ\x81Ð¾ÐµÐ´Ð¸Ð½ÐµÐ½Ð¸Ðµ"],["3D: subdivide","3D: Ð¿Ð¾Ð´Ñ\x80Ð°Ð·Ð´ÐµÐ»ÐµÐ½Ð¸Ðµ"],["3D: flip normals","3D: Ð½Ð¾Ñ\x80Ð¼Ð°Ð»Ð¸"],["3D: separate","3D: Ð¾Ñ\x82Ð´ÐµÐ»ÐµÐ½Ð¸Ðµ"],["3D: symmetrize","3D: Ñ\x81Ð¸Ð¼Ð¼ÐµÑ\x82Ñ\x80Ð¸Ñ\x8f"],["3D: inset","3D: Ð²Ñ\x81Ñ\x82Ð°Ð²ÐºÐ° Ð³Ñ\x80Ð°Ð½ÐµÐ¹"],["3D: bevel","3D: Ñ\x84Ð°Ñ\x81ÐºÐ°"],["3D: hide","3D: Ñ\x81ÐºÑ\x80Ñ\x8bÑ\x82Ð¸Ðµ"],["3D: show","3D: Ð¿Ð¾ÐºÐ°Ð·"],["3D: flip","3D: Ð¾Ñ\x82Ñ\x80Ð°Ð¶ÐµÐ½Ð¸Ðµ"],["Color Panel","Ð\x9fÐ°Ð½ÐµÐ»Ñ\x8c Ñ\x86Ð²ÐµÑ\x82Ð¾Ð²"],["Paint Bucket","Ð\x97Ð°Ð»Ð¸Ð²ÐºÐ°"],["Swap Colors","Ð\x9fÐ¾Ð¼ÐµÐ½Ñ\x8fÑ\x82Ñ\x8c Ñ\x86Ð²ÐµÑ\x82Ð°"],["Next File","Ð¡Ð»ÐµÐ´Ñ\x83Ñ\x8eÑ\x89Ð¸Ð¹ Ñ\x84Ð°Ð¹Ð»"],["Previous File","Ð\x9fÑ\x80ÐµÐ´Ñ\x8bÐ´Ñ\x83Ñ\x89Ð¸Ð¹ Ñ\x84Ð°Ð¹Ð»"],["Open Files","Ð\x9eÑ\x82ÐºÑ\x80Ñ\x8bÑ\x82Ñ\x8bÐµ Ñ\x84Ð°Ð¹Ð»Ñ\x8b"],["More Files (%d/%d)","Ð\x95Ñ\x89Ñ\x91 Ñ\x84Ð°Ð¹Ð»Ñ\x8b (%d/%d)"],["3D: paint key","3D: ÐºÐ»Ñ\x8eÑ\x87 Ñ\x80Ð¸Ñ\x81Ñ\x83Ð½ÐºÐ°"],["Paint key at frame %d","Ð\x9aÐ»Ñ\x8eÑ\x87 Ñ\x80Ð¸Ñ\x81Ñ\x83Ð½ÐºÐ° Ð² ÐºÐ°Ð´Ñ\x80Ðµ %d"],["Insert Key","Ð\x92Ñ\x81Ñ\x82Ð°Ð²Ð¸Ñ\x82Ñ\x8c ÐºÐ»Ñ\x8eÑ\x87"],["Previous Frame","Ð\x9fÑ\x80ÐµÐ´Ñ\x8bÐ´Ñ\x83Ñ\x89Ð¸Ð¹ ÐºÐ°Ð´Ñ\x80"],["Next Frame","Ð¡Ð»ÐµÐ´Ñ\x83Ñ\x8eÑ\x89Ð¸Ð¹ ÐºÐ°Ð´Ñ\x80"],["Previous Key","Ð\x9fÑ\x80ÐµÐ´Ñ\x8bÐ´Ñ\x83Ñ\x89Ð¸Ð¹ ÐºÐ»Ñ\x8eÑ\x87"],["Next Key","Ð¡Ð»ÐµÐ´Ñ\x83Ñ\x8eÑ\x89Ð¸Ð¹ ÐºÐ»Ñ\x8eÑ\x87"],["Paste Pose Flipped","Ð\x92Ñ\x81Ñ\x82Ð°Ð²Ð¸Ñ\x82Ñ\x8c Ð¿Ð¾Ð·Ñ\x83 Ð·ÐµÑ\x80ÐºÐ°Ð»Ñ\x8cÐ½Ð¾"],["Reset Pose","Ð¡Ð±Ñ\x80Ð¾Ñ\x81Ð¸Ñ\x82Ñ\x8c Ð¿Ð¾Ð·Ñ\x83"],["Set Parent","Ð\x9dÐ°Ð·Ð½Ð°Ñ\x87Ð¸Ñ\x82Ñ\x8c Ñ\x80Ð¾Ð´Ð¸Ñ\x82ÐµÐ»Ñ\x8f"],["Clear Parent","Ð£Ð±Ñ\x80Ð°Ñ\x82Ñ\x8c Ñ\x80Ð¾Ð´Ð¸Ñ\x82ÐµÐ»Ñ\x8f"],["Pose Mode","Ð\x9fÐ¾Ð·Ð°"],["Export Animation (.json)...","Ð\xadÐºÑ\x81Ð¿Ð¾Ñ\x80Ñ\x82 Ð°Ð½Ð¸Ð¼Ð°Ñ\x86Ð¸Ð¸ (.json)..."],["Export Animation","Ð\xadÐºÑ\x81Ð¿Ð¾Ñ\x80Ñ\x82 Ð°Ð½Ð¸Ð¼Ð°Ñ\x86Ð¸Ð¸"],["Two parts are called %s, rename one first","Ð\x94Ð²Ðµ Ñ\x87Ð°Ñ\x81Ñ\x82Ð¸ Ð½Ð°Ð·Ñ\x8bÐ²Ð°Ñ\x8eÑ\x82Ñ\x81Ñ\x8f %s, Ð¿ÐµÑ\x80ÐµÐ¸Ð¼ÐµÐ½Ñ\x83Ð¹Ñ\x82Ðµ Ð¾Ð´Ð½Ñ\x83"],["All animations go in one file. Export the model itself as .obj.","Ð\x92Ñ\x81Ðµ Ð°Ð½Ð¸Ð¼Ð°Ñ\x86Ð¸Ð¸ Ð² Ð¾Ð´Ð½Ð¾Ð¼ Ñ\x84Ð°Ð¹Ð»Ðµ. Ð¡Ð°Ð¼Ñ\x83 Ð¼Ð¾Ð´ÐµÐ»Ñ\x8c Ñ\x8dÐºÑ\x81Ð¿Ð¾Ñ\x80Ñ\x82Ð¸Ñ\x80Ñ\x83Ð¹Ñ\x82Ðµ Ð² .obj."],["%s | %s move, %s rotate, %s scale: makes a key | %s play | %s copy the pose","%s | %s Ñ\x81Ð´Ð²Ð¸Ð³, %s Ð¿Ð¾Ð²Ð¾Ñ\x80Ð¾Ñ\x82, %s Ð¼Ð°Ñ\x81Ñ\x88Ñ\x82Ð°Ð±: Ñ\x81Ð¾Ð·Ð´Ð°Ñ\x8eÑ\x82 ÐºÐ»Ñ\x8eÑ\x87 | %s Ð¿Ñ\x83Ñ\x81Ðº | %s ÐºÐ¾Ð¿Ð¸Ñ\x8f Ð¿Ð¾Ð·Ñ\x8b"],["Open the timeline first (%s)","Ð¡Ð½Ð°Ñ\x87Ð°Ð»Ð° Ð¾Ñ\x82ÐºÑ\x80Ð¾Ð¹Ñ\x82Ðµ Ñ\x82Ð°Ð¹Ð¼Ð»Ð°Ð¹Ð½ (%s)"],["Not saved yet, press %s to key this pose","Ð\x95Ñ\x89Ñ\x91 Ð½Ðµ Ñ\x81Ð¾Ñ\x85Ñ\x80Ð°Ð½ÐµÐ½Ð¾, Ð½Ð°Ð¶Ð¼Ð¸Ñ\x82Ðµ %s, Ñ\x87Ñ\x82Ð¾Ð±Ñ\x8b Ð¿Ð¾Ñ\x81Ñ\x82Ð°Ð²Ð¸Ñ\x82Ñ\x8c ÐºÐ»Ñ\x8eÑ\x87"],["%d keys at frame %d","Ð\x9aÐ»Ñ\x8eÑ\x87ÐµÐ¹: %d, ÐºÐ°Ð´Ñ\x80 %d"],["%d keys deleted","Ð£Ð´Ð°Ð»ÐµÐ½Ð¾ ÐºÐ»Ñ\x8eÑ\x87ÐµÐ¹: %d"],["No key here","Ð\x97Ð´ÐµÑ\x81Ñ\x8c Ð½ÐµÑ\x82 ÐºÐ»Ñ\x8eÑ\x87Ð°"],["%d keys copied","Ð¡ÐºÐ¾Ð¿Ð¸Ñ\x80Ð¾Ð²Ð°Ð½Ð¾ ÐºÐ»Ñ\x8eÑ\x87ÐµÐ¹: %d"],["Pose of %d parts copied","Ð¡ÐºÐ¾Ð¿Ð¸Ñ\x80Ð¾Ð²Ð°Ð½Ð° Ð¿Ð¾Ð·Ð°, Ñ\x87Ð°Ñ\x81Ñ\x82ÐµÐ¹: %d"],["Nothing to paste, copy a pose first","Ð\x9dÐµÑ\x87ÐµÐ³Ð¾ Ð²Ñ\x81Ñ\x82Ð°Ð²Ð»Ñ\x8fÑ\x82Ñ\x8c, Ñ\x81Ð½Ð°Ñ\x87Ð°Ð»Ð° Ñ\x81ÐºÐ¾Ð¿Ð¸Ñ\x80Ñ\x83Ð¹Ñ\x82Ðµ Ð¿Ð¾Ð·Ñ\x83"],["Select the parts, then Shift click the parent last","Ð\x92Ñ\x8bÐ±ÐµÑ\x80Ð¸Ñ\x82Ðµ Ñ\x87Ð°Ñ\x81Ñ\x82Ð¸, Ð¿Ð¾Ñ\x81Ð»ÐµÐ´Ð½Ð¸Ð¼ Shift+Ñ\x89ÐµÐ»Ñ\x87Ð¾Ðº Ð¿Ð¾ Ñ\x80Ð¾Ð´Ð¸Ñ\x82ÐµÐ»Ñ\x8e"],["%s is already under %s","%s Ñ\x83Ð¶Ðµ Ð¿Ð¾Ð´Ñ\x87Ð¸Ð½Ñ\x91Ð½ %s"],["%d parts now follow %s","Ð§Ð°Ñ\x81Ñ\x82ÐµÐ¹: %d, Ñ\x82ÐµÐ¿ÐµÑ\x80Ñ\x8c Ñ\x81Ð»ÐµÐ´Ñ\x83Ñ\x8eÑ\x82 Ð·Ð° %s"],["This part now turns around the orange dot","Ð¢ÐµÐ¿ÐµÑ\x80Ñ\x8c Ñ\x87Ð°Ñ\x81Ñ\x82Ñ\x8c Ð²Ñ\x80Ð°Ñ\x89Ð°ÐµÑ\x82Ñ\x81Ñ\x8f Ð²Ð¾ÐºÑ\x80Ñ\x83Ð³ Ð¾Ñ\x80Ð°Ð½Ð¶ÐµÐ²Ð¾Ð¹ Ñ\x82Ð¾Ñ\x87ÐºÐ¸"],["Name:","Ð\x98Ð¼Ñ\x8f:"],["Frames:","Ð\x9aÐ°Ð´Ñ\x80Ñ\x8b:"],["FPS:","FPS:"],["New Animation","Ð\x9dÐ¾Ð²Ð°Ñ\x8f Ð°Ð½Ð¸Ð¼Ð°Ñ\x86Ð¸Ñ\x8f"],["New Animation...","Ð\x9dÐ¾Ð²Ð°Ñ\x8f Ð°Ð½Ð¸Ð¼Ð°Ñ\x86Ð¸Ñ\x8f..."],["Duplicate Animation...","Ð\x94Ñ\x83Ð±Ð»Ð¸Ñ\x80Ð¾Ð²Ð°Ñ\x82Ñ\x8c Ð°Ð½Ð¸Ð¼Ð°Ñ\x86Ð¸Ñ\x8e..."],["Animation Settings...","Ð\x9dÐ°Ñ\x81Ñ\x82Ñ\x80Ð¾Ð¹ÐºÐ¸ Ð°Ð½Ð¸Ð¼Ð°Ñ\x86Ð¸Ð¸..."],["Animation Settings","Ð\x9dÐ°Ñ\x81Ñ\x82Ñ\x80Ð¾Ð¹ÐºÐ¸ Ð°Ð½Ð¸Ð¼Ð°Ñ\x86Ð¸Ð¸"],["Delete Animation","Ð£Ð´Ð°Ð»Ð¸Ñ\x82Ñ\x8c Ð°Ð½Ð¸Ð¼Ð°Ñ\x86Ð¸Ñ\x8e"],["Delete Keys","Ð£Ð´Ð°Ð»Ð¸Ñ\x82Ñ\x8c ÐºÐ»Ñ\x8eÑ\x87Ð¸"],["Select All Keys","Ð\x92Ñ\x8bÐ±Ñ\x80Ð°Ñ\x82Ñ\x8c Ð²Ñ\x81Ðµ ÐºÐ»Ñ\x8eÑ\x87Ð¸"],["Onion Skin","Ð\x9aÐ°Ð»Ñ\x8cÐºÐ°"],["Auto Key","Ð\x90Ð²Ñ\x82Ð¾ÐºÐ»Ñ\x8eÑ\x87"],["Copy Pose","Ð\x9aÐ¾Ð¿Ð¸Ñ\x80Ð¾Ð²Ð°Ñ\x82Ñ\x8c Ð¿Ð¾Ð·Ñ\x83"],["Paste Pose","Ð\x92Ñ\x81Ñ\x82Ð°Ð²Ð¸Ñ\x82Ñ\x8c Ð¿Ð¾Ð·Ñ\x83"],["Origin to 3D Cursor","Ð¦ÐµÐ½Ñ\x82Ñ\x80 Ðº 3D-ÐºÑ\x83Ñ\x80Ñ\x81Ð¾Ñ\x80Ñ\x83"],["Origin to Selected","Ð¦ÐµÐ½Ñ\x82Ñ\x80 Ðº Ð²Ñ\x8bÐ±Ñ\x80Ð°Ð½Ð½Ð¾Ð¼Ñ\x83"],["Origin to Center","Ð¦ÐµÐ½Ñ\x82Ñ\x80 Ð² Ñ\x81ÐµÑ\x80ÐµÐ´Ð¸Ð½Ñ\x83"],["3D: insert key","3D: Ð²Ñ\x81Ñ\x82Ð°Ð²ÐºÐ° ÐºÐ»Ñ\x8eÑ\x87Ð°"],["3D: delete keys","3D: Ñ\x83Ð´Ð°Ð»ÐµÐ½Ð¸Ðµ ÐºÐ»Ñ\x8eÑ\x87ÐµÐ¹"],["3D: key type","3D: Ñ\x82Ð¸Ð¿ ÐºÐ»Ñ\x8eÑ\x87Ð°"],["3D: paste pose","3D: Ð²Ñ\x81Ñ\x82Ð°Ð²ÐºÐ° Ð¿Ð¾Ð·Ñ\x8b"],["3D: reset pose","3D: Ñ\x81Ð±Ñ\x80Ð¾Ñ\x81 Ð¿Ð¾Ð·Ñ\x8b"],["3D: parent","3D: Ñ\x80Ð¾Ð´Ð¸Ñ\x82ÐµÐ»Ñ\x8c"],["3D: clear parent","3D: Ð±ÐµÐ· Ñ\x80Ð¾Ð´Ð¸Ñ\x82ÐµÐ»Ñ\x8f"],["3D: origin","3D: Ñ\x86ÐµÐ½Ñ\x82Ñ\x80"],["3D: new animation","3D: Ð½Ð¾Ð²Ð°Ñ\x8f Ð°Ð½Ð¸Ð¼Ð°Ñ\x86Ð¸Ñ\x8f"],["3D: delete animation","3D: Ñ\x83Ð´Ð°Ð»ÐµÐ½Ð¸Ðµ Ð°Ð½Ð¸Ð¼Ð°Ñ\x86Ð¸Ð¸"],["3D: animation settings","3D: Ð½Ð°Ñ\x81Ñ\x82Ñ\x80Ð¾Ð¹ÐºÐ¸ Ð°Ð½Ð¸Ð¼Ð°Ñ\x86Ð¸Ð¸"],["3D: move keys","3D: Ñ\x81Ð´Ð²Ð¸Ð³ ÐºÐ»Ñ\x8eÑ\x87ÐµÐ¹"],["3D: pose","3D: Ð¿Ð¾Ð·Ð°"],["%d objects in %s","Ð\x9eÐ±Ñ\x8aÐµÐºÑ\x82Ð¾Ð²: %d, Ð³Ñ\x80Ñ\x83Ð¿Ð¿Ð° %s"],["%s is locked","%s: Ð·Ð°Ð±Ð»Ð¾ÐºÐ¸Ñ\x80Ð¾Ð²Ð°Ð½Ð¾"],[", bones are not supported, it stands still",", ÐºÐ¾Ñ\x81Ñ\x82Ð¸ Ð½Ðµ Ð¿Ð¾Ð´Ð´ÐµÑ\x80Ð¶Ð¸Ð²Ð°Ñ\x8eÑ\x82Ñ\x81Ñ\x8f, Ð¼Ð¾Ð´ÐµÐ»Ñ\x8c Ð½ÐµÐ¿Ð¾Ð´Ð²Ð¸Ð¶Ð½Ð°"],["3D: extrude","3D: Ð²Ñ\x8bÐ´Ð°Ð²Ð»Ð¸Ð²Ð°Ð½Ð¸Ðµ"],["3D: group","3D: Ð³Ñ\x80Ñ\x83Ð¿Ð¿Ð°"],["3D: import GLB","3D: Ð¸Ð¼Ð¿Ð¾Ñ\x80Ñ\x82 GLB"],["3D: lock","3D: Ð±Ð»Ð¾ÐºÐ¸Ñ\x80Ð¾Ð²ÐºÐ°"],["3D: mirror","3D: Ð·ÐµÑ\x80ÐºÐ°Ð»Ð¾"],["Apply Mirror","Ð\x9fÑ\x80Ð¸Ð¼ÐµÐ½Ð¸Ñ\x82Ñ\x8c Ð·ÐµÑ\x80ÐºÐ°Ð»Ð¾"],["Biggest texture:","Ð\x9cÐ°ÐºÑ\x81. Ñ\x82ÐµÐºÑ\x81Ñ\x82Ñ\x83Ñ\x80Ð°:"],["Both halves are real now","Ð¢ÐµÐ¿ÐµÑ\x80Ñ\x8c Ð¾Ð±Ðµ Ð¿Ð¾Ð»Ð¾Ð²Ð¸Ð½Ñ\x8b Ð½Ð°Ñ\x81Ñ\x82Ð¾Ñ\x8fÑ\x89Ð¸Ðµ"],["Bring the textures and colors too","Ð\x92Ð·Ñ\x8fÑ\x82Ñ\x8c Ñ\x82ÐµÐºÑ\x81Ñ\x82Ñ\x83Ñ\x80Ñ\x8b Ð¸ Ñ\x86Ð²ÐµÑ\x82Ð°"],["Could not read %s","Ð\x9dÐµ Ñ\x83Ð´Ð°Ð»Ð¾Ñ\x81Ñ\x8c Ð¿Ñ\x80Ð¾Ñ\x87Ð¸Ñ\x82Ð°Ñ\x82Ñ\x8c %s"],["Example Model: %s","Ð\x9fÑ\x80Ð¸Ð¼ÐµÑ\x80 Ð¼Ð¾Ð´ÐµÐ»Ð¸: %s"],["Grid %s","Ð¡ÐµÑ\x82ÐºÐ° %s"],["Import GLB","Ð\x98Ð¼Ð¿Ð¾Ñ\x80Ñ\x82 GLB"],["Import glTF (.glb)...","Ð\x98Ð¼Ð¿Ð¾Ñ\x80Ñ\x82 glTF (.glb)..."],["Mirror Modifier","Ð\x9cÐ¾Ð´Ð¸Ñ\x84Ð¸ÐºÐ°Ñ\x82Ð¾Ñ\x80 Â«Ð\x97ÐµÑ\x80ÐºÐ°Ð»Ð¾Â»"],["Mirror off","Ð\x97ÐµÑ\x80ÐºÐ°Ð»Ð¾ Ð²Ñ\x8bÐºÐ»Ñ\x8eÑ\x87ÐµÐ½Ð¾"],["Model one half, the other side of the blue line makes itself","Ð\x94ÐµÐ»Ð°Ð¹Ñ\x82Ðµ Ð¾Ð´Ð½Ñ\x83 Ð¿Ð¾Ð»Ð¾Ð²Ð¸Ð½Ñ\x83, Ð²Ñ\x82Ð¾Ñ\x80Ð°Ñ\x8f Ð·Ð° Ñ\x81Ð¸Ð½ÐµÐ¹ Ð»Ð¸Ð½Ð¸ÐµÐ¹ Ð¿Ð¾Ñ\x8fÐ²Ð¸Ñ\x82Ñ\x81Ñ\x8f Ñ\x81Ð°Ð¼Ð°"],["Object List","Ð¡Ð¿Ð¸Ñ\x81Ð¾Ðº Ð¾Ð±Ñ\x8aÐµÐºÑ\x82Ð¾Ð²"],["Press %s to play, the animations are in the timeline","%s: Ð¿Ñ\x83Ñ\x81Ðº, Ð°Ð½Ð¸Ð¼Ð°Ñ\x86Ð¸Ð¸ Ð½Ð° Ñ\x82Ð°Ð¹Ð¼Ð»Ð°Ð¹Ð½Ðµ"],["Rename Group","Ð\x9fÐµÑ\x80ÐµÐ¸Ð¼ÐµÐ½Ð¾Ð²Ð°Ñ\x82Ñ\x8c Ð³Ñ\x80Ñ\x83Ð¿Ð¿Ñ\x83"],["The data is in other files, export it as one .glb","Ð\x94Ð°Ð½Ð½Ñ\x8bÐµ Ð² Ð´Ñ\x80Ñ\x83Ð³Ð¸Ñ\x85 Ñ\x84Ð°Ð¹Ð»Ð°Ñ\x85, Ñ\x8dÐºÑ\x81Ð¿Ð¾Ñ\x80Ñ\x82Ð¸Ñ\x80Ñ\x83Ð¹Ñ\x82Ðµ Ð¾Ð´Ð½Ð¸Ð¼ .glb"],["This file is compressed (%s), export it without compression","Ð¤Ð°Ð¹Ð» Ñ\x81Ð¶Ð°Ñ\x82 (%s), Ñ\x8dÐºÑ\x81Ð¿Ð¾Ñ\x80Ñ\x82Ð¸Ñ\x80Ñ\x83Ð¹Ñ\x82Ðµ Ð±ÐµÐ· Ñ\x81Ð¶Ð°Ñ\x82Ð¸Ñ\x8f"],["This is not a .glb file","Ð\xadÑ\x82Ð¾ Ð½Ðµ Ñ\x84Ð°Ð¹Ð» .glb"],["This model has %d triangles, it has to be under %d","Ð\x92 Ð¼Ð¾Ð´ÐµÐ»Ð¸ %d Ñ\x82Ñ\x80ÐµÑ\x83Ð³Ð¾Ð»Ñ\x8cÐ½Ð¸ÐºÐ¾Ð², Ð½Ñ\x83Ð¶Ð½Ð¾ Ð¼ÐµÐ½Ñ\x8cÑ\x88Ðµ %d"],["This object has no mirror","Ð£ Ð¾Ð±Ñ\x8aÐµÐºÑ\x82Ð° Ð½ÐµÑ\x82 Ð·ÐµÑ\x80ÐºÐ°Ð»Ð°"],["Unlock All","Ð\xa0Ð°Ð·Ð±Ð»Ð¾ÐºÐ¸Ñ\x80Ð¾Ð²Ð°Ñ\x82Ñ\x8c Ð²Ñ\x81Ñ\x91"]]);
let KO=$tab(new T(),[["Edit","í\x8e¸ì§\x91"],["Object","ì\x98¤ë¸\x8cì\xa0\x9dí\x8a¸"],["Paint","ì¹\xa0í\x95\x98ê¸°"],["Move","ì\x9d´ë\x8f\x99"],["Scale","í\x81¬ê¸°"],["Rotate","í\x9a\x8cì\xa0\x84"],["Cancel","ì·¨ì\x86\x8c"],["OK","í\x99\x95ì\x9d¸"],["Join","í\x95©ì¹\x98ê¸°"],["Unwrap","í\x8e¼ì¹\x98ê¸°"],["Export","ë\x82´ë³´ë\x82´ê¸°"],["Import","ê°\x80ì\xa0¸ì\x98¤ê¸°"],["off","ë\x81\x94"],["Cube","ì\xa0\x95ì\x9c¡ë©´ì²´"],["Plane","í\x8f\x89ë©´"],["Seconds","ì´\x88"],["Background","ë°°ê²½"],["Show","ë³´ì\x9d´ê¸°"],["Opacity","ë¶\x88í\x88¬ëª\x85ë\x8f\x84"],["Touchpad","í\x84°ì¹\x98í\x8c¨ë\x93\x9c"],["IK","IK"],["Copy","ë³µì\x82¬"],["Paste","ë¶\x99ì\x97¬ë\x84£ê¸°"],["Duplicate","ë³µì\xa0\x9c"],["Perspective","ì\x9b\x90ê·¼"],["Orthographic","ì§\x81êµ\x90"],["Lighting","ì¡°ëª\x85"],["Add","ì¶\x94ê°\x80"],["File","í\x8c\x8cì\x9d¼"],["Ortho","ì§\x81êµ\x90"],["View","ë³´ê¸°"],["Cylinder","ì\x9b\x90ê¸°ë\x91¥"],["FRONT","ì\x95\x9e"],["BACK","ë\x92¤"],["RIGHT","ì\x9a°"],["LEFT","ì¢\x8c"],["TOP","ì\x9c\x84"],["BOTTOM","ì\x95\x84ë\x9e\x98"],["Delete","ì\x82\xadì\xa0\x9c"],["Rename","ì\x9d´ë¦\x84 ë³\x80ê²½"],["Fullscreen","ì\xa0\x84ì²´ í\x99\x94ë©´"],["Close","ë\x8b«ê¸°"],["Inset","ì\x95\x88ìª½ ë©´"],["Bevel","ê¹\x8eê¸°"],["Fill","ë©´ ì±\x84ì\x9a°ê¸°"],["Separate","ë¶\x84ë¦¬"],["Hide","ì\x88¨ê¸°ê¸°"],["Subdivide","ì\x84¸ë¶\x84í\x99\x94"],["Mesh","ë©\x94ì\x8b\x9c"],["Select","ì\x84\xa0í\x83\x9d"],["Cone","ì\x9b\x90ë¿\x94"],["Sphere","êµ¬"],["Torus","ë\x8f\x84ë\x84\x9b"],["Timeline","í\x83\x80ì\x9e\x84ë\x9d¼ì\x9d¸"],["Pencil","ì\x97°í\x95\x84"],["Eraser","ì§\x80ì\x9a°ê°\x9c"],["Eyedropper","ì\x8a¤í\x8f¬ì\x9d´í\x8a¸"],["Size","í\x81¬ê¸°"],["Play","ì\x9e¬ì\x83\x9d"],["Pose","í\x8f¬ì¦\x88"],["Animation","ì\x95\xa0ë\x8b\x88ë©\x94ì\x9d´ì\x85\x98"],["Anim","ì\x95\xa0ë\x8b\x88"],["Loop","ë°\x98ë³µ"],["Smooth","ë¶\x80ë\x93\x9cë\x9f½ê²\x8c"],["Linear","ì\x84\xa0í\x98\x95"],["Hold","ê³\xa0ì\xa0\x95"],["Animations","ì\x95\xa0ë\x8b\x88ë©\x94ì\x9d´ì\x85\x98 ëª©ë¡\x9d"],["Extrude","ë\x8f\x8cì¶\x9c"],["Group","ê·¸ë£¹"],["Lock","ì\x9e\xa0ê·¸ê¸°"],["Objects","ì\x98¤ë¸\x8cì\xa0\x9dí\x8a¸"],["Spline","ì\x8a¤í\x94\x8cë\x9d¼ì\x9d¸"],["Ungroup","ê·¸ë£¹ í\x95´ì\xa0\x9c"],["Fill failed: %s","ì±\x84ì\x9a°ê¸° ì\x8b¤í\x8c¨: %s"],["Paint failed: %s","ì¹\xa0í\x95\x98ê¸° ì\x8b¤í\x8c¨: %s"],["Added %s (low on space, unwrapped at %d px/unit)","%s ì¶\x94ê°\x80ë\x90¨ (ê³µê°\x84 ë¶\x80ì¡±, %d px/ë\x8b¨ì\x9c\x84ë¡\x9c í\x8e¼ì¹¨)"],["Added %s","%s ì¶\x94ê°\x80ë\x90¨"],["%d faces cut","ë©´ %dê°\x9c ì\x9e\x98ë¦¼"],["Copied %s, Ctrl+V to paste","%s ë³µì\x82¬ë\x90¨, Ctrl+Vë¡\x9c ë¶\x99ì\x97¬ë\x84£ê¸°"],["Pasted %s (shares the same texture)","%s ë¶\x99ì\x97¬ë\x84£ì\x9d\x8c (ê°\x99ì\x9d\x80 í\x85\x8dì\x8a¤ì²\x98 ì\x82¬ì\x9a©)"],["Pasted %s with its texture","%s í\x85\x8dì\x8a¤ì²\x98ì\x99\x80 í\x95¨ê»\x98 ë¶\x99ì\x97¬ë\x84£ì\x9d\x8c"],["Name: %s","ì\x9d´ë¦\x84: %s"],["Join %s into:","%s í\x95©ì¹\xa0 ë\x8c\x80ì\x83\x81:"],["Joined %s into %s","%s â\x86\x92 %s í\x95©ì¹¨"],["Deleted %s","%s ì\x82\xadì\xa0\x9cë\x90¨"],["Unwrap %s again?","%s ë\x8b¤ì\x8b\x9c í\x8e¼ì¹\xa0ê¹\x8cì\x9a\x94?"],["Unwrap the whole model again?","ëª¨ë\x8d¸ ì\xa0\x84ì²´ë¥¼ ë\x8b¤ì\x8b\x9c í\x8e¼ì¹\xa0ê¹\x8cì\x9a\x94?"],["Unwrapped (%d px/unit)","í\x8e¼ì¹¨ ì\x99\x84ë£\x8c (%d px/ë\x8b¨ì\x9c\x84)"],["UV Layout","UV ë\xa0\x88ì\x9d´ì\x95\x84ì\x9b\x83"],["Exported: %s","ë\x82´ë³´ë\x83\x84: %s"],[", unwrapped (%d px/unit)",", í\x8e¼ì¹¨ (%d px/ë\x8b¨ì\x9c\x84)"],[", no room for UVs, make the sprite bigger",", UV ê³µê°\x84 ë¶\x80ì¡±, ì\x8a¤í\x94\x84ë\x9d¼ì\x9d´í\x8a¸ë¥¼ í\x82¤ì\x9a°ì\x84¸ì\x9a\x94"],["Imported: %d objects, %d faces%s","ê°\x80ì\xa0¸ì\x98´: ì\x98¤ë¸\x8cì\xa0\x9dí\x8a¸ %dê°\x9c, ë©´ %dê°\x9c%s"],["%d px/unit","%d px/ë\x8b¨ì\x9c\x84"],["New shapes unwrap at %d px/unit","ì\x83\x88 ë\x8f\x84í\x98\x95ì\x9d\x80 %d px/ë\x8b¨ì\x9c\x84ë¡\x9c í\x8e¼ì¹¨"],["Pixel Size %d","í\x94½ì\x85\x80 í\x81¬ê¸° %d"],["Cylinder (%d sides)","ì\x9b\x90ê¸°ë\x91¥ (%dê°\x81)"],["Error: %s","ì\x98¤ë¥\x98: %s"],["View: %s","ì\x8b\x9cì\xa0\x90: %s"],["View: diagonal","ì\x8b\x9cì\xa0\x90: ë\x8c\x80ê°\x81ì\x84\xa0"],["Switched to %s","%s(ì\x9c¼)ë¡\x9c ì\xa0\x84í\x99\x98"],["(new)","(ì\x83\x88 í\x8c\x8cì\x9d¼)"],["3D: move","3D: ì\x9d´ë\x8f\x99"],["3D: scale","3D: í\x81¬ê¸°"],["3D: rotate","3D: í\x9a\x8cì\xa0\x84"],["3D: edit","3D: í\x8e¸ì§\x91"],["3D: fill face","3D: ë©´ ì±\x84ì\x9a°ê¸°"],["3D: add shape","3D: ë\x8f\x84í\x98\x95 ì¶\x94ê°\x80"],["3D: loop cut","3D: ë£¨í\x94\x84 ì»·"],["3D: delete faces","3D: ë©´ ì\x82\xadì\xa0\x9c"],["3D: duplicate","3D: ë³µì\xa0\x9c"],["3D: paste","3D: ë¶\x99ì\x97¬ë\x84£ê¸°"],["3D: rename","3D: ì\x9d´ë¦\x84 ë³\x80ê²½"],["3D: join","3D: í\x95©ì¹\x98ê¸°"],["3D: delete object","3D: ì\x98¤ë¸\x8cì\xa0\x9dí\x8a¸ ì\x82\xadì\xa0\x9c"],["3D: unwrap","3D: í\x8e¼ì¹\x98ê¸°"],["3D: UV layout","3D: UV ë\xa0\x88ì\x9d´ì\x95\x84ì\x9b\x83"],["3D: import OBJ","3D: OBJ ê°\x80ì\xa0¸ì\x98¤ê¸°"],["3D: move faces","3D: ë©´ ì\x9d´ë\x8f\x99"],["Open this model's sprite tab to paint on it.","ì¹\xa0í\x95\x98ë\xa0¤ë©´ ì\x9d´ ëª¨ë\x8d¸ì\x9d\x98 ì\x8a¤í\x94\x84ë\x9d¼ì\x9d´í\x8a¸ í\x83\xadì\x9d\x84 ì\x97¬ì\x84¸ì\x9a\x94."],["No room left on the texture for this shape.","í\x85\x8dì\x8a¤ì²\x98ì\x97\x90 ì\x9d´ ë\x8f\x84í\x98\x95ì\x9d´ ë\x93¤ì\x96´ê°\x88 ê³µê°\x84ì\x9d´ ì\x97\x86ì\x8aµë\x8b\x88ë\x8b¤."],["Make the sprite bigger (Sprite > Canvas Size) or lower px/unit.","ì\x8a¤í\x94\x84ë\x9d¼ì\x9d´í\x8a¸ë¥¼ í\x82¤ì\x9a°ê±°ë\x82\x98 (Sprite > Canvas Size) px/ë\x8b¨ì\x9c\x84ë¥¼ ë\x82®ì¶\x94ì\x84¸ì\x9a\x94."],["Extruded, but no texture space for the sides so edge pixels were stretched","ë\x8f\x8cì¶\x9cë\x90¨, ì\x98\x86ë©´ ê³µê°\x84ì\x9d´ ì\x97\x86ì\x96´ ê°\x80ì\x9e¥ì\x9e\x90ë¦¬ í\x94½ì\x85\x80ì\x9d\x84 ë\x8a\x98ë\xa0¸ì\x8aµë\x8b\x88ë\x8b¤"],["Nothing copied yet, select an object and press Ctrl+C","ë³µì\x82¬í\x95\x9c ê²\x83ì\x9d´ ì\x97\x86ì\x8aµë\x8b\x88ë\x8b¤. ì\x98¤ë¸\x8cì\xa0\x9dí\x8a¸ë¥¼ ì\x84\xa0í\x83\x9dí\x95\x98ê³\xa0 Ctrl+C"],["No texture space, make the sprite bigger or lower px/unit","í\x85\x8dì\x8a¤ì²\x98 ê³µê°\x84 ë¶\x80ì¡±, ì\x8a¤í\x94\x84ë\x9d¼ì\x9d´í\x8a¸ë¥¼ í\x82¤ì\x9a°ê±°ë\x82\x98 px/ë\x8b¨ì\x9c\x84ë¥¼ ë\x82®ì¶\x94ì\x84¸ì\x9a\x94"],["Rename Object","ì\x98¤ë¸\x8cì\xa0\x9dí\x8a¸ ì\x9d´ë¦\x84 ë³\x80ê²½"],["Select the object to join first","í\x95©ì¹\xa0 ì\x98¤ë¸\x8cì\xa0\x9dí\x8a¸ë¥¼ ë¨¼ì\xa0\x80 ì\x84\xa0í\x83\x9dí\x95\x98ì\x84¸ì\x9a\x94"],["No other object to join with","í\x95©ì¹\xa0 ë\x8b¤ë¥¸ ì\x98¤ë¸\x8cì\xa0\x9dí\x8a¸ê°\x80 ì\x97\x86ì\x8aµë\x8b\x88ë\x8b¤"],["Paint on the texture may end up in different places.","í\x85\x8dì\x8a¤ì²\x98ì\x97\x90 ì¹\xa0í\x95\x9c ì\x9c\x84ì¹\x98ê°\x80 ë\x8b¬ë\x9d¼ì§\x88 ì\x88\x98 ì\x9e\x88ì\x8aµë\x8b\x88ë\x8b¤."],["No texture space. Make the sprite bigger or lower px/unit.","í\x85\x8dì\x8a¤ì²\x98 ê³µê°\x84ì\x9d´ ì\x97\x86ì\x8aµë\x8b\x88ë\x8b¤. ì\x8a¤í\x94\x84ë\x9d¼ì\x9d´í\x8a¸ë¥¼ í\x82¤ì\x9a°ê±°ë\x82\x98 px/ë\x8b¨ì\x9c\x84ë¥¼ ë\x82®ì¶\x94ì\x84¸ì\x9a\x94."],["UV layout layer added (hide it before painting)","UV ë\xa0\x88ì\x9d´ì\x95\x84ì\x9b\x83 ë\xa0\x88ì\x9d´ì\x96´ ì¶\x94ê°\x80ë\x90¨ (ì¹\xa0í\x95\x98ê¸° ì\xa0\x84ì\x97\x90 ì\x88¨ê¸°ì\x84¸ì\x9a\x94)"],["Export OBJ","OBJ ë\x82´ë³´ë\x82´ê¸°"],["File:","í\x8c\x8cì\x9d¼:"],["The .mtl and texture .png are saved next to it.",".mtlê³¼ í\x85\x8dì\x8a¤ì²\x98 .pngë\x8f\x84 ê°\x99ì\x9d\x80 ê³³ì\x97\x90 ì\xa0\x80ì\x9e¥ë\x90©ë\x8b\x88ë\x8b¤."],["Import OBJ","OBJ ê°\x80ì\xa0¸ì\x98¤ê¸°"],["Use UVs from the file (unwraps if there are none)","í\x8c\x8cì\x9d¼ì\x9d\x98 UV ì\x82¬ì\x9a© (ì\x97\x86ì\x9c¼ë©´ ì\x83\x88ë¡\x9c í\x8e¼ì¹¨)"],["Fit to ~1.5 units and place on the floor","ì\x95½ 1.5 ë\x8b¨ì\x9c\x84ë¡\x9c ë§\x9eì¶\x94ê³\xa0 ë°\x94ë\x8b¥ì\x97\x90 ë\x86\x93ê¸°"],["Import Wavefront (.obj)...","Wavefront ê°\x80ì\xa0¸ì\x98¤ê¸° (.obj)..."],["Export Wavefront (.obj)...","Wavefront ë\x82´ë³´ë\x82´ê¸° (.obj)..."],["Fly Around","ë\x82\xa0ì\x95\x84ë\x8b¤ë\x8b\x88ê¸°"],["UV Editor","UV í\x8e¸ì§\x91ê¸°"],["Turn 90Â°","90Â° í\x9a\x8cì\xa0\x84"],["Flip Y","Y ë\x92¤ì§\x91ê¸°"],["x 1/2","x 1/2"],["x 2","x 2"],["Move Paint","ì¹\xa0ë\x8f\x84 ì\x9d´ë\x8f\x99"],["3D: move uv","3D: UV ì\x9d´ë\x8f\x99"],["Click a face in the texture first","ë¨¼ì\xa0\x80 í\x85\x8dì\x8a¤ì²\x98ì\x97\x90ì\x84\x9c ë©´ì\x9d\x84 í\x81´ë¦\xadí\x95\x98ì\x84¸ì\x9a\x94"],["It does not fit in the texture","í\x85\x8dì\x8a¤ì²\x98ì\x97\x90 ë\x93¤ì\x96´ê°\x80ì§\x80 ì\x95\x8aì\x8aµë\x8b\x88ë\x8b¤"],["Export Turning GIF","í\x9a\x8cì\xa0\x84 GIF ë\x82´ë³´ë\x82´ê¸°"],["Export Turning GIF...","í\x9a\x8cì\xa0\x84 GIF ë\x82´ë³´ë\x82´ê¸°..."],["Play the animation: %s","ì\x95\xa0ë\x8b\x88ë©\x94ì\x9d´ì\x85\x98 ì\x9e¬ì\x83\x9d: %s"],["Reference Image","ì°¸ê³\xa0 ì\x9d´ë¯¸ì§\x80"],["Reference Image...","ì°¸ê³\xa0 ì\x9d´ë¯¸ì§\x80..."],["Add Picture...","ê·¸ë¦¼ ì¶\x94ê°\x80..."],["3D: reference","3D: ì°¸ê³\xa0 ì\x9d´ë¯¸ì§\x80"],["Two fingers turn, Shift moves, Ctrl or pinch zooms","ë\x91\x90 ì\x86\x90ê°\x80ë\x9d½: í\x9a\x8cì\xa0\x84, Shift: ì\x9d´ë\x8f\x99, Ctrl ë\x98\x90ë\x8a\x94 í\x95\x80ì¹\x98: í\x99\x95ë\x8c\x80"],["Fly: WASD moves, Q / E down and up, wheel speed, click or Esc stops","ë¹\x84í\x96\x89: WASD ì\x9d´ë\x8f\x99, Q / E ì\x95\x84ë\x9e\x98ì\x99\x80 ì\x9c\x84, í\x9c\xa0 ì\x86\x8dë\x8f\x84, í\x81´ë¦\xad ë\x98\x90ë\x8a\x94 Esc ì¢\x85ë£\x8c"],["Speed %.1f","ì\x86\x8dë\x8f\x84 %.1f"],["IK on: move a hand or foot, the parts above it bend","IK ì¼\x9cì§\x90: ì\x86\x90ì\x9d´ë\x82\x98 ë°\x9cì\x9d\x84 ì\x9b\x80ì§\x81ì\x9d´ë©´ ì\x9c\x84ìª½ ë¶\x80ë¶\x84ì\x9d´ êµ½í\x98\x80ì§\x91ë\x8b\x88ë\x8b¤"],["IK off","IK êº¼ì§\x90"],["Export GLB","GLB ë\x82´ë³´ë\x82´ê¸°"],["Model, texture and animations in one file.","ëª¨ë\x8d¸, í\x85\x8dì\x8a¤ì²\x98, ì\x95\xa0ë\x8b\x88ë©\x94ì\x9d´ì\x85\x98ì\x9d\x84 í\x95\x9c í\x8c\x8cì\x9d¼ì\x97\x90 ë\x8b´ì\x8aµë\x8b\x88ë\x8b¤."],["Paint keys are not included.","ì¹\xa0í\x95\x98ê¸° í\x82¤ë\x8a\x94 í\x8f¬í\x95¨ë\x90\x98ì§\x80 ì\x95\x8aì\x8aµë\x8b\x88ë\x8b¤."],["Export glTF (.glb)...","glTF ë\x82´ë³´ë\x82´ê¸° (.glb)..."],["Nothing to export","ë\x82´ë³´ë\x82¼ ê²\x83ì\x9d´ ì\x97\x86ì\x8aµë\x8b\x88ë\x8b¤"],["Extrude Faces","ë©´ ë\x8f\x8cì¶\x9c"],["Rename...","ì\x9d´ë¦\x84 ë³\x80ê²½..."],["Join...","í\x95©ì¹\x98ê¸°..."],["Rotate 90Â° on Y","Yì¶\x95 90Â° í\x9a\x8cì\xa0\x84"],["Delete Object","ì\x98¤ë¸\x8cì\xa0\x9dí\x8a¸ ì\x82\xadì\xa0\x9c"],["UV Layout Layer","UV ë\xa0\x88ì\x9d´ì\x95\x84ì\x9b\x83 ë\xa0\x88ì\x9d´ì\x96´"],["Frame All","ëª¨ë\x91\x90 ë³´ê¸°"],["Reset View","ì\x8b\x9cì\xa0\x90 ì´\x88ê¸°í\x99\x94"],["Alpha Clip","í\x88¬ëª\x85 ë¶\x80ë¶\x84 ì\x9e\x98ë\x9d¼ë\x82´ê¸°"],["Edit Mode","í\x8e¸ì§\x91 ëª¨ë\x93\x9c"],["Object Mode","ì\x98¤ë¸\x8cì\xa0\x9dí\x8a¸ ëª¨ë\x93\x9c"],["Mirror X","X ë\x8c\x80ì¹\xad"],["Add a shape from the Add menu","ì¶\x94ê°\x80 ë©\x94ë\x89´ì\x97\x90ì\x84\x9c ë\x8f\x84í\x98\x95ì\x9d\x84 ì¶\x94ê°\x80í\x95\x98ì\x84¸ì\x9a\x94"],["Right drag: orbit Â· Wheel: zoom","ì\x98¤ë¥¸ìª½ ë\x93\x9cë\x9e\x98ê·¸: í\x9a\x8cì\xa0\x84 Â· í\x9c\xa0: í\x99\x95ë\x8c\x80"],["The model's sprite was closed. Switch to a sprite tab.","ëª¨ë\x8d¸ì\x9d\x98 ì\x8a¤í\x94\x84ë\x9d¼ì\x9d´í\x8a¸ê°\x80 ë\x8b«í\x98\x94ì\x8aµë\x8b\x88ë\x8b¤. ì\x8a¤í\x94\x84ë\x9d¼ì\x9d´í\x8a¸ í\x83\xadì\x9c¼ë¡\x9c ì\x9d´ë\x8f\x99í\x95\x98ì\x84¸ì\x9a\x94."],[" (unwrapped for the new size)"," (ì\x83\x88 í\x81¬ê¸°ì\x97\x90 ë§\x9eê²\x8c í\x8e¼ì¹¨)"],["Open or create a sprite first, it will be the texture.","ë¨¼ì\xa0\x80 ì\x8a¤í\x94\x84ë\x9d¼ì\x9d´í\x8a¸ë¥¼ ì\x97´ê±°ë\x82\x98 ë§\x8cë\x93\x9cì\x84¸ì\x9a\x94. ê·¸ê²\x83ì\x9d´ í\x85\x8dì\x8a¤ì²\x98ê°\x80 ë\x90©ë\x8b\x88ë\x8b¤."],["A new 128x128 sprite works well.","128x128 ì\x83\x88 ì\x8a¤í\x94\x84ë\x9d¼ì\x9d´í\x8a¸ë©´ ì¶©ë¶\x84í\x95©ë\x8b\x88ë\x8b¤."],["Rotate %s: %dÂ°","í\x9a\x8cì\xa0\x84 %s: %dÂ°"],["Move %s: %+.3f","ì\x9d´ë\x8f\x99 %s: %+.3f"],["Scale %s: %.3f","í\x81¬ê¸° %s: %.3f"],["Could not write %s","%s í\x8c\x8cì\x9d¼ì\x9d\x84 ì\x93¸ ì\x88\x98 ì\x97\x86ì\x8aµë\x8b\x88ë\x8b¤"],["Could not open %s","%s í\x8c\x8cì\x9d¼ì\x9d\x84 ì\x97´ ì\x88\x98 ì\x97\x86ì\x8aµë\x8b\x88ë\x8b¤"],["No faces found in the file","í\x8c\x8cì\x9d¼ì\x97\x90 ë©´ì\x9d´ ì\x97\x86ì\x8aµë\x8b\x88ë\x8b¤"],["Object / Edit Mode","ì\x98¤ë¸\x8cì\xa0\x9dí\x8a¸ / í\x8e¸ì§\x91 ëª¨ë\x93\x9c"],["Loop Cut","ë£¨í\x94\x84 ì»·"],["Perspective / Ortho","ì\x9b\x90ê·¼ / ì§\x81êµ\x90"],["Front View","ì\x95\x9eì\x97\x90ì\x84\x9c ë³´ê¸°"],["Back View","ë\x92¤ì\x97\x90ì\x84\x9c ë³´ê¸°"],["Right View","ì\x98¤ë¥¸ìª½ì\x97\x90ì\x84\x9c ë³´ê¸°"],["Left View","ì\x99¼ìª½ì\x97\x90ì\x84\x9c ë³´ê¸°"],["Top View","ì\x9c\x84ì\x97\x90ì\x84\x9c ë³´ê¸°"],["Bottom View","ì\x95\x84ë\x9e\x98ì\x97\x90ì\x84\x9c ë³´ê¸°"],["Pick a face first: Tab for Edit Mode, then click one (Shift to select more).","ë¨¼ì\xa0\x80 ë©´ì\x9d\x84 ê³\xa0ë¥´ì\x84¸ì\x9a\x94: Tabì\x9c¼ë¡\x9c í\x8e¸ì§\x91 ëª¨ë\x93\x9c, í\x81´ë¦\xadì\x9c¼ë¡\x9c ì\x84\xa0í\x83\x9d (Shiftë¡\x9c ì¶\x94ê°\x80)."],["Click an object first","ë¨¼ì\xa0\x80 ì\x98¤ë¸\x8cì\xa0\x9dí\x8a¸ë¥¼ í\x81´ë¦\xadí\x95\x98ì\x84¸ì\x9a\x94"],["Keyboard Shortcuts...","ë\x8b¨ì¶\x95í\x82¤..."],["X/Y/Z: axis, type a number, click: confirm, Esc: cancel","X/Y/Z: ì¶\x95, ì\x88«ì\x9e\x90 ì\x9e\x85ë\xa0¥, í\x81´ë¦\xad: í\x99\x95ì\xa0\x95, Esc: ì·¨ì\x86\x8c"],["Click an object to select it Â· Right click: menu Â· Right drag: orbit","í\x81´ë¦\xad: ì\x98¤ë¸\x8cì\xa0\x9dí\x8a¸ ì\x84\xa0í\x83\x9d Â· ì\x98¤ë¥¸ìª½ í\x81´ë¦\xad: ë©\x94ë\x89´ Â· ì\x98¤ë¥¸ìª½ ë\x93\x9cë\x9e\x98ê·¸: í\x9a\x8cì\xa0\x84"],["%s | Verts %d Faces %d | %s move, %s rotate, %s scale, %s %s","%s | ì\xa0\x90 %d ë©´ %d | %s ì\x9d´ë\x8f\x99, %s í\x9a\x8cì\xa0\x84, %s í\x81¬ê¸°, %s %s"],["Click a shortcut, then press the new key","ë\x8b¨ì¶\x95í\x82¤ë¥¼ í\x81´ë¦\xadí\x95\x98ê³\xa0 ì\x83\x88 í\x82¤ë¥¼ ë\x88\x84ë¥´ì\x84¸ì\x9a\x94"],["Reset all","ëª¨ë\x91\x90 ì´\x88ê¸°í\x99\x94"],["Press a key, Backspace: no shortcut, Esc: cancel","í\x82¤ë¥¼ ë\x88\x84ë¥´ì\x84¸ì\x9a\x94, Backspace: ë\x8b¨ì¶\x95í\x82¤ ì\x97\x86ì\x9d\x8c, Esc: ì·¨ì\x86\x8c"],["%s was used by %s, that one has no key now","%s í\x82¤ë\x8a\x94 %sì\x97\x90ì\x84\x9c ì\x93°ë\x8d\x98 í\x82¤ë\x9d¼ ê·¸ìª½ì\x9d\x80 ë¹\x84ì\x9b\xa0ì\x8aµë\x8b\x88ë\x8b¤"],["Select Box","ì\x82¬ê°\x81í\x98\x95 ì\x84\xa0í\x83\x9d"],["3D Cursor","3D ì»¤ì\x84\x9c"],["Vertex Select","ì\xa0\x90 ì\x84\xa0í\x83\x9d"],["Edge Select","ì\x84\xa0 ì\x84\xa0í\x83\x9d"],["Face Select","ë©´ ì\x84\xa0í\x83\x9d"],["Select All","ëª¨ë\x91\x90 ì\x84\xa0í\x83\x9d"],["Select None","ì\x84\xa0í\x83\x9d í\x95´ì\xa0\x9c"],["Invert Selection","ì\x84\xa0í\x83\x9d ë°\x98ì\xa0\x84"],["Select Linked","ì\x97°ê²°ë\x90\x9c ê²\x83 ì\x84\xa0í\x83\x9d"],["Inset Faces","ë©´ ì\x95\x88ìª½ ë§\x8cë\x93¤ê¸°"],["Bevel Edges","ëª¨ì\x84\x9cë¦¬ ê¹\x8eê¸°"],["Merge at Center","ê°\x80ì\x9a´ë\x8d°ë¡\x9c ë³\x91í\x95©"],["Merge by Distance","ê±°ë¦¬ë¡\x9c ë³\x91í\x95©"],["Show Hidden","ì\x88¨ê¸´ ê²\x83 ë³´ì\x9d´ê¸°"],["Bridge Faces","ë©´ ì\x9e\x87ê¸°"],["Flip Normals","ë©´ ë°©í\x96¥ ë\x92¤ì§\x91ê¸°"],["Flip X","X ë\x92¤ì§\x91ê¸°"],["Symmetrize X","X ë\x8c\x80ì¹\xad ë³µì\x82¬"],["Cursor to Selected","ì»¤ì\x84\x9cë¥¼ ì\x84\xa0í\x83\x9dì\x9c¼ë¡\x9c"],["Selected to Cursor","ì\x84\xa0í\x83\x9dì\x9d\x84 ì»¤ì\x84\x9cë¡\x9c"],["Reset Cursor","ì»¤ì\x84\x9c ì´\x88ê¸°í\x99\x94"],["Pivot: Center","ê¸°ì¤\x80ì\xa0\x90: ì¤\x91ì\x8b¬"],["Pivot: 3D Cursor","ê¸°ì¤\x80ì\xa0\x90: 3D ì»¤ì\x84\x9c"],["Pivot Point","ê¸°ì¤\x80ì\xa0\x90"],["Nothing selected","ì\x84\xa0í\x83\x9dë\x90\x9c ê²\x83ì\x9d´ ì\x97\x86ì\x8aµë\x8b\x88ë\x8b¤"],["Select something in Edit Mode first","í\x8e¸ì§\x91 ëª¨ë\x93\x9cì\x97\x90ì\x84\x9c ë¨¼ì\xa0\x80 ì\x84\xa0í\x83\x9dí\x95\x98ì\x84¸ì\x9a\x94"],["Select at least two points","ì\xa0\x90ì\x9d\x84 ë\x91\x90 ê°\x9c ì\x9d´ì\x83\x81 ì\x84\xa0í\x83\x9dí\x95\x98ì\x84¸ì\x9a\x94"],["%d points merged","ì\xa0\x90 %dê°\x9c ë³\x91í\x95©ë\x90¨"],["No points close enough to merge","ë³\x91í\x95©í\x95\xa0 ë§\x8cí\x81¼ ê°\x80ê¹\x8cì\x9a´ ì\xa0\x90ì\x9d´ ì\x97\x86ì\x8aµë\x8b\x88ë\x8b¤"],["Select at least three points or an open edge","ì\xa0\x90ì\x9d\x84 ì\x84¸ ê°\x9c ì\x9d´ì\x83\x81 ë\x98\x90ë\x8a\x94 ì\x97´ë¦° ì\x84\xa0ì\x9d\x84 ì\x84\xa0í\x83\x9dí\x95\x98ì\x84¸ì\x9a\x94"],["%d faces added","ë©´ %dê°\x9c ì¶\x94ê°\x80ë\x90¨"],["Select two faces with the same number of corners","ê¼\xadì§\x93ì\xa0\x90 ì\x88\x98ê°\x80 ê°\x99ì\x9d\x80 ë©´ ë\x91\x90 ê°\x9cë¥¼ ì\x84\xa0í\x83\x9dí\x95\x98ì\x84¸ì\x9a\x94"],["Can't separate the whole object","ì\x98¤ë¸\x8cì\xa0\x9dí\x8a¸ ì\xa0\x84ì²´ë\x8a\x94 ë¶\x84ë¦¬í\x95\xa0 ì\x88\x98 ì\x97\x86ì\x8aµë\x8b\x88ë\x8b¤"],["Copied the +X side to -X","+X ìª½ì\x9d\x84 -Xë¡\x9c ë³µì\x82¬í\x96\x88ì\x8aµë\x8b\x88ë\x8b¤"],["Nothing on the +X side (right of the blue line)","+X ìª½(í\x8c\x8cë\x9e\x80 ì\x84\xa0 ì\x98¤ë¥¸ìª½)ì\x97\x90 ì\x95\x84ë¬´ê²\x83ë\x8f\x84 ì\x97\x86ì\x8aµë\x8b\x88ë\x8b¤"],["Can't inset the whole object","ì\x98¤ë¸\x8cì\xa0\x9dí\x8a¸ ì\xa0\x84ì²´ì\x97\x90ë\x8a\x94 ì\xa0\x81ì\x9a©í\x95\xa0 ì\x88\x98 ì\x97\x86ì\x8aµë\x8b\x88ë\x8b¤"],["Select one or more edges to bevel","ê¹\x8eì\x9d\x84 ì\x84\xa0ì\x9d\x84 í\x95\x98ë\x82\x98 ì\x9d´ì\x83\x81 ì\x84\xa0í\x83\x9dí\x95\x98ì\x84¸ì\x9a\x94"],["%d hidden, %s shows them again","%dê°\x9c ì\x88¨ê¹\x80, %së¡\x9c ë\x8b¤ì\x8b\x9c ë³´ì\x9d´ê¸°"],["%d selected","%dê°\x9c ì\x84\xa0í\x83\x9dë\x90¨"],["%d objects","ì\x98¤ë¸\x8cì\xa0\x9dí\x8a¸ %dê°\x9c"],["Move the mouse or type a number, click: confirm, Esc: cancel","ë§\x88ì\x9a°ì\x8a¤ë¥¼ ì\x9b\x80ì§\x81ì\x9d´ê±°ë\x82\x98 ì\x88«ì\x9e\x90 ì\x9e\x85ë\xa0¥, í\x81´ë¦\xad: í\x99\x95ì\xa0\x95, Esc: ì·¨ì\x86\x8c"],["%d cuts (wheel), click a face to cut, Esc: cancel","%dí\x9a\x8c ì\x9e\x90ë¥´ê¸° (í\x9c\xa0), ë©´ì\x9d\x84 í\x81´ë¦\xadí\x95´ ì\x9e\x90ë¥´ê¸°, Esc: ì·¨ì\x86\x8c"],["3D: merge","3D: ë³\x91í\x95©"],["3D: fill","3D: ë©´ ì±\x84ì\x9a°ê¸°"],["3D: bridge","3D: ë©´ ì\x9e\x87ê¸°"],["3D: subdivide","3D: ì\x84¸ë¶\x84í\x99\x94"],["3D: flip normals","3D: ë©´ ë°©í\x96¥ ë\x92¤ì§\x91ê¸°"],["3D: separate","3D: ë¶\x84ë¦¬"],["3D: symmetrize","3D: ë\x8c\x80ì¹\xad ë³µì\x82¬"],["3D: inset","3D: ì\x95\x88ìª½ ë©´"],["3D: bevel","3D: ê¹\x8eê¸°"],["3D: hide","3D: ì\x88¨ê¸°ê¸°"],["3D: show","3D: ë³´ì\x9d´ê¸°"],["3D: flip","3D: ë\x92¤ì§\x91ê¸°"],["Color Panel","ì\x83\x89ì\x83\x81 í\x8c¨ë\x84\x90"],["Paint Bucket","í\x8e\x98ì\x9d¸í\x8a¸ í\x86µ"],["Swap Colors","ì\x83\x89 ë°\x94ê¾¸ê¸°"],["Next File","ë\x8b¤ì\x9d\x8c í\x8c\x8cì\x9d¼"],["Previous File","ì\x9d´ì\xa0\x84 í\x8c\x8cì\x9d¼"],["Open Files","ì\x97´ë¦° í\x8c\x8cì\x9d¼"],["More Files (%d/%d)","í\x8c\x8cì\x9d¼ ë\x8d\x94 ë³´ê¸° (%d/%d)"],["3D: paint key","3D: ì¹\xa0í\x95\x98ê¸° í\x82¤"],["Paint key at frame %d","%d í\x94\x84ë\xa0\x88ì\x9e\x84ì\x97\x90 ì¹\xa0í\x95\x98ê¸° í\x82¤"],["Insert Key","í\x82¤ ì\x82½ì\x9e\x85"],["Previous Frame","ì\x9d´ì\xa0\x84 í\x94\x84ë\xa0\x88ì\x9e\x84"],["Next Frame","ë\x8b¤ì\x9d\x8c í\x94\x84ë\xa0\x88ì\x9e\x84"],["Previous Key","ì\x9d´ì\xa0\x84 í\x82¤"],["Next Key","ë\x8b¤ì\x9d\x8c í\x82¤"],["Paste Pose Flipped","í\x8f¬ì¦\x88 ì¢\x8cì\x9a° ë°\x98ì\xa0\x84 ë¶\x99ì\x97¬ë\x84£ê¸°"],["Reset Pose","í\x8f¬ì¦\x88 ì´\x88ê¸°í\x99\x94"],["Set Parent","ë¶\x80ëª¨ ì§\x80ì\xa0\x95"],["Clear Parent","ë¶\x80ëª¨ í\x95´ì\xa0\x9c"],["Pose Mode","í\x8f¬ì¦\x88 ëª¨ë\x93\x9c"],["Export Animation (.json)...","ì\x95\xa0ë\x8b\x88ë©\x94ì\x9d´ì\x85\x98 ë\x82´ë³´ë\x82´ê¸° (.json)..."],["Export Animation","ì\x95\xa0ë\x8b\x88ë©\x94ì\x9d´ì\x85\x98 ë\x82´ë³´ë\x82´ê¸°"],["Two parts are called %s, rename one first","%s ì\x9d´ë¦\x84ì\x9d´ ë\x91\x90 ê°\x9cì\x9e\x85ë\x8b\x88ë\x8b¤. í\x95\x98ë\x82\x98ë¥¼ ë°\x94ê¾¸ì\x84¸ì\x9a\x94"],["All animations go in one file. Export the model itself as .obj.","ëª¨ë\x93\xa0 ì\x95\xa0ë\x8b\x88ë©\x94ì\x9d´ì\x85\x98ì\x9d´ í\x95\x9c í\x8c\x8cì\x9d¼ì\x97\x90 ë\x93¤ì\x96´ê°\x91ë\x8b\x88ë\x8b¤. ëª¨ë\x8d¸ì\x9d\x80 .objë¡\x9c ë\x82´ë³´ë\x82´ì\x84¸ì\x9a\x94."],["%s | %s move, %s rotate, %s scale: makes a key | %s play | %s copy the pose","%s | %s ì\x9d´ë\x8f\x99, %s í\x9a\x8cì\xa0\x84, %s í\x81¬ê¸°: í\x82¤ ì\x83\x9dì\x84± | %s ì\x9e¬ì\x83\x9d | %s í\x8f¬ì¦\x88 ë³µì\x82¬"],["Open the timeline first (%s)","ë¨¼ì\xa0\x80 í\x83\x80ì\x9e\x84ë\x9d¼ì\x9d¸ì\x9d\x84 ì\x97¬ì\x84¸ì\x9a\x94 (%s)"],["Not saved yet, press %s to key this pose","ì\x95\x84ì§\x81 ì\xa0\x80ì\x9e¥ ì\x95\x88 ë\x90¨, %s í\x82¤ë¡\x9c í\x8f¬ì¦\x88ë¥¼ ì\xa0\x80ì\x9e¥í\x95\x98ì\x84¸ì\x9a\x94"],["%d keys at frame %d","í\x82¤ %dê°\x9c, í\x94\x84ë\xa0\x88ì\x9e\x84 %d"],["%d keys deleted","í\x82¤ %dê°\x9c ì\x82\xadì\xa0\x9cë\x90¨"],["No key here","ì\x97¬ê¸°ì\x97\x90ë\x8a\x94 í\x82¤ê°\x80 ì\x97\x86ì\x8aµë\x8b\x88ë\x8b¤"],["%d keys copied","í\x82¤ %dê°\x9c ë³µì\x82¬ë\x90¨"],["Pose of %d parts copied","í\x8c\x8cí\x8a¸ %dê°\x9cì\x9d\x98 í\x8f¬ì¦\x88 ë³µì\x82¬ë\x90¨"],["Nothing to paste, copy a pose first","ë¶\x99ì\x97¬ë\x84£ì\x9d\x84 ê²\x83ì\x9d´ ì\x97\x86ì\x8aµë\x8b\x88ë\x8b¤. ë¨¼ì\xa0\x80 í\x8f¬ì¦\x88ë¥¼ ë³µì\x82¬í\x95\x98ì\x84¸ì\x9a\x94"],["Select the parts, then Shift click the parent last","í\x8c\x8cí\x8a¸ë¥¼ ì\x84\xa0í\x83\x9dí\x95\x98ê³\xa0 ë§\x88ì§\x80ë§\x89ì\x97\x90 ë¶\x80ëª¨ë¥¼ Shift í\x81´ë¦\xadí\x95\x98ì\x84¸ì\x9a\x94"],["%s is already under %s","%s: ì\x9d´ë¯¸ %s ì\x95\x84ë\x9e\x98ì\x97\x90 ì\x9e\x88ì\x8aµë\x8b\x88ë\x8b¤"],["%d parts now follow %s","í\x8c\x8cí\x8a¸ %dê°\x9cê°\x80 ì\x9d´ì\xa0\x9c %s ë\x94°ë\x9d¼ ì\x9b\x80ì§\x81ì\x9e\x85ë\x8b\x88ë\x8b¤"],["This part now turns around the orange dot","ì\x9d´ì\xa0\x9c ì\x9d´ í\x8c\x8cí\x8a¸ë\x8a\x94 ì£¼í\x99©ì\x83\x89 ì\xa0\x90ì\x9d\x84 ì¤\x91ì\x8b¬ì\x9c¼ë¡\x9c ë\x8f\x95ë\x8b\x88ë\x8b¤"],["Name:","ì\x9d´ë¦\x84:"],["Frames:","í\x94\x84ë\xa0\x88ì\x9e\x84:"],["FPS:","FPS:"],["New Animation","ì\x83\x88 ì\x95\xa0ë\x8b\x88ë©\x94ì\x9d´ì\x85\x98"],["New Animation...","ì\x83\x88 ì\x95\xa0ë\x8b\x88ë©\x94ì\x9d´ì\x85\x98..."],["Duplicate Animation...","ì\x95\xa0ë\x8b\x88ë©\x94ì\x9d´ì\x85\x98 ë³µì\xa0\x9c..."],["Animation Settings...","ì\x95\xa0ë\x8b\x88ë©\x94ì\x9d´ì\x85\x98 ì\x84¤ì\xa0\x95..."],["Animation Settings","ì\x95\xa0ë\x8b\x88ë©\x94ì\x9d´ì\x85\x98 ì\x84¤ì\xa0\x95"],["Delete Animation","ì\x95\xa0ë\x8b\x88ë©\x94ì\x9d´ì\x85\x98 ì\x82\xadì\xa0\x9c"],["Delete Keys","í\x82¤ ì\x82\xadì\xa0\x9c"],["Select All Keys","ëª¨ë\x93\xa0 í\x82¤ ì\x84\xa0í\x83\x9d"],["Onion Skin","ì\x96´ë\x8b\x88ì\x96¸ ì\x8a¤í\x82¨"],["Auto Key","ì\x9e\x90ë\x8f\x99 í\x82¤"],["Copy Pose","í\x8f¬ì¦\x88 ë³µì\x82¬"],["Paste Pose","í\x8f¬ì¦\x88 ë¶\x99ì\x97¬ë\x84£ê¸°"],["Origin to 3D Cursor","ì\x9b\x90ì\xa0\x90ì\x9d\x84 3D ì»¤ì\x84\x9cë¡\x9c"],["Origin to Selected","ì\x9b\x90ì\xa0\x90ì\x9d\x84 ì\x84\xa0í\x83\x9dì\x9c¼ë¡\x9c"],["Origin to Center","ì\x9b\x90ì\xa0\x90ì\x9d\x84 ê°\x80ì\x9a´ë\x8d°ë¡\x9c"],["3D: insert key","3D: í\x82¤ ì\x82½ì\x9e\x85"],["3D: delete keys","3D: í\x82¤ ì\x82\xadì\xa0\x9c"],["3D: key type","3D: í\x82¤ ì¢\x85ë¥\x98"],["3D: paste pose","3D: í\x8f¬ì¦\x88 ë¶\x99ì\x97¬ë\x84£ê¸°"],["3D: reset pose","3D: í\x8f¬ì¦\x88 ì´\x88ê¸°í\x99\x94"],["3D: parent","3D: ë¶\x80ëª¨ ì§\x80ì\xa0\x95"],["3D: clear parent","3D: ë¶\x80ëª¨ í\x95´ì\xa0\x9c"],["3D: origin","3D: ì\x9b\x90ì\xa0\x90"],["3D: new animation","3D: ì\x83\x88 ì\x95\xa0ë\x8b\x88ë©\x94ì\x9d´ì\x85\x98"],["3D: delete animation","3D: ì\x95\xa0ë\x8b\x88ë©\x94ì\x9d´ì\x85\x98 ì\x82\xadì\xa0\x9c"],["3D: animation settings","3D: ì\x95\xa0ë\x8b\x88ë©\x94ì\x9d´ì\x85\x98 ì\x84¤ì\xa0\x95"],["3D: move keys","3D: í\x82¤ ì\x9d´ë\x8f\x99"],["3D: pose","3D: í\x8f¬ì¦\x88"],["%d objects in %s","ì\x98¤ë¸\x8cì\xa0\x9dí\x8a¸ %dê°\x9c, %s"],["%s is locked","%s: ì\x9e\xa0ê²¨ ì\x9e\x88ì\x8aµë\x8b\x88ë\x8b¤"],[", bones are not supported, it stands still",", ë¼\x88ë\x8c\x80ë\x8a\x94 ì§\x80ì\x9b\x90ë\x90\x98ì§\x80 ì\x95\x8aì\x95\x84 ì\x9b\x80ì§\x81ì\x9d´ì§\x80 ì\x95\x8aì\x8aµë\x8b\x88ë\x8b¤"],["3D: extrude","3D: ë\x8f\x8cì¶\x9c"],["3D: group","3D: ê·¸ë£¹"],["3D: import GLB","3D: GLB ê°\x80ì\xa0¸ì\x98¤ê¸°"],["3D: lock","3D: ì\x9e\xa0ê¸\x88"],["3D: mirror","3D: ê±°ì\x9a¸"],["Apply Mirror","ê±°ì\x9a¸ ì\xa0\x81ì\x9a©"],["Biggest texture:","ìµ\x9cë\x8c\x80 í\x85\x8dì\x8a¤ì²\x98:"],["Both halves are real now","ì\x9d´ì\xa0\x9c ì\x96\x91ìª½ ëª¨ë\x91\x90 ì\x8b¤ì\xa0\x9c ë©\x94ì\x8b\x9cì\x9e\x85ë\x8b\x88ë\x8b¤"],["Bring the textures and colors too","í\x85\x8dì\x8a¤ì²\x98ì\x99\x80 ì\x83\x89ë\x8f\x84 ê°\x80ì\xa0¸ì\x98¤ê¸°"],["Could not read %s","%s í\x8c\x8cì\x9d¼ì\x9d\x84 ì\x9d½ì\x9d\x84 ì\x88\x98 ì\x97\x86ì\x8aµë\x8b\x88ë\x8b¤"],["Example Model: %s","ì\x98\x88ì\xa0\x9c ëª¨ë\x8d¸: %s"],["Grid %s","ê²©ì\x9e\x90 %s"],["Import GLB","GLB ê°\x80ì\xa0¸ì\x98¤ê¸°"],["Import glTF (.glb)...","glTF ê°\x80ì\xa0¸ì\x98¤ê¸° (.glb)..."],["Mirror Modifier","ê±°ì\x9a¸ ëª¨ë\x94\x94í\x8c\x8cì\x9d´ì\x96´"],["Mirror off","ê±°ì\x9a¸ êº¼ì§\x90"],["Model one half, the other side of the blue line makes itself","í\x95\x9cìª½ë§\x8c ë§\x8cë\x93¤ë©´ í\x8c\x8cë\x9e\x80 ì\x84\xa0 ë°\x98ë\x8c\x80ìª½ì\x9d\x80 ì\x9e\x90ë\x8f\x99ì\x9c¼ë¡\x9c ì\x83\x9dê¹\x81ë\x8b\x88ë\x8b¤"],["Object List","ì\x98¤ë¸\x8cì\xa0\x9dí\x8a¸ ëª©ë¡\x9d"],["Press %s to play, the animations are in the timeline","%s í\x82¤ë¡\x9c ì\x9e¬ì\x83\x9d, ì\x95\xa0ë\x8b\x88ë©\x94ì\x9d´ì\x85\x98ì\x9d\x80 í\x83\x80ì\x9e\x84ë\x9d¼ì\x9d¸ì\x97\x90 ì\x9e\x88ì\x8aµë\x8b\x88ë\x8b¤"],["Rename Group","ê·¸ë£¹ ì\x9d´ë¦\x84 ë³\x80ê²½"],["The data is in other files, export it as one .glb","ë\x8d°ì\x9d´í\x84°ê°\x80 ë\x8b¤ë¥¸ í\x8c\x8cì\x9d¼ì\x97\x90 ì\x9e\x88ì\x8aµë\x8b\x88ë\x8b¤. .glb í\x95\x98ë\x82\x98ë¡\x9c ë\x82´ë³´ë\x82´ì\x84¸ì\x9a\x94"],["This file is compressed (%s), export it without compression","ì\x95\x95ì¶\x95ë\x90\x9c í\x8c\x8cì\x9d¼ì\x9e\x85ë\x8b\x88ë\x8b¤ (%s). ì\x95\x95ì¶\x95 ì\x97\x86ì\x9d´ ë\x82´ë³´ë\x82´ì\x84¸ì\x9a\x94"],["This is not a .glb file",".glb í\x8c\x8cì\x9d¼ì\x9d´ ì\x95\x84ë\x8b\x99ë\x8b\x88ë\x8b¤"],["This model has %d triangles, it has to be under %d","ì\x82¼ê°\x81í\x98\x95ì\x9d´ %dê°\x9cì\x9e\x85ë\x8b\x88ë\x8b¤. %dê°\x9cë³´ë\x8b¤ ì\xa0\x81ì\x96´ì\x95¼ í\x95©ë\x8b\x88ë\x8b¤"],["This object has no mirror","ì\x9d´ ì\x98¤ë¸\x8cì\xa0\x9dí\x8a¸ì\x97\x90ë\x8a\x94 ê±°ì\x9a¸ì\x9d´ ì\x97\x86ì\x8aµë\x8b\x88ë\x8b¤"],["Unlock All","ëª¨ë\x91\x90 ì\x9e\xa0ê¸\x88 í\x95´ì\xa0\x9c"]]);
let JA=$tab(new T(),[["Edit","ç·¨é\x9b\x86"],["Object","ã\x82ªã\x83\x96ã\x82¸ã\x82§ã\x82¯ã\x83\x88"],["Paint","ã\x83\x9aã\x82¤ã\x83³ã\x83\x88"],["Move","ç§»å\x8b\x95"],["Scale","æ\x8b¡å¤§ç¸®å°\x8f"],["Rotate","å\x9b\x9eè»¢"],["Cancel","ã\x82\xadã\x83£ã\x83³ã\x82»ã\x83«"],["OK","OK"],["Join","çµ\x90å\x90\x88"],["Unwrap","å±\x95é\x96\x8b"],["Export","æ\x9b¸ã\x81\x8då\x87ºã\x81\x97"],["Import","èª\xadã\x81¿è¾¼ã\x81¿"],["off","ã\x82ªã\x83\x95"],["Cube","ç«\x8bæ\x96¹ä½\x93"],["Plane","å¹³é\x9d¢"],["Seconds","ç§\x92"],["Background","è\x83\x8cæ\x99¯"],["Show","è¡¨ç¤º"],["Opacity","ä¸\x8dé\x80\x8fæ\x98\x8eåº¦"],["Touchpad","ã\x82¿ã\x83\x83ã\x83\x81ã\x83\x91ã\x83\x83ã\x83\x89"],["IK","IK"],["Copy","ã\x82³ã\x83\x94ã\x83¼"],["Paste","è²¼ã\x82\x8aä»\x98ã\x81\x91"],["Duplicate","è¤\x87è£½"],["Perspective","é\x80\x8fè¦\x96æ\x8a\x95å½±"],["Orthographic","å¹³è¡\x8cæ\x8a\x95å½±"],["Lighting","ã\x83©ã\x82¤ã\x83\x86ã\x82£ã\x83³ã\x82°"],["Add","è¿½å\x8a\xa0"],["File","ã\x83\x95ã\x82¡ã\x82¤ã\x83«"],["Ortho","å¹³è¡\x8c"],["View","è¡¨ç¤º"],["Cylinder","å\x86\x86æ\x9f±"],["FRONT","å\x89\x8d"],["BACK","å¾\x8c"],["RIGHT","å\x8f³"],["LEFT","å·¦"],["TOP","ä¸\x8a"],["BOTTOM","ä¸\x8b"],["Delete","å\x89\x8aé\x99¤"],["Rename","å\x90\x8då\x89\x8dã\x82\x92å¤\x89æ\x9b´"],["Fullscreen","å\x85¨ç\x94»é\x9d¢"],["Close","é\x96\x89ã\x81\x98ã\x82\x8b"],["Inset","å·®ã\x81\x97è¾¼ã\x81¿"],["Bevel","é\x9d¢å\x8f\x96ã\x82\x8a"],["Fill","é\x9d¢ã\x82\x92å¼µã\x82\x8b"],["Separate","å\x88\x86é\x9b¢"],["Hide","é\x9a\xa0ã\x81\x99"],["Subdivide","ç´°å\x88\x86å\x8c\x96"],["Mesh","ã\x83¡ã\x83\x83ã\x82·ã\x83¥"],["Select","é\x81¸æ\x8a\x9e"],["Cone","å\x86\x86é\x8c\x90"],["Sphere","ç\x90\x83"],["Torus","ã\x83\x88ã\x83¼ã\x83©ã\x82¹"],["Timeline","ã\x82¿ã\x82¤ã\x83\xa0ã\x83©ã\x82¤ã\x83³"],["Pencil","é\x89\x9bç\xad\x86"],["Eraser","æ¶\x88ã\x81\x97ã\x82´ã\x83\xa0"],["Eyedropper","ã\x82¹ã\x83\x9dã\x82¤ã\x83\x88"],["Size","ã\x82µã\x82¤ã\x82º"],["Play","å\x86\x8dç\x94\x9f"],["Pose","ã\x83\x9dã\x83¼ã\x82º"],["Animation","ã\x82¢ã\x83\x8bã\x83¡ã\x83¼ã\x82·ã\x83§ã\x83³"],["Anim","ã\x82¢ã\x83\x8bã\x83¡"],["Loop","ã\x83«ã\x83¼ã\x83\x97"],["Smooth","ã\x81ªã\x82\x81ã\x82\x89ã\x81\x8b"],["Linear","ã\x83ªã\x83\x8bã\x82¢"],["Hold","å\x81\x9cæ\xad¢"],["Animations","ã\x82¢ã\x83\x8bã\x83¡ã\x83¼ã\x82·ã\x83§ã\x83³ä¸\x80è¦§"],["Extrude","æ\x8a¼ã\x81\x97å\x87ºã\x81\x97"],["Group","ã\x82°ã\x83«ã\x83¼ã\x83\x97"],["Lock","ã\x83\xadã\x83\x83ã\x82¯"],["Objects","ã\x82ªã\x83\x96ã\x82¸ã\x82§ã\x82¯ã\x83\x88"],["Spline","ã\x82¹ã\x83\x97ã\x83©ã\x82¤ã\x83³"],["Ungroup","ã\x82°ã\x83«ã\x83¼ã\x83\x97è§£é\x99¤"],["Fill failed: %s","å¡\x97ã\x82\x8aã\x81¤ã\x81¶ã\x81\x97å¤±æ\x95\x97: %s"],["Paint failed: %s","ã\x83\x9aã\x82¤ã\x83³ã\x83\x88å¤±æ\x95\x97: %s"],["Added %s (low on space, unwrapped at %d px/unit)","%s ã\x82\x92è¿½å\x8a\xa0 (ç©ºã\x81\x8dä¸\x8dè¶³ã\x81®ã\x81\x9fã\x82\x81 %d px/å\x8d\x98ä½\x8dã\x81§å±\x95é\x96\x8b)"],["Added %s","%s ã\x82\x92è¿½å\x8a\xa0"],["%d faces cut","%d é\x9d¢ã\x82\x92ã\x82«ã\x83\x83ã\x83\x88"],["Copied %s, Ctrl+V to paste","%s ã\x82\x92ã\x82³ã\x83\x94ã\x83¼ã\x80\x81Ctrl+V ã\x81§è²¼ã\x82\x8aä»\x98ã\x81\x91"],["Pasted %s (shares the same texture)","%s ã\x82\x92è²¼ã\x82\x8aä»\x98ã\x81\x91 (å\x90\x8cã\x81\x98ã\x83\x86ã\x82¯ã\x82¹ã\x83\x81ã\x83£ã\x82\x92å\x85±æ\x9c\x89)"],["Pasted %s with its texture","%s ã\x82\x92ã\x83\x86ã\x82¯ã\x82¹ã\x83\x81ã\x83£ã\x81\x94ã\x81¨è²¼ã\x82\x8aä»\x98ã\x81\x91"],["Name: %s","å\x90\x8då\x89\x8d: %s"],["Join %s into:","%s ã\x81®çµ\x90å\x90\x88å\x85\x88:"],["Joined %s into %s","%s ã\x82\x92 %s ã\x81«çµ\x90å\x90\x88"],["Deleted %s","%s ã\x82\x92å\x89\x8aé\x99¤"],["Unwrap %s again?","%s ã\x82\x92å±\x95é\x96\x8bã\x81\x97ç\x9b´ã\x81\x97ã\x81¾ã\x81\x99ã\x81\x8bï¼\x9f"],["Unwrap the whole model again?","ã\x83¢ã\x83\x87ã\x83«å\x85¨ä½\x93ã\x82\x92å±\x95é\x96\x8bã\x81\x97ç\x9b´ã\x81\x97ã\x81¾ã\x81\x99ã\x81\x8bï¼\x9f"],["Unwrapped (%d px/unit)","å±\x95é\x96\x8bã\x81\x97ã\x81¾ã\x81\x97ã\x81\x9f (%d px/å\x8d\x98ä½\x8d)"],["UV Layout","UVã\x83¬ã\x82¤ã\x82¢ã\x82¦ã\x83\x88"],["Exported: %s","æ\x9b¸ã\x81\x8då\x87ºã\x81\x97å®\x8cäº\x86: %s"],[", unwrapped (%d px/unit)","ã\x80\x81å±\x95é\x96\x8bæ¸\x88ã\x81¿ (%d px/å\x8d\x98ä½\x8d)"],[", no room for UVs, make the sprite bigger","ã\x80\x81UVã\x81®ç©ºã\x81\x8dã\x81\x8cã\x81\x82ã\x82\x8aã\x81¾ã\x81\x9bã\x82\x93ã\x80\x82ã\x82¹ã\x83\x97ã\x83©ã\x82¤ã\x83\x88ã\x82\x92å¤§ã\x81\x8dã\x81\x8fã\x81\x97ã\x81¦ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84"],["Imported: %d objects, %d faces%s","èª\xadã\x81¿è¾¼ã\x81¿å®\x8cäº\x86: ã\x82ªã\x83\x96ã\x82¸ã\x82§ã\x82¯ã\x83\x88 %dã\x80\x81é\x9d¢ %d%s"],["%d px/unit","%d px/å\x8d\x98ä½\x8d"],["New shapes unwrap at %d px/unit","æ\x96°ã\x81\x97ã\x81\x84å½¢ã\x81¯ %d px/å\x8d\x98ä½\x8dã\x81§å±\x95é\x96\x8b"],["Pixel Size %d","ã\x83\x94ã\x82¯ã\x82»ã\x83«ã\x82µã\x82¤ã\x82º %d"],["Cylinder (%d sides)","å\x86\x86æ\x9f± (%dè§\x92)"],["Error: %s","ã\x82¨ã\x83©ã\x83¼: %s"],["View: %s","è¦\x96ç\x82¹: %s"],["View: diagonal","è¦\x96ç\x82¹: æ\x96\x9cã\x82\x81"],["Switched to %s","%s ã\x81«å\x88\x87ã\x82\x8aæ\x9b¿ã\x81\x88"],["(new)","(æ\x96°è¦\x8f)"],["3D: move","3D: ç§»å\x8b\x95"],["3D: scale","3D: æ\x8b¡å¤§ç¸®å°\x8f"],["3D: rotate","3D: å\x9b\x9eè»¢"],["3D: edit","3D: ç·¨é\x9b\x86"],["3D: fill face","3D: é\x9d¢ã\x82\x92å¡\x97ã\x82\x8aã\x81¤ã\x81¶ã\x81\x97"],["3D: add shape","3D: å½¢ã\x82\x92è¿½å\x8a\xa0"],["3D: loop cut","3D: ã\x83«ã\x83¼ã\x83\x97ã\x82«ã\x83\x83ã\x83\x88"],["3D: delete faces","3D: é\x9d¢ã\x82\x92å\x89\x8aé\x99¤"],["3D: duplicate","3D: è¤\x87è£½"],["3D: paste","3D: è²¼ã\x82\x8aä»\x98ã\x81\x91"],["3D: rename","3D: å\x90\x8då\x89\x8då¤\x89æ\x9b´"],["3D: join","3D: çµ\x90å\x90\x88"],["3D: delete object","3D: ã\x82ªã\x83\x96ã\x82¸ã\x82§ã\x82¯ã\x83\x88ã\x82\x92å\x89\x8aé\x99¤"],["3D: unwrap","3D: å±\x95é\x96\x8b"],["3D: UV layout","3D: UVã\x83¬ã\x82¤ã\x82¢ã\x82¦ã\x83\x88"],["3D: import OBJ","3D: OBJèª\xadã\x81¿è¾¼ã\x81¿"],["3D: move faces","3D: é\x9d¢ã\x82\x92ç§»å\x8b\x95"],["Open this model's sprite tab to paint on it.","ã\x83\x9aã\x82¤ã\x83³ã\x83\x88ã\x81\x99ã\x82\x8bã\x81«ã\x81¯ã\x80\x81ã\x81\x93ã\x81®ã\x83¢ã\x83\x87ã\x83«ã\x81®ã\x82¹ã\x83\x97ã\x83©ã\x82¤ã\x83\x88ã\x81®ã\x82¿ã\x83\x96ã\x82\x92é\x96\x8bã\x81\x84ã\x81¦ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84ã\x80\x82"],["No room left on the texture for this shape.","ã\x81\x93ã\x81®å½¢ã\x82\x92ç½®ã\x81\x8fç©ºã\x81\x8dã\x81\x8cã\x83\x86ã\x82¯ã\x82¹ã\x83\x81ã\x83£ã\x81«ã\x81\x82ã\x82\x8aã\x81¾ã\x81\x9bã\x82\x93ã\x80\x82"],["Make the sprite bigger (Sprite > Canvas Size) or lower px/unit.","ã\x82¹ã\x83\x97ã\x83©ã\x82¤ã\x83\x88ã\x82\x92å¤§ã\x81\x8dã\x81\x8fã\x81\x99ã\x82\x8b (Sprite > Canvas Size) ã\x81\x8bã\x80\x81px/å\x8d\x98ä½\x8dã\x82\x92ä¸\x8bã\x81\x92ã\x81¦ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84ã\x80\x82"],["Extruded, but no texture space for the sides so edge pixels were stretched","æ\x8a¼ã\x81\x97å\x87ºã\x81\x97ã\x81¾ã\x81\x97ã\x81\x9fã\x81\x8cã\x80\x81å\x81´é\x9d¢ã\x81®ç©ºã\x81\x8dã\x81\x8cã\x81ªã\x81\x84ã\x81\x9fã\x82\x81ç«¯ã\x81®ã\x83\x94ã\x82¯ã\x82»ã\x83«ã\x82\x92ä¼¸ã\x81°ã\x81\x97ã\x81¾ã\x81\x97ã\x81\x9f"],["Nothing copied yet, select an object and press Ctrl+C","ã\x81¾ã\x81\xa0ã\x82³ã\x83\x94ã\x83¼ã\x81\x97ã\x81¦ã\x81\x84ã\x81¾ã\x81\x9bã\x82\x93ã\x80\x82ã\x82ªã\x83\x96ã\x82¸ã\x82§ã\x82¯ã\x83\x88ã\x82\x92é\x81¸ã\x82\x93ã\x81§ Ctrl+C"],["No texture space, make the sprite bigger or lower px/unit","ã\x83\x86ã\x82¯ã\x82¹ã\x83\x81ã\x83£ã\x81®ç©ºã\x81\x8dã\x81\x8cã\x81\x82ã\x82\x8aã\x81¾ã\x81\x9bã\x82\x93ã\x80\x82ã\x82¹ã\x83\x97ã\x83©ã\x82¤ã\x83\x88ã\x82\x92å¤§ã\x81\x8dã\x81\x8fã\x81\x99ã\x82\x8bã\x81\x8b px/å\x8d\x98ä½\x8dã\x82\x92ä¸\x8bã\x81\x92ã\x81¦ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84"],["Rename Object","ã\x82ªã\x83\x96ã\x82¸ã\x82§ã\x82¯ã\x83\x88å\x90\x8dã\x81®å¤\x89æ\x9b´"],["Select the object to join first","å\x85\x88ã\x81«çµ\x90å\x90\x88ã\x81\x99ã\x82\x8bã\x82ªã\x83\x96ã\x82¸ã\x82§ã\x82¯ã\x83\x88ã\x82\x92é\x81¸ã\x82\x93ã\x81§ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84"],["No other object to join with","çµ\x90å\x90\x88ã\x81§ã\x81\x8dã\x82\x8bä»\x96ã\x81®ã\x82ªã\x83\x96ã\x82¸ã\x82§ã\x82¯ã\x83\x88ã\x81\x8cã\x81\x82ã\x82\x8aã\x81¾ã\x81\x9bã\x82\x93"],["Paint on the texture may end up in different places.","ã\x83\x86ã\x82¯ã\x82¹ã\x83\x81ã\x83£ã\x81®çµµã\x81®ä½\x8dç½®ã\x81\x8cã\x81\x9aã\x82\x8cã\x82\x8bã\x81\x93ã\x81¨ã\x81\x8cã\x81\x82ã\x82\x8aã\x81¾ã\x81\x99ã\x80\x82"],["No texture space. Make the sprite bigger or lower px/unit.","ã\x83\x86ã\x82¯ã\x82¹ã\x83\x81ã\x83£ã\x81®ç©ºã\x81\x8dã\x81\x8cã\x81\x82ã\x82\x8aã\x81¾ã\x81\x9bã\x82\x93ã\x80\x82ã\x82¹ã\x83\x97ã\x83©ã\x82¤ã\x83\x88ã\x82\x92å¤§ã\x81\x8dã\x81\x8fã\x81\x99ã\x82\x8bã\x81\x8b px/å\x8d\x98ä½\x8dã\x82\x92ä¸\x8bã\x81\x92ã\x81¦ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84ã\x80\x82"],["UV layout layer added (hide it before painting)","UVã\x83¬ã\x82¤ã\x82¢ã\x82¦ã\x83\x88ã\x81®ã\x83¬ã\x82¤ã\x83¤ã\x83¼ã\x82\x92è¿½å\x8a\xa0 (ã\x83\x9aã\x82¤ã\x83³ã\x83\x88å\x89\x8dã\x81«é\x9a\xa0ã\x81\x97ã\x81¦ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84)"],["Export OBJ","OBJã\x82\x92æ\x9b¸ã\x81\x8då\x87ºã\x81\x97"],["File:","ã\x83\x95ã\x82¡ã\x82¤ã\x83«:"],["The .mtl and texture .png are saved next to it.",".mtl ã\x81¨ã\x83\x86ã\x82¯ã\x82¹ã\x83\x81ã\x83£ã\x81® .png ã\x82\x82å\x90\x8cã\x81\x98å\xa0´æ\x89\x80ã\x81«ä¿\x9då\xad\x98ã\x81\x95ã\x82\x8cã\x81¾ã\x81\x99ã\x80\x82"],["Import OBJ","OBJã\x82\x92èª\xadã\x81¿è¾¼ã\x81¿"],["Use UVs from the file (unwraps if there are none)","ã\x83\x95ã\x82¡ã\x82¤ã\x83«ã\x81®UVã\x82\x92ä½¿ã\x81\x86 (ã\x81ªã\x81\x91ã\x82\x8cã\x81°å±\x95é\x96\x8b)"],["Fit to ~1.5 units and place on the floor","ç´\x841.5å\x8d\x98ä½\x8dã\x81«å\x90\x88ã\x82\x8fã\x81\x9bã\x81¦åº\x8aã\x81«ç½®ã\x81\x8f"],["Import Wavefront (.obj)...","Wavefront ã\x82\x92èª\xadã\x81¿è¾¼ã\x81¿ (.obj)..."],["Export Wavefront (.obj)...","Wavefront ã\x82\x92æ\x9b¸ã\x81\x8då\x87ºã\x81\x97 (.obj)..."],["Fly Around","é£\x9bã\x81³å\x9b\x9eã\x82\x8b"],["UV Editor","UVã\x82¨ã\x83\x87ã\x82£ã\x82¿ã\x83¼"],["Turn 90Â°","90Â°å\x9b\x9eè»¢"],["Flip Y","Yå\x8f\x8dè»¢"],["x 1/2","x 1/2"],["x 2","x 2"],["Move Paint","çµµã\x82\x82ç§»å\x8b\x95"],["3D: move uv","3D: UVã\x82\x92ç§»å\x8b\x95"],["Click a face in the texture first","å\x85\x88ã\x81«ã\x83\x86ã\x82¯ã\x82¹ã\x83\x81ã\x83£ä¸\x8aã\x81®é\x9d¢ã\x82\x92ã\x82¯ã\x83ªã\x83\x83ã\x82¯ã\x81\x97ã\x81¦ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84"],["It does not fit in the texture","ã\x83\x86ã\x82¯ã\x82¹ã\x83\x81ã\x83£ã\x81«å\x8f\x8eã\x81¾ã\x82\x8aã\x81¾ã\x81\x9bã\x82\x93"],["Export Turning GIF","å\x9b\x9eè»¢GIFã\x82\x92æ\x9b¸ã\x81\x8då\x87ºã\x81\x97"],["Export Turning GIF...","å\x9b\x9eè»¢GIFã\x82\x92æ\x9b¸ã\x81\x8då\x87ºã\x81\x97..."],["Play the animation: %s","ã\x82¢ã\x83\x8bã\x83¡ã\x83¼ã\x82·ã\x83§ã\x83³ã\x82\x92å\x86\x8dç\x94\x9f: %s"],["Reference Image","å\x8f\x82è\x80\x83ç\x94»å\x83\x8f"],["Reference Image...","å\x8f\x82è\x80\x83ç\x94»å\x83\x8f..."],["Add Picture...","ç\x94»å\x83\x8fã\x82\x92è¿½å\x8a\xa0..."],["3D: reference","3D: å\x8f\x82è\x80\x83ç\x94»å\x83\x8f"],["Two fingers turn, Shift moves, Ctrl or pinch zooms","2æ\x9c¬æ\x8c\x87ã\x81§å\x9b\x9eè»¢ã\x80\x81Shiftã\x81§ç§»å\x8b\x95ã\x80\x81Ctrlã\x81\x8bã\x83\x94ã\x83³ã\x83\x81ã\x81§ã\x82ºã\x83¼ã\x83\xa0"],["Fly: WASD moves, Q / E down and up, wheel speed, click or Esc stops","é£\x9bè¡\x8c: WASDã\x81§ç§»å\x8b\x95ã\x80\x81Q / Eã\x81§ä¸\x8bã\x81¨ä¸\x8aã\x80\x81ã\x83\x9bã\x82¤ã\x83¼ã\x83«ã\x81§é\x80\x9fåº¦ã\x80\x81ã\x82¯ã\x83ªã\x83\x83ã\x82¯ã\x81\x8bEscã\x81§çµ\x82äº\x86"],["Speed %.1f","é\x80\x9fåº¦ %.1f"],["IK on: move a hand or foot, the parts above it bend","IKã\x82ªã\x83³: æ\x89\x8bã\x82\x84è¶³ã\x82\x92å\x8b\x95ã\x81\x8bã\x81\x99ã\x81¨ã\x80\x81ã\x81\x9dã\x81®ä¸\x8aã\x81®ã\x83\x91ã\x83¼ã\x83\x84ã\x81\x8cæ\x9b²ã\x81\x8cã\x82\x8aã\x81¾ã\x81\x99"],["IK off","IKã\x82ªã\x83\x95"],["Export GLB","GLBã\x82\x92æ\x9b¸ã\x81\x8då\x87ºã\x81\x97"],["Model, texture and animations in one file.","ã\x83¢ã\x83\x87ã\x83«ã\x80\x81ã\x83\x86ã\x82¯ã\x82¹ã\x83\x81ã\x83£ã\x80\x81ã\x82¢ã\x83\x8bã\x83¡ã\x83¼ã\x82·ã\x83§ã\x83³ã\x82\x921ã\x81¤ã\x81®ã\x83\x95ã\x82¡ã\x82¤ã\x83«ã\x81«ã\x80\x82"],["Paint keys are not included.","ã\x83\x9aã\x82¤ã\x83³ã\x83\x88ã\x82\xadã\x83¼ã\x81¯å\x90«ã\x81¾ã\x82\x8cã\x81¾ã\x81\x9bã\x82\x93ã\x80\x82"],["Export glTF (.glb)...","glTF ã\x82\x92æ\x9b¸ã\x81\x8då\x87ºã\x81\x97 (.glb)..."],["Nothing to export","æ\x9b¸ã\x81\x8då\x87ºã\x81\x99ã\x82\x82ã\x81®ã\x81\x8cã\x81\x82ã\x82\x8aã\x81¾ã\x81\x9bã\x82\x93"],["Extrude Faces","é\x9d¢ã\x82\x92æ\x8a¼ã\x81\x97å\x87ºã\x81\x97"],["Rename...","å\x90\x8då\x89\x8dã\x82\x92å¤\x89æ\x9b´..."],["Join...","çµ\x90å\x90\x88..."],["Rotate 90Â° on Y","Yè»¸ã\x81§90Â°å\x9b\x9eè»¢"],["Delete Object","ã\x82ªã\x83\x96ã\x82¸ã\x82§ã\x82¯ã\x83\x88ã\x82\x92å\x89\x8aé\x99¤"],["UV Layout Layer","UVã\x83¬ã\x82¤ã\x82¢ã\x82¦ã\x83\x88ã\x81®ã\x83¬ã\x82¤ã\x83¤ã\x83¼"],["Frame All","å\x85¨ä½\x93ã\x82\x92è¡¨ç¤º"],["Reset View","è¦\x96ç\x82¹ã\x82\x92ã\x83ªã\x82»ã\x83\x83ã\x83\x88"],["Alpha Clip","é\x80\x8fæ\x98\x8eé\x83¨å\x88\x86ã\x82\x92æ\x8a\x9cã\x81\x8f"],["Edit Mode","ç·¨é\x9b\x86ã\x83¢ã\x83¼ã\x83\x89"],["Object Mode","ã\x82ªã\x83\x96ã\x82¸ã\x82§ã\x82¯ã\x83\x88ã\x83¢ã\x83¼ã\x83\x89"],["Mirror X","Xã\x83\x9fã\x83©ã\x83¼"],["Add a shape from the Add menu","ã\x80\x8cè¿½å\x8a\xa0ã\x80\x8dã\x83¡ã\x83\x8bã\x83¥ã\x83¼ã\x81\x8bã\x82\x89å½¢ã\x82\x92è¿½å\x8a\xa0ã\x81\x97ã\x81¦ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84"],["Right drag: orbit Â· Wheel: zoom","å\x8f³ã\x83\x89ã\x83©ã\x83\x83ã\x82°: å\x9b\x9eè»¢ Â· ã\x83\x9bã\x82¤ã\x83¼ã\x83«: ã\x82ºã\x83¼ã\x83\xa0"],["The model's sprite was closed. Switch to a sprite tab.","ã\x83¢ã\x83\x87ã\x83«ã\x81®ã\x82¹ã\x83\x97ã\x83©ã\x82¤ã\x83\x88ã\x81\x8cé\x96\x89ã\x81\x98ã\x82\x89ã\x82\x8cã\x81¾ã\x81\x97ã\x81\x9fã\x80\x82ã\x82¹ã\x83\x97ã\x83©ã\x82¤ã\x83\x88ã\x81®ã\x82¿ã\x83\x96ã\x81«å\x88\x87ã\x82\x8aæ\x9b¿ã\x81\x88ã\x81¦ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84ã\x80\x82"],[" (unwrapped for the new size)"," (æ\x96°ã\x81\x97ã\x81\x84ã\x82µã\x82¤ã\x82ºã\x81§å±\x95é\x96\x8b)"],["Open or create a sprite first, it will be the texture.","å\x85\x88ã\x81«ã\x82¹ã\x83\x97ã\x83©ã\x82¤ã\x83\x88ã\x82\x92é\x96\x8bã\x81\x8fã\x81\x8bä½\x9cæ\x88\x90ã\x81\x97ã\x81¦ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84ã\x80\x82ã\x81\x9dã\x82\x8cã\x81\x8cã\x83\x86ã\x82¯ã\x82¹ã\x83\x81ã\x83£ã\x81«ã\x81ªã\x82\x8aã\x81¾ã\x81\x99ã\x80\x82"],["A new 128x128 sprite works well.","128x128 ã\x81®æ\x96°è¦\x8fã\x82¹ã\x83\x97ã\x83©ã\x82¤ã\x83\x88ã\x81\x8cã\x81\x8aã\x81\x99ã\x81\x99ã\x82\x81ã\x81§ã\x81\x99ã\x80\x82"],["Rotate %s: %dÂ°","å\x9b\x9eè»¢ %s: %dÂ°"],["Move %s: %+.3f","ç§»å\x8b\x95 %s: %+.3f"],["Scale %s: %.3f","æ\x8b¡ç¸® %s: %.3f"],["Could not write %s","%s ã\x81«æ\x9b¸ã\x81\x8dè¾¼ã\x82\x81ã\x81¾ã\x81\x9bã\x82\x93"],["Could not open %s","%s ã\x82\x92é\x96\x8bã\x81\x91ã\x81¾ã\x81\x9bã\x82\x93"],["No faces found in the file","ã\x83\x95ã\x82¡ã\x82¤ã\x83«ã\x81«é\x9d¢ã\x81\x8cã\x81\x82ã\x82\x8aã\x81¾ã\x81\x9bã\x82\x93"],["Object / Edit Mode","ã\x82ªã\x83\x96ã\x82¸ã\x82§ã\x82¯ã\x83\x88 / ç·¨é\x9b\x86ã\x83¢ã\x83¼ã\x83\x89"],["Loop Cut","ã\x83«ã\x83¼ã\x83\x97ã\x82«ã\x83\x83ã\x83\x88"],["Perspective / Ortho","é\x80\x8fè¦\x96 / å¹³è¡\x8c"],["Front View","å\x89\x8dã\x81\x8bã\x82\x89è¦\x8bã\x82\x8b"],["Back View","å¾\x8cã\x82\x8dã\x81\x8bã\x82\x89è¦\x8bã\x82\x8b"],["Right View","å\x8f³ã\x81\x8bã\x82\x89è¦\x8bã\x82\x8b"],["Left View","å·¦ã\x81\x8bã\x82\x89è¦\x8bã\x82\x8b"],["Top View","ä¸\x8aã\x81\x8bã\x82\x89è¦\x8bã\x82\x8b"],["Bottom View","ä¸\x8bã\x81\x8bã\x82\x89è¦\x8bã\x82\x8b"],["Pick a face first: Tab for Edit Mode, then click one (Shift to select more).","å\x85\x88ã\x81«é\x9d¢ã\x82\x92é\x81¸ã\x82\x93ã\x81§ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84: Tabã\x81§ç·¨é\x9b\x86ã\x83¢ã\x83¼ã\x83\x89ã\x80\x81ã\x82¯ã\x83ªã\x83\x83ã\x82¯ã\x81§é\x81¸æ\x8a\x9e (Shiftã\x81§è¿½å\x8a\xa0)ã\x80\x82"],["Click an object first","å\x85\x88ã\x81«ã\x82ªã\x83\x96ã\x82¸ã\x82§ã\x82¯ã\x83\x88ã\x82\x92ã\x82¯ã\x83ªã\x83\x83ã\x82¯ã\x81\x97ã\x81¦ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84"],["Keyboard Shortcuts...","ã\x82\xadã\x83¼ã\x83\x9cã\x83¼ã\x83\x89ã\x82·ã\x83§ã\x83¼ã\x83\x88ã\x82«ã\x83\x83ã\x83\x88..."],["X/Y/Z: axis, type a number, click: confirm, Esc: cancel","X/Y/Z: è»¸ã\x80\x81æ\x95°å\x80¤ã\x82\x92å\x85¥å\x8a\x9bã\x80\x81ã\x82¯ã\x83ªã\x83\x83ã\x82¯: ç¢ºå®\x9aã\x80\x81Esc: å\x8f\x96æ¶\x88"],["Click an object to select it Â· Right click: menu Â· Right drag: orbit","ã\x82¯ã\x83ªã\x83\x83ã\x82¯: ã\x82ªã\x83\x96ã\x82¸ã\x82§ã\x82¯ã\x83\x88ã\x82\x92é\x81¸æ\x8a\x9e Â· å\x8f³ã\x82¯ã\x83ªã\x83\x83ã\x82¯: ã\x83¡ã\x83\x8bã\x83¥ã\x83¼ Â· å\x8f³ã\x83\x89ã\x83©ã\x83\x83ã\x82°: å\x9b\x9eè»¢"],["%s | Verts %d Faces %d | %s move, %s rotate, %s scale, %s %s","%s | é\xa0\x82ç\x82¹ %d é\x9d¢ %d | %s ç§»å\x8b\x95ã\x80\x81%s å\x9b\x9eè»¢ã\x80\x81%s æ\x8b¡ç¸®ã\x80\x81%s %s"],["Click a shortcut, then press the new key","ã\x82·ã\x83§ã\x83¼ã\x83\x88ã\x82«ã\x83\x83ã\x83\x88ã\x82\x92ã\x82¯ã\x83ªã\x83\x83ã\x82¯ã\x81\x97ã\x81¦ã\x80\x81æ\x96°ã\x81\x97ã\x81\x84ã\x82\xadã\x83¼ã\x82\x92æ\x8a¼ã\x81\x97ã\x81¦ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84"],["Reset all","ã\x81\x99ã\x81¹ã\x81¦ã\x83ªã\x82»ã\x83\x83ã\x83\x88"],["Press a key, Backspace: no shortcut, Esc: cancel","ã\x82\xadã\x83¼ã\x82\x92æ\x8a¼ã\x81\x97ã\x81¦ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84ã\x80\x81Backspace: ã\x81ªã\x81\x97ã\x80\x81Esc: å\x8f\x96æ¶\x88"],["%s was used by %s, that one has no key now","%s ã\x81¯ã\x80\x8c%sã\x80\x8dã\x81§ä½¿ã\x82\x8fã\x82\x8cã\x81¦ã\x81\x84ã\x81\x9fã\x81\x9fã\x82\x81ã\x80\x81ã\x81\x9dã\x81¡ã\x82\x89ã\x81¯æ\x9cªè¨\xadå®\x9aã\x81«ã\x81ªã\x82\x8aã\x81¾ã\x81\x97ã\x81\x9f"],["Select Box","ç\x9f©å½¢é\x81¸æ\x8a\x9e"],["3D Cursor","3Dã\x82«ã\x83¼ã\x82½ã\x83«"],["Vertex Select","é\xa0\x82ç\x82¹é\x81¸æ\x8a\x9e"],["Edge Select","è¾ºé\x81¸æ\x8a\x9e"],["Face Select","é\x9d¢é\x81¸æ\x8a\x9e"],["Select All","ã\x81\x99ã\x81¹ã\x81¦é\x81¸æ\x8a\x9e"],["Select None","é\x81¸æ\x8a\x9eè§£é\x99¤"],["Invert Selection","é\x81¸æ\x8a\x9eã\x82\x92å\x8f\x8dè»¢"],["Select Linked","ã\x81¤ã\x81ªã\x81\x8cã\x82\x8aã\x82\x92é\x81¸æ\x8a\x9e"],["Inset Faces","é\x9d¢ã\x82\x92å·®ã\x81\x97è¾¼ã\x82\x80"],["Bevel Edges","è¾ºã\x82\x92é\x9d¢å\x8f\x96ã\x82\x8a"],["Merge at Center","ä¸\xadå¿\x83ã\x81«ã\x83\x9eã\x83¼ã\x82¸"],["Merge by Distance","è·\x9dé\x9b¢ã\x81§ã\x83\x9eã\x83¼ã\x82¸"],["Show Hidden","é\x9a\xa0ã\x81\x97ã\x81\x9fã\x82\x82ã\x81®ã\x82\x92è¡¨ç¤º"],["Bridge Faces","é\x9d¢ã\x82\x92ã\x83\x96ã\x83ªã\x83\x83ã\x82¸"],["Flip Normals","é\x9d¢ã\x81®å\x90\x91ã\x81\x8dã\x82\x92å\x8f\x8dè»¢"],["Flip X","Xå\x8f\x8dè»¢"],["Symmetrize X","Xå¯¾ç§°å\x8c\x96"],["Cursor to Selected","ã\x82«ã\x83¼ã\x82½ã\x83«ã\x82\x92é\x81¸æ\x8a\x9eã\x81¸"],["Selected to Cursor","é\x81¸æ\x8a\x9eã\x82\x92ã\x82«ã\x83¼ã\x82½ã\x83«ã\x81¸"],["Reset Cursor","ã\x82«ã\x83¼ã\x82½ã\x83«ã\x82\x92ã\x83ªã\x82»ã\x83\x83ã\x83\x88"],["Pivot: Center","å\x9fºæº\x96ç\x82¹: ä¸\xadå¿\x83"],["Pivot: 3D Cursor","å\x9fºæº\x96ç\x82¹: 3Dã\x82«ã\x83¼ã\x82½ã\x83«"],["Pivot Point","å\x9fºæº\x96ç\x82¹"],["Nothing selected","ä½\x95ã\x82\x82é\x81¸æ\x8a\x9eã\x81\x95ã\x82\x8cã\x81¦ã\x81\x84ã\x81¾ã\x81\x9bã\x82\x93"],["Select something in Edit Mode first","å\x85\x88ã\x81«ç·¨é\x9b\x86ã\x83¢ã\x83¼ã\x83\x89ã\x81§ä½\x95ã\x81\x8bé\x81¸ã\x82\x93ã\x81§ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84"],["Select at least two points","ç\x82¹ã\x82\x922ã\x81¤ä»¥ä¸\x8aé\x81¸ã\x82\x93ã\x81§ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84"],["%d points merged","%d ç\x82¹ã\x82\x92ã\x83\x9eã\x83¼ã\x82¸"],["No points close enough to merge","ã\x83\x9eã\x83¼ã\x82¸ã\x81§ã\x81\x8dã\x82\x8bã\x81»ã\x81©è¿\x91ã\x81\x84ç\x82¹ã\x81\x8cã\x81\x82ã\x82\x8aã\x81¾ã\x81\x9bã\x82\x93"],["Select at least three points or an open edge","ç\x82¹ã\x82\x923ã\x81¤ä»¥ä¸\x8aã\x80\x81ã\x81¾ã\x81\x9fã\x81¯é\x96\x8bã\x81\x84ã\x81\x9fè¾ºã\x82\x92é\x81¸ã\x82\x93ã\x81§ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84"],["%d faces added","%d é\x9d¢ã\x82\x92è¿½å\x8a\xa0"],["Select two faces with the same number of corners","è§\x92ã\x81®æ\x95°ã\x81\x8cå\x90\x8cã\x81\x98é\x9d¢ã\x82\x922ã\x81¤é\x81¸ã\x82\x93ã\x81§ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84"],["Can't separate the whole object","ã\x82ªã\x83\x96ã\x82¸ã\x82§ã\x82¯ã\x83\x88å\x85¨ä½\x93ã\x81¯å\x88\x86é\x9b¢ã\x81§ã\x81\x8dã\x81¾ã\x81\x9bã\x82\x93"],["Copied the +X side to -X","+Xå\x81´ã\x82\x92-Xå\x81´ã\x81«ã\x82³ã\x83\x94ã\x83¼ã\x81\x97ã\x81¾ã\x81\x97ã\x81\x9f"],["Nothing on the +X side (right of the blue line)","+Xå\x81´ (é\x9d\x92ã\x81\x84ç·\x9aã\x81®å\x8f³) ã\x81«ä½\x95ã\x82\x82ã\x81\x82ã\x82\x8aã\x81¾ã\x81\x9bã\x82\x93"],["Can't inset the whole object","ã\x82ªã\x83\x96ã\x82¸ã\x82§ã\x82¯ã\x83\x88å\x85¨ä½\x93ã\x81«ã\x81¯ä½¿ã\x81\x88ã\x81¾ã\x81\x9bã\x82\x93"],["Select one or more edges to bevel","é\x9d¢å\x8f\x96ã\x82\x8aã\x81\x99ã\x82\x8bè¾ºã\x82\x92é\x81¸ã\x82\x93ã\x81§ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84"],["%d hidden, %s shows them again","%d å\x80\x8bã\x82\x92é\x9d\x9eè¡¨ç¤ºã\x80\x81%s ã\x81§å\x86\x8dè¡¨ç¤º"],["%d selected","%d å\x80\x8bé\x81¸æ\x8a\x9eä¸\xad"],["%d objects","ã\x82ªã\x83\x96ã\x82¸ã\x82§ã\x82¯ã\x83\x88 %d å\x80\x8b"],["Move the mouse or type a number, click: confirm, Esc: cancel","ã\x83\x9eã\x82¦ã\x82¹ã\x82\x92å\x8b\x95ã\x81\x8bã\x81\x99ã\x81\x8bæ\x95°å\x80¤ã\x82\x92å\x85¥å\x8a\x9bã\x80\x81ã\x82¯ã\x83ªã\x83\x83ã\x82¯: ç¢ºå®\x9aã\x80\x81Esc: å\x8f\x96æ¶\x88"],["%d cuts (wheel), click a face to cut, Esc: cancel","%d ã\x82«ã\x83\x83ã\x83\x88 (ã\x83\x9bã\x82¤ã\x83¼ã\x83«)ã\x80\x81é\x9d¢ã\x82\x92ã\x82¯ã\x83ªã\x83\x83ã\x82¯ã\x81§å®\x9fè¡\x8cã\x80\x81Esc: å\x8f\x96æ¶\x88"],["3D: merge","3D: ã\x83\x9eã\x83¼ã\x82¸"],["3D: fill","3D: é\x9d¢ã\x82\x92å¼µã\x82\x8b"],["3D: bridge","3D: ã\x83\x96ã\x83ªã\x83\x83ã\x82¸"],["3D: subdivide","3D: ç´°å\x88\x86å\x8c\x96"],["3D: flip normals","3D: é\x9d¢ã\x81®å\x90\x91ã\x81\x8dã\x82\x92å\x8f\x8dè»¢"],["3D: separate","3D: å\x88\x86é\x9b¢"],["3D: symmetrize","3D: å¯¾ç§°å\x8c\x96"],["3D: inset","3D: å·®ã\x81\x97è¾¼ã\x81¿"],["3D: bevel","3D: é\x9d¢å\x8f\x96ã\x82\x8a"],["3D: hide","3D: é\x9a\xa0ã\x81\x99"],["3D: show","3D: è¡¨ç¤º"],["3D: flip","3D: å\x8f\x8dè»¢"],["Color Panel","ã\x82«ã\x83©ã\x83¼ã\x83\x91ã\x83\x8dã\x83«"],["Paint Bucket","ã\x83\x90ã\x82±ã\x83\x84"],["Swap Colors","è\x89²ã\x82\x92å\x85¥ã\x82\x8cæ\x9b¿ã\x81\x88"],["Next File","æ¬¡ã\x81®ã\x83\x95ã\x82¡ã\x82¤ã\x83«"],["Previous File","å\x89\x8dã\x81®ã\x83\x95ã\x82¡ã\x82¤ã\x83«"],["Open Files","é\x96\x8bã\x81\x84ã\x81¦ã\x81\x84ã\x82\x8bã\x83\x95ã\x82¡ã\x82¤ã\x83«"],["More Files (%d/%d)","ä»\x96ã\x81®ã\x83\x95ã\x82¡ã\x82¤ã\x83« (%d/%d)"],["3D: paint key","3D: ã\x83\x9aã\x82¤ã\x83³ã\x83\x88ã\x82\xadã\x83¼"],["Paint key at frame %d","ã\x83\x95ã\x83¬ã\x83¼ã\x83\xa0 %d ã\x81«ã\x83\x9aã\x82¤ã\x83³ã\x83\x88ã\x82\xadã\x83¼"],["Insert Key","ã\x82\xadã\x83¼ã\x82\x92æ\x8c¿å\x85¥"],["Previous Frame","å\x89\x8dã\x81®ã\x83\x95ã\x83¬ã\x83¼ã\x83\xa0"],["Next Frame","æ¬¡ã\x81®ã\x83\x95ã\x83¬ã\x83¼ã\x83\xa0"],["Previous Key","å\x89\x8dã\x81®ã\x82\xadã\x83¼"],["Next Key","æ¬¡ã\x81®ã\x82\xadã\x83¼"],["Paste Pose Flipped","ã\x83\x9dã\x83¼ã\x82ºã\x82\x92å·¦å\x8f³å\x8f\x8dè»¢ã\x81§è²¼ã\x82\x8aä»\x98ã\x81\x91"],["Reset Pose","ã\x83\x9dã\x83¼ã\x82ºã\x82\x92ã\x83ªã\x82»ã\x83\x83ã\x83\x88"],["Set Parent","è¦ªã\x82\x92è¨\xadå®\x9a"],["Clear Parent","è¦ªã\x82\x92è§£é\x99¤"],["Pose Mode","ã\x83\x9dã\x83¼ã\x82ºã\x83¢ã\x83¼ã\x83\x89"],["Export Animation (.json)...","ã\x82¢ã\x83\x8bã\x83¡ã\x83¼ã\x82·ã\x83§ã\x83³ã\x82\x92æ\x9b¸ã\x81\x8då\x87ºã\x81\x97 (.json)..."],["Export Animation","ã\x82¢ã\x83\x8bã\x83¡ã\x83¼ã\x82·ã\x83§ã\x83³ã\x82\x92æ\x9b¸ã\x81\x8då\x87ºã\x81\x97"],["Two parts are called %s, rename one first","%s ã\x81¨ã\x81\x84ã\x81\x86å\x90\x8då\x89\x8dã\x81\x8c2ã\x81¤ã\x81\x82ã\x82\x8aã\x81¾ã\x81\x99ã\x80\x82ç\x89\x87æ\x96¹ã\x82\x92å¤\x89æ\x9b´ã\x81\x97ã\x81¦ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84"],["All animations go in one file. Export the model itself as .obj.","å\x85¨ã\x82¢ã\x83\x8bã\x83¡ã\x83¼ã\x82·ã\x83§ã\x83³ã\x81\x8c1ã\x81¤ã\x81®ã\x83\x95ã\x82¡ã\x82¤ã\x83«ã\x81«å\x85¥ã\x82\x8aã\x81¾ã\x81\x99ã\x80\x82ã\x83¢ã\x83\x87ã\x83«æ\x9c¬ä½\x93ã\x81¯ .obj ã\x81§æ\x9b¸ã\x81\x8då\x87ºã\x81\x97ã\x81¦ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84ã\x80\x82"],["%s | %s move, %s rotate, %s scale: makes a key | %s play | %s copy the pose","%s | %s ç§»å\x8b\x95ã\x80\x81%s å\x9b\x9eè»¢ã\x80\x81%s æ\x8b¡ç¸®: ã\x82\xadã\x83¼ã\x82\x92ä½\x9cæ\x88\x90 | %s å\x86\x8dç\x94\x9f | %s ã\x83\x9dã\x83¼ã\x82ºã\x82\x92ã\x82³ã\x83\x94ã\x83¼"],["Open the timeline first (%s)","å\x85\x88ã\x81«ã\x82¿ã\x82¤ã\x83\xa0ã\x83©ã\x82¤ã\x83³ã\x82\x92é\x96\x8bã\x81\x84ã\x81¦ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84 (%s)"],["Not saved yet, press %s to key this pose","ã\x81¾ã\x81\xa0ä¿\x9då\xad\x98ã\x81\x95ã\x82\x8cã\x81¦ã\x81\x84ã\x81¾ã\x81\x9bã\x82\x93ã\x80\x82%s ã\x81§ã\x82\xadã\x83¼ã\x81«ã\x81\x97ã\x81¾ã\x81\x99"],["%d keys at frame %d","ã\x82\xadã\x83¼ %d å\x80\x8bã\x80\x81ã\x83\x95ã\x83¬ã\x83¼ã\x83\xa0 %d"],["%d keys deleted","ã\x82\xadã\x83¼ %d å\x80\x8bã\x82\x92å\x89\x8aé\x99¤"],["No key here","ã\x81\x93ã\x81\x93ã\x81«ã\x82\xadã\x83¼ã\x81¯ã\x81\x82ã\x82\x8aã\x81¾ã\x81\x9bã\x82\x93"],["%d keys copied","ã\x82\xadã\x83¼ %d å\x80\x8bã\x82\x92ã\x82³ã\x83\x94ã\x83¼"],["Pose of %d parts copied","%d ã\x83\x91ã\x83¼ã\x83\x84ã\x81®ã\x83\x9dã\x83¼ã\x82ºã\x82\x92ã\x82³ã\x83\x94ã\x83¼"],["Nothing to paste, copy a pose first","è²¼ã\x82\x8aä»\x98ã\x81\x91ã\x82\x8bã\x82\x82ã\x81®ã\x81\x8cã\x81\x82ã\x82\x8aã\x81¾ã\x81\x9bã\x82\x93ã\x80\x82å\x85\x88ã\x81«ã\x83\x9dã\x83¼ã\x82ºã\x82\x92ã\x82³ã\x83\x94ã\x83¼ã\x81\x97ã\x81¦ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84"],["Select the parts, then Shift click the parent last","ã\x83\x91ã\x83¼ã\x83\x84ã\x82\x92é\x81¸ã\x81³ã\x80\x81æ\x9c\x80å¾\x8cã\x81«è¦ªã\x82\x92Shiftã\x82¯ã\x83ªã\x83\x83ã\x82¯ã\x81\x97ã\x81¦ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84"],["%s is already under %s","%s ã\x81¯ã\x81\x99ã\x81§ã\x81« %s ã\x81®ä¸\x8bã\x81«ã\x81\x82ã\x82\x8aã\x81¾ã\x81\x99"],["%d parts now follow %s","%d ã\x83\x91ã\x83¼ã\x83\x84ã\x81\x8c %s ã\x81«è¿½å¾\x93ã\x81\x97ã\x81¾ã\x81\x99"],["This part now turns around the orange dot","ã\x81\x93ã\x81®ã\x83\x91ã\x83¼ã\x83\x84ã\x81¯ã\x82ªã\x83¬ã\x83³ã\x82¸ã\x81®ç\x82¹ã\x82\x92ä¸\xadå¿\x83ã\x81«å\x9b\x9eã\x82\x8aã\x81¾ã\x81\x99"],["Name:","å\x90\x8då\x89\x8d:"],["Frames:","ã\x83\x95ã\x83¬ã\x83¼ã\x83\xa0:"],["FPS:","FPS:"],["New Animation","æ\x96°è¦\x8fã\x82¢ã\x83\x8bã\x83¡ã\x83¼ã\x82·ã\x83§ã\x83³"],["New Animation...","æ\x96°è¦\x8fã\x82¢ã\x83\x8bã\x83¡ã\x83¼ã\x82·ã\x83§ã\x83³..."],["Duplicate Animation...","ã\x82¢ã\x83\x8bã\x83¡ã\x83¼ã\x82·ã\x83§ã\x83³ã\x82\x92è¤\x87è£½..."],["Animation Settings...","ã\x82¢ã\x83\x8bã\x83¡ã\x83¼ã\x82·ã\x83§ã\x83³è¨\xadå®\x9a..."],["Animation Settings","ã\x82¢ã\x83\x8bã\x83¡ã\x83¼ã\x82·ã\x83§ã\x83³è¨\xadå®\x9a"],["Delete Animation","ã\x82¢ã\x83\x8bã\x83¡ã\x83¼ã\x82·ã\x83§ã\x83³ã\x82\x92å\x89\x8aé\x99¤"],["Delete Keys","ã\x82\xadã\x83¼ã\x82\x92å\x89\x8aé\x99¤"],["Select All Keys","ã\x81\x99ã\x81¹ã\x81¦ã\x81®ã\x82\xadã\x83¼ã\x82\x92é\x81¸æ\x8a\x9e"],["Onion Skin","ã\x82ªã\x83\x8bã\x82ªã\x83³ã\x82¹ã\x82\xadã\x83³"],["Auto Key","è\x87ªå\x8b\x95ã\x82\xadã\x83¼"],["Copy Pose","ã\x83\x9dã\x83¼ã\x82ºã\x82\x92ã\x82³ã\x83\x94ã\x83¼"],["Paste Pose","ã\x83\x9dã\x83¼ã\x82ºã\x82\x92è²¼ã\x82\x8aä»\x98ã\x81\x91"],["Origin to 3D Cursor","å\x8e\x9fç\x82¹ã\x82\x923Dã\x82«ã\x83¼ã\x82½ã\x83«ã\x81¸"],["Origin to Selected","å\x8e\x9fç\x82¹ã\x82\x92é\x81¸æ\x8a\x9eã\x81¸"],["Origin to Center","å\x8e\x9fç\x82¹ã\x82\x92ä¸\xadå¿\x83ã\x81¸"],["3D: insert key","3D: ã\x82\xadã\x83¼ã\x82\x92æ\x8c¿å\x85¥"],["3D: delete keys","3D: ã\x82\xadã\x83¼ã\x82\x92å\x89\x8aé\x99¤"],["3D: key type","3D: ã\x82\xadã\x83¼ã\x81®ç¨®é¡\x9e"],["3D: paste pose","3D: ã\x83\x9dã\x83¼ã\x82ºã\x82\x92è²¼ã\x82\x8aä»\x98ã\x81\x91"],["3D: reset pose","3D: ã\x83\x9dã\x83¼ã\x82ºã\x82\x92ã\x83ªã\x82»ã\x83\x83ã\x83\x88"],["3D: parent","3D: è¦ªã\x82\x92è¨\xadå®\x9a"],["3D: clear parent","3D: è¦ªã\x82\x92è§£é\x99¤"],["3D: origin","3D: å\x8e\x9fç\x82¹"],["3D: new animation","3D: æ\x96°è¦\x8fã\x82¢ã\x83\x8bã\x83¡ã\x83¼ã\x82·ã\x83§ã\x83³"],["3D: delete animation","3D: ã\x82¢ã\x83\x8bã\x83¡ã\x83¼ã\x82·ã\x83§ã\x83³ã\x82\x92å\x89\x8aé\x99¤"],["3D: animation settings","3D: ã\x82¢ã\x83\x8bã\x83¡ã\x83¼ã\x82·ã\x83§ã\x83³è¨\xadå®\x9a"],["3D: move keys","3D: ã\x82\xadã\x83¼ã\x82\x92ç§»å\x8b\x95"],["3D: pose","3D: ã\x83\x9dã\x83¼ã\x82º"],["%d objects in %s","ã\x82ªã\x83\x96ã\x82¸ã\x82§ã\x82¯ã\x83\x88 %d å\x80\x8bã\x80\x81%s"],["%s is locked","%s ã\x81¯ã\x83\xadã\x83\x83ã\x82¯ã\x81\x95ã\x82\x8cã\x81¦ã\x81\x84ã\x81¾ã\x81\x99"],[", bones are not supported, it stands still","ã\x80\x81ã\x83\x9cã\x83¼ã\x83³ã\x81¯æ\x9cªå¯¾å¿\x9cã\x81®ã\x81\x9fã\x82\x81å\x8b\x95ã\x81\x8dã\x81¾ã\x81\x9bã\x82\x93"],["3D: extrude","3D: æ\x8a¼ã\x81\x97å\x87ºã\x81\x97"],["3D: group","3D: ã\x82°ã\x83«ã\x83¼ã\x83\x97"],["3D: import GLB","3D: GLBèª\xadã\x81¿è¾¼ã\x81¿"],["3D: lock","3D: ã\x83\xadã\x83\x83ã\x82¯"],["3D: mirror","3D: ã\x83\x9fã\x83©ã\x83¼"],["Apply Mirror","ã\x83\x9fã\x83©ã\x83¼ã\x82\x92é\x81©ç\x94¨"],["Biggest texture:","æ\x9c\x80å¤§ã\x83\x86ã\x82¯ã\x82¹ã\x83\x81ã\x83£:"],["Both halves are real now","ä¸¡å\x81´ã\x81¨ã\x82\x82æ\x9c¬ç\x89©ã\x81®ã\x83¡ã\x83\x83ã\x82·ã\x83¥ã\x81«ã\x81ªã\x82\x8aã\x81¾ã\x81\x97ã\x81\x9f"],["Bring the textures and colors too","ã\x83\x86ã\x82¯ã\x82¹ã\x83\x81ã\x83£ã\x81¨è\x89²ã\x82\x82èª\xadã\x81¿è¾¼ã\x82\x80"],["Could not read %s","%s ã\x82\x92èª\xadã\x81¿è¾¼ã\x82\x81ã\x81¾ã\x81\x9bã\x82\x93"],["Example Model: %s","ã\x82µã\x83³ã\x83\x97ã\x83«ã\x83¢ã\x83\x87ã\x83«: %s"],["Grid %s","ã\x82°ã\x83ªã\x83\x83ã\x83\x89 %s"],["Import GLB","GLBã\x82\x92èª\xadã\x81¿è¾¼ã\x81¿"],["Import glTF (.glb)...","glTF ã\x82\x92èª\xadã\x81¿è¾¼ã\x81¿ (.glb)..."],["Mirror Modifier","ã\x83\x9fã\x83©ã\x83¼ã\x83¢ã\x83\x87ã\x82£ã\x83\x95ã\x82¡ã\x82¤ã\x82¢"],["Mirror off","ã\x83\x9fã\x83©ã\x83¼ã\x82ªã\x83\x95"],["Model one half, the other side of the blue line makes itself","ç\x89\x87å\x81´ã\x81\xa0ã\x81\x91ä½\x9cã\x82\x8cã\x81°ã\x80\x81é\x9d\x92ã\x81\x84ç·\x9aã\x81®å\x8f\x8då¯¾å\x81´ã\x81¯è\x87ªå\x8b\x95ã\x81§ã\x81§ã\x81\x8dã\x81¾ã\x81\x99"],["Object List","ã\x82ªã\x83\x96ã\x82¸ã\x82§ã\x82¯ã\x83\x88ä¸\x80è¦§"],["Press %s to play, the animations are in the timeline","%s ã\x81§å\x86\x8dç\x94\x9fã\x80\x81ã\x82¢ã\x83\x8bã\x83¡ã\x83¼ã\x82·ã\x83§ã\x83³ã\x81¯ã\x82¿ã\x82¤ã\x83\xa0ã\x83©ã\x82¤ã\x83³ã\x81«ã\x81\x82ã\x82\x8aã\x81¾ã\x81\x99"],["Rename Group","ã\x82°ã\x83«ã\x83¼ã\x83\x97å\x90\x8dã\x81®å¤\x89æ\x9b´"],["The data is in other files, export it as one .glb","ã\x83\x87ã\x83¼ã\x82¿ã\x81\x8cå\x88¥ã\x81®ã\x83\x95ã\x82¡ã\x82¤ã\x83«ã\x81«ã\x81\x82ã\x82\x8aã\x81¾ã\x81\x99ã\x80\x821ã\x81¤ã\x81® .glb ã\x81§æ\x9b¸ã\x81\x8då\x87ºã\x81\x97ã\x81¦ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84"],["This file is compressed (%s), export it without compression","å\x9c§ç¸®ã\x81\x95ã\x82\x8cã\x81\x9fã\x83\x95ã\x82¡ã\x82¤ã\x83«ã\x81§ã\x81\x99 (%s)ã\x80\x82å\x9c§ç¸®ã\x81ªã\x81\x97ã\x81§æ\x9b¸ã\x81\x8då\x87ºã\x81\x97ã\x81¦ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84"],["This is not a .glb file",".glb ã\x83\x95ã\x82¡ã\x82¤ã\x83«ã\x81§ã\x81¯ã\x81\x82ã\x82\x8aã\x81¾ã\x81\x9bã\x82\x93"],["This model has %d triangles, it has to be under %d","ä¸\x89è§\x92å½¢ã\x81\x8c %d å\x80\x8bã\x81\x82ã\x82\x8aã\x81¾ã\x81\x99ã\x80\x82%d å\x80\x8bæ\x9cªæº\x80ã\x81«ã\x81\x97ã\x81¦ã\x81\x8fã\x81\xa0ã\x81\x95ã\x81\x84"],["This object has no mirror","ã\x81\x93ã\x81®ã\x82ªã\x83\x96ã\x82¸ã\x82§ã\x82¯ã\x83\x88ã\x81«ã\x83\x9fã\x83©ã\x83¼ã\x81¯ã\x81\x82ã\x82\x8aã\x81¾ã\x81\x9bã\x82\x93"],["Unlock All","ã\x81\x99ã\x81¹ã\x81¦ã\x83\xadã\x83\x83ã\x82¯è§£é\x99¤"]]);
let T$0=$tab(new T(),[["tr",TR],["fr",FR],["es",ES],["de",DE],["it",IT],["ru",RU],["zh",ZH],["ja",JA],["ko",KO]]);
L.tr=function(s,...$v){let $t1,$t2,$t3,$t4;
let t=$G(T$0,L.current);
if((($t1=t)!==undefined&&$t1!==false)){s=(($t2=$G(t,s))===undefined||$t2===false?s:$t2);
}
if(($v.length>0)){return($t3=$L.string.format(s,...$v),$r=undefined,$t3);
}
return($t4=s,$r=undefined,$t4);
};
return L;
},
mesh: function(){let M=new T();
let tr;
M.init=function(t){tr=t;
};
M.newModel=function(texW,texH){return $set(new T(),{version:1,texW:texW,texH:texH,density:16,nextId:1,objects:new T()});
};
let addObject=function(model,name,verts,faces,doubleSided){let $t1;
let obj=$set(new T(),{name:($str(name)+(" "+$str(model.nextId))),verts:verts,faces:faces,doubleSided:(($t1=doubleSided)===undefined||$t1===false?undefined:$t1)});
model.nextId=(model.nextId+1);
$L.table.insert(model.objects,obj);
return obj;
};
M.addCube=function(model$1,s){let $t1;
s=(($t1=s)===undefined||$t1===false?1:$t1);
let h=(s/2);
let verts$1=new T([undefined,new T([undefined,(-h),0,(-h)]),new T([undefined,h,0,(-h)]),new T([undefined,h,0,h]),new T([undefined,(-h),0,h]),new T([undefined,(-h),s,(-h)]),new T([undefined,h,s,(-h)]),new T([undefined,h,s,h]),new T([undefined,(-h),s,h])]);
let faces$1=new T([undefined,$set(new T(),{v:new T([undefined,4,3,7,8])}),$set(new T(),{v:new T([undefined,2,1,5,6])}),$set(new T(),{v:new T([undefined,3,2,6,7])}),$set(new T(),{v:new T([undefined,1,4,8,5])}),$set(new T(),{v:new T([undefined,8,7,6,5])}),$set(new T(),{v:new T([undefined,1,2,3,4])})]);
return addObject(model$1,tr("Cube"),verts$1,faces$1);
};
M.addPlane=function(model$2,s$1){let $t1;
s$1=(($t1=s$1)===undefined||$t1===false?1:$t1);
let h$1=(s$1/2);
let verts$2=new T([undefined,new T([undefined,(-h$1),0,0]),new T([undefined,h$1,0,0]),new T([undefined,h$1,s$1,0]),new T([undefined,(-h$1),s$1,0])]);
return addObject(model$2,tr("Plane"),verts$2,new T([undefined,$set(new T(),{v:new T([undefined,1,2,3,4])})]),true);
};
M.addCylinder=function(model$3,segs,r,height){let $t1,$t2,$t3,$t4,$t5,$t6;
$t4=(($t1=segs)===undefined||$t1===false?8:$t1);$t5=(($t2=r)===undefined||$t2===false?0.5:$t2);$t6=(($t3=height)===undefined||$t3===false?1:$t3);segs=$t4;r=$t5;height=$t6;
let verts$3=new T(),faces$2=new T();
for(let ring=0,ring$e=1;ring<=ring$e;ring++){for(let i=0,i$e=(segs-1);i<=i$e;i++){let a=(((((i+0.5))/segs)*$L.math.pi)*2);
$P(verts$3,new T([undefined,(r*Math.cos(a)),(ring*height),((-r)*Math.sin(a))]));
}
}
for(let i$1=1,i$1$e=segs;i$1<=i$1$e;i$1++){let j=($mod(i$1,segs)+1);
$P(faces$2,$set(new T(),{v:new T([undefined,i$1,j,(segs+j),(segs+i$1)])}));
}
let top=new T(),bottom=new T();
for(let i$2=1,i$2$e=segs;i$2<=i$2$e;i$2++){$S_(top,i$2,(segs+i$2));
$S_(bottom,i$2,((segs-i$2)+1));
}
$P(faces$2,$set(new T(),{v:top}));
$P(faces$2,$set(new T(),{v:bottom}));
return addObject(model$3,tr("Cylinder"),verts$3,faces$2);
};
M.addCone=function(model$4,segs$1,r$1,height$1){let $t1,$t2,$t3,$t4,$t5,$t6;
$t4=(($t1=segs$1)===undefined||$t1===false?8:$t1);$t5=(($t2=r$1)===undefined||$t2===false?0.5:$t2);$t6=(($t3=height$1)===undefined||$t3===false?1:$t3);segs$1=$t4;r$1=$t5;height$1=$t6;
let verts$4=new T(),faces$3=new T(),bottom$1=new T();
for(let i$3=0,i$3$e=(segs$1-1);i$3<=i$3$e;i$3++){let a$1=(((((i$3+0.5))/segs$1)*$L.math.pi)*2);
$P(verts$4,new T([undefined,(r$1*Math.cos(a$1)),0,((-r$1)*Math.sin(a$1))]));
}
$P(verts$4,new T([undefined,0,height$1,0]));
for(let i$4=1,i$4$e=segs$1;i$4<=i$4$e;i$4++){$P(faces$3,$set(new T(),{v:new T([undefined,i$4,($mod(i$4,segs$1)+1),(segs$1+1)])}));
$S_(bottom$1,i$4,((segs$1-i$4)+1));
}
$P(faces$3,$set(new T(),{v:bottom$1}));
return addObject(model$4,tr("Cone"),verts$4,faces$3);
};
M.addSphere=function(model$5,segs$2,rings,r$2){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
$t4=(($t1=segs$2)===undefined||$t1===false?8:$t1);$t5=(($t2=rings)===undefined||$t2===false?6:$t2);$t6=(($t3=r$2)===undefined||$t3===false?0.5:$t3);segs$2=$t4;rings=$t5;r$2=$t6;
let verts$5=new T(),faces$4=new T();
for(let j$1=1,j$1$e=(rings-1);j$1<=j$1$e;j$1++){let b=((j$1/rings)*$L.math.pi);
for(let i$5=0,i$5$e=(segs$2-1);i$5<=i$5$e;i$5++){let a$2=(((((i$5+0.5))/segs$2)*$L.math.pi)*2);
$P(verts$5,new T([undefined,((r$2*Math.sin(b))*Math.cos(a$2)),(r$2-(r$2*Math.cos(b))),(((-r$2)*Math.sin(b))*Math.sin(a$2))]));
}
}
let low=($N(verts$5)+1),high=($N(verts$5)+2);
$t7=new T([undefined,0,0,0]);$t8=new T([undefined,0,(2*r$2),0]);$S_(verts$5,low,$t7);$S_(verts$5,high,$t8);
let top$1=(((rings-2))*segs$2);
for(let i$6=1,i$6$e=segs$2;i$6<=i$6$e;i$6++){let n=($mod(i$6,segs$2)+1);
$P(faces$4,$set(new T(),{v:new T([undefined,n,i$6,low])}));
for(let j$2=0,j$2$e=(rings-3);j$2<=j$2$e;j$2++){let a$3=(j$2*segs$2);
$P(faces$4,$set(new T(),{v:new T([undefined,(a$3+i$6),(a$3+n),((a$3+segs$2)+n),((a$3+segs$2)+i$6)])}));
}
$P(faces$4,$set(new T(),{v:new T([undefined,(top$1+i$6),(top$1+n),high])}));
}
return addObject(model$5,tr("Sphere"),verts$5,faces$4);
};
M.addTorus=function(model$6,segs$3,sides,R,r$3){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
$t5=(($t1=segs$3)===undefined||$t1===false?10:$t1);$t6=(($t2=sides)===undefined||$t2===false?6:$t2);$t7=(($t3=R)===undefined||$t3===false?0.35:$t3);$t8=(($t4=r$3)===undefined||$t4===false?0.15:$t4);segs$3=$t5;sides=$t6;R=$t7;r$3=$t8;
let verts$6=new T(),faces$5=new T();
for(let i$7=0,i$7$e=(segs$3-1);i$7<=i$7$e;i$7++){let a$4=(((i$7/segs$3)*$L.math.pi)*2);
for(let j$3=0,j$3$e=(sides-1);j$3<=j$3$e;j$3++){let b$1=(((((j$3+0.5))/sides)*$L.math.pi)*2);
let d=(R+(r$3*Math.cos(b$1)));
$P(verts$6,new T([undefined,(d*Math.cos(a$4)),(r$3+(r$3*Math.sin(b$1))),((-d)*Math.sin(a$4))]));
}
}
for(let i$8=0,i$8$e=(segs$3-1);i$8<=i$8$e;i$8++){for(let j$4=0,j$4$e=(sides-1);j$4<=j$4$e;j$4++){let i2=$mod(((i$8+1)),segs$3),j2=$mod(((j$4+1)),sides);
$P(faces$5,$set(new T(),{v:new T([undefined,(((i$8*sides)+j$4)+1),(((i2*sides)+j$4)+1),(((i2*sides)+j2)+1),(((i$8*sides)+j2)+1)])}));
}
}
return addObject(model$6,tr("Torus"),verts$6,faces$5);
};
M.counts=function(model$7){let nv=0,nf=0;
{const $i0a=model$7.objects.$;if($i0a!==undefined)for(let $i0=1;;$i0++){let o=$i0a[$i0];if(o===undefined)break;let _=$i0;nv=(nv+$N(o.verts));
nf=(nf+$N(o.faces));
}}
return($r=[nv,nf])[0];
};
M.bounds=function(obj$1){let mn=new T([undefined,$L.math.huge,$L.math.huge,$L.math.huge]);
let mx=new T([undefined,(-$L.math.huge),(-$L.math.huge),(-$L.math.huge)]);
{const $i1a=obj$1.verts.$;if($i1a!==undefined)for(let $i1=1;;$i1++){let p=$i1a[$i1];if(p===undefined)break;let _$1=$i1;for(let k=1,k$e=3;k<=k$e;k++){if(($G(p,k)<$G(mn,k))){$S_(mn,k,$G(p,k));
}
if(($G(p,k)>$G(mx,k))){$S_(mx,k,$G(p,k));
}
}
}}
return($r=[mn,mx])[0];
};
M.translate=function(obj$2,dx,dy,dz){let $t1,$t2,$t3,$t4;
{const $i2a=obj$2.verts.$;if($i2a!==undefined)for(let $i2=1;;$i2++){let p$1=$i2a[$i2];if(p$1===undefined)break;let _$2=$i2;$t1=(p$1.$[1]+dx);$t2=(p$1.$[2]+dy);$t3=(p$1.$[3]+dz);$S_(p$1,1,$t1);$S_(p$1,2,$t2);$S_(p$1,3,$t3);
}}
let o$1=obj$2.pivot;
if((($t4=o$1)!==undefined&&$t4!==false)){obj$2.pivot=new T([undefined,(o$1.$[1]+dx),(o$1.$[2]+dy),(o$1.$[3]+dz)]);
}
};
M.scale=function(obj$3,f){let $t1;
let mn$1=($t1=[...$X(M.bounds(obj$3))])[0],mx$1=$t1[1];
let cx=(((mn$1.$[1]+mx$1.$[1]))/2),cz=(((mn$1.$[3]+mx$1.$[3]))/2),by=mn$1.$[2];
{const $i3a=obj$3.verts.$;if($i3a!==undefined)for(let $i3=1;;$i3++){let p$2=$i3a[$i3];if(p$2===undefined)break;let _$3=$i3;$S_(p$2,1,(cx+(((p$2.$[1]-cx))*f)));
$S_(p$2,2,(by+(((p$2.$[2]-by))*f)));
$S_(p$2,3,(cz+(((p$2.$[3]-cz))*f)));
}}
$r=undefined;};
M.rotateY90=function(obj$4){let $t1,$t2,$t3,$t4,$t5,$t6;
let mn$2=($t1=[...$X(M.bounds(obj$4))])[0],mx$2=$t1[1];
let cx$1=(((mn$2.$[1]+mx$2.$[1]))/2),cz$1=(((mn$2.$[3]+mx$2.$[3]))/2);
if((($t2=obj$4.pivot)!==undefined&&$t2!==false)){$t3=obj$4.pivot.$[1];$t4=obj$4.pivot.$[3];cx$1=$t3;cz$1=$t4;
}
{const $i4a=obj$4.verts.$;if($i4a!==undefined)for(let $i4=1;;$i4++){let p$3=$i4a[$i4];if(p$3===undefined)break;let _$4=$i4;let x=(p$3.$[1]-cx$1),z=(p$3.$[3]-cz$1);
$t5=(cx$1+z);$t6=(cz$1-x);$S_(p$3,1,$t5);$S_(p$3,3,$t6);
}}
$r=undefined;};
M.copy=function(t$1){let $t1,$t2;
if(($L.type(t$1)!=="table")){return($t1=t$1,$r=undefined,$t1);
}
let r$4=new T();
{const $i5t=t$1;for(const $i5 of $K($i5t)){let v=$G($i5t,$i5);if(v===undefined)continue;let k$1=$i5;$S_(r$4,k$1,M.copy(v));
}}
return($t2=r$4,$r=undefined,$t2);
};
M.duplicate=function(model$8,obj$5){let o$2=M.copy(obj$5);
o$2.id=undefined;
o$2.name=($str($S.gsub(obj$5.name, " %d+$",""))+(" "+$str(model$8.nextId)));
model$8.nextId=(model$8.nextId+1);
$L.table.insert(model$8.objects,o$2);
return o$2;
};
M.full=function(o$3,real){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21;
if(!(($t1=o$3.mirror)!==undefined&&$t1!==false)){return($t2=o$3,$r=undefined,$t2);
}
let out=new T();
{const $i6t=o$3;for(const $i6 of $K($i6t)){let v$1=$G($i6t,$i6);if(v$1===undefined)continue;let k$2=$i6;$S_(out,k$2,v$1);
}}
$t3=new T();$t4=new T();$t5=new T();$t6=$N(o$3.verts);$t7=$N(o$3.faces);$t8=undefined;out.verts=$t3;out.faces=$t4;out.source=$t5;out.nv=$t6;out.nf=$t7;out.mirror=$t8;
let twin=new T();
{const $i7a=o$3.verts.$;if($i7a!==undefined)for(let $i7=1;;$i7++){let p$4=$i7a[$i7];if(p$4===undefined)break;let i$9=$i7;$S_(out.verts,i$9,((($t9=real)!==undefined&&$t9!==false)?new T([undefined,p$4.$[1],p$4.$[2],p$4.$[3]]):p$4));
}}
{const $i8a=o$3.verts.$;if($i8a!==undefined)for(let $i8=1;;$i8++){let p$5=$i8a[$i8];if(p$5===undefined)break;let i$10=$i8;if((Math.abs(p$5.$[1])<1e-4)){$S_(twin,i$10,i$10);
if((($t10=real)!==undefined&&$t10!==false)){$S_($G(out.verts,i$10),1,0);
}
}else{$P(out.verts,new T([undefined,(-p$5.$[1]),p$5.$[2],p$5.$[3]]));
$S_(twin,i$10,$N(out.verts));
}
}}
let wall=new T();
{const $i9a=o$3.faces.$;if($i9a!==undefined)for(let $i9=1;;$i9++){let f$1=$i9a[$i9];if(f$1===undefined)break;let fi=$i9;$S_(wall,fi,true);
{const $i10a=f$1.v.$;if($i10a!==undefined)for(let $i10=1;;$i10++){let v$2=$i10a[$i10];if(v$2===undefined)break;let _$5=$i10;if(($G(twin,v$2)!==v$2)){$S_(wall,fi,undefined);
}
}}
if(!(($t11=real)!==undefined&&$t11!==false)){$S_(out.faces,fi,f$1);
}else if((!(($t12=$G(wall,fi))!==undefined&&$t12!==false)||(($t13=o$3.doubleSided)!==undefined&&$t13!==false))){$P(out.faces,M.copy(f$1));
}
}}
{const $i11a=o$3.faces.$;if($i11a!==undefined)for(let $i11=1;;$i11++){let f$2=$i11a[$i11];if(f$2===undefined)break;let fi$1=$i11;if(!(($t14=$G(wall,fi$1))!==undefined&&$t14!==false)){let n$1=$N(f$2.v),nf$1=$set(new T(),{v:new T(),uv:(($t15=f$2.uv)===undefined||$t15===false?$t15:new T())});
for(let k$3=1,k$3$e=n$1;k$3<=k$3$e;k$3++){$S_(nf$1.v,k$3,$G(twin,$G(f$2.v,((n$1+1)-k$3))));
if((($t16=f$2.uv)!==undefined&&$t16!==false)){$S_(nf$1.uv,k$3,new T([undefined,$G(f$2.uv,((n$1+1)-k$3)).$[1],$G(f$2.uv,((n$1+1)-k$3)).$[2]]));
}
}
$P(out.faces,nf$1);
$S_(out.source,$N(out.faces),fi$1);
}
}}
if((($t17=real)!==undefined&&$t17!==false)){$t18=undefined;$t19=undefined;$t20=undefined;out.source=$t18;out.nv=$t19;out.nf=$t20;
}
return($t21=out,$r=undefined,$t21);
};
let anyMirror=function(model$9){let $t1;
{const $i12a=model$9.objects.$;if($i12a!==undefined)for(let $i12=1;;$i12++){let o$4=$i12a[$i12];if(o$4===undefined)break;let _$6=$i12;if((($t1=o$4.mirror)!==undefined&&$t1!==false)){return true;
}
}}
};
M.shown=function(model$10){let $t1,$t2,$t3;
if(!(($t1=anyMirror(model$10))!==undefined&&$t1!==false)){return($t2=model$10,$r=undefined,$t2);
}
let out$1=$set(new T(),{objects:new T(),of:new T()});
{const $i13a=model$10.objects.$;if($i13a!==undefined)for(let $i13=1;;$i13++){let o$5=$i13a[$i13];if(o$5===undefined)break;let i$11=$i13;$S_(out$1.objects,i$11,M.full(o$5));
$S_(out$1.of,o$5,$G(out$1.objects,i$11));
}}
return($t3=out$1,$r=undefined,$t3);
};
M.applied=function(model$11,origin){let $t1,$t2;
if(!(($t1=anyMirror(model$11))!==undefined&&$t1!==false)){return model$11;
}
let out$2=new T();
{const $i14t=model$11;for(const $i14 of $K($i14t)){let v$3=$G($i14t,$i14);if(v$3===undefined)continue;let k$4=$i14;$S_(out$2,k$4,v$3);
}}
out$2.objects=new T();
{const $i15a=model$11.objects.$;if($i15a!==undefined)for(let $i15=1;;$i15++){let o$6=$i15a[$i15];if(o$6===undefined)break;let i$12=$i15;$S_(out$2.objects,i$12,M.full(o$6,true));
if((($t2=o$6.mirror)!==undefined&&$t2!==false)){$G(out$2.objects,i$12).pivot=origin(o$6);
}
}}
return out$2;
};
let ser=function(v$4,out$3){let t$2=$L.type(v$4);
if((t$2==="table")){$P(out$3,"{");
let n$2=$N(v$4);
for(let i$13=1,i$13$e=n$2;i$13<=i$13$e;i$13++){ser($G(v$4,i$13),out$3);
$P(out$3,",");
}
{const $i16t=v$4;for(const $i16 of $K($i16t)){let val=$G($i16t,$i16);if(val===undefined)continue;let k$5=$i16;if(!((($L.math.type(k$5)==="integer")&&(k$5>=1))&&(k$5<=n$2))){$P(out$3,("["+($str($L.string.format("%q",k$5))+"]=")));
ser(val,out$3);
$P(out$3,",");
}
}}
$P(out$3,"}");
}else if((t$2==="number")){if(($L.math.type(v$4)==="integer")){$P(out$3,$L.tostring(v$4));
}else{$P(out$3,$L.string.format("%.6g",v$4));
}
}else if((t$2==="string")){$P(out$3,$L.string.format("%q",v$4));
}else if((t$2==="boolean")){$P(out$3,$L.tostring(v$4));
}else{$P(out$3,"nil");
}
};
M.serialize=function(model$12){let out$4=new T([undefined,"return "]);
ser(model$12,out$4);
return $L.table.concat(out$4);
};
M.pack=function(s$2){let $t1,$t2;
if(($N(s$2)<=60000)){return($t1=s$2,$r=undefined,$t1);
}
let out$5=new T();
for(let i$14=1,i$14$e=$N(s$2);i$14<=i$14$e;i$14+=60000){$P(out$5,$S.sub(s$2, i$14,(i$14+59999)));
}
return($t2=out$5,$r=undefined,$t2);
};
M.unpack=function(v$5){let $t1,$t2,$t3;
if(($L.type(v$5)==="string")){return($t1=v$5,$r=undefined,$t1);
}
if(($L.type(v$5)!=="table")){return($t2=undefined,$r=undefined,$t2);
}
let out$6=new T();
for(let i$15=1,i$15$e=$N(v$5);i$15<=i$15$e;i$15++){$S_(out$6,i$15,$G(v$5,i$15));
}
return($t3=$L.table.concat(out$6),$r=undefined,$t3);
};
M.deserialize=function(s$3){let $t1,$t2,$t3,$t4;
if((($L.type(s$3)!=="string")||(s$3===""))){return undefined;
}
let fn=$L.load(s$3,"model","t",new T());
if(!(($t1=fn)!==undefined&&$t1!==false)){return undefined;
}
let ok=($t2=[...$X($L.pcall(fn))])[0],m=$t2[1];
if((((($t3=ok)!==undefined&&$t3!==false)&&($L.type(m)==="table"))&&(($t4=m.objects)!==undefined&&$t4!==false))){return m;
}
return undefined;
};
return M;
},
objio: function(){let O=new T();
let tr;
O.init=function(t){tr=t;
};
let fmt=function(x){let $t1;
let s=$L.string.format("%.6f",x);
s=$S.gsub($S.gsub(s, "0+$",""), "%.$","");
if((s==="-0")){s="0";
}
return($t1=s,$r=undefined,$t1);
};
let stripExt=function(path){return ($S.gsub(path, "%.[^%.\\/]*$",""));
};
let baseName=function(path$1){let $t1;
return (($t1=$S.match(path$1, "([^\\/]+)$"))===undefined||$t1===false?path$1:$t1);
};
O.export=function(model,path$2,texImg){let $t1,$t2,$t3,$t4,$t5;
let base=stripExt(path$2);
let objPath=($str(base)+".obj"),mtlPath=($str(base)+".mtl"),pngPath=($str(base)+".png");
let name=baseName(base);
let mtl=$L.io.open(mtlPath,"w");
if(!(($t1=mtl)!==undefined&&$t1!==false)){return($r=[false,tr("Could not write %s",mtlPath)])[0];
}
mtl.write("# Aseprite3D\n","newmtl ",name,"\n","Ka 1 1 1\nKd 1 1 1\nKs 0 0 0\nd 1\nillum 1\n","map_Kd ",name,".png\n");
mtl.close();
let f=$L.io.open(objPath,"w");
if(!(($t2=f)!==undefined&&$t2!==false)){return($r=[false,tr("Could not write %s",objPath)])[0];
}
f.write("# Aseprite3D\n","mtllib ",name,".mtl\n");
let tw=model.texW,th=model.texH;
let vOff=0,tOff=0;
{const $i0a=model.objects.$;if($i0a!==undefined)for(let $i0=1;;$i0++){let o=$i0a[$i0];if(o===undefined)break;let _=$i0;let id=$S.gsub(o.name, "%s","_");
f.write("o ",id,"\ng ",id,"\n");
{const $i1a=o.verts.$;if($i1a!==undefined)for(let $i1=1;;$i1++){let p=$i1a[$i1];if(p===undefined)break;let _$1=$i1;f.write("v ",fmt(p.$[1])," ",fmt(p.$[2])," ",fmt(p.$[3]),"\n");
}}
let tcount=0;
{const $i2a=o.faces.$;if($i2a!==undefined)for(let $i2=1;;$i2++){let face=$i2a[$i2];if(face===undefined)break;let _$2=$i2;for(let k=1,k$e=$N(face.v);k<=k$e;k++){let uv=(($t3=(($t4=face.uv)===undefined||$t4===false?$t4:$G(face.uv,k)))===undefined||$t3===false?new T([undefined,0,0]):$t3);
f.write("vt ",fmt((uv.$[1]/tw))," ",fmt((1-(uv.$[2]/th))),"\n");
}
}}
f.write("usemtl ",name,"\n");
{const $i3a=o.faces.$;if($i3a!==undefined)for(let $i3=1;;$i3++){let face$1=$i3a[$i3];if(face$1===undefined)break;let _$3=$i3;let parts=new T();
{const $i4a=face$1.v.$;if($i4a!==undefined)for(let $i4=1;;$i4++){let vi=$i4a[$i4];if(vi===undefined)break;let k$1=$i4;tcount=(tcount+1);
$S_(parts,k$1,($str(((vOff+vi)))+("/"+$str(((tOff+tcount))))));
}}
f.write("f ",$L.table.concat(parts," "),"\n");
}}
vOff=(vOff+$N(o.verts));
tOff=(tOff+tcount);
}}
f.close();
if((($t5=texImg)!==undefined&&$t5!==false)){texImg.saveAs(pngPath);
}
return($r=[true,objPath])[0];
};
O.import=function(path$3,texW,texH){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20;
let f$1=$L.io.open(path$3,"r");
if(!(($t1=f$1)!==undefined&&$t1!==false)){return($r=[undefined,tr("Could not open %s",path$3)])[0];
}
let V=new T(),VT=new T();
let objects=new T();
let cur;
let hasVT=false;
let newObj=function(name$1){cur=$set(new T(),{name:name$1,faces:new T(),map:new T(),verts:new T()});
$P(objects,cur);
};
{const $i5=[...$X(f$1.lines())];for(let $i5c=$i5[2];;){$r=undefined;const $i5r=$X($i5[0]($i5[1],$i5c));$i5c=$i5r[0];if($i5c===undefined)break;let line=$i5r[0];let tag=($t2=[...$X($S.match(line, "^%s*(%S+)%s*(.*)$"))])[0],rest=$t2[1];
if((tag==="v")){let x$1=($t3=[...$X($S.match(rest, "^(%S+)%s+(%S+)%s+(%S+)"))])[0],y=$t3[1],z=$t3[2];
$P(V,new T([undefined,(($t4=$L.tonumber(x$1))===undefined||$t4===false?0:$t4),(($t5=$L.tonumber(y))===undefined||$t5===false?0:$t5),(($t6=$L.tonumber(z))===undefined||$t6===false?0:$t6)]));
}else if((tag==="vt")){let u=($t7=[...$X($S.match(rest, "^(%S+)%s+(%S+)"))])[0],v=$t7[1];
$P(VT,new T([undefined,(($t8=$L.tonumber(u))===undefined||$t8===false?0:$t8),(($t9=$L.tonumber(v))===undefined||$t9===false?0:$t9)]));
}else if(((tag==="o")||(tag==="g"))){if((!(($t10=cur)!==undefined&&$t10!==false)||($N(cur.faces)>0))){newObj((($t11=((rest!=="")&&rest))===undefined||$t11===false?tr("Object"):$t11));
}else{cur.name=rest;
}
}else if((tag==="f")){if(!(($t12=cur)!==undefined&&$t12!==false)){newObj((($t13=$S.match(path$3, "([^\\/]+)%.%w+$"))===undefined||$t13===false?tr("Object"):$t13));
}
let face$2=$set(new T(),{v:new T(),uv:new T()});
let ok=true;
{const $i6=[...$X($S.gmatch(rest, "%S+"))];for(let $i6c=$i6[2];;){$r=undefined;const $i6r=$X($i6[0]($i6[1],$i6c));$i6c=$i6r[0];if($i6c===undefined)break;let tok=$i6r[0];let vi$1=($t14=[...$X($S.match(tok, "^(-?%d+)/?(-?%d*)"))])[0],ti=$t14[1];
vi$1=$L.tonumber(vi$1);
if(!(($t15=vi$1)!==undefined&&$t15!==false)){ok=false;
break;
}
if((vi$1<0)){vi$1=(($N(V)+vi$1)+1);
}
let lv=$G(cur.map,vi$1);
if(!(($t16=lv)!==undefined&&$t16!==false)){let p$1=$G(V,vi$1);
if(!(($t17=p$1)!==undefined&&$t17!==false)){ok=false;
break;
}
$P(cur.verts,new T([undefined,p$1.$[1],p$1.$[2],p$1.$[3]]));
lv=$N(cur.verts);
$S_(cur.map,vi$1,lv);
}
$P(face$2.v,lv);
ti=$L.tonumber(ti);
if((($t18=ti)!==undefined&&$t18!==false)){if((ti<0)){ti=(($N(VT)+ti)+1);
}
let t$1=$G(VT,ti);
if((($t19=t$1)!==undefined&&$t19!==false)){$P(face$2.uv,new T([undefined,(t$1.$[1]*texW),(((1-t$1.$[2]))*texH)]));
hasVT=true;
}
}
}}
if(((($t20=ok)!==undefined&&$t20!==false)&&($N(face$2.v)>=3))){if(($N(face$2.uv)!==$N(face$2.v))){face$2.uv=undefined;
}
$P(cur.faces,face$2);
}
}
}}
f$1.close();
let out=new T();
{const $i7a=objects.$;if($i7a!==undefined)for(let $i7=1;;$i7++){let o$1=$i7a[$i7];if(o$1===undefined)break;let _$4=$i7;if(($N(o$1.faces)>0)){o$1.map=undefined;
$P(out,o$1);
}
}}
if(($N(out)===0)){return($r=[undefined,tr("No faces found in the file")])[0];
}
return($r=[out,hasVT])[0];
};
return O;
},
objlist: function(){let P=new T();
let C$0,tr;
let WIDTH=132,HEAD=20,ROW=15;
P.init=function(ctx,t){let $t1,$t2;
$t1=ctx;$t2=t;C$0=$t1;tr=$t2;
};
let E=function(){let $t1;
return($t1=C$0.state(),$r=undefined,$t1);
};
let inside=function(r,x,y){let $t1,$t2,$t3,$t4,$t5;
return($t1=(($t2=(($t3=(($t4=(($t5=r)===undefined||$t5===false?$t5:(x>=r.x)))===undefined||$t4===false?$t4:(y>=r.y)))===undefined||$t3===false?$t3:(x<(r.x+r.w))))===undefined||$t2===false?$t2:(y<(r.y+r.h))),$r=undefined,$t1);
};
let build=function(rows,r$1,g,b){let img=$L.Image($N(rows.$[1]),$N(rows),$L.ColorMode.RGB);
{const $i0a=rows.$;if($i0a!==undefined)for(let $i0=1;;$i0++){let row=$i0a[$i0];if(row===undefined)break;let y$1=$i0;for(let x$1=1,x$1$e=$N(row);x$1<=x$1$e;x$1++){if(($S.sub(row, x$1,x$1)==="#")){img.drawPixel((x$1-1),(y$1-1),$L.Color($set(new T(),{r:r$1,g:g,b:b,a:255})));
}
}
}}
return img;
};
let EYE=new T([undefined,"..#####..",".#.....#.","#..###..#","#..###..#","#..###..#",".#.....#.","..#####.."]);
let SHUT=new T([undefined,".........",".........","#.......#",".#.....#.","..#####..",".#..#..#.","........."]);
let LOCK=new T([undefined,"..###..",".#...#.",".#...#.","#######","###.###","###.###","#######"]);
let OPEN=new T([undefined,"..###..",".#.....",".#.....","#######","###.###","###.###","#######"]);
let PLUS=new T([undefined,"####.....","#...####.","#......#.","#......#.","#....#.#.","#....#...","####.#...","...#####.",".....#...",".....#..."]);
let icons;
P.width=function(total){let $t1,$t2,$t3,$t4;
return($t1=(($t2=(($t3=(($t4=E().list)===undefined||$t4===false?$t4:(total>=420)))===undefined||$t3===false?$t3:WIDTH))===undefined||$t2===false?0:$t2),$r=undefined,$t1);
};
P.over=function(x$2,y$2){let $t1;
return($t1=inside(E().listRect,x$2,y$2),$r=undefined,$t1);
};
let rowsOf=function(e){let $t1,$t2,$t3,$t4;
let rows$1=new T(),seen=new T();
{const $i1a=e.model.objects.$;if($i1a!==undefined)for(let $i1=1;;$i1++){let o=$i1a[$i1];if(o===undefined)break;let _=$i1;if(!(($t1=o.group)!==undefined&&$t1!==false)){$P(rows$1,$set(new T(),{o:o,list:new T([undefined,o])}));
}else if(!(($t2=$G(seen,o.group))!==undefined&&$t2!==false)){let list=C$0.members(o.group);
$S_(seen,o.group,true);
$P(rows$1,$set(new T(),{group:o.group,list:list}));
if(!((($t3=e.folds)!==undefined&&$t3!==false)&&(($t4=$G(e.folds,o.group))!==undefined&&$t4!==false))){{const $i2a=list.$;if($i2a!==undefined)for(let $i2=1;;$i2++){let x$3=$i2a[$i2];if(x$3===undefined)break;let _$1=$i2;$P(rows$1,$set(new T(),{o:x$3,list:new T([undefined,x$3]),depth:1}));
}}
}
}
}}
return rows$1;
};
let all=function(list$1,flag){let $t1,$t2,$t3;
{const $i3a=list$1.$;if($i3a!==undefined)for(let $i3=1;;$i3++){let o$1=$i3a[$i3];if(o$1===undefined)break;let _$2=$i3;if(!(($t1=$G(o$1,flag))!==undefined&&$t1!==false)){return($t2=false,$r=undefined,$t2);
}
}}
return($t3=true,$r=undefined,$t3);
};
P.draw=function(gc,x$4,y$3,w,h){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22,$t23;
let e$1=E();
icons=(($t1=icons)===undefined||$t1===false?$set(new T(),{eye:build(EYE,200,200,212),shut:build(SHUT,120,120,132),lock:build(LOCK,255,170,60),open:build(OPEN,92,92,104),plus:build(PLUS,235,235,240)}):$t1);
$t2=$set(new T(),{x:x$4,y:y$3,w:w,h:h});$t3=new T();e$1.listRect=$t2;e$1.listAreas=$t3;
let th=gc.measureText("Ag").height;
gc.color=C$0.color("window_face",60,60,66);
gc.fillRect($L.Rectangle(x$4,y$3,w,h));
gc.color=C$0.color("button_normal_text",230,230,235);
gc.fillText(tr("Objects"),(x$4+6),(y$3+Math.floor((((HEAD-th))/2))));
let b$1=$set(new T(),{id:"group",x:((x$4+w)-20),y:(y$3+1),w:18,h:18,tip:"Group"});
$S_(e$1.listAreas,1,b$1);
let hot=(($t4=e$1.hover)===undefined||$t4===false?$t4:inside(b$1,e$1.hover.$[1],e$1.hover.$[2]));
gc.color=(($t5=(($t6=hot)===undefined||$t6===false?$t6:$L.Color($set(new T(),{r:90,g:90,b:100}))))===undefined||$t5===false?$L.Color($set(new T(),{r:48,g:48,b:56})):$t5);
gc.fillRect($L.Rectangle(b$1.x,b$1.y,b$1.w,b$1.h));
gc.drawImage(icons.plus,(b$1.x+5),(b$1.y+4));
let rows$2=rowsOf(e$1);
let fit=Math.max(1,Math.floor(((h-HEAD))/ROW));
e$1.listRow=Math.max(0,Math.min(($N(rows$2)-fit),(($t7=e$1.listRow)===undefined||$t7===false?0:$t7)));
gc.color=$L.Color($set(new T(),{r:38,g:38,b:44}));
gc.fillRect($L.Rectangle(x$4,(y$3+HEAD),w,(h-HEAD)));
let selected=new T();
{const $i4a=C$0.selObjs().$;if($i4a!==undefined)for(let $i4=1;;$i4++){let o$2=$i4a[$i4];if(o$2===undefined)break;let _$3=$i4;$S_(selected,o$2,true);
}}
for(let i=1,i$e=Math.min(fit,$N(rows$2));i<=i$e;i++){let row$1=$G(rows$2,(i+e$1.listRow));
let ry=((y$3+HEAD)+(((i-1))*ROW));
let on=($N(row$1.list)>0);
{const $i5a=row$1.list.$;if($i5a!==undefined)for(let $i5=1;;$i5++){let o$3=$i5a[$i5];if(o$3===undefined)break;let _$4=$i5;if(!(($t8=$G(selected,o$3))!==undefined&&$t8!==false)){on=false;
}
}}
gc.color=(($t9=(($t10=(($t11=on)===undefined||$t11===false?$t11:$L.Color($set(new T(),{r:71,g:114,b:179}))))===undefined||$t10===false?(($mod(i,2)===0)&&$L.Color($set(new T(),{r:54,g:54,b:62}))):$t10))===undefined||$t9===false?$L.Color($set(new T(),{r:47,g:47,b:54})):$t9);
gc.fillRect($L.Rectangle(x$4,ry,w,(ROW-1)));
let left=((x$4+6)+(((($t12=row$1.depth)===undefined||$t12===false?0:$t12))*10));
let hidden=all(row$1.list,"hidden"),locked=all(row$1.list,"locked");
gc.color=(($t13=(($t14=hidden)===undefined||$t14===false?$t14:$L.Color($set(new T(),{r:130,g:130,b:138}))))===undefined||$t13===false?$L.Color($set(new T(),{r:235,g:235,b:240})):$t13);
if((($t15=row$1.group)!==undefined&&$t15!==false)){C$0.triangle(gc,(left+2),((ry+(ROW/2))-1),3,(((($t16=e$1.folds)!==undefined&&$t16!==false)&&(($t17=$G(e$1.folds,row$1.group))!==undefined&&$t17!==false))?"right":"down"));
left=(left+9);
}
let name=(($t18=row$1.group)===undefined||$t18===false?row$1.o.name:$t18);
while((($N(name)>1)&&(gc.measureText(name).width>(((x$4+w)-30)-left)))){name=$S.sub(name, 1,(((($t19=$L.utf8.offset(name,(-1)))===undefined||$t19===false?$N(name):$t19))-1));
}
gc.fillText(name,left,(ry+Math.floor((((ROW-th))/2))));
gc.drawImage((($t20=(($t21=hidden)===undefined||$t21===false?$t21:icons.shut))===undefined||$t20===false?icons.eye:$t20),((x$4+w)-26),(ry+3));
gc.drawImage((($t22=(($t23=locked)===undefined||$t23===false?$t23:icons.lock))===undefined||$t22===false?icons.open:$t22),((x$4+w)-12),(ry+3));
$P(e$1.listAreas,$set(new T(),{row:row$1,x:x$4,y:ry,w:w,h:ROW}));
}
if(($N(rows$2)>fit)){let full=(fit*ROW);
gc.color=$L.Color($set(new T(),{r:120,g:120,b:132}));
gc.fillRect($L.Rectangle(x$4,((y$3+HEAD)+Math.floor((full*e$1.listRow)/$N(rows$2))),2,Math.floor((full*fit)/$N(rows$2))));
}
};
P.down=function(ev){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20;
let e$2=E();
{const $i6a=(($t1=e$2.listAreas)===undefined||$t1===false?new T():$t1).$;if($i6a!==undefined)for(let $i6=1;;$i6++){let r$2=$i6a[$i6];if(r$2===undefined)break;let _$5=$i6;if((($t2=inside(r$2,ev.x,ev.y))!==undefined&&$t2!==false)){if((r$2.id==="group")){return($t3=C$0.group(),$r=undefined,$t3);
}
let row$2=r$2.row,right=(r$2.x+r$2.w);
if((ev.x>=(right-14))){return($t4=C$0.flag(row$2.list,"locked",!(($t5=all(row$2.list,"locked"))!==undefined&&$t5!==false)),$r=undefined,$t4);
}
if((ev.x>=(right-29))){return($t6=C$0.flag(row$2.list,"hidden",!(($t7=all(row$2.list,"hidden"))!==undefined&&$t7!==false)),$r=undefined,$t6);
}
if(((($t8=row$2.group)!==undefined&&$t8!==false)&&(ev.x<(r$2.x+14)))){e$2.folds=(($t9=e$2.folds)===undefined||$t9===false?new T():$t9);
$S_(e$2.folds,row$2.group,(!(($t10=$G(e$2.folds,row$2.group))!==undefined&&$t10!==false)||undefined));
{$r=undefined;return;}
}
let free=new T();
{const $i7a=row$2.list.$;if($i7a!==undefined)for(let $i7=1;;$i7++){let o$4=$i7a[$i7];if(o$4===undefined)break;let _$6=$i7;if(!(($t11=o$4.locked)!==undefined&&$t11!==false)){$P(free,o$4);
}
}}
if(($N(free)===0)){e$2.msg=tr("%s is locked",(($t12=row$2.group)===undefined||$t12===false?row$2.o.name:$t12));
if((ev.button===$L.MouseButton.RIGHT)){C$0.menu(row$2,ev.x,ev.y);
}
{$r=undefined;return;}
}
let now=new T(),had=true;
{const $i8a=C$0.selObjs().$;if($i8a!==undefined)for(let $i8=1;;$i8++){let o$5=$i8a[$i8];if(o$5===undefined)break;let _$7=$i8;$S_(now,o$5,true);
}}
{const $i9a=free.$;if($i9a!==undefined)for(let $i9=1;;$i9++){let o$6=$i9a[$i9];if(o$6===undefined)break;let _$8=$i9;if(!(($t13=$G(now,o$6))!==undefined&&$t13!==false)){had=false;
}
}}
if((ev.button===$L.MouseButton.RIGHT)){if(!(($t14=had)!==undefined&&$t14!==false)){C$0.select(free);
}
return($t15=C$0.menu(row$2,ev.x,ev.y),$r=undefined,$t15);
}
if(!(($t16=ev.shiftKey)!==undefined&&$t16!==false)){return C$0.select(free);
}
{const $i10a=free.$;if($i10a!==undefined)for(let $i10=1;;$i10++){let o$7=$i10a[$i10];if(o$7===undefined)break;let _$9=$i10;$S_(now,o$7,(!(($t17=had)!==undefined&&$t17!==false)||undefined));
}}
let list$2=new T();
{const $i11a=e$2.model.objects.$;if($i11a!==undefined)for(let $i11=1;;$i11++){let o$8=$i11a[$i11];if(o$8===undefined)break;let _$10=$i11;if((($t18=$G(now,o$8))!==undefined&&$t18!==false)){$P(list$2,o$8);
}
}}
return C$0.select(list$2,(($t19=(!(($t20=had)!==undefined&&$t20!==false)&&$G(free,$N(free))))===undefined||$t19===false?undefined:$t19));
}
}}
if((ev.button===$L.MouseButton.LEFT)){C$0.select(new T());
}
$r=undefined;};
P.wheel=function(ev$1){let $t1,$t2;
let e$3=E();
e$3.listRow=Math.max(0,(((($t1=e$3.listRow)===undefined||$t1===false?0:$t1))+(((((($t2=ev$1.deltaY)===undefined||$t2===false?0:$t2))>0)?2:(-2)))));
};
return P;
},
ops: function(){let O=new T();
let ekey=function(a,b){let $t1,$t2,$t3;
if((a>b)){$t1=b;$t2=a;a=$t1;b=$t2;
}
return($t3=((a*65536)+b),$r=undefined,$t3);
};
O.ekey=ekey;
O.ends=function(key){return($r=[Math.floor(key/65536),$mod(key,65536)])[0];
};
let sub=function(a$1,b$1){let $t1;
return($t1=new T([undefined,(a$1.$[1]-b$1.$[1]),(a$1.$[2]-b$1.$[2]),(a$1.$[3]-b$1.$[3])]),$r=undefined,$t1);
};
let dot=function(a$2,b$2){let $t1;
return($t1=(((a$2.$[1]*b$2.$[1])+(a$2.$[2]*b$2.$[2]))+(a$2.$[3]*b$2.$[3])),$r=undefined,$t1);
};
let cross=function(a$3,b$3){return new T([undefined,((a$3.$[2]*b$3.$[3])-(a$3.$[3]*b$3.$[2])),((a$3.$[3]*b$3.$[1])-(a$3.$[1]*b$3.$[3])),((a$3.$[1]*b$3.$[2])-(a$3.$[2]*b$3.$[1]))]);
};
let unit=function(a$4){let l=Math.sqrt(dot(a$4,a$4));
if((l<1e-12)){return new T([undefined,0,0,0]);
}
return new T([undefined,(a$4.$[1]/l),(a$4.$[2]/l),(a$4.$[3]/l)]);
};
let normal=function(o,f){let $t1;
let n=new T([undefined,0,0,0]);
for(let k=1,k$e=$N(f.v);k<=k$e;k++){let a$5=$G(o.verts,$G(f.v,k)),b$4=$G(o.verts,$G(f.v,($mod(k,$N(f.v))+1)));
$S_(n,1,(n.$[1]+(((a$5.$[2]-b$4.$[2]))*((a$5.$[3]+b$4.$[3])))));
$S_(n,2,(n.$[2]+(((a$5.$[3]-b$4.$[3]))*((a$5.$[1]+b$4.$[1])))));
$S_(n,3,(n.$[3]+(((a$5.$[1]-b$4.$[1]))*((a$5.$[2]+b$4.$[2])))));
}
return($t1=unit(n),$r=undefined,$t1);
};
let edgeFaces=function(o$1){let $t1,$t2;
let m=new T();
{const $i0a=o$1.faces.$;if($i0a!==undefined)for(let $i0=1;;$i0++){let f$1=$i0a[$i0];if(f$1===undefined)break;let fi=$i0;for(let k$1=1,k$1$e=$N(f$1.v);k$1<=k$1$e;k$1++){let key$1=ekey($G(f$1.v,k$1),$G(f$1.v,($mod(k$1,$N(f$1.v))+1)));
$S_(m,key$1,(($t1=$G(m,key$1))===undefined||$t1===false?new T():$t1));
$L.table.insert($G(m,key$1),new T([undefined,fi,k$1]));
}
}}
return($t2=m,$r=undefined,$t2);
};
O.edgeFaces=edgeFaces;
let uvSlope=function(o$2,f$2){let $t1,$t2,$t3,$t4;
if(!(($t1=f$2.uv)!==undefined&&$t1!==false)){return undefined;
}
let p=$G(o$2.verts,f$2.v.$[1]),best=1e-12,bi;
for(let k$2=2,k$2$e=($N(f$2.v)-1);k$2<=k$2$e;k$2++){let c=cross(sub($G(o$2.verts,$G(f$2.v,k$2)),p),...$X(sub($G(o$2.verts,$G(f$2.v,(k$2+1))),p)));
if((dot(c,c)>best)){$t2=dot(c,c);$t3=k$2;best=$t2;bi=$t3;
}
}
if(!(($t4=bi)!==undefined&&$t4!==false)){return undefined;
}
let e1=sub($G(o$2.verts,$G(f$2.v,bi)),p),e2=sub($G(o$2.verts,$G(f$2.v,(bi+1))),p);
let u0=f$2.uv.$[1],u1=$G(f$2.uv,bi),u2=$G(f$2.uv,(bi+1));
let a$6=dot(e1,e1),b$5=dot(e1,e2),c$1=dot(e2,e2);
let det=((a$6*c$1)-(b$5*b$5));
let a1=(u1.$[1]-u0.$[1]),b1=(u1.$[2]-u0.$[2]),a2=(u2.$[1]-u0.$[1]),b2=(u2.$[2]-u0.$[2]);
return function(d){let $t1;
let x=dot(d,e1),y=dot(d,e2);
let s=((((x*c$1)-(y*b$5)))/det),t=((((y*a$6)-(x*b$5)))/det);
return($t1=new T([undefined,((s*a1)+(t*a2)),((s*b1)+(t*b2))]),$r=undefined,$t1);
};
};
let newSlide=function(){return $set(new T(),{pts:new T(),uvs:new T(),dir:new T()});
};
let slideVert=function(o$3,P,pos,dir){let p$1=new T([undefined,pos.$[1],pos.$[2],pos.$[3]]);
$P(o$3.verts,p$1);
$P(P.pts,new T([undefined,p$1,new T([undefined,pos.$[1],pos.$[2],pos.$[3]]),dir]));
$S_(P.dir,p$1,new T([undefined,$G(P.pts,$N(P.pts)).$[2],dir]));
return $N(o$3.verts);
};
let slideUV=function(P$1,base,d$1){let $t1;
let t$1=new T([undefined,base.$[1],base.$[2]]);
if((($t1=d$1)!==undefined&&$t1!==false)){$P(P$1.uvs,new T([undefined,t$1,new T([undefined,base.$[1],base.$[2]]),d$1]));
}
return t$1;
};
O.slide=function(P$2,t$2){{const $i1a=P$2.pts.$;if($i1a!==undefined)for(let $i1=1;;$i1++){let e=$i1a[$i1];if(e===undefined)break;let _=$i1;for(let k$3=1,k$3$e=3;k$3<=k$3$e;k$3++){$S_(e.$[1],k$3,($G(e.$[2],k$3)+($G(e.$[3],k$3)*t$2)));
}
}}
{const $i2a=P$2.uvs.$;if($i2a!==undefined)for(let $i2=1;;$i2++){let e$1=$i2a[$i2];if(e$1===undefined)break;let _$1=$i2;for(let k$4=1,k$4$e=2;k$4<=k$4$e;k$4++){$S_(e$1.$[1],k$4,($G(e$1.$[2],k$4)+($G(e$1.$[3],k$4)*t$2)));
}
}}
$r=undefined;};
let limit=function(o$4,P$3){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11;
let best$1=$L.math.huge;
let zero=new T([undefined,0,0,0]);
{const $i3a=o$4.faces.$;if($i3a!==undefined)for(let $i3=1;;$i3++){let f$3=$i3a[$i3];if(f$3===undefined)break;let _$2=$i3;for(let k$5=1,k$5$e=$N(f$3.v);k$5<=k$5$e;k$5++){let a$7=$G(o$4.verts,$G(f$3.v,k$5)),b$6=$G(o$4.verts,$G(f$3.v,($mod(k$5,$N(f$3.v))+1)));
let da=$G(P$3.dir,a$7),db=$G(P$3.dir,b$6);
if(((($t1=da)!==undefined&&$t1!==false)||(($t2=db)!==undefined&&$t2!==false))){let d0=sub((($t3=(($t4=db)===undefined||$t4===false?$t4:db.$[1]))===undefined||$t3===false?b$6:$t3),(($t5=(($t6=da)===undefined||$t6===false?$t6:da.$[1]))===undefined||$t5===false?a$7:$t5));
let dd=sub((($t7=(($t8=db)===undefined||$t8===false?$t8:db.$[2]))===undefined||$t7===false?zero:$t7),(($t9=(($t10=da)===undefined||$t10===false?$t10:da.$[2]))===undefined||$t9===false?zero:$t9));
let l$1=dot(d0,d0),m$1=dot(dd,d0);
if(((l$1>1e-12)&&(m$1<(-1e-12)))){best$1=Math.min(best$1,((-l$1)/m$1));
}
}
}
}}
return($t11=(best$1*0.98),$r=undefined,$t11);
};
O.compact=function(o$5){let $t1;
let used=new T(),remap=new T(),nv=new T();
{const $i4a=o$5.faces.$;if($i4a!==undefined)for(let $i4=1;;$i4++){let f$4=$i4a[$i4];if(f$4===undefined)break;let _$3=$i4;{const $i5a=f$4.v.$;if($i5a!==undefined)for(let $i5=1;;$i5++){let vi=$i5a[$i5];if(vi===undefined)break;let _$4=$i5;$S_(used,vi,true);
}}
}}
{const $i6a=o$5.verts.$;if($i6a!==undefined)for(let $i6=1;;$i6++){let p$2=$i6a[$i6];if(p$2===undefined)break;let vi$1=$i6;if((($t1=$G(used,vi$1))!==undefined&&$t1!==false)){$P(nv,p$2);
$S_(remap,vi$1,$N(nv));
}
}}
o$5.verts=nv;
{const $i7a=o$5.faces.$;if($i7a!==undefined)for(let $i7=1;;$i7++){let f$5=$i7a[$i7];if(f$5===undefined)break;let _$5=$i7;{const $i8a=f$5.v.$;if($i8a!==undefined)for(let $i8=1;;$i8++){let vi$2=$i8a[$i8];if(vi$2===undefined)break;let k$6=$i8;$S_(f$5.v,k$6,$G(remap,vi$2));
}}
}}
return remap;
};
let miter=function(d1,d2){let k$7=Math.max(0.2,(1+dot(d1,d2)));
return new T([undefined,(((d1.$[1]+d2.$[1]))/k$7),(((d1.$[2]+d2.$[2]))/k$7),(((d1.$[3]+d2.$[3]))/k$7)]);
};
O.inset=function(o$6,sel){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12;
let P$4=newSlide();
let ef=edgeFaces(o$6);
let inward=new T(),border=new T();
{const $i9t=sel;for(const $i9 of $K($i9t)){let $i9v=$G($i9t,$i9);if($i9v===undefined)continue;let fi$1=$i9;let f$6=$G(o$6.faces,fi$1);
let n$1=normal(o$6,f$6);
for(let k$8=1,k$8$e=$N(f$6.v);k$8<=k$8$e;k$8++){let a$8=$G(f$6.v,k$8),b$7=$G(f$6.v,($mod(k$8,$N(f$6.v))+1));
let inside=0;
{const $i10a=$G(ef,ekey(a$8,b$7)).$;if($i10a!==undefined)for(let $i10=1;;$i10++){let e$2=$i10a[$i10];if(e$2===undefined)break;let _$6=$i10;if((($t1=$G(sel,e$2.$[1]))!==undefined&&$t1!==false)){inside=(inside+1);
}
}}
if((inside===1)){let d$2=cross(n$1,unit(...$X(sub($G(o$6.verts,b$7),$G(o$6.verts,a$8)))));
$t4=(($t2=$G(inward,a$8))===undefined||$t2===false?new T():$t2);$t5=(($t3=$G(inward,b$7))===undefined||$t3===false?new T():$t3);$S_(inward,a$8,$t4);$S_(inward,b$7,$t5);
$L.table.insert($G(inward,a$8),d$2);
$L.table.insert($G(inward,b$7),d$2);
$P(border,new T([undefined,fi$1,k$8]));
}
}
}}
if(($N(border)===0)){return undefined;
}
let dup=new T(),dirs=new T();
{const $i11t=inward;for(const $i11 of $K($i11t)){let l$2=$G($i11t,$i11);if(l$2===undefined)continue;let v=$i11;if(($N(l$2)===2)){$S_(dirs,v,miter(l$2.$[1],l$2.$[2]));
}else{let s$1=new T([undefined,0,0,0]);
{const $i12a=l$2.$;if($i12a!==undefined)for(let $i12=1;;$i12++){let d$3=$i12a[$i12];if(d$3===undefined)break;let _$7=$i12;s$1=new T([undefined,(s$1.$[1]+d$3.$[1]),(s$1.$[2]+d$3.$[2]),(s$1.$[3]+d$3.$[3])]);
}}
$S_(dirs,v,unit(s$1));
}
}}
{const $i13t=dirs;for(const $i13 of $K($i13t)){let d$4=$G($i13t,$i13);if(d$4===undefined)continue;let v$1=$i13;$S_(dup,v$1,slideVert(o$6,P$4,$G(o$6.verts,v$1),d$4));
}}
let corner=new T();
{const $i14t=sel;for(const $i14 of $K($i14t)){let $i14v=$G($i14t,$i14);if($i14v===undefined)continue;let fi$2=$i14;let f$7=$G(o$6.faces,fi$2);
let slope=uvSlope(o$6,f$7);
$S_(corner,fi$2,new T());
{const $i15a=f$7.v.$;if($i15a!==undefined)for(let $i15=1;;$i15++){let v$2=$i15a[$i15];if(v$2===undefined)break;let k$9=$i15;if(((($t6=$G(dup,v$2))!==undefined&&$t6!==false)&&(($t7=f$7.uv)!==undefined&&$t7!==false))){$S_($G(corner,fi$2),k$9,(($t8=(($t9=slope)===undefined||$t9===false?$t9:slope($G(dirs,v$2))))===undefined||$t8===false?new T([undefined,0,0]):$t8));
}
}}
}}
{const $i16a=border.$;if($i16a!==undefined)for(let $i16=1;;$i16++){let e$3=$i16a[$i16];if(e$3===undefined)break;let _$8=$i16;let f$8=$G(o$6.faces,e$3.$[1]);
let k$10=e$3.$[2],k2=($mod(e$3.$[2],$N(f$8.v))+1);
let a$9=$G(f$8.v,k$10),b$8=$G(f$8.v,k2);
let s$2=$set(new T(),{v:new T([undefined,a$9,b$8,$G(dup,b$8),$G(dup,a$9)])});
if((($t10=f$8.uv)!==undefined&&$t10!==false)){let c$2=$G(corner,e$3.$[1]);
s$2.uv=new T([undefined,slideUV(P$4,$G(f$8.uv,k$10)),slideUV(P$4,$G(f$8.uv,k2)),slideUV(P$4,$G(f$8.uv,k2),$G(c$2,k2)),slideUV(P$4,$G(f$8.uv,k$10),$G(c$2,k$10))]);
}
$P(o$6.faces,s$2);
}}
{const $i17t=sel;for(const $i17 of $K($i17t)){let $i17v=$G($i17t,$i17);if($i17v===undefined)continue;let fi$3=$i17;let f$9=$G(o$6.faces,fi$3);
{const $i18a=f$9.v.$;if($i18a!==undefined)for(let $i18=1;;$i18++){let v$3=$i18a[$i18];if(v$3===undefined)break;let k$11=$i18;if((($t11=$G(dup,v$3))!==undefined&&$t11!==false)){$S_(f$9.v,k$11,$G(dup,v$3));
if((($t12=f$9.uv)!==undefined&&$t12!==false)){$S_(f$9.uv,k$11,slideUV(P$4,$G(f$9.uv,k$11),$G($G(corner,fi$3),k$11)));
}
}
}}
}}
P$4.max=limit(o$6,P$4);
return P$4;
};
O.bevel=function(o$7,edges){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22,$t23,$t24,$t25,$t26,$t27,$t28,$t29,$t30,$t31,$t32;
let ef$1=edgeFaces(o$7);
let bev=new T(),any=false;
let touched=new T();
{const $i19t=edges;for(const $i19 of $K($i19t)){let $i19v=$G($i19t,$i19);if($i19v===undefined)continue;let key$2=$i19;if((((($t1=$G(ef$1,key$2))!==undefined&&$t1!==false)&&($N($G(ef$1,key$2))===2))&&($G(ef$1,key$2).$[1].$[1]!==$G(ef$1,key$2).$[2].$[1]))){$t2=true;$t3=true;$S_(bev,key$2,$t2);any=$t3;
let a$10=($t4=[...$X(O.ends(key$2))])[0],b$9=$t4[1];
$t5=true;$t6=true;$S_(touched,a$10,$t5);$S_(touched,b$9,$t6);
}
}}
if(!(($t7=any)!==undefined&&$t7!==false)){return($t8=undefined,$r=undefined,$t8);
}
let P$5=newSlide();
let V=o$7.verts;
let group=new T();
let slid=new T();
let slot=function(v$4,key$3){let $t1;
return($t1=($str(v$4)+(":"+$str(key$3))),$r=undefined,$t1);
};
{const $i20a=o$7.faces.$;if($i20a!==undefined)for(let $i20=1;;$i20++){let f$10=$i20a[$i20];if(f$10===undefined)break;let _$9=$i20;let n$2=$N(f$10.v);
{const $i21a=f$10.v.$;if($i21a!==undefined)for(let $i21=1;;$i21++){let v$5=$i21a[$i21];if(v$5===undefined)break;let k$12=$i21;if((($t9=$G(touched,v$5))!==undefined&&$t9!==false)){let p$3=$G(f$10.v,($mod(((k$12-2)),n$2)+1)),q=$G(f$10.v,($mod(k$12,n$2)+1));
let kp=ekey(p$3,v$5),kq=ekey(v$5,q);
let ep=unit(...$X(sub($G(V,p$3),$G(V,v$5)))),eq=unit(...$X(sub($G(V,q),$G(V,v$5))));
let c$3=cross(ep,eq);
let sin=Math.max(0.2,Math.sqrt(dot(c$3,c$3)));
let add=function(key$4,e$4){let $t1,$t2,$t3;
let s$3=(($t1=$G(slid,slot(v$5,key$4)))===undefined||$t1===false?$set(new T(),{v:v$5,e:e$4,sum:0,n:0}):$t1);
$t2=(s$3.sum+(1/sin));$t3=(s$3.n+1);s$3.sum=$t2;s$3.n=$t3;
$S_(slid,slot(v$5,key$4),s$3);
$r=undefined;};
if(((($t10=$G(bev,kp))!==undefined&&$t10!==false)&&!(($t11=$G(bev,kq))!==undefined&&$t11!==false))){add(kq,eq);
}
if(((($t12=$G(bev,kq))!==undefined&&$t12!==false)&&!(($t13=$G(bev,kp))!==undefined&&$t13!==false))){add(kp,ep);
}
}
}}
}}
{const $i22t=slid;for(const $i22 of $K($i22t)){let s$4=$G($i22t,$i22);if(s$4===undefined)continue;let _$10=$i22;let l$3=(s$4.sum/s$4.n);
s$4.dir=new T([undefined,(s$4.e.$[1]*l$3),(s$4.e.$[2]*l$3),(s$4.e.$[3]*l$3)]);
s$4.i=slideVert(o$7,P$5,$G(V,s$4.v),s$4.dir);
$S_(group,s$4.i,s$4.v);
}}
let from=new T(),to=new T();
let newLists=new T();
{const $i23a=o$7.faces.$;if($i23a!==undefined)for(let $i23=1;;$i23++){let f$11=$i23a[$i23];if(f$11===undefined)break;let fi$4=$i23;let n$3=$N(f$11.v),nrm=normal(o$7,f$11);
let slope$1=uvSlope(o$7,f$11);
let nv$1=new T(),nuv=new T();
let changed=false;
{const $i24a=f$11.v.$;if($i24a!==undefined)for(let $i24=1;;$i24++){let v$6=$i24a[$i24];if(v$6===undefined)break;let k$13=$i24;let put=function(i,dir$1){let $t1,$t2,$t3;
if(($G(nv$1,$N(nv$1))===i)){return;
}
$P(nv$1,i);
if((($t1=f$11.uv)!==undefined&&$t1!==false)){$P(nuv,slideUV(P$5,$G(f$11.uv,k$13),(($t2=(($t3=dir$1)===undefined||$t3===false?$t3:slope$1))===undefined||$t2===false?$t2:slope$1(dir$1))));
}
};
if(!(($t14=$G(touched,v$6))!==undefined&&$t14!==false)){put(v$6);
}else{let p$4=$G(f$11.v,($mod(((k$13-2)),n$3)+1)),q$1=$G(f$11.v,($mod(k$13,n$3)+1));
let kp$1=ekey(p$4,v$6),kq$1=ekey(v$6,q$1);
changed=true;
if(((($t15=$G(bev,kp$1))!==undefined&&$t15!==false)&&(($t16=$G(bev,kq$1))!==undefined&&$t16!==false))){let d$5=miter(cross(nrm,unit(...$X(sub($G(V,v$6),$G(V,p$4))))),cross(nrm,unit(...$X(sub($G(V,q$1),$G(V,v$6))))));
let i$1=slideVert(o$7,P$5,$G(V,v$6),d$5);
$S_(group,i$1,v$6);
put(i$1,d$5);
}else{let sp=$G(slid,slot(v$6,kp$1)),sq=$G(slid,slot(v$6,kq$1));
if((($t17=$G(bev,kp$1))!==undefined&&$t17!==false)){put(sq.i,sq.dir);
}else if((($t18=$G(bev,kq$1))!==undefined&&$t18!==false)){put(sp.i,sp.dir);
}else{if((($t19=sp)!==undefined&&$t19!==false)){put(sp.i,sp.dir);
}else{put(v$6);
}
if((($t20=sq)!==undefined&&$t20!==false)){put(sq.i,sq.dir);
}else{put(v$6);
}
}
}
$S_(group,v$6,v$6);
if((($t21=$G(bev,kp$1))!==undefined&&$t21!==false)){$S_(to,($str(fi$4)+(":"+$str(kp$1))),new T([undefined,$G(nv$1,$N(nv$1)),$G(nuv,$N(nuv))]));
}
if((($t22=$G(bev,kq$1))!==undefined&&$t22!==false)){$S_(from,($str(fi$4)+(":"+$str(kq$1))),new T([undefined,$G(nv$1,$N(nv$1)),$G(nuv,$N(nuv))]));
}
}
}}
if((($t23=changed)!==undefined&&$t23!==false)){$S_(newLists,fi$4,new T([undefined,nv$1,(($t24=(($t25=f$11.uv)===undefined||$t25===false?$t25:nuv))===undefined||$t24===false?undefined:$t24)]));
}
}}
{const $i25t=newLists;for(const $i25 of $K($i25t)){let l$4=$G($i25t,$i25);if(l$4===undefined)continue;let fi$5=$i25;$t26=l$4.$[1];$t27=l$4.$[2];$G(o$7.faces,fi$5).v=$t26;$G(o$7.faces,fi$5).uv=$t27;
}}
let added=new T();
let flat=function(uv,n$4){let $t1;
let r=new T();
for(let k$14=1,k$14$e=n$4;k$14<=k$14$e;k$14++){$S_(r,k$14,((($t1=uv)!==undefined&&$t1!==false)?new T([undefined,uv.$[1],uv.$[2]]):new T([undefined,0,0])));
}
return r;
};
{const $i26t=bev;for(const $i26 of $K($i26t)){let $i26v=$G($i26t,$i26);if($i26v===undefined)continue;let key$5=$i26;let F=$G(ef$1,key$5).$[1].$[1],G$0=$G(ef$1,key$5).$[2].$[1];
let Fa=$G(from,($str(F)+(":"+$str(key$5)))),Fb=$G(to,($str(F)+(":"+$str(key$5)))),Ga=$G(to,($str(G$0)+(":"+$str(key$5)))),Gb=$G(from,($str(G$0)+(":"+$str(key$5))));
$P(o$7.faces,$set(new T(),{v:new T([undefined,Fb.$[1],Fa.$[1],Ga.$[1],Gb.$[1]]),uv:flat(Fa.$[2],4)}));
$P(added,$N(o$7.faces));
}}
let have=new T();
{const $i27a=o$7.faces.$;if($i27a!==undefined)for(let $i27=1;;$i27++){let f$12=$i27a[$i27];if(f$12===undefined)break;let fi$6=$i27;for(let k$15=1,k$15$e=$N(f$12.v);k$15<=k$15$e;k$15++){let a$11=$G(f$12.v,k$15),b$10=$G(f$12.v,($mod(k$15,$N(f$12.v))+1));
if(((($t28=$G(group,a$11))!==undefined&&$t28!==false)&&($G(group,a$11)===$G(group,b$10)))){$S_(have,($str(a$11)+(":"+$str(b$10))),new T([undefined,a$11,b$10,fi$6]));
}
}
}}
let nxt=new T();
{const $i28t=have;for(const $i28 of $K($i28t)){let e$5=$G($i28t,$i28);if(e$5===undefined)continue;let _$11=$i28;if(!(($t29=$G(have,($str(e$5.$[2])+(":"+$str(e$5.$[1])))))!==undefined&&$t29!==false)){$S_(nxt,e$5.$[2],e$5.$[1]);
}
}}
{const $i29t=nxt;for(const $i29 of $K($i29t)){let $i29v=$G($i29t,$i29);if($i29v===undefined)continue;let start=$i29;let loop=new T(),i$2=start;
while(((($t30=i$2)!==undefined&&$t30!==false)&&($N(loop)<=64))){$P(loop,i$2);
let n$5=$G(nxt,i$2);
$S_(nxt,i$2,undefined);
i$2=n$5;
if((i$2===start)){break;
}
}
if(((i$2===start)&&($N(loop)>=3))){let uv$1;
{const $i30a=o$7.faces.$;if($i30a!==undefined)for(let $i30=1;;$i30++){let f$13=$i30a[$i30];if(f$13===undefined)break;let _$12=$i30;if(((($t31=f$13.uv)!==undefined&&$t31!==false)&&!(($t32=uv$1)!==undefined&&$t32!==false))){{const $i31a=f$13.v.$;if($i31a!==undefined)for(let $i31=1;;$i31++){let v$7=$i31a[$i31];if(v$7===undefined)break;let k$16=$i31;if((v$7===loop.$[1])){uv$1=$G(f$13.uv,k$16);
}
}}
}
}}
$P(o$7.faces,$set(new T(),{v:loop,uv:flat(uv$1,$N(loop))}));
$P(added,$N(o$7.faces));
}
}}
O.compact(o$7);
P$5.max=limit(o$7,P$5);
return($r=[P$5,added])[0];
};
let quadRing=function(o$8,fi$7,k$17){let $t1,$t2;
let f0=$G(o$8.faces,fi$7);
if((!(($t1=f0)!==undefined&&$t1!==false)||($N(f0.v)!==4))){return($t2=undefined,$r=undefined,$t2);
}
let ef$2=edgeFaces(o$8);
let ring=new T(),seen=new T(),from$1=new T();
$S_(from$1,ekey($G(f0.v,k$17),$G(f0.v,($mod(k$17,4)+1))),$G(f0.v,k$17));
let walk=function(face,e$6){let $t1,$t2,$t3,$t4,$t5,$t6;
while(true){let f$14=$G(o$8.faces,face);
if(((($t1=$G(seen,face))!==undefined&&$t1!==false)||($N(f$14.v)!==4))){return;
}
$S_(seen,face,true);
$P(ring,new T([undefined,face,e$6]));
let a$12=$G(f$14.v,e$6),b$11=$G(f$14.v,($mod(e$6,4)+1));
let c$4=$G(f$14.v,($mod(((e$6+1)),4)+1)),d$6=$G(f$14.v,($mod(((e$6+2)),4)+1));
let key$6=ekey(c$4,d$6);
$S_(from$1,key$6,(($t2=$G(from$1,key$6))===undefined||$t2===false?((($t3=(($G(from$1,ekey(a$12,b$11))===a$12)&&d$6))===undefined||$t3===false?c$4:$t3)):$t2));
let nb;
{const $i32a=$G(ef$2,key$6).$;if($i32a!==undefined)for(let $i32=1;;$i32++){let ent=$i32a[$i32];if(ent===undefined)break;let _$13=$i32;if((ent.$[1]!==face)){nb=ent;
}
}}
if(!(($t4=nb)!==undefined&&$t4!==false)){return;
}
$t5=nb.$[1];$t6=nb.$[2];face=$t5;e$6=$t6;
}
};
walk(fi$7,k$17);
{const $i33a=$G(ef$2,ekey($G(f0.v,k$17),$G(f0.v,($mod(k$17,4)+1)))).$;if($i33a!==undefined)for(let $i33=1;;$i33++){let ent$1=$i33a[$i33];if(ent$1===undefined)break;let _$14=$i33;if((ent$1.$[1]!==fi$7)){walk(ent$1.$[1],ent$1.$[2]);
}
}}
return($r=[ring,from$1])[0];
};
O.faceLoop=function(o$9,fi$8,k$18){let $t1;
let ring$1=quadRing(o$9,fi$8,k$18);
let s$5=new T();
{const $i34a=(($t1=ring$1)===undefined||$t1===false?new T():$t1).$;if($i34a!==undefined)for(let $i34=1;;$i34++){let r$1=$i34a[$i34];if(r$1===undefined)break;let _$15=$i34;$S_(s$5,r$1.$[1],true);
}}
return s$5;
};
O.loopCuts=function(o$10,fi$9,k$19,count){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22,$t23,$t24,$t25;
let ring$2=($t1=[...$X(quadRing(o$10,fi$9,k$19))])[0],from$2=$t1[1];
if(!(($t2=ring$2)!==undefined&&$t2!==false)){return($t3=undefined,$r=undefined,$t3);
}
let P$6=newSlide();
let cuts=new T();
let edges$1=new T();
let cut=function(key$7){let $t1,$t2,$t3,$t4,$t5,$t6;
if((($t1=$G(cuts,key$7))!==undefined&&$t1!==false)){return($t2=$G(cuts,key$7),$r=undefined,$t2);
}
let a$13=($t3=[...$X(O.ends(key$7))])[0],b$12=$t3[1];
if(($G(from$2,key$7)===b$12)){$t4=b$12;$t5=a$13;a$13=$t4;b$12=$t5;
}
let pa=$G(o$10.verts,a$13),d$7=sub($G(o$10.verts,b$12),$G(o$10.verts,a$13));
let l$5=$set(new T(),{from:a$13});
for(let j=1,j$e=count;j<=j$e;j++){let t$3=(j/((count+1)));
$S_(l$5,j,slideVert(o$10,P$6,new T([undefined,(pa.$[1]+(d$7.$[1]*t$3)),(pa.$[2]+(d$7.$[2]*t$3)),(pa.$[3]+(d$7.$[3]*t$3))]),d$7));
}
$S_(cuts,key$7,l$5);
return($t6=l$5,$r=undefined,$t6);
};
let mix=function(ua,ub,j$1){let d$8=new T([undefined,(ub.$[1]-ua.$[1]),(ub.$[2]-ua.$[2])]);
let t$4=(j$1/((count+1)));
return slideUV(P$6,new T([undefined,(ua.$[1]+(d$8.$[1]*t$4)),(ua.$[2]+(d$8.$[2]*t$4))]),d$8);
};
let inRing=new T(),extra=new T();
{const $i35a=ring$2.$;if($i35a!==undefined)for(let $i35=1;;$i35++){let r$2=$i35a[$i35];if(r$2===undefined)break;let _$16=$i35;let f$15=$G(o$10.faces,r$2.$[1]),e$7=r$2.$[2];
$S_(inRing,r$2.$[1],true);
let i1=e$7,i2=($mod(e$7,4)+1),i3=($mod(((e$7+1)),4)+1),i4=($mod(((e$7+2)),4)+1);
let a$14=$G(f$15.v,i1),b$13=$G(f$15.v,i2),c$5=$G(f$15.v,i3),d$9=$G(f$15.v,i4);
let L=cut(ekey(a$14,b$13)),M=cut(ekey(c$5,d$9));
let rows=new T([undefined,new T([undefined,a$14,d$9,(($t4=f$15.uv)===undefined||$t4===false?$t4:$G(f$15.uv,i1)),(($t5=f$15.uv)===undefined||$t5===false?$t5:$G(f$15.uv,i4))])]);
for(let s$6=1,s$6$e=count;s$6<=s$6$e;s$6++){let j$2=(($t6=((L.from===a$14)&&s$6))===undefined||$t6===false?((count+1)-s$6):$t6);
let j2=(($t7=((M.from===d$9)&&s$6))===undefined||$t7===false?((count+1)-s$6):$t7);
let row=new T([undefined,$G(L,j$2),$G(M,j2)]);
if((($t8=f$15.uv)!==undefined&&$t8!==false)){$S_(row,3,(($t9=((L.from===a$14)&&mix($G(f$15.uv,i1),$G(f$15.uv,i2),j$2)))===undefined||$t9===false?mix($G(f$15.uv,i2),$G(f$15.uv,i1),j$2):$t9));
$S_(row,4,(($t10=((M.from===d$9)&&mix($G(f$15.uv,i4),$G(f$15.uv,i3),j2)))===undefined||$t10===false?mix($G(f$15.uv,i3),$G(f$15.uv,i4),j2):$t10));
}
$P(rows,row);
$P(edges$1,new T([undefined,$G(L,j$2),$G(M,j2)]));
}
$P(rows,new T([undefined,b$13,c$5,(($t11=f$15.uv)===undefined||$t11===false?$t11:$G(f$15.uv,i2)),(($t12=f$15.uv)===undefined||$t12===false?$t12:$G(f$15.uv,i3))]));
for(let s$7=1,s$7$e=(count+1);s$7<=s$7$e;s$7++){let x$1=$G(rows,s$7),y$1=$G(rows,(s$7+1));
let nf=$set(new T(),{v:new T([undefined,x$1.$[1],y$1.$[1],y$1.$[2],x$1.$[2]]),uv:((($t13=f$15.uv)!==undefined&&$t13!==false)?new T([undefined,x$1.$[3],y$1.$[3],y$1.$[4],x$1.$[4]]):undefined)});
if((s$7===1)){$P(extra,new T([undefined,r$2.$[1],nf]));
}else{$P(extra,new T([undefined,undefined,nf]));
}
}
}}
{const $i36a=o$10.faces.$;if($i36a!==undefined)for(let $i36=1;;$i36++){let f$16=$i36a[$i36];if(f$16===undefined)break;let fi2=$i36;if(!(($t14=$G(inRing,fi2))!==undefined&&$t14!==false)){let nv$2=new T(),nuv$1=new T(),hit=false;
for(let j$3=1,j$3$e=$N(f$16.v);j$3<=j$3$e;j$3++){let j2$1=($mod(j$3,$N(f$16.v))+1);
let a$15=$G(f$16.v,j$3),b$14=$G(f$16.v,j2$1);
$P(nv$2,a$15);
if((($t15=f$16.uv)!==undefined&&$t15!==false)){$P(nuv$1,$G(f$16.uv,j$3));
}
let l$6=$G(cuts,ekey(a$15,b$14));
if((($t16=l$6)!==undefined&&$t16!==false)){hit=true;
for(let s$8=1,s$8$e=count;s$8<=s$8$e;s$8++){let i$3=(($t17=((l$6.from===a$15)&&s$8))===undefined||$t17===false?((count+1)-s$8):$t17);
$P(nv$2,$G(l$6,i$3));
if((($t18=f$16.uv)!==undefined&&$t18!==false)){$P(nuv$1,(($t19=((l$6.from===a$15)&&mix($G(f$16.uv,j$3),$G(f$16.uv,j2$1),i$3)))===undefined||$t19===false?mix($G(f$16.uv,j2$1),$G(f$16.uv,j$3),i$3):$t19));
}
}
}
}
if((($t20=hit)!==undefined&&$t20!==false)){$t23=nv$2;$t24=(($t21=(($t22=f$16.uv)===undefined||$t22===false?$t22:nuv$1))===undefined||$t21===false?undefined:$t21);f$16.v=$t23;f$16.uv=$t24;
}
}
}}
{const $i37a=extra.$;if($i37a!==undefined)for(let $i37=1;;$i37++){let e$8=$i37a[$i37];if(e$8===undefined)break;let _$17=$i37;if((($t25=e$8.$[1])!==undefined&&$t25!==false)){$S_(o$10.faces,e$8.$[1],e$8.$[2]);
}else{$P(o$10.faces,e$8.$[2]);
}
}}
P$6.max=((1/((count+1)))-0.02);
P$6.min=(-P$6.max);
return($r=[P$6,edges$1,$N(ring$2)])[0];
};
O.edgeLoop=function(o$11,key$8){let $t1,$t2,$t3,$t4,$t5,$t6;
let ef$3=edgeFaces(o$11);
let around=new T();
{const $i38t=ef$3;for(const $i38 of $K($i38t)){let $i38v=$G($i38t,$i38);if($i38v===undefined)continue;let k$20=$i38;let a$16=($t1=[...$X(O.ends(k$20))])[0],b$15=$t1[1];
$t4=(($t2=$G(around,a$16))===undefined||$t2===false?new T():$t2);$t5=(($t3=$G(around,b$15))===undefined||$t3===false?new T():$t3);$S_(around,a$16,$t4);$S_(around,b$15,$t5);
$L.table.insert($G(around,a$16),k$20);
$L.table.insert($G(around,b$15),k$20);
}}
let out=$tab(new T(),[[key$8,true]]);
let walk$1=function(k$21,v$8){let $t1,$t2,$t3,$t4,$t5,$t6;
while(true){if(($N($G(around,v$8))!==4)){return;
}
let mine=new T();
{const $i39a=$G(ef$3,k$21).$;if($i39a!==undefined)for(let $i39=1;;$i39++){let e$9=$i39a[$i39];if(e$9===undefined)break;let _$18=$i39;$S_(mine,e$9.$[1],true);
}}
let nextKey;
{const $i40a=$G(around,v$8).$;if($i40a!==undefined)for(let $i40=1;;$i40++){let k2$1=$i40a[$i40];if(k2$1===undefined)break;let _$19=$i40;let shares=(k2$1===k$21);
{const $i41a=$G(ef$3,k2$1).$;if($i41a!==undefined)for(let $i41=1;;$i41++){let e$10=$i41a[$i41];if(e$10===undefined)break;let _$20=$i41;if((($t1=$G(mine,e$10.$[1]))!==undefined&&$t1!==false)){shares=true;
}
}}
if(!(($t2=shares)!==undefined&&$t2!==false)){nextKey=k2$1;
}
}}
if((!(($t3=nextKey)!==undefined&&$t3!==false)||(($t4=$G(out,nextKey))!==undefined&&$t4!==false))){return;
}
$S_(out,nextKey,true);
let a$17=($t5=[...$X(O.ends(nextKey))])[0],b$16=$t5[1];
v$8=(($t6=((a$17===v$8)&&b$16))===undefined||$t6===false?a$17:$t6);
k$21=nextKey;
}
};
let a$18=($t6=[...$X(O.ends(key$8))])[0],b$17=$t6[1];
walk$1(key$8,a$18);
walk$1(key$8,b$17);
return out;
};
O.linked=function(o$12,start$1){let $t1,$t2,$t3,$t4,$t5,$t6;
let out$1=$tab(new T(),[[start$1,true]]),changed$1=true;
while((($t1=changed$1)!==undefined&&$t1!==false)){changed$1=false;
{const $i42a=o$12.faces.$;if($i42a!==undefined)for(let $i42=1;;$i42++){let f$17=$i42a[$i42];if(f$17===undefined)break;let _$21=$i42;let hit$1=false;
{const $i43a=f$17.v.$;if($i43a!==undefined)for(let $i43=1;;$i43++){let v$9=$i43a[$i43];if(v$9===undefined)break;let _$22=$i43;if((($t2=$G(out$1,v$9))!==undefined&&$t2!==false)){hit$1=true;
}
}}
if((($t3=hit$1)!==undefined&&$t3!==false)){{const $i44a=f$17.v.$;if($i44a!==undefined)for(let $i44=1;;$i44++){let v$10=$i44a[$i44];if(v$10===undefined)break;let _$23=$i44;if(!(($t4=$G(out$1,v$10))!==undefined&&$t4!==false)){$t5=true;$t6=true;$S_(out$1,v$10,$t5);changed$1=$t6;
}
}}
}
}}
}
return out$1;
};
O.weld=function(o$13,map){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11;
let keep=new T();
{const $i45a=o$13.faces.$;if($i45a!==undefined)for(let $i45=1;;$i45++){let f$18=$i45a[$i45];if(f$18===undefined)break;let _$24=$i45;let nv$3=new T(),nuv$2=new T();
{const $i46a=f$18.v.$;if($i46a!==undefined)for(let $i46=1;;$i46++){let v$11=$i46a[$i46];if(v$11===undefined)break;let k$22=$i46;v$11=(($t1=$G(map,v$11))===undefined||$t1===false?v$11:$t1);
if(($G(nv$3,$N(nv$3))!==v$11)){$P(nv$3,v$11);
if((($t2=f$18.uv)!==undefined&&$t2!==false)){$P(nuv$2,$G(f$18.uv,k$22));
}
}
}}
while((($N(nv$3)>1)&&(nv$3.$[1]===$G(nv$3,$N(nv$3))))){$t3=undefined;$t4=undefined;$S_(nv$3,$N(nv$3),$t3);$S_(nuv$2,$N(nv$3),$t4);
}
let seen$1=new T(),distinct=0;
{const $i47a=nv$3.$;if($i47a!==undefined)for(let $i47=1;;$i47++){let v$12=$i47a[$i47];if(v$12===undefined)break;let _$25=$i47;if(!(($t5=$G(seen$1,v$12))!==undefined&&$t5!==false)){$t6=true;$t7=(distinct+1);$S_(seen$1,v$12,$t6);distinct=$t7;
}
}}
if((distinct>=3)){$t10=nv$3;$t11=(($t8=(($t9=f$18.uv)===undefined||$t9===false?$t9:nuv$2))===undefined||$t8===false?undefined:$t8);f$18.v=$t10;f$18.uv=$t11;
$P(keep,f$18);
}
}}
o$13.faces=keep;
return O.compact(o$13);
};
O.mergeCenter=function(o$14,set){let $t1,$t2,$t3;
let c$6=new T([undefined,0,0,0]),n$6=0,first;
{const $i48t=set;for(const $i48 of $K($i48t)){let $i48v=$G($i48t,$i48);if($i48v===undefined)continue;let v$13=$i48;let p$5=$G(o$14.verts,v$13);
c$6=new T([undefined,(c$6.$[1]+p$5.$[1]),(c$6.$[2]+p$5.$[2]),(c$6.$[3]+p$5.$[3])]);
$t2=(n$6+1);$t3=((($t1=first)!==undefined&&$t1!==false)?Math.min(first,v$13):v$13);n$6=$t2;first=$t3;
}}
if((n$6<2)){return 0;
}
$S_(o$14.verts,first,new T([undefined,(c$6.$[1]/n$6),(c$6.$[2]/n$6),(c$6.$[3]/n$6)]));
let map$1=new T();
{const $i49t=set;for(const $i49 of $K($i49t)){let $i49v=$G($i49t,$i49);if($i49v===undefined)continue;let v$14=$i49;$S_(map$1,v$14,first);
}}
O.weld(o$14,map$1);
return (n$6-1);
};
O.mergeClose=function(o$15,set$1,eps){let $t1,$t2,$t3;
let map$2=new T(),kept=new T(),n$7=0;
{const $i50a=o$15.verts.$;if($i50a!==undefined)for(let $i50=1;;$i50++){let p$6=$i50a[$i50];if(p$6===undefined)break;let v$15=$i50;if((!(($t1=set$1)!==undefined&&$t1!==false)||(($t2=$G(set$1,v$15))!==undefined&&$t2!==false))){{const $i51a=kept.$;if($i51a!==undefined)for(let $i51=1;;$i51++){let k$23=$i51a[$i51];if(k$23===undefined)break;let _$26=$i51;let d$10=sub($G(o$15.verts,k$23),p$6);
if((dot(d$10,d$10)<=(eps*eps))){$S_(map$2,v$15,k$23);
break;
}
}}
if((($t3=$G(map$2,v$15))!==undefined&&$t3!==false)){n$7=(n$7+1);
}else{$P(kept,v$15);
}
}
}}
if((n$7>0)){O.weld(o$15,map$2);
}
return n$7;
};
O.fill=function(o$16,set$2){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17;
let have$1=new T(),nxt$1=new T(),added$1=new T();
{const $i52a=o$16.faces.$;if($i52a!==undefined)for(let $i52=1;;$i52++){let f$19=$i52a[$i52];if(f$19===undefined)break;let _$27=$i52;for(let k$24=1,k$24$e=$N(f$19.v);k$24<=k$24$e;k$24++){$S_(have$1,($str($G(f$19.v,k$24))+(":"+$str($G(f$19.v,($mod(k$24,$N(f$19.v))+1))))),new T([undefined,$G(f$19.v,k$24),$G(f$19.v,($mod(k$24,$N(f$19.v))+1))]));
}
}}
{const $i53t=have$1;for(const $i53 of $K($i53t)){let e$11=$G($i53t,$i53);if(e$11===undefined)continue;let _$28=$i53;if((((($t1=$G(set$2,e$11.$[1]))!==undefined&&$t1!==false)&&(($t2=$G(set$2,e$11.$[2]))!==undefined&&$t2!==false))&&!(($t3=$G(have$1,($str(e$11.$[2])+(":"+$str(e$11.$[1])))))!==undefined&&$t3!==false))){$S_(nxt$1,e$11.$[2],e$11.$[1]);
}
}}
{const $i54t=set$2;for(const $i54 of $K($i54t)){let $i54v=$G($i54t,$i54);if($i54v===undefined)continue;let v$16=$i54;if((($t4=$G(nxt$1,v$16))!==undefined&&$t4!==false)){let loop$1=new T(),i$4=v$16;
while((($t5=i$4)!==undefined&&$t5!==false)){$P(loop$1,i$4);
let n$8=$G(nxt$1,i$4);
$S_(nxt$1,i$4,undefined);
i$4=n$8;
if((i$4===v$16)){break;
}
}
if(((i$4===v$16)&&($N(loop$1)>=3))){$P(o$16.faces,$set(new T(),{v:loop$1}));
$P(added$1,$N(o$16.faces));
}
}
}}
if(($N(added$1)>0)){return($t6=added$1,$r=undefined,$t6);
}
let list=new T(),c$7=new T([undefined,0,0,0]);
{const $i55t=set$2;for(const $i55 of $K($i55t)){let $i55v=$G($i55t,$i55);if($i55v===undefined)continue;let v$17=$i55;$P(list,v$17);
for(let k$25=1,k$25$e=3;k$25<=k$25$e;k$25++){$S_(c$7,k$25,($G(c$7,k$25)+$G($G(o$16.verts,v$17),k$25)));
}
}}
if(($N(list)<3)){return($t7=undefined,$r=undefined,$t7);
}
$L.table.sort(list);
for(let k$26=1,k$26$e=3;k$26<=k$26$e;k$26++){$S_(c$7,k$26,($G(c$7,k$26)/$N(list)));
}
let e1$1=unit(...$X(sub($G(o$16.verts,list.$[1]),c$7)));
let n$9,best$2=1e-9;
{const $i56a=list.$;if($i56a!==undefined)for(let $i56=1;;$i56++){let v$18=$i56a[$i56];if(v$18===undefined)break;let _$29=$i56;let x$2=cross(e1$1,...$X(sub($G(o$16.verts,v$18),c$7)));
if((dot(x$2,x$2)>best$2)){$t8=dot(x$2,x$2);$t9=unit(x$2);best$2=$t8;n$9=$t9;
}
}}
if(!(($t10=n$9)!==undefined&&$t10!==false)){return($t11=undefined,$r=undefined,$t11);
}
let e2$1=cross(n$9,e1$1);
let ang=new T();
{const $i57a=list.$;if($i57a!==undefined)for(let $i57=1;;$i57++){let v$19=$i57a[$i57];if(v$19===undefined)break;let _$30=$i57;let d$11=sub($G(o$16.verts,v$19),c$7);
$S_(ang,v$19,$L.math.atan(dot(d$11,e2$1),dot(d$11,e1$1)));
}}
$L.table.sort(list,function(a$19,b$18){let $t1;
return($t1=($G(ang,a$19)<$G(ang,b$18)),$r=undefined,$t1);
});
let same=0,opposite=0;
for(let k$27=1,k$27$e=$N(list);k$27<=k$27$e;k$27++){let a$20=$G(list,k$27),b$19=$G(list,($mod(k$27,$N(list))+1));
if((($t12=$G(have$1,($str(a$20)+(":"+$str(b$19)))))!==undefined&&$t12!==false)){same=(same+1);
}
if((($t13=$G(have$1,($str(b$19)+(":"+$str(a$20)))))!==undefined&&$t13!==false)){opposite=(opposite+1);
}
}
let flip=(same>opposite);
if((same===opposite)){let m$2=new T([undefined,0,0,0]);
{const $i58a=o$16.verts.$;if($i58a!==undefined)for(let $i58=1;;$i58++){let p$7=$i58a[$i58];if(p$7===undefined)break;let _$31=$i58;for(let k$28=1,k$28$e=3;k$28<=k$28$e;k$28++){$S_(m$2,k$28,($G(m$2,k$28)+($G(p$7,k$28)/$N(o$16.verts))));
}
}}
flip=(dot(n$9,...$X(sub(c$7,m$2)))<0);
}
if((($t14=flip)!==undefined&&$t14!==false)){for(let i$5=1,i$5$e=Math.floor($N(list)/2);i$5<=i$5$e;i$5++){$t15=$G(list,(($N(list)+1)-i$5));$t16=$G(list,i$5);$S_(list,i$5,$t15);$S_(list,(($N(list)+1)-i$5),$t16);
}
}
$P(o$16.faces,$set(new T(),{v:list}));
return($t17=new T([undefined,$N(o$16.faces)]),$r=undefined,$t17);
};
O.bridge=function(o$17,sel$1){let $t1,$t2,$t3;
let ids=new T();
{const $i59t=sel$1;for(const $i59 of $K($i59t)){let $i59v=$G($i59t,$i59);if($i59v===undefined)continue;let fi$10=$i59;$P(ids,fi$10);
}}
if(($N(ids)!==2)){return undefined;
}
$L.table.sort(ids);
let A=$G(o$17.faces,ids.$[1]).v,g=$G(o$17.faces,ids.$[2]).v;
let n$10=$N(A);
if(($N(g)!==n$10)){return undefined;
}
let used$1=new T();
{const $i60a=A.$;if($i60a!==undefined)for(let $i60=1;;$i60++){let v$20=$i60a[$i60];if(v$20===undefined)break;let _$32=$i60;$S_(used$1,v$20,true);
}}
{const $i61a=g.$;if($i61a!==undefined)for(let $i61=1;;$i61++){let v$21=$i61a[$i61];if(v$21===undefined)break;let _$33=$i61;if((($t1=$G(used$1,v$21))!==undefined&&$t1!==false)){return undefined;
}
}}
let B=new T();
for(let i$6=1,i$6$e=n$10;i$6<=i$6$e;i$6++){$S_(B,i$6,$G(g,((n$10+1)-i$6)));
}
let bestR=0,bestD=$L.math.huge;
for(let r$3=0,r$3$e=(n$10-1);r$3<=r$3$e;r$3++){let s$9=0;
for(let i$7=1,i$7$e=n$10;i$7<=i$7$e;i$7++){let d$12=sub($G(o$17.verts,$G(A,i$7)),$G(o$17.verts,$G(B,($mod((((i$7-1)+r$3)),n$10)+1))));
s$9=(s$9+dot(d$12,d$12));
}
if((s$9<bestD)){$t2=s$9;$t3=r$3;bestD=$t2;bestR=$t3;
}
}
$L.table.remove(o$17.faces,ids.$[2]);
$L.table.remove(o$17.faces,ids.$[1]);
let added$2=new T();
for(let i$8=1,i$8$e=n$10;i$8<=i$8$e;i$8++){let j$4=($mod(i$8,n$10)+1);
$P(o$17.faces,$set(new T(),{v:new T([undefined,$G(A,i$8),$G(A,j$4),$G(B,($mod((((j$4-1)+bestR)),n$10)+1)),$G(B,($mod((((i$8-1)+bestR)),n$10)+1))])}));
$P(added$2,$N(o$17.faces));
}
return added$2;
};
O.subdivide=function(o$18,sel$2){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15;
let mids=new T();
let mid=function(a$21,b$20){let $t1,$t2;
let key$9=ekey(a$21,b$20);
if(!(($t1=$G(mids,key$9))!==undefined&&$t1!==false)){let p$8=$G(o$18.verts,a$21),q$2=$G(o$18.verts,b$20);
$P(o$18.verts,new T([undefined,(((p$8.$[1]+q$2.$[1]))/2),(((p$8.$[2]+q$2.$[2]))/2),(((p$8.$[3]+q$2.$[3]))/2)]));
$S_(mids,key$9,$N(o$18.verts));
}
return($t2=$G(mids,key$9),$r=undefined,$t2);
};
let avg=function(list$1){let $t1,$t2;
let u=0,v$22=0;
{const $i62a=list$1.$;if($i62a!==undefined)for(let $i62=1;;$i62++){let c$8=$i62a[$i62];if(c$8===undefined)break;let _$34=$i62;$t1=(u+c$8.$[1]);$t2=(v$22+c$8.$[2]);u=$t1;v$22=$t2;
}}
return new T([undefined,(u/$N(list$1)),(v$22/$N(list$1))]);
};
let total=$N(o$18.faces);
let picked=new T();
for(let fi$11=1,fi$11$e=total;fi$11<=fi$11$e;fi$11++){if((($t1=$G(sel$2,fi$11))!==undefined&&$t1!==false)){let f$20=$G(o$18.faces,fi$11);
let n$11=$N(f$20.v);
let m$3=new T(),parts=new T();
for(let k$29=1,k$29$e=n$11;k$29<=k$29$e;k$29++){$S_(m$3,k$29,mid($G(f$20.v,k$29),$G(f$20.v,($mod(k$29,n$11)+1))));
}
let uvMid=function(k$30){let $t1;
return (($t1=f$20.uv)===undefined||$t1===false?$t1:avg(new T([undefined,$G(f$20.uv,k$30),$G(f$20.uv,($mod(k$30,n$11)+1))])));
};
let center;
if((n$11===3)){$S_(parts,1,$set(new T(),{v:new T([undefined,m$3.$[1],m$3.$[2],m$3.$[3]]),uv:((($t2=f$20.uv)!==undefined&&$t2!==false)?new T([undefined,uvMid(1),uvMid(2),uvMid(3)]):undefined)}));
}else{let c$9=new T([undefined,0,0,0]);
{const $i63a=f$20.v.$;if($i63a!==undefined)for(let $i63=1;;$i63++){let v$23=$i63a[$i63];if(v$23===undefined)break;let _$35=$i63;for(let k$31=1,k$31$e=3;k$31<=k$31$e;k$31++){$S_(c$9,k$31,($G(c$9,k$31)+($G($G(o$18.verts,v$23),k$31)/n$11)));
}
}}
$P(o$18.verts,c$9);
center=$N(o$18.verts);
}
for(let k$32=1,k$32$e=n$11;k$32<=k$32$e;k$32++){let p$9=($mod(((k$32-2)),n$11)+1);
let nf$1=$set(new T(),{v:new T([undefined,$G(f$20.v,k$32),$G(m$3,k$32),(($t3=center)===undefined||$t3===false?$G(m$3,p$9):$t3),(($t4=(($t5=center)===undefined||$t5===false?$t5:$G(m$3,p$9)))===undefined||$t4===false?undefined:$t4)])});
if((($t6=f$20.uv)!==undefined&&$t6!==false)){let u$1=new T([undefined,$G(f$20.uv,k$32).$[1],$G(f$20.uv,k$32).$[2]]);
nf$1.uv=((($t7=center)!==undefined&&$t7!==false)?new T([undefined,u$1,uvMid(k$32),avg(f$20.uv),uvMid(p$9)]):new T([undefined,u$1,uvMid(k$32),uvMid(p$9)]));
}
$P(parts,nf$1);
}
{const $i64a=parts.$;if($i64a!==undefined)for(let $i64=1;;$i64++){let nf$2=$i64a[$i64];if(nf$2===undefined)break;let i$9=$i64;if((i$9===1)){$S_(o$18.faces,fi$11,nf$2);
$S_(picked,fi$11,true);
}else{$P(o$18.faces,nf$2);
$S_(picked,$N(o$18.faces),true);
}
}}
}
}
for(let fi$12=1,fi$12$e=total;fi$12<=fi$12$e;fi$12++){if(!(($t8=$G(sel$2,fi$12))!==undefined&&$t8!==false)){let f$21=$G(o$18.faces,fi$12);
let nv$4=new T(),nuv$3=new T();
for(let k$33=1,k$33$e=$N(f$21.v);k$33<=k$33$e;k$33++){let k2$2=($mod(k$33,$N(f$21.v))+1);
$P(nv$4,$G(f$21.v,k$33));
if((($t9=f$21.uv)!==undefined&&$t9!==false)){$P(nuv$3,$G(f$21.uv,k$33));
}
let m$4=$G(mids,ekey($G(f$21.v,k$33),$G(f$21.v,k2$2)));
if((($t10=m$4)!==undefined&&$t10!==false)){$P(nv$4,m$4);
if((($t11=f$21.uv)!==undefined&&$t11!==false)){$P(nuv$3,avg(new T([undefined,$G(f$21.uv,k$33),$G(f$21.uv,k2$2)])));
}
}
}
$t14=nv$4;$t15=(($t12=(($t13=f$21.uv)===undefined||$t13===false?$t13:nuv$3))===undefined||$t12===false?undefined:$t12);f$21.v=$t14;f$21.uv=$t15;
}
}
return picked;
};
let reversed=function(l$7){let r$4=new T();
for(let i$10=$N(l$7),i$10$e=1;i$10>=i$10$e;i$10+=(-1)){$P(r$4,$G(l$7,i$10));
}
return r$4;
};
O.flip=function(o$19,sel$3){let $t1,$t2,$t3,$t4,$t5,$t6;
{const $i65a=o$19.faces.$;if($i65a!==undefined)for(let $i65=1;;$i65++){let f$22=$i65a[$i65];if(f$22===undefined)break;let fi$13=$i65;if((!(($t1=sel$3)!==undefined&&$t1!==false)||(($t2=$G(sel$3,fi$13))!==undefined&&$t2!==false))){$t5=reversed(f$22.v);$t6=(($t3=(($t4=f$22.uv)===undefined||$t4===false?$t4:reversed(f$22.uv)))===undefined||$t3===false?undefined:$t3);f$22.v=$t5;f$22.uv=$t6;
}
}}
$r=undefined;};
O.flipX=function(o$20,cx){{const $i66a=o$20.verts.$;if($i66a!==undefined)for(let $i66=1;;$i66++){let p$10=$i66a[$i66];if(p$10===undefined)break;let _$36=$i66;$S_(p$10,1,((2*cx)-p$10.$[1]));
}}
O.flip(o$20);
};
O.half=function(o$21){let $t1;
return($t1=O.symmetrize(o$21,true),$r=undefined,$t1);
};
O.symmetrize=function(o$22,half){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14;
let verts=new T(),faces=new T(),map$3=new T(),cuts$1=new T();
let keep$1=function(i$11){let $t1,$t2;
if(!(($t1=$G(map$3,i$11))!==undefined&&$t1!==false)){let p$11=$G(o$22.verts,i$11);
$P(verts,new T([undefined,((Math.abs(p$11.$[1])<1e-4)?0:p$11.$[1]),p$11.$[2],p$11.$[3]]));
$S_(map$3,i$11,$N(verts));
}
return($t2=$G(map$3,i$11),$r=undefined,$t2);
};
let cut$1=function(a$22,b$21){let $t1;
let key$10=ekey(a$22,b$21);
let p$12=$G(o$22.verts,a$22),q$3=$G(o$22.verts,b$21);
let t$5=(p$12.$[1]/((p$12.$[1]-q$3.$[1])));
if(!(($t1=$G(cuts$1,key$10))!==undefined&&$t1!==false)){$P(verts,new T([undefined,0,(p$12.$[2]+(((q$3.$[2]-p$12.$[2]))*t$5)),(p$12.$[3]+(((q$3.$[3]-p$12.$[3]))*t$5))]));
$S_(cuts$1,key$10,$N(verts));
}
return($r=[$G(cuts$1,key$10),t$5])[0];
};
{const $i67a=o$22.faces.$;if($i67a!==undefined)for(let $i67=1;;$i67++){let f$23=$i67a[$i67];if(f$23===undefined)break;let _$37=$i67;let nv$5=new T(),nuv$4=new T(),right=false;
for(let k$34=1,k$34$e=$N(f$23.v);k$34<=k$34$e;k$34++){let k2$3=($mod(k$34,$N(f$23.v))+1);
let a$23=$G(f$23.v,k$34),b$22=$G(f$23.v,k2$3);
let xa=$G(o$22.verts,a$23).$[1],xb=$G(o$22.verts,b$22).$[1];
if((xa>1e-4)){right=true;
}
if((xa>(-1e-4))){$P(nv$5,keep$1(a$23));
if((($t1=f$23.uv)!==undefined&&$t1!==false)){$P(nuv$4,new T([undefined,$G(f$23.uv,k$34).$[1],$G(f$23.uv,k$34).$[2]]));
}
}
if((((xa>1e-4)&&(xb<(-1e-4)))||((xa<(-1e-4))&&(xb>1e-4)))){let i$12=($t2=[...$X(cut$1(a$23,b$22))])[0],t$6=$t2[1];
$P(nv$5,i$12);
if((($t3=f$23.uv)!==undefined&&$t3!==false)){let u$2=$G(f$23.uv,k$34),w=$G(f$23.uv,k2$3);
$P(nuv$4,new T([undefined,(u$2.$[1]+(((w.$[1]-u$2.$[1]))*t$6)),(u$2.$[2]+(((w.$[2]-u$2.$[2]))*t$6))]));
}
}
}
if(((($t4=right)!==undefined&&$t4!==false)&&($N(nv$5)>=3))){$P(faces,$set(new T(),{v:nv$5,uv:(($t5=(($t6=f$23.uv)===undefined||$t6===false?$t6:nuv$4))===undefined||$t5===false?undefined:$t5)}));
}
}}
if(($N(faces)===0)){return false;
}
if((($t7=half)!==undefined&&$t7!==false)){$t8=verts;$t9=faces;o$22.verts=$t8;o$22.faces=$t9;
O.compact(o$22);
return true;
}
let twin=new T();
for(let i$13=1,i$13$e=$N(verts);i$13<=i$13$e;i$13++){let p$13=$G(verts,i$13);
if((p$13.$[1]===0)){$S_(twin,i$13,i$13);
}else{$P(verts,new T([undefined,(-p$13.$[1]),p$13.$[2],p$13.$[3]]));
$S_(twin,i$13,$N(verts));
}
}
for(let i$14=1,i$14$e=$N(faces);i$14<=i$14$e;i$14++){let f$24=$G(faces,i$14);
let nv$6=new T(),nuv$5=new T();
for(let k$35=$N(f$24.v),k$35$e=1;k$35>=k$35$e;k$35+=(-1)){$P(nv$6,$G(twin,$G(f$24.v,k$35)));
if((($t10=f$24.uv)!==undefined&&$t10!==false)){$P(nuv$5,new T([undefined,$G(f$24.uv,k$35).$[1],$G(f$24.uv,k$35).$[2]]));
}
}
$P(faces,$set(new T(),{v:nv$6,uv:(($t11=(($t12=f$24.uv)===undefined||$t12===false?$t12:nuv$5))===undefined||$t11===false?undefined:$t11)}));
}
$t13=verts;$t14=faces;o$22.verts=$t13;o$22.faces=$t14;
O.compact(o$22);
return true;
};
O.separate=function(o$23,sel$4){let $t1;
let part=$set(new T(),{verts:new T(),faces:new T()}),rest=new T();
{const $i68a=o$23.verts.$;if($i68a!==undefined)for(let $i68=1;;$i68++){let p$14=$i68a[$i68];if(p$14===undefined)break;let i$15=$i68;$S_(part.verts,i$15,new T([undefined,p$14.$[1],p$14.$[2],p$14.$[3]]));
}}
{const $i69a=o$23.faces.$;if($i69a!==undefined)for(let $i69=1;;$i69++){let f$25=$i69a[$i69];if(f$25===undefined)break;let fi$14=$i69;if((($t1=$G(sel$4,fi$14))!==undefined&&$t1!==false)){$P(part.faces,f$25);
}else{$P(rest,f$25);
}
}}
if((($N(part.faces)===0)||($N(rest)===0))){return undefined;
}
o$23.faces=rest;
O.compact(o$23);
O.compact(part);
return part;
};
return O;
},
pick: function(){let P=new T();
let sub=function(a,b){return($r=[(a.$[1]-b.$[1]),(a.$[2]-b.$[2]),(a.$[3]-b.$[3])])[0];
};
let rayTri=function(ox,oy,oz,dx,dy,dz,a$1,b$1,c,twoSided){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
let e1x=($t1=[...$X(sub(b$1,a$1))])[0],e1y=$t1[1],e1z=$t1[2];
let e2x=($t2=[...$X(sub(c,a$1))])[0],e2y=$t2[1],e2z=$t2[2];
let px=((dy*e2z)-(dz*e2y)),py=((dz*e2x)-(dx*e2z)),pz=((dx*e2y)-(dy*e2x));
let det=(((e1x*px)+(e1y*py))+(e1z*pz));
if((($t3=twoSided)!==undefined&&$t3!==false)){if(((det>(-1e-12))&&(det<1e-12))){return($t4=undefined,$r=undefined,$t4);
}
}else if((det<1e-12)){return($t5=undefined,$r=undefined,$t5);
}
let inv=(1/det);
let tx=(ox-a$1.$[1]),ty=(oy-a$1.$[2]),tz=(oz-a$1.$[3]);
let u=(((((tx*px)+(ty*py))+(tz*pz)))*inv);
if(((u<(-1e-6))||(u>(1+1e-6)))){return($t6=undefined,$r=undefined,$t6);
}
let qx=((ty*e1z)-(tz*e1y)),qy=((tz*e1x)-(tx*e1z)),qz=((tx*e1y)-(ty*e1x));
let v=(((((dx*qx)+(dy*qy))+(dz*qz)))*inv);
if(((v<(-1e-6))||((u+v)>(1+1e-6)))){return($t7=undefined,$r=undefined,$t7);
}
let t=(((((e2x*qx)+(e2y*qy))+(e2z*qz)))*inv);
if((t<=1e-6)){return($t8=undefined,$r=undefined,$t8);
}
return($r=[t,u,v])[0];
};
let lerpUV=function(f,i,j,k,b1,b2){let $t1,$t2;
if(!(($t1=f.uv)!==undefined&&$t1!==false)){return($t2=undefined,$r=undefined,$t2);
}
let a$2=$G(f.uv,i),b$2=$G(f.uv,j),c$1=$G(f.uv,k);
let w=((1-b1)-b2);
return($r=[(((a$2.$[1]*w)+(b$2.$[1]*b1))+(c$1.$[1]*b2)),(((a$2.$[2]*w)+(b$2.$[2]*b1))+(c$1.$[2]*b2))])[0];
};
P.raycast=function(model,ox$1,oy$1,oz$1,dx$1,dy$1,dz$1){let $t1,$t2,$t3,$t4;
let best,bt=$L.math.huge;
{const $i0a=model.objects.$;if($i0a!==undefined)for(let $i0=1;;$i0++){let o=$i0a[$i0];if(o===undefined)break;let oi=$i0;let vs=o.verts;
{const $i1a=((($t1=o.hidden)!==undefined&&$t1!==false)?new T():o.faces).$;if($i1a!==undefined)for(let $i1=1;;$i1++){let f$1=$i1a[$i1];if(f$1===undefined)break;let fi=$i1;let n=$N(f$1.v);
for(let k$1=2,k$1$e=(n-1);k$1<=k$1$e;k$1++){let t$1=($t2=[...$X(rayTri(ox$1,oy$1,oz$1,dx$1,dy$1,dz$1,$G(vs,f$1.v.$[1]),$G(vs,$G(f$1.v,k$1)),$G(vs,$G(f$1.v,(k$1+1))),o.doubleSided))])[0],b1$1=$t2[1],b2$1=$t2[2];
if(((($t3=t$1)!==undefined&&$t3!==false)&&(t$1<bt))){bt=t$1;
let u$1=($t4=[...$X(lerpUV(f$1,1,k$1,(k$1+1),b1$1,b2$1))])[0],v$1=$t4[1];
best=$set(new T(),{oi:oi,fi:fi,x:(ox$1+(dx$1*t$1)),y:(oy$1+(dy$1*t$1)),z:(oz$1+(dz$1*t$1)),u:u$1,v:v$1});
}
}
}}
}}
return best;
};
P.locate=function(model$1,x,y,z,eps){let $t1,$t2,$t3,$t4,$t5;
eps=(($t1=eps)===undefined||$t1===false?1e-3:$t1);
let best$1,bd=$L.math.huge;
{const $i2a=model$1.objects.$;if($i2a!==undefined)for(let $i2=1;;$i2++){let o$1=$i2a[$i2];if(o$1===undefined)break;let oi$1=$i2;let vs$1=o$1.verts;
{const $i3a=((($t2=o$1.hidden)!==undefined&&$t2!==false)?new T():o$1.faces).$;if($i3a!==undefined)for(let $i3=1;;$i3++){let f$2=$i3a[$i3];if(f$2===undefined)break;let fi$1=$i3;let n$1=$N(f$2.v);
for(let k$2=2,k$2$e=(n$1-1);k$2<=k$2$e;k$2++){let a$3=$G(vs$1,f$2.v.$[1]),b$3=$G(vs$1,$G(f$2.v,k$2)),c$2=$G(vs$1,$G(f$2.v,(k$2+1)));
let e1x$1=($t3=[...$X(sub(b$3,a$3))])[0],e1y$1=$t3[1],e1z$1=$t3[2];
let e2x$1=($t4=[...$X(sub(c$2,a$3))])[0],e2y$1=$t4[1],e2z$1=$t4[2];
let nx=((e1y$1*e2z$1)-(e1z$1*e2y$1)),ny=((e1z$1*e2x$1)-(e1x$1*e2z$1)),nz=((e1x$1*e2y$1)-(e1y$1*e2x$1));
let nl=Math.sqrt((((nx*nx)+(ny*ny))+(nz*nz)));
if((nl>1e-12)){let px$1=(x-a$3.$[1]),py$1=(y-a$3.$[2]),pz$1=(z-a$3.$[3]);
let dist=Math.abs((((((px$1*nx)+(py$1*ny))+(pz$1*nz)))/nl));
if(((dist<eps)&&(dist<bd))){let d00=(((e1x$1*e1x$1)+(e1y$1*e1y$1))+(e1z$1*e1z$1));
let d01=(((e1x$1*e2x$1)+(e1y$1*e2y$1))+(e1z$1*e2z$1));
let d11=(((e2x$1*e2x$1)+(e2y$1*e2y$1))+(e2z$1*e2z$1));
let d20=(((px$1*e1x$1)+(py$1*e1y$1))+(pz$1*e1z$1));
let d21=(((px$1*e2x$1)+(py$1*e2y$1))+(pz$1*e2z$1));
let den=((d00*d11)-(d01*d01));
if((Math.abs(den)>1e-18)){let b1$2=((((d11*d20)-(d01*d21)))/den);
let b2$2=((((d00*d21)-(d01*d20)))/den);
if((((b1$2>=(-1e-4))&&(b2$2>=(-1e-4)))&&((b1$2+b2$2)<=(1+1e-4)))){bd=dist;
let u$2=($t5=[...$X(lerpUV(f$2,1,k$2,(k$2+1),b1$2,b2$2))])[0],v$2=$t5[1];
best$1=$set(new T(),{oi:oi$1,fi:fi$1,u:u$2,v:v$2});
}
}
}
}
}
}}
}}
return best$1;
};
return P;
},
refs: function(){let F=new T();
let render;
let floor=$L.math.floor,ceil=$L.math.ceil,min=$L.math.min,max=$L.math.max,abs=$L.math.abs;
let cache=new T();
F.init=function(r){render=r;
};
F.image=function(path){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12;
let c=$G(cache,path);
if((c!==undefined)){return($t1=(($t2=c)===undefined||$t2===false?undefined:$t2),$r=undefined,$t1);
}
$S_(cache,path,false);
if(!(($t3=$L.app.fs.isFile(path))!==undefined&&$t3!==false)){return($t4=undefined,$r=undefined,$t4);
}
let ok=($t5=[...$X($L.pcall(function(){let $t1;
return($t1=$L.Image($set(new T(),{fromFile:path})),$r=undefined,$t1);
}))])[0],img=$t5[1];
if((!(($t6=ok)!==undefined&&$t6!==false)||!(($t7=img)!==undefined&&$t7!==false))){return($t8=undefined,$r=undefined,$t8);
}
if((img.colorMode!==$L.ColorMode.RGB)){let ok2=($t9=[...$X($L.pcall(function(){let $t1;
let spr=$L.Sprite($set(new T(),{fromFile:path}));
let o=$L.Image(spr.width,spr.height,$L.ColorMode.RGB);
o.drawSprite(spr,1);
spr.close();
return($t1=o,$r=undefined,$t1);
}))])[0],rgb=$t9[1];
if(!(($t10=ok2)!==undefined&&$t10!==false)){return($t11=undefined,$r=undefined,$t11);
}
img=rgb;
}
let top=max(img.width,img.height);
if((top>512)){img.resize(max(1,Math.floor((img.width*512)/top)),...$X(max(1,Math.floor((img.height*512)/top))));
}
let px=new T();
for(let y=0,y$e=(img.height-1);y<=y$e;y++){let row=$S.sub(img.bytes, ((y*img.rowStride)+1),((y*img.rowStride)+(img.width*4)));
for(let x=0,x$e=(img.width-1);x<=x$e;x++){$P(px,$S.sub(row, ((x*4)+1),((x*4)+4)));
}
}
$S_(cache,path,$set(new T(),{w:img.width,h:img.height,px:px}));
return($t12=$G(cache,path),$r=undefined,$t12);
};
F.forget=function(path$1){$S_(cache,path$1,undefined);
};
let AXES=$set(new T(),{front:new T([undefined,new T([undefined,1,0,0]),new T([undefined,0,1,0])]),side:new T([undefined,new T([undefined,0,0,(-1)]),new T([undefined,0,1,0])]),top:new T([undefined,new T([undefined,1,0,0]),new T([undefined,0,0,(-1)])])});
F.draw=function(bg,refs,cam,W,H){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22,$t23,$t24,$t25,$t26,$t27,$t28,$t29,$t30,$t31;
let S$0=render.setup(cam,W,H);
let clear="\x00\x00\x00\x00";
{const $i0a=(($t1=refs)===undefined||$t1===false?new T():$t1).$;if($i0a!==undefined)for(let $i0=1;;$i0++){let r$1=$i0a[$i0];if(r$1===undefined)break;let _=$i0;let pic=(!(($t2=r$1.hidden)!==undefined&&$t2!==false)&&F.image(r$1.path));
if((($t3=pic)!==undefined&&$t3!==false)){let R=$G(AXES,r$1.view).$[1],U=$G(AXES,r$1.view).$[2];
let hh=(r$1.size/2);
let hw=((hh*pic.w)/pic.h);
let cx=($t4=[...$X(render.toCam(S$0,r$1.x,r$1.y,r$1.z))])[0],cy=$t4[1],cz=$t4[2];
let dir=function(a){return($r=[((a.$[1]*S$0.rx)+(a.$[3]*S$0.rz)),(((a.$[1]*S$0.ux)+(a.$[2]*S$0.uy))+(a.$[3]*S$0.uz)),(((a.$[1]*S$0.fx)+(a.$[2]*S$0.fy))+(a.$[3]*S$0.fz))])[0];
};
let ax=($t5=[...$X(dir(R))])[0],ay=$t5[1],az=$t5[2];
let bx=($t6=[...$X(dir(U))])[0],by=$t6[1],bz=$t6[2];
let nx=((ay*bz)-(az*by)),ny=((az*bx)-(ax*bz)),nz=((ax*by)-(ay*bx));
let x0=W,y0=H,x1=0,y1=0;
{const $i1a=new T([undefined,new T([undefined,(-1),(-1)]),new T([undefined,1,(-1)]),new T([undefined,1,1]),new T([undefined,(-1),1])]).$;if($i1a!==undefined)for(let $i1=1;;$i1++){let c$1=$i1a[$i1];if(c$1===undefined)break;let _$1=$i1;let x$1=((cx+((ax*hw)*c$1.$[1]))+((bx*hh)*c$1.$[2])),y$1=((cy+((ay*hw)*c$1.$[1]))+((by*hh)*c$1.$[2])),z=((cz+((az*hw)*c$1.$[1]))+((bz*hh)*c$1.$[2]));
if(((z<render.NEAR)&&!(($t7=S$0.ortho)!==undefined&&$t7!==false))){$t8=0;$t9=0;$t10=W;$t11=H;x0=$t8;y0=$t9;x1=$t10;y1=$t11;
}else{let sx=($t12=[...$X(render.project(S$0,x$1,y$1,z))])[0],sy=$t12[1];
$t13=min(x0,sx);$t14=min(y0,sy);$t15=max(x1,sx);$t16=max(y1,sy);x0=$t13;y0=$t14;x1=$t15;y1=$t16;
}
}}
$t17=max(0,...$X(floor(x0)));$t18=max(0,...$X(floor(y0)));$t19=min(W,...$X(ceil(x1)));$t20=min(H,...$X(ceil(y1)));x0=$t17;y0=$t18;x1=$t19;y1=$t20;
if((((x1>x0)&&(y1>y0))&&(abs((($t21=(($t22=S$0.ortho)===undefined||$t22===false?$t22:nz))===undefined||$t21===false?(((nx*cx)+(ny*cy))+(nz*cz)):$t21))>1e-6))){let out=new T(),n=0;
let k=((($t23=S$0.ortho)!==undefined&&$t23!==false)?(1/S$0.oscale):(1/S$0.focal));
let px$1=pic.px,pw=pic.w,ph=pic.h;
for(let y$2=y0,y$2$e=(y1-1);y$2<=y$2$e;y$2++){let dy=(((((H/2)-y$2)-0.5))*k);
for(let x$2=x0,x$2$e=(x1-1);x$2<=x$2$e;x$2++){let dx=((((x$2+0.5)-(W/2)))*k);
let qx,qy,qz;
if((($t24=S$0.ortho)!==undefined&&$t24!==false)){$t25=(dx-cx);$t26=(dy-cy);qx=$t25;qy=$t26;
qz=((-(((nx*qx)+(ny*qy))))/nz);
}else{let d=(((nx*dx)+(ny*dy))+nz);
let t=(((((nx*cx)+(ny*cy))+(nz*cz)))/d);
if(((t<render.NEAR)||(t!==t))){qx=undefined;
}else{$t27=((dx*t)-cx);$t28=((dy*t)-cy);$t29=(t-cz);qx=$t27;qy=$t28;qz=$t29;
}
}
n=(n+1);
$S_(out,n,clear);
if((($t30=qx)!==undefined&&$t30!==false)){let u=((Math.floor((((((((((qx*ax)+(qy*ay))+(qz*az)))/hw)+1))/2)*pw)/1)|0)>>>0);
let v=((Math.floor(((((1-(((((qx*bx)+(qy*by))+(qz*bz)))/hh)))/2)*ph)/1)|0)>>>0);
if(((((u>=0)&&(v>=0))&&(u<pw))&&(v<ph))){$S_(out,n,$G(px$1,(((v*pw)+u)+1)));
}
}
}
}
let img$1=$L.Image((x1-x0),(y1-y0),$L.ColorMode.RGB);
img$1.bytes=$L.table.concat(out);
bg.drawImage(img$1,$L.Point(x0,y0),(($t31=r$1.alpha)===undefined||$t31===false?255:$t31));
}
}
}}
};
F.key=function(refs$1){let $t1,$t2,$t3;
let t$1=new T();
{const $i2a=(($t1=refs$1)===undefined||$t1===false?new T():$t1).$;if($i2a!==undefined)for(let $i2=1;;$i2++){let r$2=$i2a[$i2];if(r$2===undefined)break;let _$2=$i2;$P(t$1,$L.table.concat(new T([undefined,r$2.path,r$2.view,r$2.x,r$2.y,r$2.z,r$2.size,(($t2=r$2.alpha)===undefined||$t2===false?255:$t2),$L.tostring(r$2.hidden)])," "));
}}
return($t3=$L.table.concat(t$1,"|"),$r=undefined,$t3);
};
return F;
},
render: function(){let U;
let R=new T();
let floor=$L.math.floor,ceil=$L.math.ceil,min=$L.math.min,max=$L.math.max,sqrt=$L.math.sqrt,abs=$L.math.abs;
R.BG=new T([undefined,95,75,94]);
R.FLOOR_A=new T([undefined,190,190,196]);
R.FLOOR_B=new T([undefined,128,128,136]);
R.FLOOR_SIZE=2;
R.FLOOR_CELL=0.5;
R.NEAR=0.05;
R.FACE_MUL=100000;
R.init=function(unwrapModule){U=unwrapModule;
};
R.newCamera=function(){return $set(new T(),{tx:0,ty:0.5,tz:0,yaw:$L.math.rad(35),pitch:$L.math.rad(28),dist:3.2,fov:$L.math.rad(50),ortho:false});
};
R.setup=function(cam,W,H){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
let cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);
let cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw);
let ex=(cam.tx+((cam.dist*cp)*sy));
let ey=(cam.ty+(cam.dist*sp));
let ez=(cam.tz+((cam.dist*cp)*cy));
let fx=(cam.tx-ex),fy=(cam.ty-ey),fz=(cam.tz-ez);
let fl=sqrt((((fx*fx)+(fy*fy))+(fz*fz)));
$t1=(fx/fl);$t2=(fy/fl);$t3=(fz/fl);fx=$t1;fy=$t2;fz=$t3;
let rx=(-fz),rz=fx;
let rl=sqrt(((rx*rx)+(rz*rz)));
if((rl<1e-9)){$t4=1;$t5=0;$t6=1;rx=$t4;rz=$t5;rl=$t6;
}
$t7=(rx/rl);$t8=(rz/rl);rx=$t7;rz=$t8;
let ux=((-rz)*fy),uy=((rz*fx)-(rx*fz)),uz=(rx*fy);
let t=Math.tan((cam.fov/2));
return $set(new T(),{W:W,H:H,ex:ex,ey:ey,ez:ez,fx:fx,fy:fy,fz:fz,rx:rx,ry:0,rz:rz,ux:ux,uy:uy,uz:uz,focal:(((H/2))/t),oscale:(((H/2))/((cam.dist*t))),ortho:cam.ortho});
};
R.toCam=function(S$0,x,y,z){let dx=(x-S$0.ex),dy=(y-S$0.ey),dz=(z-S$0.ez);
return($r=[((dx*S$0.rx)+(dz*S$0.rz)),(((dx*S$0.ux)+(dy*S$0.uy))+(dz*S$0.uz)),(((dx*S$0.fx)+(dy*S$0.fy))+(dz*S$0.fz))])[0];
};
R.project=function(S$1,cx,cy$1,cz){let $t1;
if((($t1=S$1.ortho)!==undefined&&$t1!==false)){return($r=[((S$1.W/2)+(cx*S$1.oscale)),((S$1.H/2)-(cy$1*S$1.oscale))])[0];
}
return($r=[((S$1.W/2)+((cx*S$1.focal)/cz)),((S$1.H/2)-((cy$1*S$1.focal)/cz))])[0];
};
R.worldPerPixel=function(S$2,cz$1){let $t1;
if((($t1=S$2.ortho)!==undefined&&$t1!==false)){return (1/S$2.oscale);
}
return (max(cz$1,R.NEAR)/S$2.focal);
};
R.ray=function(S$3,sx,sy$1){let $t1;
let px=((sx-(S$3.W/2)));
let py=(((S$3.H/2)-sy$1));
if((($t1=S$3.ortho)!==undefined&&$t1!==false)){let k=(1/S$3.oscale);
let ox=((S$3.ex+((S$3.rx*px)*k))+((S$3.ux*py)*k));
let oy=((S$3.ey+((S$3.ry*px)*k))+((S$3.uy*py)*k));
let oz=((S$3.ez+((S$3.rz*px)*k))+((S$3.uz*py)*k));
return($r=[ox,oy,oz,S$3.fx,S$3.fy,S$3.fz])[0];
}
let dx$1=(S$3.fx+((((S$3.rx*px)+(S$3.ux*py)))/S$3.focal));
let dy$1=(S$3.fy+((((S$3.ry*px)+(S$3.uy*py)))/S$3.focal));
let dz$1=(S$3.fz+((((S$3.rz*px)+(S$3.uz*py)))/S$3.focal));
let l=sqrt((((dx$1*dx$1)+(dy$1*dy$1))+(dz$1*dz$1)));
return($r=[S$3.ex,S$3.ey,S$3.ez,(dx$1/l),(dy$1/l),(dz$1/l)])[0];
};
let unpack16=("<"+$str($S.rep(("I4"), 16)));
R.decodeImage=function(img,prev){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22,$t23,$t24,$t25,$t26,$t27,$t28,$t29,$t30,$t31,$t32,$t33;
let w=img.width,h=img.height;
let b=img.bytes;
let same=(($t1=(($t2=prev)===undefined||$t2===false?$t2:(prev.w===w)))===undefined||$t1===false?$t1:(prev.h===h));
if(((($t3=same)!==undefined&&$t3!==false)&&(prev.bytes===b))){return prev;
}
let P=(($t4=(($t5=same)===undefined||$t5===false?$t5:prev.P))===undefined||$t4===false?new T():$t4);
let changed=(($t6=(($t7=same)===undefined||$t7===false?$t7:((($t8=prev.changed)===undefined||$t8===false?new T():$t8))))===undefined||$t6===false?undefined:$t6);
let unpack=$L.string.unpack;
let stride=(w*4);
for(let y$1=0,y$1$e=(h-1);y$1<=y$1$e;y$1++){let from=((y$1*stride)+1);
if((!(($t9=same)!==undefined&&$t9!==false)||($S.sub(b, from,((from+stride)-1))!==$S.sub(prev.bytes, from,((from+stride)-1))))){let i=((y$1*w)+1),last=((y$1*w)+w);
let j=from;
if((($t10=changed)!==undefined&&$t10!==false)){for(let k$1=i,k$1$e=last;k$1<=k$1$e;k$1++){let p=unpack("<I4",b,j);
if(($G(P,k$1)!==p)){$t11=p;$t12=true;$S_(P,k$1,$t11);$S_(changed,k$1,$t12);
}
j=(j+4);
}
i=(last+1);
}
while(((i+15)<=last)){$t14=($t13=[...$X(unpack(unpack16,b,j))])[0];$t15=$t13[1];$t16=$t13[2];$t17=$t13[3];$t18=$t13[4];$t19=$t13[5];$t20=$t13[6];$t21=$t13[7];$t22=$t13[8];$t23=$t13[9];$t24=$t13[10];$t25=$t13[11];$t26=$t13[12];$t27=$t13[13];$t28=$t13[14];$t29=$t13[15];$S_(P,i,$t14);$S_(P,(i+1),$t15);$S_(P,(i+2),$t16);$S_(P,(i+3),$t17);$S_(P,(i+4),$t18);$S_(P,(i+5),$t19);$S_(P,(i+6),$t20);$S_(P,(i+7),$t21);$S_(P,(i+8),$t22);$S_(P,(i+9),$t23);$S_(P,(i+10),$t24);$S_(P,(i+11),$t25);$S_(P,(i+12),$t26);$S_(P,(i+13),$t27);$S_(P,(i+14),$t28);$S_(P,(i+15),$t29);
$t30=(i+16);$t31=(j+64);i=$t30;j=$t31;
}
while((i<=last)){$S_(P,i,unpack("<I4",b,j));
$t32=(i+1);$t33=(j+4);i=$t32;j=$t33;
}
}
}
return $set(new T(),{w:w,h:h,P:P,bytes:b,changed:changed});
};
let rgbString=function(r,g,b$1){return $L.string.char(r,g,b$1,255);
};
let shadeCache=new T(),shadeCount=0;
let shadeTable=function(shade){let $t1,$t2,$t3;
let t$1=$G(shadeCache,shade);
if((($t1=t$1)!==undefined&&$t1!==false)){return t$1;
}
if((shadeCount>64)){$t2=new T();$t3=0;shadeCache=$t2;shadeCount=$t3;
}
t$1=$L.setmetatable(new T(),$set(new T(),{__index:function(self,p$1){let s=rgbString(floor(((((p$1&255)>>>0))*shade)),floor(((((((p$1>>>8))&255)>>>0))*shade)),...$X(floor(((((((p$1>>>16))&255)>>>0))*shade))));
$S_(self,p$1,s);
return s;
}}));
$S_(shadeCache,shade,t$1);
shadeCount=(shadeCount+1);
return t$1;
};
let rasterTri=function(ctx,a,b$2,c,fidv,shade$1){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22,$t23,$t24,$t25,$t26,$t27;
let x0=a.$[1],y0=a.$[2],x1=b$2.$[1],y1=b$2.$[2],x2=c.$[1],y2=c.$[2];
let area=((((x1-x0))*((y2-y0)))-(((x2-x0))*((y1-y0))));
if(((area>(-1e-9))&&(area<1e-9))){return;
}
let bx=ctx.x,by=ctx.y,bw=ctx.w;
let minx=max(bx,...$X(floor(...$X(min(x0,x1,x2)))));
let maxx=min(((bx+bw)-1),...$X(ceil(...$X(max(x0,x1,x2)))));
let miny=max(by,...$X(floor(...$X(min(y0,y1,y2)))));
let maxy=min(((by+ctx.h)-1),...$X(ceil(...$X(max(y0,y1,y2)))));
if(((minx>maxx)||(miny>maxy))){return;
}
let inv=(1/area);
let dl0=(((y1-y2))*inv),dl1=(((y2-y0))*inv);
let dl2=((-dl0)-dl1);
let k0=a.$[3],k1=b$2.$[3],k2=c.$[3];
let q0=a.$[4],q1=b$2.$[4],q2=c.$[4];
let uq0=(a.$[5]*q0),uq1=(b$2.$[5]*q1),uq2=(c.$[5]*q2);
let vq0=(a.$[6]*q0),vq1=(b$2.$[6]*q1),vq2=(c.$[6]*q2);
let dk=(((dl0*k0)+(dl1*k1))+(dl2*k2));
let dq=(((dl0*q0)+(dl1*q1))+(dl2*q2));
let du=(((dl0*uq0)+(dl1*uq1))+(dl2*uq2));
let dv=(((dl0*vq0)+(dl1*vq1))+(dl2*vq2));
let zb=ctx.zb,col=ctx.col,fid=ctx.fid,texel=ctx.texel;
let eps=(-1e-7);
let tex=ctx.tex;
let tw=tex.w,th=tex.h,P$1=tex.P;
let colors=shadeTable(shade$1);
let gray=rgbString(floor((166*shade$1)),floor((166*shade$1)),...$X(floor((174*shade$1))));
let cutout=ctx.cutout;
let cx$1=(minx+0.5);
for(let py$1=miny,py$1$e=maxy;py$1<=py$1$e;py$1++){let cy$2=(py$1+0.5);
let l0=((((((x1-cx$1))*((y2-cy$2)))-(((x2-cx$1))*((y1-cy$2)))))*inv);
let l1=((((((x2-cx$1))*((y0-cy$2)))-(((x0-cx$1))*((y2-cy$2)))))*inv);
let l2=((1-l0)-l1);
let from$1=0,to=(maxx-minx);
if((dl0>0)){from$1=max(from$1,...$X(ceil((((eps-l0))/dl0))));
}else if((dl0<0)){to=min(to,...$X(floor((((eps-l0))/dl0))));
}else if((l0<eps)){to=(-1);
}
if((dl1>0)){from$1=max(from$1,...$X(ceil((((eps-l1))/dl1))));
}else if((dl1<0)){to=min(to,...$X(floor((((eps-l1))/dl1))));
}else if((l1<eps)){to=(-1);
}
if((dl2>0)){from$1=max(from$1,...$X(ceil((((eps-l2))/dl2))));
}else if((dl2<0)){to=min(to,...$X(floor((((eps-l2))/dl2))));
}else if((l2<eps)){to=(-1);
}
if((from$1<=to)){$t1=(l0+(dl0*from$1));$t2=(l1+(dl1*from$1));$t3=(l2+(dl2*from$1));l0=$t1;l1=$t2;l2=$t3;
let k$2=(((l0*k0)+(l1*k1))+(l2*k2));
let q=(((l0*q0)+(l1*q1))+(l2*q2));
let uq=(((l0*uq0)+(l1*uq1))+(l2*uq2));
let vq=(((l0*vq0)+(l1*vq1))+(l2*vq2));
let row=((((((py$1-by))*bw)+1)+minx)-bx);
let n=(to-from$1);
let qe=(q+(dq*n));
if((n>(4*(((abs(((((uq+(du*n)))/qe)-(uq/q)))+abs(((((vq+(dv*n)))/qe)-(vq/q))))+1))))){let i$1=(row+from$1),last$1=(row+to);
while((i$1<=last$1)){let tx=((Math.floor((uq/q)/1)|0)>>>0),ty=((Math.floor((vq/q)/1)|0)>>>0);
let run=((last$1-i$1)+1);
let a$1=(du-(tx*dq));
if((a$1<0)){a$1=((((tx*q)-uq))/a$1);
if((a$1<run)){run=a$1;
}
}
a$1=(du-(((tx+1))*dq));
if((a$1>0)){a$1=((((((tx+1))*q)-uq))/a$1);
if((a$1<run)){run=a$1;
}
}
a$1=(dv-(ty*dq));
if((a$1<0)){a$1=((((ty*q)-vq))/a$1);
if((a$1<run)){run=a$1;
}
}
a$1=(dv-(((ty+1))*dq));
if((a$1>0)){a$1=((((((ty+1))*q)-vq))/a$1);
if((a$1<run)){run=a$1;
}
}
run=((run<1)?1:ceil(run));
if((tx<0)){tx=0;
}else if((tx>=tw)){tx=(tw-1);
}
if((ty<0)){ty=0;
}else if((ty>=th)){ty=(th-1);
}
let ti=((ty*tw)+tx);
let p$2=$G(P$1,(ti+1));
let c$1=(($t4=((p$2>=0x80000000)&&$G(colors,p$2)))===undefined||$t4===false?(!(($t5=cutout)!==undefined&&$t5!==false)&&gray):$t4);
if((($t6=c$1)!==undefined&&$t6!==false)){let z$1=k$2;
for(let j$1=i$1,j$1$e=((i$1+run)-1);j$1<=j$1$e;j$1++){if((z$1>$G(zb,j$1))){$t7=z$1;$t8=c$1;$t9=fidv;$t10=ti;$S_(zb,j$1,$t7);$S_(col,j$1,$t8);$S_(fid,j$1,$t9);$S_(texel,j$1,$t10);
}
z$1=(z$1+dk);
}
}
i$1=(i$1+run);
$t11=(k$2+(dk*run));$t12=(q+(dq*run));$t13=(uq+(du*run));$t14=(vq+(dv*run));k$2=$t11;q=$t12;uq=$t13;vq=$t14;
}
}else{for(let i$2=(row+from$1),i$2$e=(row+to);i$2<=i$2$e;i$2++){if((k$2>$G(zb,i$2))){let tx$1=((Math.floor((uq/q)/1)|0)>>>0),ty$1=((Math.floor((vq/q)/1)|0)>>>0);
if((tx$1<0)){tx$1=0;
}else if((tx$1>=tw)){tx$1=(tw-1);
}
if((ty$1<0)){ty$1=0;
}else if((ty$1>=th)){ty$1=(th-1);
}
let ti$1=((ty$1*tw)+tx$1);
let p$3=$G(P$1,(ti$1+1));
if((p$3>=0x80000000)){$t15=k$2;$t16=$G(colors,p$3);$t17=fidv;$t18=ti$1;$S_(zb,i$2,$t15);$S_(col,i$2,$t16);$S_(fid,i$2,$t17);$S_(texel,i$2,$t18);
}else if(!(($t19=cutout)!==undefined&&$t19!==false)){$t20=k$2;$t21=gray;$t22=fidv;$t23=ti$1;$S_(zb,i$2,$t20);$S_(col,i$2,$t21);$S_(fid,i$2,$t22);$S_(texel,i$2,$t23);
}
}
$t24=(k$2+dk);$t25=(q+dq);$t26=(uq+du);$t27=(vq+dv);k$2=$t24;q=$t25;uq=$t26;vq=$t27;
}
}
}
}
};
let clipNear=function(pts){let $t1;
let near=R.NEAR;
let clipped=new T();
let n$1=$N(pts);
for(let i$3=1,i$3$e=n$1;i$3<=i$3$e;i$3++){let p$4=$G(pts,i$3),q$1=$G(pts,($mod(i$3,n$1)+1));
let pin=(p$4.$[3]>=near),qin=(q$1.$[3]>=near);
if((($t1=pin)!==undefined&&$t1!==false)){$P(clipped,p$4);
}
if((pin!==qin)){let t$2=(((near-p$4.$[3]))/((q$1.$[3]-p$4.$[3])));
$P(clipped,new T([undefined,(p$4.$[1]+(((q$1.$[1]-p$4.$[1]))*t$2)),(p$4.$[2]+(((q$1.$[2]-p$4.$[2]))*t$2)),near,(p$4.$[4]+(((q$1.$[4]-p$4.$[4]))*t$2)),(p$4.$[5]+(((q$1.$[5]-p$4.$[5]))*t$2))]));
}
}
return clipped;
};
let drawPoly=function(ctx$1,S$4,pts$1,fidv$1,shade$2){let $t1,$t2;
let clipped$1=clipNear(pts$1);
if(($N(clipped$1)<3)){return;
}
let sv=new T();
{const $i0a=clipped$1.$;if($i0a!==undefined)for(let $i0=1;;$i0++){let p$5=$i0a[$i0];if(p$5===undefined)break;let i$4=$i0;let sx$1=($t1=[...$X(R.project(S$4,p$5.$[1],p$5.$[2],p$5.$[3]))])[0],sy$2=$t1[1];
if((($t2=S$4.ortho)!==undefined&&$t2!==false)){$S_(sv,i$4,new T([undefined,sx$1,sy$2,(-p$5.$[3]),1,p$5.$[4],p$5.$[5]]));
}else{let iz=(1/p$5.$[3]);
$S_(sv,i$4,new T([undefined,sx$1,sy$2,iz,iz,p$5.$[4],p$5.$[5]]));
}
}}
for(let i$5=2,i$5$e=($N(sv)-1);i$5<=i$5$e;i$5++){rasterTri(ctx$1,sv.$[1],$G(sv,i$5),$G(sv,(i$5+1)),fidv$1,shade$2);
}
};
R.background=function(cam$1,W$1,H$1){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22;
let S$5=R.setup(cam$1,W$1,H$1);
let bg=$S.rep(rgbString(R.BG.$[1],R.BG.$[2],R.BG.$[3]), W$1);
let runs=$tab(new T([undefined,$S.rep(rgbString(R.FLOOR_B.$[1],R.FLOOR_B.$[2],R.FLOOR_B.$[3]), W$1)]),[[0,$S.rep(rgbString(R.FLOOR_A.$[1],R.FLOOR_A.$[2],R.FLOOR_A.$[3]), W$1)]]);
let s$1=R.FLOOR_SIZE,cell=R.FLOOR_CELL;
let out=new T(),n$2=0;
let range=function(a$2,d){if(((d>(-1e-12))&&(d<1e-12))){if(((a$2<(-s$1))||(a$2>s$1))){return($r=[1,0])[0];
}
return($r=[(-$L.math.huge),$L.math.huge])[0];
}
let p$6=((((-s$1)-a$2))/d),q$2=(((s$1-a$2))/d);
return($r=[min(p$6,q$2),...$X(max(p$6,q$2))])[0];
};
let nextLine=function(from$2,x0$1,d$1){if((x0$1===(-$L.math.huge))){return($r=[$L.math.huge,0])[0];
}
let step=(cell/Math.abs(d$1));
return($r=[(x0$1+(((floor((((from$2-x0$1))/step))+1))*step)),step])[0];
};
for(let y$2=0,y$2$e=(H$1-1);y$2<=y$2$e;y$2++){let py$2=(((H$1/2)-y$2)-0.5);
let k$3=((($t1=S$5.ortho)!==undefined&&$t1!==false)?(1/S$5.oscale):(1/S$5.focal));
let t$3,ax,az,dx$2,dz$2;
if((($t2=S$5.ortho)!==undefined&&$t2!==false)){t$3=((S$5.fy!==0)?((-((S$5.ey+((S$5.uy*py$2)*k$3))))/S$5.fy):(-1));
$t3=((S$5.ex+((S$5.ux*py$2)*k$3))+(S$5.fx*t$3));$t4=((S$5.ez+((S$5.uz*py$2)*k$3))+(S$5.fz*t$3));ax=$t3;az=$t4;
$t5=(S$5.rx*k$3);$t6=(S$5.rz*k$3);dx$2=$t5;dz$2=$t6;
}else{let down=(S$5.fy+((S$5.uy*py$2)*k$3));
t$3=((down!==0)?((-S$5.ey)/down):(-1));
$t7=(S$5.ex+(((S$5.fx+((S$5.ux*py$2)*k$3)))*t$3));$t8=(S$5.ez+(((S$5.fz+((S$5.uz*py$2)*k$3)))*t$3));ax=$t7;az=$t8;
$t9=((S$5.rx*k$3)*t$3);$t10=((S$5.rz*k$3)*t$3);dx$2=$t9;dz$2=$t10;
}
let from$3=1,to$1=0;
let xa,xb,za,zb$1;
if((t$3>=R.NEAR)){$t11=(ax+(((0.5-(W$1/2)))*dx$2));$t12=(az+(((0.5-(W$1/2)))*dz$2));ax=$t11;az=$t12;
$t14=($t13=[...$X(range(ax,dx$2))])[0];$t15=$t13[1];xa=$t14;xb=$t15;
$t17=($t16=[...$X(range(az,dz$2))])[0];$t18=$t16[1];za=$t17;zb$1=$t18;
$t19=max(0,xa,za);$t20=min(W$1,xb,zb$1);from$3=$t19;to$1=$t20;
}
if((from$3<to$1)){let i$6=min(W$1,...$X(ceil(from$3)));
if((i$6>0)){n$2=(n$2+1);
$S_(out,n$2,$S.sub(bg, 1,(i$6*4)));
}
let nx=($t21=[...$X(nextLine(from$3,xa,dx$2))])[0],sx$2=$t21[1];
let nz=($t22=[...$X(nextLine(from$3,za,dz$2))])[0],sz=$t22[1];
let mid=(((from$3+min(nx,nz,to$1)))/2);
let c$2=$mod(((floor((((ax+(dx$2*mid)))/cell))+floor((((az+(dz$2*mid)))/cell)))),2);
while(true){let x$1=min(nx,nz,to$1);
let j$2=min(W$1,...$X(ceil(x$1)));
if((j$2>i$6)){n$2=(n$2+1);
$S_(out,n$2,$S.sub($G(runs,c$2), 1,(((j$2-i$6))*4)));
i$6=j$2;
}
if((x$1>=to$1)){break;
}
if((nx<=nz)){nx=(nx+sx$2);
}else{nz=(nz+sz);
}
c$2=(1-c$2);
}
if((i$6<W$1)){n$2=(n$2+1);
$S_(out,n$2,$S.sub(bg, 1,(((W$1-i$6))*4)));
}
}else{n$2=(n$2+1);
$S_(out,n$2,bg);
}
}
let img$1=$L.Image(W$1,H$1,$L.ColorMode.RGB);
img$1.bytes=$L.table.concat(out);
return img$1;
};
let CLEAR="\x00\x00\x00\x00";
let blankZ=new T(),blankC=new T(),blankN=0;
let live=new T([undefined,new T(),new T(),new T(),new T()]);
let buffers=function(N){let $t1,$t2;
for(let i$7=(blankN+1),i$7$e=N;i$7<=i$7$e;i$7++){$t1=(-$L.math.huge);$t2=CLEAR;$S_(blankZ,i$7,$t1);$S_(blankC,i$7,$t2);
}
blankN=max(blankN,N);
$L.table.move(blankZ,1,N,1,live.$[1]);
$L.table.move(blankC,1,N,1,live.$[2]);
return($r=[live.$[1],live.$[2],live.$[3],live.$[4]])[0];
};
R.at=function(res,px$1,py$3){let x$2=(px$1-res.x),y$3=(py$3-res.y);
if(((((x$2<0)||(y$3<0))||(x$2>=res.w))||(y$3>=res.h))){return($r=[0,(-1)])[0];
}
let i$8=(((y$3*res.w)+x$2)+1);
if(($G(res.zb,i$8)===(-$L.math.huge))){return($r=[0,(-1)])[0];
}
return($r=[$G(res.fid,i$8),$G(res.texel,i$8)])[0];
};
R.render=function(model,cam$2,W$2,H$2,tex$1,opts){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22,$t23,$t24,$t25,$t26,$t27;
opts=(($t1=opts)===undefined||$t1===false?new T():$t1);
let S$6=R.setup(cam$2,W$2,H$2);
let proj=new T(),camvs=new T();
let x0$2=W$2,y0$1=H$2,x1$1=0,y1$1=0;
{const $i1a=model.objects.$;if($i1a!==undefined)for(let $i1=1;;$i1++){let obj=$i1a[$i1];if(obj===undefined)break;let oi=$i1;let camv=new T(),scr=new T();
{const $i2a=((($t2=obj.hidden)!==undefined&&$t2!==false)?new T():obj.verts).$;if($i2a!==undefined)for(let $i2=1;;$i2++){let p$7=$i2a[$i2];if(p$7===undefined)break;let vi=$i2;let x$3=($t3=[...$X(R.toCam(S$6,p$7.$[1],p$7.$[2],p$7.$[3]))])[0],y$4=$t3[1],z$2=$t3[2];
$S_(camv,vi,new T([undefined,x$3,y$4,z$2]));
if((z$2>=R.NEAR)){let sx$3=($t4=[...$X(R.project(S$6,x$3,y$4,z$2))])[0],sy$3=$t4[1];
$S_(scr,vi,new T([undefined,sx$3,sy$3,z$2]));
if((sx$3<x0$2)){x0$2=sx$3;
}
if((sx$3>x1$1)){x1$1=sx$3;
}
if((sy$3<y0$1)){y0$1=sy$3;
}
if((sy$3>y1$1)){y1$1=sy$3;
}
}else{$t5=0;$t6=0;$t7=W$2;$t8=H$2;x0$2=$t5;y0$1=$t6;x1$1=$t7;y1$1=$t8;
}
}}
$S_(camvs,oi,camv);
$S_(proj,oi,$set(new T(),{scr:scr,front:new T()}));
}}
$t9=max(0,(floor(x0$2)-1));$t10=max(0,(floor(y0$1)-1));x0$2=$t9;y0$1=$t10;
let bw$1=max(0,(min(W$2,(ceil(x1$1)+1))-x0$2)),bh=max(0,(min(H$2,(ceil(y1$1)+1))-y0$1));
if(((bw$1===0)||(bh===0))){$t11=0;$t12=0;bw$1=$t11;bh=$t12;
}
let zb$2=($t13=[...$X(buffers((bw$1*bh)))])[0],col$1=$t13[1],fid$1=$t13[2],texel$1=$t13[3];
let ctx$2=$set(new T(),{x:x0$2,y:y0$1,w:bw$1,h:bh,zb:zb$2,col:col$1,fid:fid$1,texel:texel$1,tex:(($t14=tex$1)===undefined||$t14===false?$set(new T(),{w:1,h:1,P:new T([undefined,0xFFC8C8C8])}):$t14),cutout:opts.cutout});
let shades=new T();
let lx=0.55,ly=0.85,lz=0.35;
let ll=sqrt((((lx*lx)+(ly*ly))+(lz*lz)));
$t15=(lx/ll);$t16=(ly/ll);$t17=(lz/ll);lx=$t15;ly=$t16;lz=$t17;
{const $i3a=model.objects.$;if($i3a!==undefined)for(let $i3=1;;$i3++){let obj$1=$i3a[$i3];if(obj$1===undefined)break;let oi$1=$i3;let camv$1=$G(camvs,oi$1),front=$G(proj,oi$1).front;
{const $i4a=((($t18=obj$1.hidden)!==undefined&&$t18!==false)?new T():obj$1.faces).$;if($i4a!==undefined)for(let $i4=1;;$i4++){let f=$i4a[$i4];if(f===undefined)break;let fi=$i4;let nx$1=($t19=[...$X(U.faceNormal(obj$1.verts,f))])[0],ny=$t19[1],nz$1=$t19[2];
let p0=$G(obj$1.verts,f.v.$[1]);
let facing;
if((($t20=S$6.ortho)!==undefined&&$t20!==false)){facing=(-((((nx$1*S$6.fx)+(ny*S$6.fy))+(nz$1*S$6.fz))));
}else{facing=(((nx$1*((S$6.ex-p0.$[1])))+(ny*((S$6.ey-p0.$[2]))))+(nz$1*((S$6.ez-p0.$[3]))));
}
let visible=((facing>0)||obj$1.doubleSided);
$S_(front,fi,(facing>0));
if(((($t21=visible)!==undefined&&$t21!==false)&&(($t22=f.uv)!==undefined&&$t22!==false))){if((facing<=0)){$t23=(-nx$1);$t24=(-ny);$t25=(-nz$1);nx$1=$t23;ny=$t24;nz$1=$t25;
}
let shade$3=1;
if((opts.light!==false)){let d$2=(((nx$1*lx)+(ny*ly))+(nz$1*lz));
if((d$2<0)){d$2=0;
}
shade$3=(0.5+(0.5*d$2));
}
let pts$2=new T();
{const $i5a=f.v.$;if($i5a!==undefined)for(let $i5=1;;$i5++){let vi$1=$i5a[$i5];if(vi$1===undefined)break;let k$4=$i5;let c$3=$G(camv$1,vi$1);
$S_(pts$2,k$4,new T([undefined,c$3.$[1],c$3.$[2],c$3.$[3],$G(f.uv,k$4).$[1],$G(f.uv,k$4).$[2]]));
}}
$S_(shades,((oi$1*R.FACE_MUL)+fi),shade$3);
drawPoly(ctx$2,S$6,pts$2,((oi$1*R.FACE_MUL)+fi),shade$3);
}
}}
}}
let all=new T();
{const $i6a=model.objects.$;if($i6a!==undefined)for(let $i6=1;;$i6++){let obj$2=$i6a[$i6];if(obj$2===undefined)break;let oi$2=$i6;$S_(all,oi$2,$G(proj,oi$2).scr);
if((($t26=obj$2.nv)!==undefined&&$t26!==false)){let own=new T();
for(let vi$2=1,vi$2$e=obj$2.nv;vi$2<=vi$2$e;vi$2++){$S_(own,vi$2,$G($G(all,oi$2),vi$2));
}
$G(proj,oi$2).scr=own;
}
}}
return($t27=$set(new T(),{W:W$2,H:H$2,x:x0$2,y:y0$1,w:bw$1,h:bh,bytes:$L.table.concat(col$1,"",1,(bw$1*bh)),zb:zb$2,col:col$1,fid:fid$1,texel:texel$1,shades:shades,S:S$6,proj:proj,all:all}),$r=undefined,$t27);
};
R.recolor=function(res$1,model$1,tex$2,old){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22,$t23;
let tw$1=tex$2.w;
let P$2=tex$2.P,Q=old;
let tx0=$L.math.huge,ty0=$L.math.huge,tx1=(-1),ty1=(-1);
{const $i7t=Q;for(const $i7 of $K($i7t)){let $i7v=$G($i7t,$i7);if($i7v===undefined)continue;let i$9=$i7;let x$4=$mod(((i$9-1)),tw$1),y$5=Math.floor(((i$9-1))/tw$1);
$t1=min(tx0,x$4);$t2=min(ty0,y$5);$t3=max(tx1,x$4);$t4=max(ty1,y$5);tx0=$t1;ty0=$t2;tx1=$t3;ty1=$t4;
}}
let x0$3=res$1.w,y0$2=res$1.h,x1$2=(-1),y1$2=(-1);
{const $i8t=res$1.shades;for(const $i8 of $K($i8t)){let $i8v=$G($i8t,$i8);if($i8v===undefined)continue;let id=$i8;let oi$3=Math.floor(id/R.FACE_MUL),fi$1=$mod(id,R.FACE_MUL);
let f$1=$G($G(model$1.objects,oi$3).faces,fi$1);
let u0=$L.math.huge,v0=$L.math.huge,u1=(-$L.math.huge),v1=(-$L.math.huge);
{const $i9a=f$1.uv.$;if($i9a!==undefined)for(let $i9=1;;$i9++){let q$3=$i9a[$i9];if(q$3===undefined)break;let _=$i9;$t5=min(u0,q$3.$[1]);$t6=min(v0,q$3.$[2]);$t7=max(u1,q$3.$[1]);$t8=max(v1,q$3.$[2]);u0=$t5;v0=$t6;u1=$t7;v1=$t8;
}}
if(((((((((u0<=(tx1+1))&&(u1>=tx0))&&(v0<=(ty1+1)))&&(v1>=ty0))||(u0<0))||(v0<0))||(u1>tw$1))||(v1>tex$2.h))){let scr$1=$G(res$1.all,oi$3);
{const $i10a=f$1.v.$;if($i10a!==undefined)for(let $i10=1;;$i10++){let vi$3=$i10a[$i10];if(vi$3===undefined)break;let _$1=$i10;let p$8=$G(scr$1,vi$3);
if((($t9=p$8)!==undefined&&$t9!==false)){$t10=min(x0$3,((floor(p$8.$[1])-res$1.x)-1));$t11=min(y0$2,((floor(p$8.$[2])-res$1.y)-1));x0$3=$t10;y0$2=$t11;
$t12=max(x1$2,((ceil(p$8.$[1])-res$1.x)+1));$t13=max(y1$2,((ceil(p$8.$[2])-res$1.y)+1));x1$2=$t12;y1$2=$t13;
}else{$t14=0;$t15=0;$t16=(res$1.w-1);$t17=(res$1.h-1);x0$3=$t14;y0$2=$t15;x1$2=$t16;y1$2=$t17;
}
}}
}
}}
$t18=max(0,x0$3);$t19=max(0,y0$2);$t20=min((res$1.w-1),x1$2);$t21=min((res$1.h-1),y1$2);x0$3=$t18;y0$2=$t19;x1$2=$t20;y1$2=$t21;
if(((x0$3>x1$2)||(y0$2>y1$2))){{$r=undefined;return;}
}
let zb$3=res$1.zb,col$2=res$1.col,fid$2=res$1.fid,texel$2=res$1.texel,shades$1=res$1.shades;
let none=(-$L.math.huge);
let rows=new T();
for(let y$6=y0$2,y$6$e=y1$2;y$6<=y$6$e;y$6++){let row$1=((y$6*res$1.w)+1);
for(let i$10=(row$1+x0$3),i$10$e=(row$1+x1$2);i$10<=i$10$e;i$10++){if(($G(zb$3,i$10)!==none)){let t$4=($G(texel$2,i$10)+1);
if((($t22=$G(Q,t$4))!==undefined&&$t22!==false)){let shade$4=$G(shades$1,$G(fid$2,i$10)),p$9=$G(P$2,t$4);
$S_(col$2,i$10,(($t23=((p$9>=0x80000000)&&$G(shadeTable(shade$4),p$9)))===undefined||$t23===false?rgbString(floor((166*shade$4)),floor((166*shade$4)),...$X(floor((174*shade$4)))):$t23));
}
}
}
$P(rows,$L.table.concat(col$2,"",(row$1+x0$3),(row$1+x1$2)));
}
let img$2=$L.Image(((x1$2-x0$3)+1),((y1$2-y0$2)+1),$L.ColorMode.RGB);
img$2.bytes=$L.table.concat(rows);
return($r=[img$2,x0$3,y0$2])[0];
};
return R;
},
spin: function(){let S$0=new T();
let render,anim,shown;
S$0.init=function(r,a,s){let $t1,$t2,$t3;
$t1=r;$t2=a;$t3=s;render=$t1;anim=$t2;shown=$t3;
};
S$0.make=function(model,tex,path,opt){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14;
let mn=new T([undefined,$L.math.huge,$L.math.huge,$L.math.huge]),mx=new T([undefined,(-$L.math.huge),(-$L.math.huge),(-$L.math.huge)]);
let count=opt.frames;
let still=(($t1=(($t2=shown)===undefined||$t2===false?$t2:shown(model)))===undefined||$t1===false?model:$t1);
let posed=function(i){let $t1,$t2,$t3;
if(!(($t1=opt.clip)!==undefined&&$t1!==false)){return($t2=still,$r=undefined,$t2);
}
let c=opt.clip;
return($t3=(anim.posed(model,c,(1+$mod((((i/opt.fps)*c.fps)),c.len)))),$r=undefined,$t3);
};
for(let i$1=0,i$1$e=((($t3=opt.clip)!==undefined&&$t3!==false)?(count-1):0);i$1<=i$1$e;i$1++){{const $i0a=posed(i$1).objects.$;if($i0a!==undefined)for(let $i0=1;;$i0++){let o=$i0a[$i0];if(o===undefined)break;let _=$i0;{const $i1a=((($t4=o.hidden)!==undefined&&$t4!==false)?new T():o.verts).$;if($i1a!==undefined)for(let $i1=1;;$i1++){let p=$i1a[$i1];if(p===undefined)break;let _$1=$i1;for(let k=1,k$e=3;k<=k$e;k++){$t5=Math.min($G(mn,k),$G(p,k));$t6=Math.max($G(mx,k),$G(p,k));$S_(mn,k,$t5);$S_(mx,k,$t6);
}
}}
}}
}
if((mn.$[1]===$L.math.huge)){return($t7=false,$r=undefined,$t7);
}
let cam=render.newCamera();
$t8=(((mn.$[1]+mx.$[1]))/2);$t9=(((mn.$[2]+mx.$[2]))/2);$t10=(((mn.$[3]+mx.$[3]))/2);cam.tx=$t8;cam.ty=$t9;cam.tz=$t10;
let r$1=(Math.sqrt(((Math.pow(((mx.$[1]-mn.$[1])),2)+Math.pow(((mx.$[2]-mn.$[2])),2))+Math.pow(((mx.$[3]-mn.$[3])),2)))/2);
cam.fov=$L.math.rad(35);
cam.dist=Math.max(0.2,((r$1/Math.sin((cam.fov/2)))*1.02));
cam.pitch=(($t11=opt.pitch)===undefined||$t11===false?$L.math.rad(15):$t11);
let size=opt.size;
let spr=$L.Sprite(size,size,$L.ColorMode.RGB);
for(let i$2=2,i$2$e=count;i$2<=i$2$e;i$2++){spr.newEmptyFrame(i$2);
}
for(let i$3=0,i$3$e=(count-1);i$3<=i$3$e;i$3++){cam.yaw=(((($t12=opt.yaw)===undefined||$t12===false?0:$t12))+(((i$3/count)*$L.math.pi)*2));
let res=render.render(posed(i$3),cam,size,size,tex,$set(new T(),{light:opt.light,cutout:opt.cutout}));
let img=$L.Image(size,size,$L.ColorMode.RGB);
if((($t13=opt.back)!==undefined&&$t13!==false)){img.clear(opt.back);
}
if((res.w>0)){let part=$L.Image(res.w,res.h,$L.ColorMode.RGB);
part.bytes=res.bytes;
img.drawImage(part,$L.Point(res.x,res.y));
}
spr.newCel(spr.layers.$[1],(i$3+1),img,$L.Point(0,0));
$G(spr.frames,(i$3+1)).duration=(1/opt.fps);
}
let ok=spr.saveCopyAs(path);
spr.close();
return($t14=(ok!==false),$r=undefined,$t14);
};
return S$0;
},
timeline: function(){let T$0=new T();
let C$0,A,tr;
let HEAD=20,RULER=13,ROW=14,NAMES=104;
let POSES,KEYS;
T$0.init=function(ctx,anim,t){let $t1,$t2,$t3;
$t1=ctx;$t2=anim;$t3=t;C$0=$t1;A=$t2;tr=$t3;
};
let E=function(){let $t1;
return($t1=C$0.state(),$r=undefined,$t1);
};
T$0.posing=function(){let $t1;
let e=E();
return (($t1=e.anim)===undefined||$t1===false?$t1:(e.mode==="object"));
};
T$0.clip=function(){let $t1,$t2,$t3;
let e$1=E();
let m=e$1.model;
if((!(($t1=m.anims)!==undefined&&$t1!==false)||($N(m.anims)===0))){A.newClip(m,tr("Anim"));
}
e$1.clip=Math.max(1,Math.min($N(m.anims),(($t2=e$1.clip)===undefined||$t2===false?1:$t2)));
return($t3=$G(m.anims,e$1.clip),$r=undefined,$t3);
};
T$0.stop=function(){let $t1,$t2;
let e$2=E();
if(((($t1=e$2)!==undefined&&$t1!==false)&&(($t2=e$2.playing)!==undefined&&$t2!==false))){e$2.playing.stop();
e$2.playing=undefined;
e$2.frame=Math.floor(e$2.frame);
C$0.showFrame();
}
};
T$0.toggle=function(){let $t1,$t2,$t3,$t4,$t5;
let e$3=E();
T$0.stop();
e$3.anim=!(($t1=e$3.anim)!==undefined&&$t1!==false);
$t2=new T();$t3=new T();$t4=undefined;e$3.tmp=$t2;e$3.ksel=$t3;e$3.msg=$t4;
if((($t5=e$3.anim)!==undefined&&$t5!==false)){A.ensure(e$3.model);
T$0.clip();
if((e$3.mode==="edit")){C$0.toggleMode();
}
}
$r=undefined;};
let scrollTo=function(f){let $t1,$t2;
let e$4=E(),g=E().tlGrid;
if(!(($t1=g)!==undefined&&$t1!==false)){return;
}
let s=(($t2=e$4.tlScroll)===undefined||$t2===false?0:$t2);
if((f<=s)){s=(f-1);
}else if((f>(s+g.cols))){s=(f-g.cols);
}
e$4.tlScroll=Math.max(0,Math.floor(s));
};
T$0.setFrame=function(f$1){let $t1;
let e$5=E();
if(!(($t1=e$5.anim)!==undefined&&$t1!==false)){return;
}
T$0.stop();
f$1=Math.max(1,Math.min(T$0.clip().len,Math.floor((f$1+0.5))));
if((f$1!==e$5.frame)){e$5.tmp=new T();
}
e$5.frame=f$1;
scrollTo(f$1);
C$0.showFrame();
C$0.repaint();
};
T$0.step=function(d){let $t1;
let e$6=E();
if(!(($t1=e$6.anim)!==undefined&&$t1!==false)){{$r=undefined;return;}
}
let len=T$0.clip().len;
T$0.setFrame(($mod((((Math.floor(e$6.frame)-1)+d)),len)+1));
$r=undefined;};
T$0.jump=function(d$1){let $t1,$t2;
let e$7=E();
if(!(($t1=e$7.anim)!==undefined&&$t1!==false)){return;
}
let list=A.keyFrames(T$0.clip());
let now=Math.floor(e$7.frame),to;
for(let i=((d$1>0)?1:$N(list)),i$e=((d$1>0)?$N(list):1),i$s=d$1;(i$s>0?i<=i$e:i>=i$e);i+=i$s){if((((($G(list,i)-now))*d$1)>0)){to=$G(list,i);
break;
}
}
if((($t2=to)!==undefined&&$t2!==false)){T$0.setFrame(to);
}
};
T$0.play=function(){let $t1,$t2,$t3,$t4,$t5,$t6;
let e$8=E();
if(!(($t1=e$8.anim)!==undefined&&$t1!==false)){{$r=undefined;return;}
}
if((($t2=e$8.playing)!==undefined&&$t2!==false)){T$0.stop();
return($t3=C$0.repaint(),$r=undefined,$t3);
}
$t4=new T();$t5=undefined;e$8.tmp=$t4;e$8.msg=$t5;
if((!(($t6=T$0.clip().loop)!==undefined&&$t6!==false)&&(e$8.frame>=T$0.clip().len))){e$8.frame=1;
}
let real=($L.app.fs.pathSeparator==="\\");
let last=$L.os.clock();
let timer;
timer=$L.Timer($set(new T(),{interval:(1/30),ontick:function(){let $t1,$t2;
if(((E()!==e$8)||(e$8.playing!==timer))){timer.stop();
return;
}
let clip=T$0.clip(),now$1=$L.os.clock();
e$8.frame=(e$8.frame+(Math.min(0.5,((($t1=real)!==undefined&&$t1!==false)?(now$1-last):Math.max((1/30),(now$1-last))))*clip.fps));
last=now$1;
if((($t2=clip.loop)!==undefined&&$t2!==false)){e$8.frame=($mod(((e$8.frame-1)),clip.len)+1);
}else if((e$8.frame>=clip.len)){e$8.frame=clip.len;
T$0.stop();
}
C$0.repaint();
}}));
e$8.playing=timer;
timer.start();
$r=undefined;};
let targets=function(){let $t1,$t2;
let e$9=E(),l=C$0.selObjs();
if(($N(l)>0)){return l;
}
let all=new T();
{const $i0a=e$9.model.objects.$;if($i0a!==undefined)for(let $i0=1;;$i0++){let o=$i0a[$i0];if(o===undefined)break;let _=$i0;if((!(($t1=o.hidden)!==undefined&&$t1!==false)&&!(($t2=o.locked)!==undefined&&$t2!==false))){$P(all,o);
}
}}
return all;
};
let ready=function(){let $t1;
let e$10=E();
if((($t1=T$0.posing())!==undefined&&$t1!==false)){T$0.stop();
return true;
}
e$10.msg=tr("Open the timeline first (%s)",C$0.keyFor("timeline"));
C$0.repaint();
return false;
};
T$0.commit=function(label){let $t1;
let e$11=E();
if(!(($t1=e$11.autokey)!==undefined&&$t1!==false)){e$11.msg=tr("Not saved yet, press %s to key this pose",C$0.keyFor("key"));
return;
}
{const $i1t=e$11.tmp;for(const $i1 of $K($i1t)){let k=$G($i1t,$i1);if(k===undefined)continue;let id=$i1;A.setKey(T$0.clip(),id,Math.floor(e$11.frame),k);
}}
e$11.tmp=new T();
C$0.save(label);
};
T$0.insertKey=function(){let $t1,$t2;
if(!(($t1=ready())!==undefined&&$t1!==false)){{$r=undefined;return;}
}
let e$12=E(),clip$1=T$0.clip();
let f$2=Math.floor(e$12.frame);
if((e$12.tool==="paint")){C$0.paintKey();
return($t2=C$0.repaint(),$r=undefined,$t2);
}
let list$1=targets();
{const $i2a=list$1.$;if($i2a!==undefined)for(let $i2=1;;$i2++){let o$1=$i2a[$i2];if(o$1===undefined)break;let _$1=$i2;A.setKey(clip$1,o$1.id,f$2,A.poseOf(clip$1,o$1.id,f$2,e$12.tmp));
$S_(e$12.tmp,o$1.id,undefined);
}}
C$0.save(tr("3D: insert key"));
e$12.msg=tr("%d keys at frame %d",$N(list$1),f$2);
C$0.repaint();
$r=undefined;};
let selectedKeys=function(){let $t1,$t2;
let out=new T();
{const $i3t=E().ksel;for(const $i3 of $K($i3t)){let $i3v=$G($i3t,$i3);if($i3v===undefined)continue;let s$1=$i3;let id$1=($t1=[...$X($S.match(s$1, "^(%w+):(%d+)$"))])[0],f$3=$t1[1];
$P(out,new T([undefined,(($t2=$L.tonumber(id$1))===undefined||$t2===false?id$1:$t2),$L.tonumber(f$3)]));
}}
return out;
};
let keySel=function(list$2){let e$13=E();
e$13.ksel=new T();
{const $i4a=list$2.$;if($i4a!==undefined)for(let $i4=1;;$i4++){let k$1=$i4a[$i4];if(k$1===undefined)break;let _$2=$i4;$S_(e$13.ksel,($str(k$1.$[1])+(":"+$str(k$1.$[2]))),true);
}}
};
T$0.hasKeys=function(){let $t1;
return (($t1=E().anim)===undefined||$t1===false?$t1:($L.next(E().ksel)!==undefined));
};
T$0.deleteKeys=function(){let $t1,$t2;
let e$14=E();
T$0.stop();
let list$3=selectedKeys();
if(($N(list$3)===0)){{const $i5a=targets().$;if($i5a!==undefined)for(let $i5=1;;$i5++){let o$2=$i5a[$i5];if(o$2===undefined)break;let _$3=$i5;$P(list$3,new T([undefined,o$2.id,Math.floor(e$14.frame)]));
}}
}
let n=0;
{const $i6a=list$3.$;if($i6a!==undefined)for(let $i6=1;;$i6++){let k$2=$i6a[$i6];if(k$2===undefined)break;let _$4=$i6;if((($t1=A.delKey(T$0.clip(),k$2.$[1],k$2.$[2]))!==undefined&&$t1!==false)){n=(n+1);
}
}}
e$14.ksel=new T();
if((n>0)){C$0.save(tr("3D: delete keys"));
}
e$14.msg=(($t2=((n>0)&&tr("%d keys deleted",n)))===undefined||$t2===false?tr("No key here"):$t2);
C$0.repaint();
$r=undefined;};
let setEase=function(kind){let $t1,$t2,$t3;
let e$15=E();
let list$4=selectedKeys();
if(($N(list$4)===0)){{const $i7a=targets().$;if($i7a!==undefined)for(let $i7=1;;$i7++){let o$3=$i7a[$i7];if(o$3===undefined)break;let _$5=$i7;$P(list$4,new T([undefined,o$3.id,Math.floor(e$15.frame)]));
}}
}
let n$1=0;
{const $i8a=list$4.$;if($i8a!==undefined)for(let $i8=1;;$i8++){let s$2=$i8a[$i8];if(s$2===undefined)break;let _$6=$i8;let k$3=A.keyAt(T$0.clip(),s$2.$[1],s$2.$[2]);
if((($t1=k$3)!==undefined&&$t1!==false)){$t2=kind;$t3=(n$1+1);k$3.e=$t2;n$1=$t3;
}
}}
if((n$1>0)){C$0.save(tr("3D: key type"));
}else{e$15.msg=tr("No key here");
}
C$0.repaint();
};
T$0.copy=function(){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
let e$16=E();
if(!(($t1=e$16.anim)!==undefined&&$t1!==false)){{$r=undefined;return;}
}
if(((($t2=T$0.overTimeline())!==undefined&&$t2!==false)&&(($t3=T$0.hasKeys())!==undefined&&$t3!==false))){let list$5=selectedKeys(),first=$L.math.huge;
{const $i9a=list$5.$;if($i9a!==undefined)for(let $i9=1;;$i9++){let k$4=$i9a[$i9];if(k$4===undefined)break;let _$7=$i9;first=Math.min(first,k$4.$[2]);
}}
$t4=new T();$t5=undefined;KEYS=$t4;POSES=$t5;
{const $i10a=list$5.$;if($i10a!==undefined)for(let $i10=1;;$i10++){let k$5=$i10a[$i10];if(k$5===undefined)break;let _$8=$i10;let key=A.keyAt(T$0.clip(),k$5.$[1],k$5.$[2]);
if((($t6=key)!==undefined&&$t6!==false)){$P(KEYS,$set(new T(),{id:k$5.$[1],df:(k$5.$[2]-first),pose:A.copyPose(key),e:key.e}));
}
}}
e$16.msg=tr("%d keys copied",$N(KEYS));
}else{let clip$2=T$0.clip(),f$4=Math.floor(e$16.frame);
$t7=new T();$t8=undefined;POSES=$t7;KEYS=$t8;
{const $i11a=targets().$;if($i11a!==undefined)for(let $i11=1;;$i11++){let o$4=$i11a[$i11];if(o$4===undefined)break;let _$9=$i11;$P(POSES,$set(new T(),{name:o$4.name,pose:A.poseOf(clip$2,o$4.id,f$4,e$16.tmp)}));
}}
e$16.msg=tr("Pose of %d parts copied",$N(POSES));
}
C$0.repaint();
$r=undefined;};
T$0.paste=function(flipped){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10;
if(!(($t1=ready())!==undefined&&$t1!==false)){return;
}
let e$17=E(),clip$3=T$0.clip();
let f$5=Math.floor(e$17.frame),n$2=0;
if(((($t2=KEYS)!==undefined&&$t2!==false)&&!(($t3=flipped)!==undefined&&$t3!==false))){let ids=A.byId(e$17.model),now$2=new T();
{const $i12a=KEYS.$;if($i12a!==undefined)for(let $i12=1;;$i12++){let k$6=$i12a[$i12];if(k$6===undefined)break;let _$10=$i12;if((((($t4=$G(ids,k$6.id))!==undefined&&$t4!==false)||(k$6.id==="paint"))&&((f$5+k$6.df)<=clip$3.len))){A.setKey(clip$3,k$6.id,(f$5+k$6.df),k$6.pose,k$6.e);
$P(now$2,new T([undefined,k$6.id,(f$5+k$6.df)]));
n$2=(n$2+1);
}
}}
keySel(now$2);
}else if((($t5=POSES)!==undefined&&$t5!==false)){let sel=C$0.selObjs();
{const $i13a=POSES.$;if($i13a!==undefined)for(let $i13=1;;$i13++){let c=$i13a[$i13];if(c===undefined)break;let _$11=$i13;let to$1;
{const $i14a=e$17.model.objects.$;if($i14a!==undefined)for(let $i14=1;;$i14++){let o$5=$i14a[$i14];if(o$5===undefined)break;let _$12=$i14;if((o$5.name===c.name)){to$1=o$5;
}
}}
if(((($t6=flipped)!==undefined&&$t6!==false)&&(($t7=to$1)!==undefined&&$t7!==false))){to$1=A.counterpart(e$17.model,to$1);
}else if((($N(POSES)===1)&&($N(sel)===1))){to$1=sel.$[1];
}
if((($t8=to$1)!==undefined&&$t8!==false)){A.setKey(clip$3,to$1.id,f$5,(($t9=(($t10=flipped)===undefined||$t10===false?$t10:A.flipPose(c.pose)))===undefined||$t9===false?c.pose:$t9));
$S_(e$17.tmp,to$1.id,undefined);
n$2=(n$2+1);
}
}}
}
if((n$2>0)){C$0.save(tr("3D: paste pose"));
e$17.msg=tr("%d keys at frame %d",n$2,f$5);
}else{e$17.msg=tr("Nothing to paste, copy a pose first");
}
C$0.repaint();
};
T$0.resetPose=function(){let $t1;
if(!(($t1=ready())!==undefined&&$t1!==false)){{$r=undefined;return;}
}
let e$18=E();
{const $i15a=targets().$;if($i15a!==undefined)for(let $i15=1;;$i15++){let o$6=$i15a[$i15];if(o$6===undefined)break;let _$13=$i15;$S_(e$18.tmp,o$6.id,A.rest());
}}
T$0.commit(tr("3D: reset pose"));
C$0.repaint();
$r=undefined;};
T$0.parent=function(){let $t1,$t2,$t3,$t4;
let e$19=E();
let list$6=C$0.selObjs(),top=C$0.active();
if(($N(list$6)<2)){e$19.msg=tr("Select the parts, then Shift click the parent last");
return($t1=C$0.repaint(),$r=undefined,$t1);
}
A.ensure(e$19.model);
if((($t2=top.parent)!==undefined&&$t2!==false)){{const $i16a=list$6.$;if($i16a!==undefined)for(let $i16=1;;$i16++){let o$7=$i16a[$i16];if(o$7===undefined)break;let _$14=$i16;if(((o$7!==top)&&(($t3=A.isUnder(e$19.model,top,o$7.id))!==undefined&&$t3!==false))){e$19.msg=tr("%s is already under %s",top.name,o$7.name);
return($t4=C$0.repaint(),$r=undefined,$t4);
}
}}
}
{const $i17a=list$6.$;if($i17a!==undefined)for(let $i17=1;;$i17++){let o$8=$i17a[$i17];if(o$8===undefined)break;let _$15=$i17;if((o$8!==top)){o$8.parent=top.id;
}
}}
C$0.save(tr("3D: parent"));
e$19.msg=tr("%d parts now follow %s",($N(list$6)-1),top.name);
C$0.repaint();
$r=undefined;};
T$0.unparent=function(){{const $i18a=C$0.selObjs().$;if($i18a!==undefined)for(let $i18=1;;$i18++){let o$9=$i18a[$i18];if(o$9===undefined)break;let _$16=$i18;o$9.parent=undefined;
}}
C$0.save(tr("3D: clear parent"));
C$0.repaint();
$r=undefined;};
T$0.origin=function(where){let $t1,$t2,$t3,$t4;
let e$20=E();
let list$7=C$0.selObjs();
if(($N(list$7)===0)){e$20.msg=tr("Click an object first");
return($t1=C$0.repaint(),$r=undefined,$t1);
}
A.ensure(e$20.model);
let W=(($t2=T$0.posing())===undefined||$t2===false?$t2:A.matrices(e$20.model,T$0.clip(),e$20.frame,e$20.tmp));
{const $i19a=list$7.$;if($i19a!==undefined)for(let $i19=1;;$i19++){let o$10=$i19a[$i19];if(o$10===undefined)break;let _$17=$i19;if((where==="cursor")){o$10.pivot=(($t3=(($t4=W)===undefined||$t4===false?$t4:A.toRest($G(W,o$10.id),e$20.cursor)))===undefined||$t3===false?new T([undefined,e$20.cursor.$[1],e$20.cursor.$[2],e$20.cursor.$[3]]):$t3);
}else if((where==="selected")){o$10.pivot=C$0.selectedCenter();
}else{o$10.pivot=undefined;
o$10.pivot=A.origin(o$10);
}
}}
C$0.save(tr("3D: origin"));
e$20.msg=tr("This part now turns around the orange dot");
C$0.repaint();
$r=undefined;};
let settings=function*(clip$4,title){let $t1,$t2,$t3;
let d$2=$L.Dialog($set(new T(),{title:title}));
d$2.entry($set(new T(),{id:"name",label:tr("Name:"),text:clip$4.name,focus:true}));
d$2.number($set(new T(),{id:"len",label:tr("Frames:"),text:$L.tostring(clip$4.len),decimals:0}));
d$2.number($set(new T(),{id:"fps",label:tr("FPS:"),text:$L.tostring(clip$4.fps),decimals:0}));
d$2.check($set(new T(),{id:"loop",text:tr("Loop"),selected:clip$4.loop}));
d$2.button($set(new T(),{id:"ok",text:tr("OK"),focus:true}));
d$2.button($set(new T(),{id:"cancel",text:tr("Cancel")}));
(yield* d$2.show());
if(!(($t1=d$2.data.ok)!==undefined&&$t1!==false)){return($t2=false,$r=undefined,$t2);
}
T$0.applySettings(clip$4,d$2.data);
return($t3=true,$r=undefined,$t3);
};
T$0.applySettings=function(clip$5,v){let $t1,$t2,$t3,$t4,$t5,$t6;
let name=$S.gsub($S.gsub(((($t1=v.name)===undefined||$t1===false?"":$t1)), "^%s+",""), "%s+$","");
{const $i20a=E().model.anims.$;if($i20a!==undefined)for(let $i20=1;;$i20++){let c$1=$i20a[$i20];if(c$1===undefined)break;let _$18=$i20;if(((c$1!==clip$5)&&(c$1.name===name))){name="";
}
}}
if((name!=="")){clip$5.name=name;
}
clip$5.len=Math.max(1,Math.min(999,Math.floor((($t2=v.len)===undefined||$t2===false?clip$5.len:$t2))));
clip$5.fps=Math.max(1,Math.min(60,Math.floor((($t3=v.fps)===undefined||$t3===false?clip$5.fps:$t3))));
clip$5.loop=((($t4=v.loop)!==undefined&&$t4!==false)?true:false);
{const $i21t=clip$5.tracks;for(const $i21 of $K($i21t)){let keys=$G($i21t,$i21);if(keys===undefined)continue;let id$2=$i21;for(let i$1=$N(keys),i$1$e=1;i$1>=i$1$e;i$1+=(-1)){if(($G(keys,i$1).f>clip$5.len)){$L.table.remove(keys,i$1);
}
}
if(($N(keys)===0)){$S_(clip$5.tracks,id$2,undefined);
}
}}
let e$21=E();
$t5=new T();$t6=new T();e$21.ksel=$t5;e$21.tmp=$t6;
e$21.frame=Math.min(e$21.frame,clip$5.len);
};
T$0.newClip=function(copy){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12;
let e$22=E();
T$0.stop();
let old=T$0.clip();
let c$2=($t1=[...$X(A.newClip(e$22.model,(($t2=(($t3=copy)===undefined||$t3===false?$t3:old.name))===undefined||$t2===false?tr("Anim"):$t2)))])[0],i$2=$t1[1];
if((($t4=copy)!==undefined&&$t4!==false)){$t5=old.len;$t6=old.fps;$t7=old.loop;c$2.len=$t5;c$2.fps=$t6;c$2.loop=$t7;
{const $i22t=old.tracks;for(const $i22 of $K($i22t)){let keys$1=$G($i22t,$i22);if(keys$1===undefined)continue;let id$3=$i22;{const $i23a=keys$1.$;if($i23a!==undefined)for(let $i23=1;;$i23++){let k$7=$i23a[$i23];if(k$7===undefined)break;let _$19=$i23;A.setKey(c$2,id$3,k$7.f,k$7,k$7.e);
}}
}}
}
$t8=i$2;$t9=1;$t10=new T();$t11=new T();e$22.clip=$t8;e$22.frame=$t9;e$22.ksel=$t10;e$22.tmp=$t11;
return($t12=c$2,$r=undefined,$t12);
};
let menuClips=function(){let e$23=E();
let items=new T();
T$0.clip();
{const $i24a=e$23.model.anims.$;if($i24a!==undefined)for(let $i24=1;;$i24++){let c$3=$i24a[$i24];if(c$3===undefined)break;let i$3=$i24;$S_(items,i$3,$set(new T(),{text:c$3.name,check:(i$3===e$23.clip),action:function(){let $t1,$t2,$t3;
T$0.stop();
$t1=i$3;$t2=new T();$t3=new T();e$23.clip=$t1;e$23.ksel=$t2;e$23.tmp=$t3;
T$0.setFrame(1);
$r=undefined;}}));
}}
$P(items,$set(new T(),{sep:true}));
let add=function*(copy$1){let $t1;
let c$4=T$0.newClip(copy$1);
if((($t1=(yield* settings(c$4,tr("New Animation"))))!==undefined&&$t1!==false)){C$0.save(tr("3D: new animation"));
}else{$L.table.remove(e$23.model.anims);
e$23.clip=Math.max(1,$N(e$23.model.anims));
}
$r=undefined;};
$P(items,$set(new T(),{text:tr("New Animation..."),action:function*(){(yield* add(false));
$r=undefined;}}));
$P(items,$set(new T(),{text:tr("Duplicate Animation..."),action:function*(){(yield* add(true));
$r=undefined;}}));
$P(items,$set(new T(),{text:tr("Animation Settings..."),action:T$0.settings}));
$P(items,$set(new T(),{text:tr("Delete Animation"),action:function(){let $t1,$t2,$t3;
T$0.stop();
$L.table.remove(e$23.model.anims,e$23.clip);
$t1=new T();$t2=new T();$t3=1;e$23.ksel=$t1;e$23.tmp=$t2;e$23.frame=$t3;
C$0.save(tr("3D: delete animation"));
$r=undefined;}}));
return items;
};
T$0.settings=function*(){let $t1;
T$0.stop();
if((($t1=(yield* settings(T$0.clip(),tr("Animation Settings"))))!==undefined&&$t1!==false)){C$0.save(tr("3D: animation settings"));
}
$r=undefined;};
let menuKeys=function(){let $t1,$t2;
let e$24=E();
let k$8;
{const $i25a=selectedKeys().$;if($i25a!==undefined)for(let $i25=1;;$i25++){let s$3=$i25a[$i25];if(s$3===undefined)break;let _$20=$i25;k$8=(($t1=k$8)===undefined||$t1===false?A.keyAt(T$0.clip(),s$3.$[1],s$3.$[2]):$t1);
}}
let ease=(($t2=k$8)===undefined||$t2===false?$t2:k$8.e);
return new T([undefined,$set(new T(),{text:tr("Insert Key"),key:C$0.keyFor("key"),action:T$0.insertKey}),$set(new T(),{text:tr("Delete Keys"),key:C$0.keyFor("delete"),action:T$0.deleteKeys}),$set(new T(),{text:tr("Copy"),key:C$0.keyFor("copy"),action:T$0.copyKeys}),$set(new T(),{text:tr("Paste"),key:C$0.keyFor("paste"),action:function(){T$0.paste(false);
$r=undefined;}}),$set(new T(),{text:tr("Select All Keys"),action:function(){let all$1=new T();
{const $i26t=T$0.clip().tracks;for(const $i26 of $K($i26t)){let keys$2=$G($i26t,$i26);if(keys$2===undefined)continue;let id$4=$i26;{const $i27a=keys$2.$;if($i27a!==undefined)for(let $i27=1;;$i27++){let x=$i27a[$i27];if(x===undefined)break;let _$21=$i27;$P(all$1,new T([undefined,id$4,x.f]));
}}
}}
keySel(all$1);
$r=undefined;}}),$set(new T(),{sep:true}),$set(new T(),{text:tr("Smooth"),check:(ease==="smooth"),action:function(){setEase("smooth");
$r=undefined;}}),$set(new T(),{text:tr("Spline"),check:(ease==="spline"),action:function(){setEase("spline");
$r=undefined;}}),$set(new T(),{text:tr("Linear"),check:(ease==="linear"),action:function(){setEase("linear");
$r=undefined;}}),$set(new T(),{text:tr("Hold"),check:(ease==="step"),action:function(){setEase("step");
$r=undefined;}})]);
};
T$0.copyKeys=function(){let e$25=E();
e$25.tlForce=T$0.hasKeys();
T$0.copy();
e$25.tlForce=undefined;
$r=undefined;};
T$0.menu=function(){let $t1;
let e$26=E();
return($t1=new T([undefined,$set(new T(),{text:tr("Timeline"),check:e$26.anim,key:C$0.keyFor("timeline"),action:T$0.toggle}),$set(new T(),{text:tr("Play"),key:C$0.keyFor("play"),check:(e$26.playing!==undefined),action:T$0.play}),$set(new T(),{text:tr("Onion Skin"),check:e$26.onion,action:function(){let $t1;
e$26.onion=!(($t1=e$26.onion)!==undefined&&$t1!==false);
$r=undefined;}}),$set(new T(),{sep:true}),$set(new T(),{text:tr("Insert Key"),key:C$0.keyFor("key"),action:T$0.insertKey}),$set(new T(),{text:tr("IK"),key:C$0.keyFor("ik"),check:e$26.ik,action:C$0.ik}),$set(new T(),{text:tr("Auto Key"),check:e$26.autokey,action:function(){let $t1;
e$26.autokey=!(($t1=e$26.autokey)!==undefined&&$t1!==false);
$r=undefined;}}),$set(new T(),{text:tr("Copy Pose"),key:C$0.keyFor("copy"),action:T$0.copy}),$set(new T(),{text:tr("Paste Pose"),key:C$0.keyFor("paste"),action:function(){T$0.paste(false);
$r=undefined;}}),$set(new T(),{text:tr("Paste Pose Flipped"),key:C$0.keyFor("pasteflip"),action:function(){T$0.paste(true);
$r=undefined;}}),$set(new T(),{text:tr("Reset Pose"),key:C$0.keyFor("resetpose"),action:T$0.resetPose}),$set(new T(),{sep:true}),$set(new T(),{text:tr("Set Parent"),key:C$0.keyFor("parent"),action:T$0.parent}),$set(new T(),{text:tr("Clear Parent"),key:C$0.keyFor("unparent"),action:T$0.unparent}),$set(new T(),{text:tr("Origin to 3D Cursor"),action:function(){T$0.origin("cursor");
$r=undefined;}}),$set(new T(),{text:tr("Origin to Selected"),action:function(){T$0.origin("selected");
$r=undefined;}}),$set(new T(),{text:tr("Origin to Center"),action:function(){T$0.origin("center");
$r=undefined;}}),$set(new T(),{sep:true}),$set(new T(),{text:tr("Export Animation (.json)..."),action:C$0.export})]),$r=undefined,$t1);
};
let rowsOf=function(model,clip$6){let tree=A.tree(model);
if(($N(A.keys(clip$6,"paint"))>0)){$L.table.insert(tree,1,$set(new T(),{o:$set(new T(),{id:"paint",name:tr("Paint")}),depth:0,paint:true}));
}
return tree;
};
T$0.height=function(total){let $t1,$t2;
let e$27=E();
if(!(($t1=e$27.anim)!==undefined&&$t1!==false)){return($t2=0,$r=undefined,$t2);
}
let rows=Math.max(1,Math.min($N(rowsOf(e$27.model,T$0.clip())),Math.max(3,Math.floor(((total*0.3)/ROW)))));
return($r=[(((HEAD+RULER)+(rows*ROW))+2),rows])[0];
};
let inside=function(r,x$1,y){let $t1,$t2,$t3,$t4,$t5;
return($t1=(($t2=(($t3=(($t4=(($t5=r)===undefined||$t5===false?$t5:(x$1>=r.x)))===undefined||$t4===false?$t4:(y>=r.y)))===undefined||$t3===false?$t3:(x$1<(r.x+r.w))))===undefined||$t2===false?$t2:(y<(r.y+r.h))),$r=undefined,$t1);
};
T$0.overTimeline=function(){let $t1,$t2,$t3;
let e$28=E();
return (($t1=e$28.tlForce)===undefined||$t1===false?(($t2=(($t3=e$28.anim)===undefined||$t3===false?$t3:e$28.hover))===undefined||$t2===false?$t2:inside(e$28.tlRect,e$28.hover.$[1],e$28.hover.$[2])):$t1);
};
let rgba=function(r$1,g$1,b,a){let $t1;
return $L.Color($set(new T(),{r:r$1,g:g$1,b:b,a:(($t1=a)===undefined||$t1===false?255:$t1)}));
};
let diamond=function(gc,x$2,y$1,s$4){gc.beginPath();
gc.moveTo(x$2,(y$1-s$4));
gc.lineTo((x$2+s$4),y$1);
gc.lineTo(x$2,(y$1+s$4));
gc.lineTo((x$2-s$4),y$1);
gc.closePath();
gc.fill();
};
T$0.draw=function(gc$1,y0,h,rows$1){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22,$t23,$t24,$t25,$t26,$t27,$t28,$t29,$t30,$t31;
let e$29=E();
let clip$7=T$0.clip();
let W$1=gc$1.width;
e$29.tlRect=$set(new T(),{x:0,y:y0,w:W$1,h:h});
let th=gc$1.measureText("Ag").height;
let face=C$0.color("window_face",60,60,66),text=C$0.color("button_normal_text",230,230,235);
gc$1.color=face;
gc$1.fillRect($L.Rectangle(0,y0,W$1,h));
e$29.tlButtons=new T();
let x$3=4;
let button=function(id$5,w,label$1,on,tip,act){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9;
let r$2=$set(new T(),{id:id$5,x:x$3,y:(y0+2),w:(($t1=w)===undefined||$t1===false?(gc$1.measureText(label$1).width+12):$t1),h:(HEAD-4),tip:tip,act:act,key:id$5});
$P(e$29.tlButtons,r$2);
let hot=(($t2=e$29.hover)===undefined||$t2===false?$t2:inside(r$2,e$29.hover.$[1],e$29.hover.$[2]));
C$0.rect(gc$1,(($t3=((($t4=on)!==undefined&&$t4!==false)?"buttonset_item_pushed":(($t5=hot)===undefined||$t5===false?$t5:"buttonset_item_hot")))===undefined||$t3===false?"buttonset_item_normal":$t3),$L.Rectangle(r$2.x,r$2.y,r$2.w,r$2.h),80,80,88);
gc$1.color=(($t6=(($t7=on)===undefined||$t7===false?$t7:C$0.color("button_selected_text",255,255,255)))===undefined||$t6===false?text:$t6);
if((($t8=label$1)!==undefined&&$t8!==false)){gc$1.fillText(label$1,(x$3+6),(r$2.y+Math.floor((((r$2.h-th))/2))));
}
x$3=((x$3+r$2.w)+2);
return($t9=r$2,$r=undefined,$t9);
};
let mid=function(r$3){return($r=[(r$3.x+(r$3.w/2)),((r$3.y+(r$3.h/2))-1)])[0];
};
let cx=($t1=[...$X(mid(button("prevkey",18,undefined,false,"Previous Key",function(){T$0.jump((-1));
$r=undefined;})))])[0],cy=$t1[1];
C$0.triangle(gc$1,(cx+1),cy,3,"left");
gc$1.fillRect($L.Rectangle((cx-5),(cy-3),1,7));
$t3=($t2=[...$X(mid(button("play",22,undefined,(e$29.playing!==undefined),"Play",T$0.play)))])[0];$t4=$t2[1];cx=$t3;cy=$t4;
if((($t5=e$29.playing)!==undefined&&$t5!==false)){gc$1.fillRect($L.Rectangle((cx-3),(cy-3),2,7));
gc$1.fillRect($L.Rectangle((cx+1),(cy-3),2,7));
}else{C$0.triangle(gc$1,cx,cy,4,"right");
}
$t7=($t6=[...$X(mid(button("nextkey",18,undefined,false,"Next Key",function(){T$0.jump(1);
$r=undefined;})))])[0];$t8=$t6[1];cx=$t7;cy=$t8;
C$0.triangle(gc$1,(cx-1),cy,3,"right");
gc$1.fillRect($L.Rectangle((cx+4),(cy-3),1,7));
x$3=(x$3+4);
gc$1.color=text;
let now$3=Math.floor(e$29.frame);
gc$1.fillText(($str(now$3)+("/"+$str(clip$7.len))),x$3,(y0+Math.floor((((HEAD-th))/2))));
x$3=((x$3+gc$1.measureText("000/000").width)+4);
let r$4=button("clips",(gc$1.measureText(clip$7.name).width+22),clip$7.name,false,"Animations",undefined);
C$0.triangle(gc$1,((r$4.x+r$4.w)-8),(r$4.y+(r$4.h/2)),3,"down");
button("settings",undefined,($str(clip$7.fps)+" fps"),false,"Animation Settings",T$0.settings);
button("loop",undefined,tr("Loop"),clip$7.loop,"Loop",function(){let $t1;
clip$7.loop=!(($t1=clip$7.loop)!==undefined&&$t1!==false);
C$0.save(tr("3D: animation settings"));
$r=undefined;});
x$3=(x$3+4);
button("key",undefined,tr("Insert Key"),false,"Insert Key",T$0.insertKey);
button("autokey",undefined,tr("Auto Key"),e$29.autokey,"Auto Key",function(){let $t1;
e$29.autokey=!(($t1=e$29.autokey)!==undefined&&$t1!==false);
$r=undefined;});
button("onion",undefined,tr("Onion Skin"),e$29.onion,"Onion Skin",function(){let $t1;
e$29.onion=!(($t1=e$29.onion)!==undefined&&$t1!==false);
$r=undefined;});
let gx=NAMES,gy=(y0+HEAD);
let avail=((W$1-gx)-4);
let cw=Math.max(7,Math.min(20,Math.floor((avail/clip$7.len))));
let cols=Math.min(clip$7.len,Math.floor((avail/cw)));
e$29.tlScroll=Math.max(0,Math.min((clip$7.len-cols),(($t9=e$29.tlScroll)===undefined||$t9===false?0:$t9)));
let first$1=e$29.tlScroll;
if(((($t10=e$29.playing)!==undefined&&$t10!==false)&&((now$3<=first$1)||(now$3>(first$1+cols))))){first$1=Math.max(0,Math.min((clip$7.len-cols),(now$3-1)));
e$29.tlScroll=first$1;
}
let tree$1=rowsOf(e$29.model,clip$7);
e$29.tlRow=Math.max(0,Math.min(($N(tree$1)-rows$1),(($t11=e$29.tlRow)===undefined||$t11===false?0:$t11)));
let g$2=$set(new T(),{x:gx,y:(gy+RULER),cw:cw,cols:cols,first:first$1,rows:rows$1,tree:tree$1});
e$29.tlGrid=g$2;
gc$1.color=rgba(38,38,44);
gc$1.fillRect($L.Rectangle(gx,gy,(cols*cw),(RULER+(rows$1*ROW))));
gc$1.color=rgba(175,175,185);
for(let c$5=1,c$5$e=cols;c$5<=c$5$e;c$5++){let f$6=(first$1+c$5);
let lx=(gx+(((c$5-1))*cw));
if(((f$6===1)||($mod(f$6,5)===0))){let t$1=$L.tostring(f$6);
let tw=gc$1.measureText(t$1).width;
if((((lx+tw)+1)<(gx+(cols*cw)))){gc$1.fillText(t$1,(lx+1),(gy+Math.floor((((RULER-th))/2))));
}
}
}
let selected=new T();
{const $i28a=C$0.selObjs().$;if($i28a!==undefined)for(let $i28=1;;$i28++){let o$11=$i28a[$i28];if(o$11===undefined)break;let _$22=$i28;$S_(selected,o$11,true);
}}
let drag=(($t12=(($t13=(($t14=e$29.tl)===undefined||$t14===false?$t14:(e$29.tl.kind==="keys")))===undefined||$t13===false?$t13:e$29.tl.df))===undefined||$t12===false?0:$t12);
for(let i$4=1,i$4$e=rows$1;i$4<=i$4$e;i$4++){let row=$G(tree$1,(i$4+e$29.tlRow));
let ry=(g$2.y+(((i$4-1))*ROW));
if((($t15=row)!==undefined&&$t15!==false)){gc$1.color=(($t16=(($t17=(($t18=$G(selected,row.o))===undefined||$t18===false?$t18:rgba(71,114,179)))===undefined||$t17===false?(($mod(i$4,2)===0)&&rgba(54,54,62)):$t17))===undefined||$t16===false?rgba(47,47,54):$t16);
gc$1.fillRect($L.Rectangle(0,ry,(NAMES-1),(ROW-1)));
gc$1.color=(($t19=(($t20=row.o.hidden)===undefined||$t20===false?$t20:rgba(130,130,138)))===undefined||$t19===false?rgba(235,235,240):$t19);
let name$1=row.o.name,left=(4+(Math.min(5,row.depth)*7));
while((($N(name$1)>1)&&(gc$1.measureText(name$1).width>((NAMES-left)-4)))){name$1=$S.sub(name$1, 1,(((($t21=$L.utf8.offset(name$1,(-1)))===undefined||$t21===false?$N(name$1):$t21))-1));
}
gc$1.fillText(name$1,left,(ry+Math.floor((((ROW-th))/2))));
if((row.depth>0)){gc$1.color=rgba(130,130,145);
gc$1.fillRect($L.Rectangle((left-5),ry,1,(ROW/2)));
gc$1.fillRect($L.Rectangle((left-5),(ry+(ROW/2)),3,1));
}
for(let c$6=1,c$6$e=cols;c$6<=c$6$e;c$6++){gc$1.color=(($t22=(($mod(((first$1+c$6)),5)===0)&&rgba(66,66,76)))===undefined||$t22===false?rgba(54,54,62):$t22);
gc$1.fillRect($L.Rectangle((gx+(((c$6-1))*cw)),ry,(cw-1),(ROW-1)));
}
}
}
if(((now$3>first$1)&&(now$3<=(first$1+cols)))){let lx$1=(gx+((((now$3-1)-first$1))*cw));
gc$1.color=rgba(71,114,179,130);
gc$1.fillRect($L.Rectangle(lx$1,gy,(cw-1),(RULER+(rows$1*ROW))));
gc$1.color=rgba(120,175,255);
gc$1.fillRect($L.Rectangle(lx$1,((gy+RULER)-2),(cw-1),2));
}
for(let i$5=1,i$5$e=rows$1;i$5<=i$5$e;i$5++){let row$1=$G(tree$1,(i$5+e$29.tlRow));
if((($t23=row$1)!==undefined&&$t23!==false)){let my=(((g$2.y+(((i$5-1))*ROW))+(ROW/2))-0.5);
let prev;
{const $i29a=A.keys(clip$7,(($t24=row$1.o.id)===undefined||$t24===false?0:$t24)).$;if($i29a!==undefined)for(let $i29=1;;$i29++){let k$9=$i29a[$i29];if(k$9===undefined)break;let _$23=$i29;let on$1=$G(e$29.ksel,($str(row$1.o.id)+(":"+$str(k$9.f))));
let f$7=((($t25=on$1)!==undefined&&$t25!==false)?Math.max(1,Math.min(clip$7.len,(k$9.f+drag))):k$9.f);
let mx=((gx+((((f$7-1)-first$1))*cw))+(((cw-1))/2));
if(((($t26=prev)!==undefined&&$t26!==false)&&(drag===0))){let a$1=Math.max(gx,prev),b$1=Math.min((gx+(cols*cw)),mx);
if((b$1>a$1)){gc$1.color=rgba(150,150,165,120);
gc$1.fillRect($L.Rectangle(a$1,my,(b$1-a$1),1));
}
}
prev=mx;
if(((f$7>first$1)&&(f$7<=(first$1+cols)))){gc$1.color=(($t27=(($t28=(($t29=on$1)===undefined||$t29===false?$t29:rgba(255,165,50)))===undefined||$t28===false?(($t30=row$1.paint)===undefined||$t30===false?$t30:rgba(255,130,175)):$t28))===undefined||$t27===false?rgba(235,235,240):$t27);
if((k$9.e==="step")){gc$1.fillRect($L.Rectangle((mx-2),(my-2),5,5));
}else if((k$9.e==="spline")){gc$1.fillRect($L.Rectangle((mx-1),(my-3),3,7));
gc$1.fillRect($L.Rectangle((mx-3),(my-1),7,3));
gc$1.fillRect($L.Rectangle((mx-2),(my-2),5,5));
}else{diamond(gc$1,mx,my,4);
}
if((k$9.e==="linear")){gc$1.color=rgba(40,40,46);
diamond(gc$1,mx,my,2);
}
}
}}
}
}
if(((($t31=e$29.tl)!==undefined&&$t31!==false)&&(e$29.tl.kind==="box"))){let b$2=e$29.tl;
gc$1.color=rgba(255,255,255,170);
gc$1.strokeRect($L.Rectangle(Math.min(b$2.x0,b$2.x1),Math.min(b$2.y0,b$2.y1),Math.abs((b$2.x1-b$2.x0)),Math.abs((b$2.y1-b$2.y0))));
}
gc$1.color=rgba(120,120,132);
if((cols<clip$7.len)){let full=(cols*cw);
gc$1.fillRect($L.Rectangle((gx+((full*first$1)/clip$7.len)),((y0+h)-2),((full*cols)/clip$7.len),2));
}
if((rows$1<$N(tree$1))){let full$1=(rows$1*ROW);
gc$1.fillRect($L.Rectangle((W$1-3),(g$2.y+((full$1*e$29.tlRow)/$N(tree$1))),2,((full$1*rows$1)/$N(tree$1))));
}
};
T$0.overlay=function(gc$2,V,W$2){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17;
let e$30=E();
let ids$1=A.byId(e$30.model);
let at=function(o$12){let $t1,$t2;
let P=A.origin(o$12);
let w$1=(($t1=W$2)===undefined||$t1===false?$t1:$G(W$2,o$12.id));
if(!(($t2=w$1)!==undefined&&$t2!==false)){return C$0.proj(V,P.$[1],P.$[2],P.$[3]);
}
return C$0.proj(V,...$X(A.move(w$1,P.$[1],P.$[2],P.$[3])));
};
if((((((($t1=e$30.onion)!==undefined&&$t1!==false)&&(($t2=T$0.posing())!==undefined&&$t2!==false))&&!(($t3=e$30.playing)!==undefined&&$t3!==false))&&!(($t4=e$30.drag)!==undefined&&$t4!==false))&&!(($t5=e$30.modal)!==undefined&&$t5!==false))){let clip$8=T$0.clip(),now$4=Math.floor(e$30.frame);
let before,after;
{const $i30a=A.keyFrames(clip$8).$;if($i30a!==undefined)for(let $i30=1;;$i30++){let f$8=$i30a[$i30];if(f$8===undefined)break;let _$24=$i30;if((f$8<now$4)){before=f$8;
}else if(((f$8>now$4)&&!(($t6=after)!==undefined&&$t6!==false))){after=f$8;
}
}}
{const $i31a=new T([undefined,new T([undefined,before,255,90,90]),new T([undefined,after,90,150,255])]).$;if($i31a!==undefined)for(let $i31=1;;$i31++){let s$5=$i31a[$i31];if(s$5===undefined)break;let _$25=$i31;if((($t7=s$5.$[1])!==undefined&&$t7!==false)){let m$1=A.posed(e$30.model,clip$8,s$5.$[1],undefined);
gc$2.color=rgba(s$5.$[2],s$5.$[3],s$5.$[4],150);
gc$2.beginPath();
{const $i32a=C$0.outline(V,m$1).$;if($i32a!==undefined)for(let $i32=1;;$i32++){let l$1=$i32a[$i32];if(l$1===undefined)break;let _$26=$i32;gc$2.moveTo(l$1.$[1],l$1.$[2]);
gc$2.lineTo(l$1.$[3],l$1.$[4]);
}}
gc$2.stroke();
}
}}
}
{const $i33a=C$0.selObjs().$;if($i33a!==undefined)for(let $i33=1;;$i33++){let o$13=$i33a[$i33];if(o$13===undefined)break;let _$27=$i33;if((((($t8=T$0.posing())!==undefined&&$t8!==false)||(($t9=o$13.pivot)!==undefined&&$t9!==false))||(($t10=o$13.parent)!==undefined&&$t10!==false))){let x$4=($t11=[...$X(at(o$13))])[0],y$2=$t11[1];
let p=(($t12=o$13.parent)===undefined||$t12===false?$t12:$G(ids$1,o$13.parent));
if(((($t13=x$4)!==undefined&&$t13!==false)&&(($t14=p)!==undefined&&$t14!==false))){let px=($t15=[...$X(at(p))])[0],py=$t15[1];
if((($t16=px)!==undefined&&$t16!==false)){gc$2.color=rgba(255,165,50,130);
gc$2.beginPath();
gc$2.moveTo(x$4,y$2);
gc$2.lineTo(px,py);
gc$2.stroke();
}
}
if((($t17=x$4)!==undefined&&$t17!==false)){gc$2.color=rgba(30,30,36);
gc$2.fillRect($L.Rectangle((Math.floor(x$4)-3),(Math.floor(y$2)-3),6,6));
gc$2.color=rgba(255,165,50);
gc$2.fillRect($L.Rectangle((Math.floor(x$4)-2),(Math.floor(y$2)-2),4,4));
}
}
}}
};
let cellAt=function(x$5,y$3){let $t1;
let g$3=E().tlGrid;
let f$9=((g$3.first+Math.floor((((x$5-g$3.x))/g$3.cw)))+1);
let i$6=(Math.floor((((y$3-g$3.y))/ROW))+1);
let row$2=(($t1=(((i$6>=1)&&(i$6<=g$3.rows))&&$G(g$3.tree,(i$6+E().tlRow))))===undefined||$t1===false?undefined:$t1);
return($r=[Math.max(1,Math.min(T$0.clip().len,f$9)),row$2,((x$5>=g$3.x)&&(x$5<(g$3.x+(g$3.cols*g$3.cw))))])[0];
};
T$0.down=function(ev){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22,$t23,$t24,$t25,$t26,$t27,$t28,$t29,$t30;
let e$31=E();
{const $i34a=(($t1=e$31.tlButtons)===undefined||$t1===false?new T():$t1).$;if($i34a!==undefined)for(let $i34=1;;$i34++){let r$5=$i34a[$i34];if(r$5===undefined)break;let _$28=$i34;if((($t2=inside(r$5,ev.x,ev.y))!==undefined&&$t2!==false)){if((r$5.id==="clips")){C$0.openMenu(menuClips(),r$5.x,(r$5.y+r$5.h));
}else{C$0.later(r$5.act);
}
{$r=undefined;return;}
}
}}
let g$4=e$31.tlGrid;
if((!(($t3=g$4)!==undefined&&$t3!==false)||(ev.y<(g$4.y-RULER)))){{$r=undefined;return;}
}
T$0.stop();
let f$10=($t4=[...$X(cellAt(ev.x,ev.y))])[0],row$3=$t4[1],onGrid=$t4[2];
if((ev.x<g$4.x)){if((!(($t5=row$3)!==undefined&&$t5!==false)||(($t6=row$3.paint)!==undefined&&$t6!==false))){{$r=undefined;return;}
}
if((($t7=row$3.o.locked)!==undefined&&$t7!==false)){e$31.msg=tr("%s is locked",row$3.o.name);
{$r=undefined;return;}
}
let list$8=C$0.selObjs(),had=false;
if(!(($t8=ev.shiftKey)!==undefined&&$t8!==false)){list$8=new T();
}
{const $i35a=list$8.$;if($i35a!==undefined)for(let $i35=1;;$i35++){let o$14=$i35a[$i35];if(o$14===undefined)break;let i$7=$i35;if((o$14===row$3.o)){had=true;
$L.table.remove(list$8,i$7);
break;
}
}}
if(!(($t9=had)!==undefined&&$t9!==false)){$P(list$8,row$3.o);
}
C$0.selectObjs(list$8,(($t10=(!(($t11=had)!==undefined&&$t11!==false)&&row$3.o))===undefined||$t10===false?undefined:$t10));
return($t12=C$0.repaint(),$r=undefined,$t12);
}
if(!(($t13=onGrid)!==undefined&&$t13!==false)){{$r=undefined;return;}
}
e$31.drag="tl";
if((ev.y<g$4.y)){e$31.ksel=new T();
e$31.tl=$set(new T(),{kind:"scrub"});
return($t14=T$0.setFrame(f$10),$r=undefined,$t14);
}
let key$1=(($t15=row$3)===undefined||$t15===false?$t15:A.keyAt(T$0.clip(),row$3.o.id,f$10));
let name$2=(($t16=key$1)===undefined||$t16===false?$t16:($str(row$3.o.id)+(":"+$str(f$10))));
if((ev.button===$L.MouseButton.RIGHT)){e$31.drag=undefined;
if(((($t17=key$1)!==undefined&&$t17!==false)&&!(($t18=$G(e$31.ksel,name$2))!==undefined&&$t18!==false))){e$31.ksel=$tab(new T(),[[name$2,true]]);
}
T$0.setFrame(f$10);
return($t19=C$0.openMenu(menuKeys(),ev.x,ev.y),$r=undefined,$t19);
}
if((($t20=key$1)!==undefined&&$t20!==false)){if((($t21=ev.shiftKey)!==undefined&&$t21!==false)){$S_(e$31.ksel,name$2,(!(($t22=$G(e$31.ksel,name$2))!==undefined&&$t22!==false)||undefined));
e$31.drag=undefined;
return($t23=C$0.repaint(),$r=undefined,$t23);
}
if(!(($t24=$G(e$31.ksel,name$2))!==undefined&&$t24!==false)){e$31.ksel=$tab(new T(),[[name$2,true]]);
}
if((!(($t25=row$3.paint)!==undefined&&$t25!==false)&&!(($t26=row$3.o.locked)!==undefined&&$t26!==false))){C$0.selectObjs(new T([undefined,row$3.o]));
}
T$0.setFrame(f$10);
e$31.tl=$set(new T(),{kind:"keys",f0:f$10,df:0});
}else{if(!(($t27=ev.shiftKey)!==undefined&&$t27!==false)){e$31.ksel=new T();
}
if((((($t28=row$3)!==undefined&&$t28!==false)&&!(($t29=row$3.paint)!==undefined&&$t29!==false))&&!(($t30=row$3.o.locked)!==undefined&&$t30!==false))){C$0.selectObjs(new T([undefined,row$3.o]));
}
T$0.setFrame(f$10);
e$31.tl=$set(new T(),{kind:"box",x0:ev.x,y0:ev.y,x1:ev.x,y1:ev.y});
}
$r=undefined;};
T$0.move=function(ev$1){let $t1,$t2,$t3,$t4;
let e$32=E();
let d$3=e$32.tl;
if((!(($t1=d$3)!==undefined&&$t1!==false)||!(($t2=e$32.tlGrid)!==undefined&&$t2!==false))){{$r=undefined;return;}
}
let f$11=cellAt(ev$1.x,ev$1.y);
if((d$3.kind==="scrub")){T$0.setFrame(f$11);
}else if((d$3.kind==="keys")){d$3.df=(f$11-d$3.f0);
e$32.dlg.repaint();
}else{$t3=ev$1.x;$t4=ev$1.y;d$3.x1=$t3;d$3.y1=$t4;
e$32.dlg.repaint();
}
$r=undefined;};
T$0.up=function(){let $t1,$t2;
let e$33=E();
let d$4=e$33.tl;
e$33.tl=undefined;
if(!(($t1=d$4)!==undefined&&$t1!==false)){{$r=undefined;return;}
}
if(((d$4.kind==="keys")&&(d$4.df!==0))){keySel(A.moveKeys(T$0.clip(),selectedKeys(),d$4.df));
C$0.save(tr("3D: move keys"));
T$0.setFrame((d$4.f0+d$4.df));
}else if(((d$4.kind==="box")&&((Math.abs((d$4.x1-d$4.x0))>3)||(Math.abs((d$4.y1-d$4.y0))>3)))){let g$5=e$33.tlGrid;
let x0=Math.min(d$4.x0,d$4.x1),x1=Math.max(d$4.x0,d$4.x1),y0$1=Math.min(d$4.y0,d$4.y1),y1=Math.max(d$4.y0,d$4.y1);
for(let i$8=1,i$8$e=g$5.rows;i$8<=i$8$e;i$8++){let row$4=$G(g$5.tree,(i$8+e$33.tlRow));
let my$1=(g$5.y+(((i$8-0.5))*ROW));
if((((($t2=row$4)!==undefined&&$t2!==false)&&(my$1>=(y0$1-(ROW/2))))&&(my$1<=(y1+(ROW/2))))){{const $i36a=A.keys(T$0.clip(),row$4.o.id).$;if($i36a!==undefined)for(let $i36=1;;$i36++){let k$10=$i36a[$i36];if(k$10===undefined)break;let _$29=$i36;let mx$1=(g$5.x+((((k$10.f-0.5)-g$5.first))*g$5.cw));
if(((mx$1>=x0)&&(mx$1<=x1))){$S_(e$33.ksel,($str(row$4.o.id)+(":"+$str(k$10.f))),true);
}
}}
}
}
}
$r=undefined;};
T$0.wheel=function(ev$2){let $t1,$t2,$t3,$t4;
let e$34=E();
let d$5=((((($t1=ev$2.deltaY)===undefined||$t1===false?0:$t1))>0)?1:(-1));
let g$6=e$34.tlGrid;
if((((($t2=g$6)!==undefined&&$t2!==false)&&($N(g$6.tree)>g$6.rows))&&!(($t3=ev$2.shiftKey)!==undefined&&$t3!==false))){e$34.tlRow=(e$34.tlRow+d$5);
}else{e$34.tlScroll=(((($t4=e$34.tlScroll)===undefined||$t4===false?0:$t4))+(d$5*3));
}
e$34.dlg.repaint();
};
return T$0;
},
unwrap: function(){let U=new T();
let normalize=function(x,y,z){let l=Math.sqrt((((x*x)+(y*y))+(z*z)));
if((l<1e-12)){return($r=[0,0,1])[0];
}
return($r=[(x/l),(y/l),(z/l)])[0];
};
U.faceNormal=function(verts,face){let nx=0,ny=0,nz=0;
let vs=face.v;
let n=$N(vs);
for(let i=1,i$e=n;i<=i$e;i++){let a=$G(verts,$G(vs,i)),b=$G(verts,$G(vs,($mod(i,n)+1)));
nx=(nx+(((a.$[2]-b.$[2]))*((a.$[3]+b.$[3]))));
ny=(ny+(((a.$[3]-b.$[3]))*((a.$[1]+b.$[1]))));
nz=(nz+(((a.$[1]-b.$[1]))*((a.$[2]+b.$[2]))));
}
return normalize(nx,ny,nz);
};
let basis=function(nx$1,ny$1,nz$1){let $t1;
if((Math.abs(ny$1)>0.999)){let s=((ny$1>0)?(-1):1);
return($r=[new T([undefined,1,0,0]),new T([undefined,0,0,s])])[0];
}
let ex=($t1=[...$X(normalize(nz$1,0,(-nx$1)))])[0],ey=$t1[1],ez=$t1[2];
let ux=((ny$1*ez)-(nz$1*ey));
let uy=((nz$1*ex)-(nx$1*ez));
let uz=((nx$1*ey)-(ny$1*ex));
return($r=[new T([undefined,ex,ey,ez]),new T([undefined,ux,uy,uz])])[0];
};
let find=function(p,i$1){let $t1;
while(($G(p,i$1)!==i$1)){$S_(p,i$1,$G(p,$G(p,i$1)));
i$1=$G(p,i$1);
}
return($t1=i$1,$r=undefined,$t1);
};
let buildIslands=function(obj,density,only){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9;
let verts$1=obj.verts,faces=obj.faces;
let normals=new T();
{const $i0a=faces.$;if($i0a!==undefined)for(let $i0=1;;$i0++){let f=$i0a[$i0];if(f===undefined)break;let fi=$i0;$S_(normals,fi,new T([undefined,...$X(U.faceNormal(verts$1,f))]));
}}
let parent=new T();
for(let fi$1=1,fi$1$e=$N(faces);fi$1<=fi$1$e;fi$1++){$S_(parent,fi$1,fi$1);
}
let edges=new T();
{const $i1a=faces.$;if($i1a!==undefined)for(let $i1=1;;$i1++){let f$1=$i1a[$i1];if(f$1===undefined)break;let fi$2=$i1;nextface$l:{
if(((($t1=only)!==undefined&&$t1!==false)&&!(($t2=$G(only,fi$2))!==undefined&&$t2!==false))){break nextface$l;
}
let n$1=$N(f$1.v);
for(let i$2=1,i$2$e=n$1;i$2<=i$2$e;i$2++){let a$1=$G(f$1.v,i$2),b$1=$G(f$1.v,($mod(i$2,n$1)+1));
if((a$1>b$1)){$t3=b$1;$t4=a$1;a$1=$t3;b$1=$t4;
}
let key=((a$1*65536)+b$1);
let other=$G(edges,key);
if((($t5=other)!==undefined&&$t5!==false)){let na=$G(normals,fi$2),nb=$G(normals,other);
if(((((na.$[1]*nb.$[1])+(na.$[2]*nb.$[2]))+(na.$[3]*nb.$[3]))>0.9995)){let ra=find(parent,fi$2),rb=find(parent,other);
if((ra!==rb)){$S_(parent,ra,rb);
}
}
}else{$S_(edges,key,fi$2);
}
}
}
}}
let groups=new T(),order=new T();
for(let fi$3=1,fi$3$e=$N(faces);fi$3<=fi$3$e;fi$3++){continue$l:{
if(((($t6=only)!==undefined&&$t6!==false)&&!(($t7=$G(only,fi$3))!==undefined&&$t7!==false))){break continue$l;
}
let r=find(parent,fi$3);
if(!(($t8=$G(groups,r))!==undefined&&$t8!==false)){$S_(groups,r,new T());
$P(order,r);
}
$L.table.insert($G(groups,r),fi$3);
}
}
let islands=new T();
{const $i2a=order.$;if($i2a!==undefined)for(let $i2=1;;$i2++){let r$1=$i2a[$i2];if(r$1===undefined)break;let _=$i2;let list=$G(groups,r$1);
let n$2=$G(normals,list.$[1]);
let e1=($t9=[...$X(basis(n$2.$[1],n$2.$[2],n$2.$[3]))])[0],up=$t9[1];
let minA=$L.math.huge,minB=$L.math.huge;
let raw=new T();
{const $i3a=list.$;if($i3a!==undefined)for(let $i3=1;;$i3++){let fi$4=$i3a[$i3];if(fi$4===undefined)break;let _$1=$i3;let cs=new T();
{const $i4a=$G(faces,fi$4).v.$;if($i4a!==undefined)for(let $i4=1;;$i4++){let vi=$i4a[$i4];if(vi===undefined)break;let k=$i4;let p$1=$G(verts$1,vi);
let a$2=(((((p$1.$[1]*e1.$[1])+(p$1.$[2]*e1.$[2]))+(p$1.$[3]*e1.$[3])))*density);
let b$2=((-((((p$1.$[1]*up.$[1])+(p$1.$[2]*up.$[2]))+(p$1.$[3]*up.$[3]))))*density);
$S_(cs,k,new T([undefined,a$2,b$2]));
if((a$2<minA)){minA=a$2;
}
if((b$2<minB)){minB=b$2;
}
}}
$S_(raw,fi$4,cs);
}}
let oa=Math.floor((minA+1e-4)),ob=Math.floor((minB+1e-4));
let w=1,h=1;
let corners=new T();
{const $i5t=raw;for(const $i5 of $K($i5t)){let cs$1=$G($i5t,$i5);if(cs$1===undefined)continue;let fi$5=$i5;let out=new T();
{const $i6a=cs$1.$;if($i6a!==undefined)for(let $i6=1;;$i6++){let c=$i6a[$i6];if(c===undefined)break;let k$1=$i6;let lu=Math.floor(((c.$[1]-oa)+0.5));
let lv=Math.floor(((c.$[2]-ob)+0.5));
$S_(out,k$1,new T([undefined,lu,lv]));
if((lu>w)){w=lu;
}
if((lv>h)){h=lv;
}
}}
$S_(corners,fi$5,out);
}}
$P(islands,$set(new T(),{faces:list,w:w,h:h,corners:corners}));
}}
return islands;
};
let occupancy=function(model,skip,texW,texH,pad){let $t1,$t2,$t3;
let occ=new T();
{const $i7a=model.objects.$;if($i7a!==undefined)for(let $i7=1;;$i7++){let o=$i7a[$i7];if(o===undefined)break;let _$2=$i7;let sk=$G(skip,o);
if((sk!==true)){{const $i8a=o.faces.$;if($i8a!==undefined)for(let $i8=1;;$i8++){let f$2=$i8a[$i8];if(f$2===undefined)break;let fi$6=$i8;if(((($t1=f$2.uv)!==undefined&&$t1!==false)&&!((($t2=sk)!==undefined&&$t2!==false)&&(($t3=$G(sk,fi$6))!==undefined&&$t3!==false)))){let mnu=$L.math.huge,mnv=$L.math.huge,mxu=(-$L.math.huge),mxv=(-$L.math.huge);
{const $i9a=f$2.uv.$;if($i9a!==undefined)for(let $i9=1;;$i9++){let c$1=$i9a[$i9];if(c$1===undefined)break;let _$3=$i9;if((c$1.$[1]<mnu)){mnu=c$1.$[1];
}
if((c$1.$[2]<mnv)){mnv=c$1.$[2];
}
if((c$1.$[1]>mxu)){mxu=c$1.$[1];
}
if((c$1.$[2]>mxv)){mxv=c$1.$[2];
}
}}
let x0=Math.max(0,Math.floor(mnu)),y0=Math.max(0,Math.floor(mnv));
let x1=Math.min((texW-1),((Math.ceil(mxu)-1)+pad));
let y1=Math.min((texH-1),((Math.ceil(mxv)-1)+pad));
for(let y$1=y0,y$1$e=y1;y$1<=y$1$e;y$1++){for(let x$1=x0,x$1$e=x1;x$1<=x$1$e;x$1++){$S_(occ,((y$1*texW)+x$1),true);
}
}
}
}}
}
}}
return occ;
};
let fits=function(occ$1,texW$1,x$2,y$2,w$1,h$1){let $t1;
for(let yy=y$2,yy$e=((y$2+h$1)-1);yy<=yy$e;yy++){let row=(yy*texW$1);
for(let xx=x$2,xx$e=((x$2+w$1)-1);xx<=xx$e;xx++){if((($t1=$G(occ$1,(row+xx)))!==undefined&&$t1!==false)){return false;
}
}
}
return true;
};
let place=function(occ$2,texW$2,texH$1,w$2,h$2){let $t1,$t2,$t3;
for(let y$3=0,y$3$e=(texH$1-h$2);y$3<=y$3$e;y$3++){for(let x$3=0,x$3$e=(texW$2-w$2);x$3<=x$3$e;x$3++){if((!(($t1=$G(occ$2,((y$3*texW$2)+x$3)))!==undefined&&$t1!==false)&&(($t2=fits(occ$2,texW$2,x$3,y$3,w$2,h$2))!==undefined&&$t2!==false))){for(let yy$1=y$3,yy$1$e=((y$3+h$2)-1);yy$1<=yy$1$e;yy$1++){for(let xx$1=x$3,xx$1$e=((x$3+w$2)-1);xx$1<=xx$1$e;xx$1++){$S_(occ$2,((yy$1*texW$2)+xx$1),true);
}
}
return($r=[x$3,y$3])[0];
}
}
}
return($t3=undefined,$r=undefined,$t3);
};
U.unwrap=function(model$1,objs,density$1,pad$1,faceSets){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12;
density$1=(($t1=(($t2=density$1)===undefined||$t2===false?model$1.density:$t2))===undefined||$t1===false?16:$t1);
pad$1=(($t3=pad$1)===undefined||$t3===false?1:$t3);
let texW$3=model$1.texW,texH$2=model$1.texH;
let skip$1=new T();
{const $i10a=objs.$;if($i10a!==undefined)for(let $i10=1;;$i10++){let o$1=$i10a[$i10];if(o$1===undefined)break;let _$4=$i10;$S_(skip$1,o$1,(($t4=((($t5=faceSets)===undefined||$t5===false?$t5:$G(faceSets,o$1))))===undefined||$t4===false?true:$t4));
}}
let d=density$1;
while((d>=1)){let occ$3=occupancy(model$1,skip$1,texW$3,texH$2,pad$1);
let all=new T();
{const $i11a=objs.$;if($i11a!==undefined)for(let $i11=1;;$i11++){let o$2=$i11a[$i11];if(o$2===undefined)break;let _$5=$i11;{const $i12a=buildIslands(o$2,d,(($t6=(($t7=faceSets)===undefined||$t7===false?$t7:$G(faceSets,o$2)))===undefined||$t6===false?undefined:$t6)).$;if($i12a!==undefined)for(let $i12=1;;$i12++){let isl=$i12a[$i12];if(isl===undefined)break;let _$6=$i12;isl.obj=o$2;
$P(all,isl);
}}
}}
$L.table.sort(all,function(a$3,b$3){let $t1,$t2;
if((a$3.h!==b$3.h)){return($t1=(a$3.h>b$3.h),$r=undefined,$t1);
}
return($t2=(a$3.w>b$3.w),$r=undefined,$t2);
});
let ok=true;
{const $i13a=all.$;if($i13a!==undefined)for(let $i13=1;;$i13++){let isl$1=$i13a[$i13];if(isl$1===undefined)break;let _$7=$i13;if((((isl$1.w+pad$1)>texW$3)||((isl$1.h+pad$1)>texH$2))){ok=false;
break;
}
let x$4=($t8=[...$X(place(occ$3,texW$3,texH$2,(isl$1.w+pad$1),(isl$1.h+pad$1)))])[0],y$4=$t8[1];
if(!(($t9=x$4)!==undefined&&$t9!==false)){ok=false;
break;
}
$t10=x$4;$t11=y$4;isl$1.x=$t10;isl$1.y=$t11;
}}
if((($t12=ok)!==undefined&&$t12!==false)){{const $i14a=all.$;if($i14a!==undefined)for(let $i14=1;;$i14++){let isl$2=$i14a[$i14];if(isl$2===undefined)break;let _$8=$i14;{const $i15t=isl$2.corners;for(const $i15 of $K($i15t)){let cs$2=$G($i15t,$i15);if(cs$2===undefined)continue;let fi$7=$i15;let uv=new T();
{const $i16a=cs$2.$;if($i16a!==undefined)for(let $i16=1;;$i16++){let c$2=$i16a[$i16];if(c$2===undefined)break;let k$2=$i16;$S_(uv,k$2,new T([undefined,(isl$2.x+c$2.$[1]),(isl$2.y+c$2.$[2])]));
}}
$G(isl$2.obj.faces,fi$7).uv=uv;
}}
}}
return($r=[true,d])[0];
}
if((d<=1)){break;
}
d=Math.max(1,Math.floor((d*0.75)));
}
return($r=[false,0])[0];
};
return U;
},
uvedit: function(){let P=new T();
let C$0,V,tr;
P.init=function(ctx,ops,t){let $t1,$t2,$t3;
$t1=ctx;$t2=ops;$t3=t;C$0=$t1;V=$t2;tr=$t3;
};
let E=function(){let $t1;
return($t1=C$0.state(),$r=undefined,$t1);
};
let MODES=new T([undefined,new T([undefined,"vert","Vertex Select"]),new T([undefined,"edge","Edge Select"]),new T([undefined,"face","Face Select"])]);
let BTN=new T([undefined,new T([undefined,"turn","Turn 90Â°"]),new T([undefined,"flipx","Flip X"]),new T([undefined,"flipy","Flip Y"]),new T([undefined,"smaller","x 1/2"]),new T([undefined,"bigger","x 2"]),new T([undefined,"carry","Move Paint"])]);
P.width=function(total){let $t1,$t2;
return($t1=((($t2=E().uv)!==undefined&&$t2!==false)?Math.max(180,Math.min(420,Math.floor(total/2))):0),$r=undefined,$t1);
};
P.over=function(x,y){let $t1,$t2,$t3,$t4,$t5;
let r=E().uvRect;
return($t1=(($t2=(($t3=(($t4=(($t5=r)===undefined||$t5===false?$t5:(x>=r.x)))===undefined||$t4===false?$t4:(y>=r.y)))===undefined||$t3===false?$t3:(x<(r.x+r.w))))===undefined||$t2===false?$t2:(y<(r.y+r.h))),$r=undefined,$t1);
};
let picked=function(){let $t1,$t2,$t3;
let e=E(),o=C$0.active();
let l=new T();
if((($t1=o)!==undefined&&$t1!==false)){{const $i0t=e.fsel;for(const $i0 of $K($i0t)){let $i0v=$G($i0t,$i0);if($i0v===undefined)continue;let fi=$i0;if(((($t2=$G(o.faces,fi))!==undefined&&$t2!==false)&&(($t3=$G(o.faces,fi).uv)!==undefined&&$t3!==false))){$P(l,$G(o.faces,fi));
}
}}
}
return($r=[l,o])[0];
};
let mode=function(){let $t1,$t2;
return($t1=(($t2=E().uvMode)===undefined||$t2===false?"face":$t2),$r=undefined,$t1);
};
let corners=function(){let $t1,$t2,$t3,$t4,$t5,$t6,$t7;
let e$1=E(),o$1=C$0.active();
if((!(($t1=e$1.uvSel)!==undefined&&$t1!==false)||(e$1.uvFor!==e$1.sel))){$t2=new T();$t3=e$1.sel;e$1.uvSel=$t2;e$1.uvFor=$t3;
}
{const $i1t=e$1.uvSel;for(const $i1 of $K($i1t)){let $i1v=$G($i1t,$i1);if($i1v===undefined)continue;let s=$i1;let f=(($t4=o$1)===undefined||$t4===false?$t4:$G(o$1.faces,Math.floor(s/1000)));
if(!(((($t5=f)!==undefined&&$t5!==false)&&(($t6=f.uv)!==undefined&&$t6!==false))&&(($t7=$G(f.uv,$mod(s,1000)))!==undefined&&$t7!==false))){$S_(e$1.uvSel,s,undefined);
}
}}
return($r=[e$1.uvSel,o$1])[0];
};
let on=function(p){let $t1,$t2;
let set=E().uvSel;
{const $i2a=p.corners.$;if($i2a!==undefined)for(let $i2=1;;$i2++){let s$1=$i2a[$i2];if(s$1===undefined)break;let _=$i2;if((($t1=$G(set,s$1))!==undefined&&$t1!==false)){return($t2=true,$r=undefined,$t2);
}
}}
$r=undefined;};
P.setMode=function(m){let $t1,$t2,$t3;
let e$2=E();
$t1=m;$t2=undefined;$t3=undefined;e$2.uvMode=$t1;e$2.uvSel=$t2;e$2.msg=$t3;
};
P.all=function(yes){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
if((mode()==="face")){return($t1=false,$r=undefined,$t1);
}
let set$1=($t2=[...$X(corners())])[0],o$2=$t2[1];
let had=$L.next(set$1);
{const $i3t=set$1;for(const $i3 of $K($i3t)){let $i3v=$G($i3t,$i3);if($i3v===undefined)continue;let s$2=$i3;$S_(set$1,s$2,undefined);
}}
if((((($t3=yes)!==undefined&&$t3!==false)&&(($t4=o$2)!==undefined&&$t4!==false))&&!((($t5=had)!==undefined&&$t5!==false)&&(($t6=E().uvAll)!==undefined&&$t6!==false)))){{const $i4a=o$2.faces.$;if($i4a!==undefined)for(let $i4=1;;$i4++){let f$1=$i4a[$i4];if(f$1===undefined)break;let fi$1=$i4;{const $i5a=(($t7=f$1.uv)===undefined||$t7===false?new T():$t7).$;if($i5a!==undefined)for(let $i5=1;;$i5++){let $i5v=$i5a[$i5];if($i5v===undefined)break;let k=$i5;$S_(set$1,((fi$1*1000)+k),true);
}}
}}
}
E().uvAll=($L.next(set$1)!==undefined);
return($t8=true,$r=undefined,$t8);
};
let place=function(r$1){let $t1,$t2,$t3;
let e$3=E();
let spr=e$3.sprite;
let head=(((($t1=e$3.uvHead)===undefined||$t1===false?22:$t1))+2);
let top=(r$1.y+head);
let fit=Math.min((((r$1.w-12))/spr.width),((((r$1.h-head)-6))/spr.height));
let z=(fit*((($t2=e$3.uvZoom)===undefined||$t2===false?1:$t2)));
e$3.uvPan=(($t3=e$3.uvPan)===undefined||$t3===false?new T([undefined,0,0]):$t3);
return($r=[(((r$1.x+(r$1.w/2))-((spr.width*z)/2))+e$3.uvPan.$[1]),(((top+(((r$1.h-head))/2))-((spr.height*z)/2))+e$3.uvPan.$[2]),z])[0];
};
P.draw=function(gc,x$1,y$1,w,h){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21;
let e$4=E();
let r$2=$set(new T(),{x:x$1,y:y$1,w:w,h:h});
e$4.uvRect=r$2;
gc.save();
gc.beginPath();
gc.rect($L.Rectangle(x$1,y$1,w,h));
gc.clip();
gc.color=$L.Color($set(new T(),{r:48,g:46,b:54}));
gc.fillRect($L.Rectangle(x$1,y$1,w,h));
let ox=($t1=[...$X(place(r$2))])[0],oy=$t1[1],z$1=$t1[2];
let sw=e$4.sprite.width,sh=e$4.sprite.height;
gc.color=$L.Color($set(new T(),{r:78,g:76,b:86}));
gc.fillRect($L.Rectangle(ox,oy,(sw*z$1),(sh*z$1)));
if((($t2=e$4.texImg)!==undefined&&$t2!==false)){gc.drawImage(e$4.texImg,$L.Rectangle(0,0,sw,sh),$L.Rectangle(Math.floor(ox),Math.floor(oy),Math.floor((sw*z$1)),Math.floor((sh*z$1))));
}
let sel=new T();
let list=($t3=[...$X(picked())])[0],act=$t3[1];
{const $i6a=list.$;if($i6a!==undefined)for(let $i6=1;;$i6++){let f$2=$i6a[$i6];if(f$2===undefined)break;let _$1=$i6;$S_(sel,f$2,true);
}}
for(let pass=1,pass$e=2;pass<=pass$e;pass++){gc.color=(($t4=((pass===1)&&$L.Color($set(new T(),{r:255,g:255,b:255,a:70}))))===undefined||$t4===false?$L.Color($set(new T(),{r:255,g:170,b:40})):$t4);
gc.beginPath();
{const $i7a=(($t5=((pass===1)&&e$4.model.objects))===undefined||$t5===false?new T([undefined,act]):$t5).$;if($i7a!==undefined)for(let $i7=1;;$i7++){let o$3=$i7a[$i7];if(o$3===undefined)break;let _$2=$i7;if(!(($t6=o$3.hidden)!==undefined&&$t6!==false)){{const $i8a=o$3.faces.$;if($i8a!==undefined)for(let $i8=1;;$i8++){let f$3=$i8a[$i8];if(f$3===undefined)break;let _$3=$i8;if(((($t7=f$3.uv)!==undefined&&$t7!==false)&&((pass===1)||(($t8=$G(sel,f$3))!==undefined&&$t8!==false)))){for(let k$1=1,k$1$e=$N(f$3.uv);k$1<=k$1$e;k$1++){let a=$G(f$3.uv,k$1),b=$G(f$3.uv,($mod(k$1,$N(f$3.uv))+1));
gc.moveTo((ox+(a.$[1]*z$1)),(oy+(a.$[2]*z$1)));
gc.lineTo((ox+(b.$[1]*z$1)),(oy+(b.$[2]*z$1)));
}
}
}}
}
}}
gc.stroke();
}
let m$1=mode();
if((((m$1!=="face")&&(($t9=act)!==undefined&&$t9!==false))&&!(($t10=act.hidden)!==undefined&&$t10!==false))){corners();
let pts=($t11=[...$X(V.points(act))])[0],lines=$t11[1];
gc.color=$L.Color($set(new T(),{r:255,g:160,b:50}));
gc.strokeWidth=2;
gc.beginPath();
{const $i9a=lines.$;if($i9a!==undefined)for(let $i9=1;;$i9++){let l$1=$i9a[$i9];if(l$1===undefined)break;let _$4=$i9;if(((($t12=on(l$1.$[1]))!==undefined&&$t12!==false)&&(($t13=on(l$1.$[2]))!==undefined&&$t13!==false))){gc.moveTo((ox+(l$1.$[1].x*z$1)),(oy+(l$1.$[1].y*z$1)));
gc.lineTo((ox+(l$1.$[2].x*z$1)),(oy+(l$1.$[2].y*z$1)));
}
}}
gc.stroke();
gc.strokeWidth=1;
{const $i10a=(($t14=((m$1==="vert")&&pts))===undefined||$t14===false?new T():$t14).$;if($i10a!==undefined)for(let $i10=1;;$i10++){let p$1=$i10a[$i10];if(p$1===undefined)break;let _$5=$i10;let a$1=on(p$1);
gc.color=$L.Color($set(new T(),{r:20,g:20,b:30}));
gc.fillRect($L.Rectangle((Math.floor((ox+(p$1.x*z$1)))-3),(Math.floor((oy+(p$1.y*z$1)))-3),6,6));
gc.color=(($t15=(($t16=a$1)===undefined||$t16===false?$t16:$L.Color($set(new T(),{r:255,g:160,b:50}))))===undefined||$t15===false?$L.Color($set(new T(),{r:225,g:225,b:235})):$t15);
gc.fillRect($L.Rectangle((Math.floor((ox+(p$1.x*z$1)))-2),(Math.floor((oy+(p$1.y*z$1)))-2),4,4));
}}
let b$1=(($t17=e$4.uvDrag)===undefined||$t17===false?$t17:e$4.uvDrag.box);
if((($t18=b$1)!==undefined&&$t18!==false)){gc.color=$L.Color($set(new T(),{r:255,g:255,b:255,a:200}));
gc.strokeRect($L.Rectangle(Math.min(b$1.$[1],b$1.$[3]),Math.min(b$1.$[2],b$1.$[4]),Math.abs((b$1.$[3]-b$1.$[1])),Math.abs((b$1.$[4]-b$1.$[2]))));
}
}
e$4.uvBtns=new T();
let bx=(x$1+3),by=(y$1+2);
let add=function(id,bw,tip){let $t1,$t2;
if((((bx+bw)>((x$1+w)-2))&&(bx>(x$1+3)))){$t1=(x$1+3);$t2=(by+20);bx=$t1;by=$t2;
}
let q=$set(new T(),{id:id,x:bx,y:by,w:bw,h:18,tip:tip});
$P(e$4.uvBtns,q);
bx=((bx+bw)+2);
$r=undefined;};
{const $i11a=MODES.$;if($i11a!==undefined)for(let $i11=1;;$i11++){let b$2=$i11a[$i11];if(b$2===undefined)break;let _$6=$i11;add(b$2.$[1],20,b$2.$[2]);
}}
{const $i12a=(($t19=((m$1==="face")&&BTN))===undefined||$t19===false?new T():$t19).$;if($i12a!==undefined)for(let $i12=1;;$i12++){let b$3=$i12a[$i12];if(b$3===undefined)break;let _$7=$i12;add(b$3.$[1],(gc.measureText(tr(b$3.$[2])).width+10));
}}
e$4.uvHead=((by+20)-y$1);
gc.color=C$0.color("window_face",60,60,66);
gc.fillRect($L.Rectangle(x$1,y$1,w,e$4.uvHead));
{const $i13a=e$4.uvBtns.$;if($i13a!==undefined)for(let $i13=1;;$i13++){let q$1=$i13a[$i13];if(q$1===undefined)break;let i=$i13;let pushed=((q$1.id===m$1)||((q$1.id==="carry")&&e$4.uvCarry));
C$0.rect(gc,((($t20=pushed)!==undefined&&$t20!==false)?"buttonset_item_pushed":"buttonset_item_normal"),$L.Rectangle(q$1.x,q$1.y,q$1.w,q$1.h),80,80,88);
if((i<=$N(MODES))){if((($t21=pushed)!==undefined&&$t21!==false)){gc.color=$L.Color($set(new T(),{r:71,g:114,b:179,a:255}));
gc.fillRect($L.Rectangle((q$1.x+1),(q$1.y+1),(q$1.w-2),(q$1.h-3)));
}
gc.drawImage($G(C$0.icons(),q$1.id),(q$1.x+2),(q$1.y+1));
}else{gc.color=C$0.color("button_normal_text",230,230,235);
gc.fillText(tr($G(BTN,(i-$N(MODES))).$[2]),(q$1.x+5),(q$1.y+5));
}
}}
gc.restore();
};
let lift=function(list$1){let $t1,$t2,$t3,$t4;
let e$5=E();
let cel=(($t1=e$5.sprite.layers.$[1])===undefined||$t1===false?$t1:C$0.cel());
if((!(($t2=cel)!==undefined&&$t2!==false)||!(($t3=e$5.uvCarry)!==undefined&&$t3!==false))){return undefined;
}
let x0=($t4=[...$X(V.bounds(list$1))])[0],y0=$t4[1],x1=$t4[2],y1=$t4[3];
return $set(new T(),{x0:x0,y0:y0,w:Math.max(1,Math.ceil((x1-x0))),h:Math.max(1,Math.ceil((y1-y0))),cel:cel});
};
let drop=function(l$2,list$2,kind){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12;
if(!(($t1=l$2)!==undefined&&$t1!==false)){return;
}
let e$6=E(),cel$1=l$2.cel;
let full=$L.Image(e$6.sprite.width,e$6.sprite.height,e$6.sprite.colorMode);
full.drawImage(cel$1.image,cel$1.position);
let cut=$L.Image(full,$L.Rectangle(l$2.x0,l$2.y0,l$2.w,l$2.h));
let x0$1=($t2=[...$X(V.bounds(list$2))])[0],y0$1=$t2[1],x1$1=$t2[2],y1$1=$t2[3];
let nw=Math.max(1,Math.ceil((x1$1-x0$1))),nh=Math.max(1,Math.ceil((y1$1-y0$1)));
let new$0=$L.Image(nw,nh,full.colorMode);
for(let y$2=0,y$2$e=(nh-1);y$2<=y$2$e;y$2++){for(let x$2=0,x$2$e=(nw-1);x$2<=x$2$e;x$2++){let sx,sy;
if((kind==="turn")){$t3=y$2;$t4=((l$2.h-1)-x$2);sx=$t3;sy=$t4;
}else if((kind==="flipx")){$t5=((l$2.w-1)-x$2);$t6=y$2;sx=$t5;sy=$t6;
}else if((kind==="flipy")){$t7=x$2;$t8=((l$2.h-1)-y$2);sx=$t7;sy=$t8;
}else{$t9=Math.floor((x$2*l$2.w)/nw);$t10=Math.floor((y$2*l$2.h)/nh);sx=$t9;sy=$t10;
}
if(((((sx>=0)&&(sy>=0))&&(sx<l$2.w))&&(sy<l$2.h))){new$0.drawPixel(x$2,y$2,cut.getPixel(sx,sy));
}
}
}
for(let y$3=0,y$3$e=(l$2.h-1);y$3<=y$3$e;y$3++){for(let x$3=0,x$3$e=(l$2.w-1);x$3<=x$3$e;x$3++){full.drawPixel((l$2.x0+x$3),(l$2.y0+y$3),full.spec.transparentColor);
}
}
for(let y$4=0,y$4$e=(nh-1);y$4<=y$4$e;y$4++){for(let x$4=0,x$4$e=(nw-1);x$4<=x$4$e;x$4++){full.drawPixel((x0$1+x$4),(y0$1+y$4),new$0.getPixel(x$4,y$4));
}
}
$t11=full;$t12=$L.Point(0,0);cel$1.image=$t11;cel$1.position=$t12;
};
let commit=function(l$3,list$3,kind$1){$L.app.transaction(tr("3D: move uv"),function(){drop(l$3,list$3,kind$1);
C$0.save(tr("3D: move uv"));
$r=undefined;});
E().texDirty=true;
};
let inside=function(p$2,x$5,y$5){let $t1;
return($t1=V.inside(p$2,x$5,y$5),$r=undefined,$t1);
};
let segDist=function(x$6,y$6,x1$2,y1$2,x2,y2){let $t1;
let dx=(x2-x1$2),dy=(y2-y1$2);
let l$4=((dx*dx)+(dy*dy));
let t$1=((l$4>0)?Math.max(0,Math.min(1,((((((x$6-x1$2))*dx)+(((y$6-y1$2))*dy)))/l$4))):0);
return($t1=Math.sqrt((Math.pow((((x$6-x1$2)-(dx*t$1))),2)+Math.pow((((y$6-y1$2)-(dy*t$1))),2))),$r=undefined,$t1);
};
let nearest=function(o$4,x$7,y$7){let $t1,$t2,$t3,$t4,$t5,$t6;
let ox$1=($t1=[...$X(place(E().uvRect))])[0],oy$1=$t1[1],z$2=$t1[2];
let pts$1=($t2=[...$X(V.points(o$4))])[0],lines$1=$t2[1];
let best,bd=8;
if((mode()==="vert")){{const $i14a=pts$1.$;if($i14a!==undefined)for(let $i14=1;;$i14++){let p$3=$i14a[$i14];if(p$3===undefined)break;let _$8=$i14;let d=Math.sqrt((Math.pow((((ox$1+(p$3.x*z$2))-x$7)),2)+Math.pow((((oy$1+(p$3.y*z$2))-y$7)),2)));
if((d<bd)){$t3=new T([undefined,p$3]);$t4=d;best=$t3;bd=$t4;
}
}}
}else{{const $i15a=lines$1.$;if($i15a!==undefined)for(let $i15=1;;$i15++){let l$5=$i15a[$i15];if(l$5===undefined)break;let _$9=$i15;let d$1=segDist(x$7,y$7,(ox$1+(l$5.$[1].x*z$2)),(oy$1+(l$5.$[1].y*z$2)),(ox$1+(l$5.$[2].x*z$2)),(oy$1+(l$5.$[2].y*z$2)));
if((d$1<bd)){$t5=l$5;$t6=d$1;best=$t5;bd=$t6;
}
}}
}
return best;
};
let pointDown=function(ev){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17,$t18,$t19,$t20,$t21,$t22,$t23;
let e$7=E();
let set$2=($t1=[...$X(corners())])[0],o$5=$t1[1];
let hit=(($t2=(($t3=o$5)===undefined||$t3===false?$t3:!(($t4=o$5.hidden)!==undefined&&$t4!==false)))===undefined||$t2===false?$t2:nearest(o$5,ev.x,ev.y));
if(!(($t5=hit)!==undefined&&$t5!==false)){let ox$2=($t6=[...$X(place(e$7.uvRect))])[0],oy$2=$t6[1],z$3=$t6[2];
let u=(((ev.x-ox$2))/z$3),v=(((ev.y-oy$2))/z$3);
let own=false,other;
{const $i16a=e$7.model.objects.$;if($i16a!==undefined)for(let $i16=1;;$i16++){let x$8=$i16a[$i16];if(x$8===undefined)break;let _$10=$i16;{const $i17a=(((($t7=x$8.hidden)!==undefined&&$t7!==false)||(($t8=x$8.locked)!==undefined&&$t8!==false))?new T():x$8.faces).$;if($i17a!==undefined)for(let $i17=1;;$i17++){let f$4=$i17a[$i17];if(f$4===undefined)break;let _$11=$i17;if(((($t9=f$4.uv)!==undefined&&$t9!==false)&&(($t10=inside(f$4.uv,u,v))!==undefined&&$t10!==false))){if((x$8===o$5)){own=true;
}else{other=(($t11=other)===undefined||$t11===false?x$8:$t11);
}
}
}}
}}
if(((($t12=other)!==undefined&&$t12!==false)&&!(($t13=own)!==undefined&&$t13!==false))){C$0.pick(other,new T());
return;
}
if(!(($t14=ev.shiftKey)!==undefined&&$t14!==false)){{const $i18t=set$2;for(const $i18 of $K($i18t)){let $i18v=$G($i18t,$i18);if($i18v===undefined)continue;let s$3=$i18;$S_(set$2,s$3,undefined);
}}
}
$t15="uv";$t16=$set(new T(),{box:new T([undefined,ev.x,ev.y,ev.x,ev.y])});e$7.drag=$t15;e$7.uvDrag=$t16;
return;
}
let had$1=true;
{const $i19a=hit.$;if($i19a!==undefined)for(let $i19=1;;$i19++){let p$4=$i19a[$i19];if(p$4===undefined)break;let _$12=$i19;if(!(($t17=on(p$4))!==undefined&&$t17!==false)){had$1=false;
}
}}
if((($t18=ev.shiftKey)!==undefined&&$t18!==false)){{const $i20a=hit.$;if($i20a!==undefined)for(let $i20=1;;$i20++){let p$5=$i20a[$i20];if(p$5===undefined)break;let _$13=$i20;{const $i21a=p$5.corners.$;if($i21a!==undefined)for(let $i21=1;;$i21++){let s$4=$i21a[$i21];if(s$4===undefined)break;let _$14=$i21;$S_(set$2,s$4,(!(($t19=had$1)!==undefined&&$t19!==false)||undefined));
}}
}}
return;
}
if(!(($t20=had$1)!==undefined&&$t20!==false)){{const $i22t=set$2;for(const $i22 of $K($i22t)){let $i22v=$G($i22t,$i22);if($i22v===undefined)continue;let s$5=$i22;$S_(set$2,s$5,undefined);
}}
{const $i23a=hit.$;if($i23a!==undefined)for(let $i23=1;;$i23++){let p$6=$i23a[$i23];if(p$6===undefined)break;let _$15=$i23;{const $i24a=p$6.corners.$;if($i24a!==undefined)for(let $i24=1;;$i24++){let s$6=$i24a[$i24];if(s$6===undefined)break;let _$16=$i24;$S_(set$2,s$6,true);
}}
}}
}
let _$17=($t21=[...$X(place(e$7.uvRect))])[0],_$18=$t21[1],z$4=$t21[2];
$t22="uv";$t23=$set(new T(),{x:ev.x,y:ev.y,z:z$4,at:new T([undefined,0,0]),obj:o$5,set:set$2});e$7.drag=$t22;e$7.uvDrag=$t23;
};
P.down=function(ev$1){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17;
let e$8=E();
if((ev$1.button!==$L.MouseButton.LEFT)){$t1="uv";$t2=$set(new T(),{pan:true,x:ev$1.x,y:ev$1.y});e$8.drag=$t1;e$8.uvDrag=$t2;
{$r=undefined;return;}
}
{const $i25a=(($t3=e$8.uvBtns)===undefined||$t3===false?new T():$t3).$;if($i25a!==undefined)for(let $i25=1;;$i25++){let b$4=$i25a[$i25];if(b$4===undefined)break;let _$19=$i25;if(((((ev$1.x>=b$4.x)&&(ev$1.x<(b$4.x+b$4.w)))&&(ev$1.y>=b$4.y))&&(ev$1.y<(b$4.y+b$4.h)))){if((((b$4.id==="vert")||(b$4.id==="edge"))||(b$4.id==="face"))){return($t4=P.setMode(b$4.id),$r=undefined,$t4);
}
if((b$4.id==="carry")){e$8.uvCarry=!(($t5=e$8.uvCarry)!==undefined&&$t5!==false);
{$r=undefined;return;}
}
let list$4=picked();
if(($N(list$4)===0)){e$8.msg=tr("Click a face in the texture first");
{$r=undefined;return;}
}
let l$6=lift(list$4);
if((($t6=V.change(list$4,b$4.id,e$8.sprite.width,e$8.sprite.height))!==undefined&&$t6!==false)){commit(l$6,list$4,b$4.id);
}else{e$8.msg=tr("It does not fit in the texture");
}
{$r=undefined;return;}
}
}}
if((mode()!=="face")){return($t7=pointDown(ev$1),$r=undefined,$t7);
}
let ox$3=($t8=[...$X(place(e$8.uvRect))])[0],oy$3=$t8[1],z$5=$t8[2];
let u$1=(((ev$1.x-ox$3))/z$5),v$1=(((ev$1.y-oy$3))/z$5);
let act$1=C$0.active();
let order=new T([undefined,act$1]);
{const $i26a=e$8.model.objects.$;if($i26a!==undefined)for(let $i26=1;;$i26++){let o$6=$i26a[$i26];if(o$6===undefined)break;let _$20=$i26;if((o$6!==act$1)){$P(order,o$6);
}
}}
{const $i27a=order.$;if($i27a!==undefined)for(let $i27=1;;$i27++){let o$7=$i27a[$i27];if(o$7===undefined)break;let _$21=$i27;if((!(($t9=o$7.hidden)!==undefined&&$t9!==false)&&!(($t10=o$7.locked)!==undefined&&$t10!==false))){{const $i28a=o$7.faces.$;if($i28a!==undefined)for(let $i28=1;;$i28++){let f$5=$i28a[$i28];if(f$5===undefined)break;let fi$2=$i28;if(((($t11=f$5.uv)!==undefined&&$t11!==false)&&(($t12=inside(f$5.uv,u$1,v$1))!==undefined&&$t12!==false))){if(!((o$7===act$1)&&(($t13=$G(e$8.fsel,fi$2))!==undefined&&$t13!==false))){C$0.pick(o$7,((($t14=ev$1.altKey)!==undefined&&$t14!==false)?$tab(new T(),[[fi$2,true]]):V.island(o$7,fi$2)),(($t15=ev$1.shiftKey)===undefined||$t15===false?$t15:(o$7===act$1)));
}
let list$5=picked();
$t16="uv";$t17=$set(new T(),{x:ev$1.x,y:ev$1.y,z:z$5,list:list$5,at:new T([undefined,0,0]),paint:lift(list$5)});e$8.drag=$t16;e$8.uvDrag=$t17;
{$r=undefined;return;}
}
}}
}
}}
C$0.pick(undefined);
$r=undefined;};
P.move=function(ev$2){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9,$t10,$t11,$t12,$t13,$t14,$t15,$t16,$t17;
let e$9=E();
let d$2=e$9.uvDrag;
if((($t1=d$2.pan)!==undefined&&$t1!==false)){$t2=((e$9.uvPan.$[1]+ev$2.x)-d$2.x);$t3=((e$9.uvPan.$[2]+ev$2.y)-d$2.y);$S_(e$9.uvPan,1,$t2);$S_(e$9.uvPan,2,$t3);
$t4=ev$2.x;$t5=ev$2.y;d$2.x=$t4;d$2.y=$t5;
}else if((($t6=d$2.box)!==undefined&&$t6!==false)){$t7=ev$2.x;$t8=ev$2.y;$S_(d$2.box,3,$t7);$S_(d$2.box,4,$t8);
}else{let wx=Math.floor(((((ev$2.x-d$2.x))/d$2.z)+0.5)),wy=Math.floor(((((ev$2.y-d$2.y))/d$2.z)+0.5));
if(((wx!==d$2.at.$[1])||(wy!==d$2.at.$[2]))){let mx,my;
if((($t9=d$2.set)!==undefined&&$t9!==false)){$t11=($t10=[...$X(V.slide(d$2.obj,d$2.set,(wx-d$2.at.$[1]),(wy-d$2.at.$[2]),e$9.sprite.width,e$9.sprite.height))])[0];$t12=$t10[1];mx=$t11;my=$t12;
}else{$t14=($t13=[...$X(V.move(d$2.list,(wx-d$2.at.$[1]),(wy-d$2.at.$[2]),e$9.sprite.width,e$9.sprite.height))])[0];$t15=$t13[1];mx=$t14;my=$t15;
}
$t16=(d$2.at.$[1]+mx);$t17=(d$2.at.$[2]+my);$S_(d$2.at,1,$t16);$S_(d$2.at,2,$t17);
e$9.msg=$L.string.format("U %d  V %d",d$2.at.$[1],d$2.at.$[2]);
}
}
$r=undefined;};
P.up=function(){let $t1,$t2,$t3,$t4,$t5,$t6,$t7;
let e$10=E();
let d$3=e$10.uvDrag;
e$10.uvDrag=undefined;
if(((($t1=d$3)!==undefined&&$t1!==false)&&(($t2=d$3.box)!==undefined&&$t2!==false))){let ox$4=($t3=[...$X(place(e$10.uvRect))])[0],oy$4=$t3[1],z$6=$t3[2];
let b$5=d$3.box,set$3=($t4=[...$X(corners())])[0],o$8=$t4[1];
let x0$2=Math.min(b$5.$[1],b$5.$[3]),x1$3=Math.max(b$5.$[1],b$5.$[3]),y0$2=Math.min(b$5.$[2],b$5.$[4]),y1$3=Math.max(b$5.$[2],b$5.$[4]);
if(((($t5=o$8)!==undefined&&$t5!==false)&&((((x1$3-x0$2)+y1$3)-y0$2)>4))){{const $i29a=(V.points(o$8)).$;if($i29a!==undefined)for(let $i29=1;;$i29++){let p$7=$i29a[$i29];if(p$7===undefined)break;let _$22=$i29;let x$9=(ox$4+(p$7.x*z$6)),y$8=(oy$4+(p$7.y*z$6));
if(((((x$9>=x0$2)&&(x$9<=x1$3))&&(y$8>=y0$2))&&(y$8<=y1$3))){{const $i30a=p$7.corners.$;if($i30a!==undefined)for(let $i30=1;;$i30++){let s$7=$i30a[$i30];if(s$7===undefined)break;let _$23=$i30;$S_(set$3,s$7,true);
}}
}
}}
}
}else if((((($t6=d$3)!==undefined&&$t6!==false)&&(($t7=d$3.at)!==undefined&&$t7!==false))&&((d$3.at.$[1]!==0)||(d$3.at.$[2]!==0)))){commit(d$3.paint,d$3.list);
}
$r=undefined;};
P.wheel=function(ev$3){let $t1,$t2;
let e$11=E();
e$11.uvZoom=Math.max(0.5,Math.min(16,(((($t1=e$11.uvZoom)===undefined||$t1===false?1:$t1))*(((((($t2=ev$3.deltaY)===undefined||$t2===false?0:$t2))<0)?1.2:(1/1.2))))));
};
return P;
},
uvops: function(){let V=new T();
V.bounds=function(list){let $t1,$t2,$t3,$t4,$t5;
let x0=$L.math.huge,y0=$L.math.huge,x1=(-$L.math.huge),y1=(-$L.math.huge);
{const $i0a=list.$;if($i0a!==undefined)for(let $i0=1;;$i0++){let f=$i0a[$i0];if(f===undefined)break;let _=$i0;{const $i1a=(($t1=f.uv)===undefined||$t1===false?new T():$t1).$;if($i1a!==undefined)for(let $i1=1;;$i1++){let c=$i1a[$i1];if(c===undefined)break;let _$1=$i1;$t2=Math.min(x0,c.$[1]);$t3=Math.min(y0,c.$[2]);$t4=Math.max(x1,c.$[1]);$t5=Math.max(y1,c.$[2]);x0=$t2;y0=$t3;x1=$t4;y1=$t5;
}}
}}
return($r=[x0,y0,x1,y1])[0];
};
V.island=function(obj,fi){let $t1,$t2,$t3,$t4;
let at=new T();
let key=function(v,c$1){let $t1;
return($t1=($str(v)+(":"+($str(c$1.$[1])+(","+$str(c$1.$[2]))))),$r=undefined,$t1);
};
{const $i2a=obj.faces.$;if($i2a!==undefined)for(let $i2=1;;$i2++){let f$1=$i2a[$i2];if(f$1===undefined)break;let i=$i2;{const $i3a=(($t1=f$1.uv)===undefined||$t1===false?new T():$t1).$;if($i3a!==undefined)for(let $i3=1;;$i3++){let c$2=$i3a[$i3];if(c$2===undefined)break;let k=$i3;let s=key($G(f$1.v,k),c$2);
$S_(at,s,(($t2=$G(at,s))===undefined||$t2===false?new T():$t2));
$L.table.insert($G(at,s),i);
}}
}}
let seen=$tab(new T(),[[fi,true]]),todo=new T([undefined,fi]);
while(($N(todo)>0)){let f$2=$G(obj.faces,$L.table.remove(todo));
{const $i4a=(($t3=f$2.uv)===undefined||$t3===false?new T():$t3).$;if($i4a!==undefined)for(let $i4=1;;$i4++){let c$3=$i4a[$i4];if(c$3===undefined)break;let k$1=$i4;{const $i5a=$G(at,key($G(f$2.v,k$1),c$3)).$;if($i5a!==undefined)for(let $i5=1;;$i5++){let i$1=$i5a[$i5];if(i$1===undefined)break;let _$2=$i5;if(!(($t4=$G(seen,i$1))!==undefined&&$t4!==false)){$S_(seen,i$1,true);
$P(todo,i$1);
}
}}
}}
}
return seen;
};
let each=function(list$1,fn){let $t1,$t2,$t3,$t4;
{const $i6a=list$1.$;if($i6a!==undefined)for(let $i6=1;;$i6++){let f$3=$i6a[$i6];if(f$3===undefined)break;let _$3=$i6;{const $i7a=(($t1=f$3.uv)===undefined||$t1===false?new T():$t1).$;if($i7a!==undefined)for(let $i7=1;;$i7++){let c$4=$i7a[$i7];if(c$4===undefined)break;let _$4=$i7;$t3=($t2=[...$X(fn(c$4.$[1],c$4.$[2]))])[0];$t4=$t2[1];$S_(c$4,1,$t3);$S_(c$4,2,$t4);
}}
}}
};
let round=function(v$1){return Math.floor((v$1+0.5));
};
V.move=function(list$2,dx,dy,w,h){let $t1;
let x0$1=($t1=[...$X(V.bounds(list$2))])[0],y0$1=$t1[1],x1$1=$t1[2],y1$1=$t1[3];
dx=Math.max((-x0$1),Math.min((w-x1$1),round(dx)));
dy=Math.max((-y0$1),Math.min((h-y1$1),round(dy)));
each(list$2,function(x,y){return($r=[(x+dx),(y+dy)])[0];
});
return($r=[dx,dy])[0];
};
V.change=function(list$3,kind,w$1,h$1){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8,$t9;
let x0$2=($t1=[...$X(V.bounds(list$3))])[0],y0$2=$t1[1],x1$2=$t1[2],y1$2=$t1[3];
let bw=(x1$2-x0$2),bh=(y1$2-y0$2);
let nw=bw,nh=bh;
if((kind==="turn")){$t2=bh;$t3=bw;nw=$t2;nh=$t3;
}else if((kind==="bigger")){$t4=(bw*2);$t5=(bh*2);nw=$t4;nh=$t5;
}else if((kind==="smaller")){$t6=Math.max(1,round((bw/2)));$t7=Math.max(1,round((bh/2)));nw=$t6;nh=$t7;
}
if(((nw>w$1)||(nh>h$1))){return($t8=false,$r=undefined,$t8);
}
let ox=Math.min(x0$2,(w$1-nw)),oy=Math.min(y0$2,(h$1-nh));
each(list$3,function(x$1,y$1){let $t1,$t2,$t3,$t4,$t5,$t6;
$t1=(x$1-x0$2);$t2=(y$1-y0$2);x$1=$t1;y$1=$t2;
if((kind==="turn")){$t3=(bh-y$1);$t4=x$1;x$1=$t3;y$1=$t4;
}else if((kind==="flipx")){x$1=(bw-x$1);
}else if((kind==="flipy")){y$1=(bh-y$1);
}else if(((nw!==bw)||(nh!==bh))){$t5=round(((x$1*nw)/Math.max(1,bw)));$t6=round(((y$1*nh)/Math.max(1,bh)));x$1=$t5;y$1=$t6;
}
return($r=[(ox+x$1),(oy+y$1)])[0];
});
return($t9=true,$r=undefined,$t9);
};
let key$1=function(v$2,c$5){let $t1;
return($t1=($str(v$2)+(":"+($str(c$5.$[1])+(","+$str(c$5.$[2]))))),$r=undefined,$t1);
};
V.points=function(obj$1){let $t1,$t2,$t3,$t4,$t5,$t6;
let of=new T(),list$4=new T(),lines=new T(),have=new T();
{const $i8a=obj$1.faces.$;if($i8a!==undefined)for(let $i8=1;;$i8++){let f$4=$i8a[$i8];if(f$4===undefined)break;let fi$1=$i8;{const $i9a=(($t1=f$4.uv)===undefined||$t1===false?new T():$t1).$;if($i9a!==undefined)for(let $i9=1;;$i9++){let c$6=$i9a[$i9];if(c$6===undefined)break;let k$2=$i9;let s$1=key$1($G(f$4.v,k$2),c$6);
if(!(($t2=$G(of,s$1))!==undefined&&$t2!==false)){$S_(of,s$1,$set(new T(),{x:c$6.$[1],y:c$6.$[2],corners:new T()}));
$P(list$4,$G(of,s$1));
}
$L.table.insert($G(of,s$1).corners,((fi$1*1000)+k$2));
}}
{const $i10a=(($t3=f$4.uv)===undefined||$t3===false?new T():$t3).$;if($i10a!==undefined)for(let $i10=1;;$i10++){let c$7=$i10a[$i10];if(c$7===undefined)break;let k$3=$i10;let n=($mod(k$3,$N(f$4.uv))+1);
let a=key$1($G(f$4.v,k$3),c$7),b=key$1($G(f$4.v,n),$G(f$4.uv,n));
if(((a!==b)&&!(($t4=$G(have,($str(a)+("/"+$str(b)))))!==undefined&&$t4!==false))){$t5=true;$t6=true;$S_(have,($str(a)+("/"+$str(b))),$t5);$S_(have,($str(b)+("/"+$str(a))),$t6);
$P(lines,new T([undefined,$G(of,a),$G(of,b)]));
}
}}
}}
return($r=[list$4,lines])[0];
};
V.slide=function(obj$2,set,dx$1,dy$1,w$2,h$2){let $t1,$t2,$t3;
let list$5=new T();
{const $i11t=set;for(const $i11 of $K($i11t)){let $i11v=$G($i11t,$i11);if($i11v===undefined)continue;let s$2=$i11;let f$5=$G(obj$2.faces,Math.floor(s$2/1000));
if((((($t1=f$5)!==undefined&&$t1!==false)&&(($t2=f$5.uv)!==undefined&&$t2!==false))&&(($t3=$G(f$5.uv,$mod(s$2,1000)))!==undefined&&$t3!==false))){$P(list$5,$G(f$5.uv,$mod(s$2,1000)));
}
}}
if(($N(list$5)===0)){return($r=[0,0])[0];
}
return V.move(new T([undefined,$set(new T(),{uv:list$5})]),dx$1,dy$1,w$2,h$2);
};
V.inside=function(p,x$2,y$2){let $t1,$t2;
let c$8=false;
for(let i$2=1,i$2$e=$N(p);i$2<=i$2$e;i$2++){let a$1=$G(p,i$2),b$1=$G(p,($mod(i$2,$N(p))+1));
if(((((a$1.$[2]>y$2))!==((b$1.$[2]>y$2)))&&(x$2<(((((b$1.$[1]-a$1.$[1]))*((y$2-a$1.$[2])))/((b$1.$[2]-a$1.$[2])))+a$1.$[1])))){c$8=!(($t1=c$8)!==undefined&&$t1!==false);
}
}
return($t2=c$8,$r=undefined,$t2);
};
return V;
},
viewcube: function(){let V=new T();
let tr;
V.init=function(t){tr=t;
};
let sqrt=$L.math.sqrt;
let TOP=$L.math.rad(89.9);
let FACES=new T([undefined,$set(new T(),{n:new T([undefined,0,0,1]),label:"FRONT",yaw:0,pitch:0,col:new T([undefined,70,110,200])}),$set(new T(),{n:new T([undefined,0,0,(-1)]),label:"BACK",yaw:$L.math.pi,pitch:0,col:new T([undefined,55,85,160])}),$set(new T(),{n:new T([undefined,1,0,0]),label:"RIGHT",yaw:($L.math.pi/2),pitch:0,col:new T([undefined,200,75,75])}),$set(new T(),{n:new T([undefined,(-1),0,0]),label:"LEFT",yaw:((-$L.math.pi)/2),pitch:0,col:new T([undefined,160,60,60])}),$set(new T(),{n:new T([undefined,0,1,0]),label:"TOP",yaw:0,pitch:TOP,col:new T([undefined,80,175,90])}),$set(new T(),{n:new T([undefined,0,(-1),0]),label:"BOTTOM",yaw:0,pitch:(-TOP),col:new T([undefined,60,130,70])})]);
V.FACES=FACES;
let faceCorners=function(n){let $t1,$t2,$t3,$t4,$t5,$t6;
let a,b;
if((n.$[1]!==0)){$t1=new T([undefined,0,1,0]);$t2=new T([undefined,0,0,1]);a=$t1;b=$t2;
}else if((n.$[2]!==0)){$t3=new T([undefined,1,0,0]);$t4=new T([undefined,0,0,1]);a=$t3;b=$t4;
}else{$t5=new T([undefined,1,0,0]);$t6=new T([undefined,0,1,0]);a=$t5;b=$t6;
}
let c=new T();
{const $i0a=new T([undefined,new T([undefined,(-1),(-1)]),new T([undefined,1,(-1)]),new T([undefined,1,1]),new T([undefined,(-1),1])]).$;if($i0a!==undefined)for(let $i0=1;;$i0++){let s=$i0a[$i0];if(s===undefined)break;let _=$i0;$P(c,new T([undefined,((n.$[1]+(a.$[1]*s.$[1]))+(b.$[1]*s.$[2])),((n.$[2]+(a.$[2]*s.$[1]))+(b.$[2]*s.$[2])),((n.$[3]+(a.$[3]*s.$[1]))+(b.$[3]*s.$[2]))]));
}}
return c;
};
let proj=function(S$0,p,cx,cy,r){let x=((p.$[1]*S$0.rx)+(p.$[3]*S$0.rz));
let y=(((p.$[1]*S$0.ux)+(p.$[2]*S$0.uy))+(p.$[3]*S$0.uz));
let z=(((p.$[1]*S$0.fx)+(p.$[2]*S$0.fy))+(p.$[3]*S$0.fz));
return($r=[(cx+(x*r)),(cy-(y*r)),z])[0];
};
V.layout=function(S$1,cx$1,cy$1,size){let $t1,$t2;
let r$1=((size/((2*sqrt(3))))*1.25);
let out=new T();
{const $i1a=FACES.$;if($i1a!==undefined)for(let $i1=1;;$i1++){let f=$i1a[$i1];if(f===undefined)break;let i=$i1;let facing=(-((((f.n.$[1]*S$1.fx)+(f.n.$[2]*S$1.fy))+(f.n.$[3]*S$1.fz))));
if((facing>0.02)){let pts=new T(),zsum=0;
{const $i2a=faceCorners(f.n).$;if($i2a!==undefined)for(let $i2=1;;$i2++){let c$1=$i2a[$i2];if(c$1===undefined)break;let _$1=$i2;let x$1=($t1=[...$X(proj(S$1,c$1,cx$1,cy$1,r$1))])[0],y$1=$t1[1],z$1=$t1[2];
$P(pts,new T([undefined,x$1,y$1]));
zsum=(zsum+z$1);
}}
let mx=($t2=[...$X(proj(S$1,f.n,cx$1,cy$1,r$1))])[0],my=$t2[1];
$P(out,$set(new T(),{i:i,face:f,pts:pts,z:zsum,facing:facing,mx:mx,my:my}));
}
}}
$L.table.sort(out,function(a$1,b$1){let $t1;
return($t1=(a$1.z>b$1.z),$r=undefined,$t1);
});
return out;
};
let inside=function(pts$1,x$2,y$2){let $t1,$t2;
let sign=0;
for(let k=1,k$e=$N(pts$1);k<=k$e;k++){let a$2=$G(pts$1,k),b$2=$G(pts$1,($mod(k,$N(pts$1))+1));
let cr=((((b$2.$[1]-a$2.$[1]))*((y$2-a$2.$[2])))-(((b$2.$[2]-a$2.$[2]))*((x$2-a$2.$[1]))));
if((cr!==0)){let s$1=((cr>0)?1:(-1));
if((sign===0)){sign=s$1;
}else if((s$1!==sign)){return($t1=false,$r=undefined,$t1);
}
}
}
return($t2=true,$r=undefined,$t2);
};
V.hit=function(lay,x$3,y$3){let $t1,$t2;
for(let k$1=$N(lay),k$1$e=1;k$1>=k$1$e;k$1+=(-1)){if((($t1=inside($G(lay,k$1).pts,x$3,y$3))!==undefined&&$t1!==false)){return($t2=$G(lay,k$1),$r=undefined,$t2);
}
}
$r=undefined;};
V.draw=function(gc,lay$1,hot,cx$2,cy$2,size$1){let $t1,$t2,$t3,$t4,$t5,$t6,$t7,$t8;
gc.color=$L.Color($set(new T(),{r:0,g:0,b:0,a:60}));
gc.beginPath();
let rr=(size$1*0.62);
for(let k$2=0,k$2$e=24;k$2<=k$2$e;k$2++){let a$3=(((k$2/24)*$L.math.pi)*2);
let x$4=(cx$2+(Math.cos(a$3)*rr)),y$4=(cy$2+(Math.sin(a$3)*rr));
if((k$2===0)){gc.moveTo(x$4,y$4);
}else{gc.lineTo(x$4,y$4);
}
}
gc.closePath();
gc.fill();
{const $i3a=lay$1.$;if($i3a!==undefined)for(let $i3=1;;$i3++){let L=$i3a[$i3];if(L===undefined)break;let _$2=$i3;let f$1=L.face;
let sh=(0.55+(0.45*L.facing));
let c$2=f$1.col;
let isHot=(($t1=hot)===undefined||$t1===false?$t1:(hot.i===L.i));
let cr$1=(c$2.$[1]*sh),cg=(c$2.$[2]*sh),cb=(c$2.$[3]*sh);
if((($t2=isHot)!==undefined&&$t2!==false)){$t3=245;$t4=210;$t5=70;cr$1=$t3;cg=$t4;cb=$t5;
}
gc.color=$L.Color($set(new T(),{r:Math.floor(cr$1),g:Math.floor(cg),b:Math.floor(cb),a:255}));
gc.beginPath();
{const $i4a=L.pts.$;if($i4a!==undefined)for(let $i4=1;;$i4++){let p$1=$i4a[$i4];if(p$1===undefined)break;let k$3=$i4;if((k$3===1)){gc.moveTo(p$1.$[1],p$1.$[2]);
}else{gc.lineTo(p$1.$[1],p$1.$[2]);
}
}}
gc.closePath();
gc.fill();
gc.color=$L.Color($set(new T(),{r:20,g:20,b:28,a:255}));
gc.strokeWidth=1;
gc.stroke();
}}
{const $i5a=lay$1.$;if($i5a!==undefined)for(let $i5=1;;$i5++){let L$1=$i5a[$i5];if(L$1===undefined)break;let _$3=$i5;let f$2=L$1.face;
let isHot$1=(($t6=hot)===undefined||$t6===false?$t6:(hot.i===L$1.i));
if((L$1.facing>0.35)){let m=gc.measureText(tr(f$2.label));
gc.color=(($t7=(($t8=isHot$1)===undefined||$t8===false?$t8:$L.Color($set(new T(),{r:30,g:30,b:30,a:255}))))===undefined||$t7===false?$L.Color($set(new T(),{r:255,g:255,b:255,a:255})):$t7);
gc.fillText(tr(f$2.label),Math.floor((L$1.mx-(m.width/2))),Math.floor((L$1.my-(m.height/2))));
}
}}
};
V.shortest=function(from,to){let d=$mod(((to-from)),((2*$L.math.pi)));
if((d>$L.math.pi)){d=(d-(2*$L.math.pi));
}
return (from+d);
};
return V;
}
};
start();
})();

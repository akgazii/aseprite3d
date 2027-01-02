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

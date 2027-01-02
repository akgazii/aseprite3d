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

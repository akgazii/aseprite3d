local U
local R = {}

local floor, ceil, min, max, sqrt, abs = math.floor, math.ceil, math.min, math.max, math.sqrt, math.abs

R.BG = { 95, 75, 94 }
R.FLOOR_A = { 190, 190, 196 }
R.FLOOR_B = { 128, 128, 136 }
R.FLOOR_SIZE = 2
R.FLOOR_CELL = 0.5
R.NEAR = 0.05
R.FACE_MUL = 100000

function R.init(unwrapModule) U = unwrapModule end

function R.newCamera()
  return { tx = 0, ty = 0.5, tz = 0, yaw = math.rad(35), pitch = math.rad(28), dist = 3.2, fov = math.rad(50), ortho = false }
end

function R.setup(cam, W, H)
  local cp, sp = math.cos(cam.pitch), math.sin(cam.pitch)
  local cy, sy = math.cos(cam.yaw), math.sin(cam.yaw)
  local ex = cam.tx + cam.dist * cp * sy
  local ey = cam.ty + cam.dist * sp
  local ez = cam.tz + cam.dist * cp * cy
  local fx, fy, fz = cam.tx - ex, cam.ty - ey, cam.tz - ez
  local fl = sqrt(fx * fx + fy * fy + fz * fz)
  fx, fy, fz = fx / fl, fy / fl, fz / fl
  local rx, rz = -fz, fx
  local rl = sqrt(rx * rx + rz * rz)
  if rl < 1e-9 then rx, rz, rl = 1, 0, 1 end
  rx, rz = rx / rl, rz / rl
  local ux, uy, uz = -rz * fy, rz * fx - rx * fz, rx * fy
  local t = math.tan(cam.fov / 2)
  return {
    W = W, H = H, ex = ex, ey = ey, ez = ez,
    fx = fx, fy = fy, fz = fz, rx = rx, ry = 0, rz = rz, ux = ux, uy = uy, uz = uz,
    focal = (H / 2) / t,
    oscale = (H / 2) / (cam.dist * t),
    ortho = cam.ortho,
  }
end

function R.toCam(S, x, y, z)
  local dx, dy, dz = x - S.ex, y - S.ey, z - S.ez
  return dx * S.rx + dz * S.rz,
         dx * S.ux + dy * S.uy + dz * S.uz,
         dx * S.fx + dy * S.fy + dz * S.fz
end

function R.project(S, cx, cy, cz)
  if S.ortho then
    return S.W / 2 + cx * S.oscale, S.H / 2 - cy * S.oscale
  end
  return S.W / 2 + cx * S.focal / cz, S.H / 2 - cy * S.focal / cz
end

function R.worldPerPixel(S, cz)
  if S.ortho then return 1 / S.oscale end
  return max(cz, R.NEAR) / S.focal
end

function R.ray(S, sx, sy)
  local px = (sx - S.W / 2)
  local py = (S.H / 2 - sy)
  if S.ortho then
    local k = 1 / S.oscale
    local ox = S.ex + S.rx * px * k + S.ux * py * k
    local oy = S.ey + S.ry * px * k + S.uy * py * k
    local oz = S.ez + S.rz * px * k + S.uz * py * k
    return ox, oy, oz, S.fx, S.fy, S.fz
  end
  local dx = S.fx + (S.rx * px + S.ux * py) / S.focal
  local dy = S.fy + (S.ry * px + S.uy * py) / S.focal
  local dz = S.fz + (S.rz * px + S.uz * py) / S.focal
  local l = sqrt(dx * dx + dy * dy + dz * dz)
  return S.ex, S.ey, S.ez, dx / l, dy / l, dz / l
end

local unpack16 = "<" .. ("I4"):rep(16)

-- P[i] = 0xAABBGGRR. Pass the previous result to only decode the rows that changed,
-- "changed" collects the texels that are different until somebody clears it.
function R.decodeImage(img, prev)
  local w, h = img.width, img.height
  local b = img.bytes
  local same = prev and prev.w == w and prev.h == h
  if same and prev.bytes == b then return prev end
  local P = same and prev.P or {}
  local changed = same and (prev.changed or {}) or nil
  local unpack = string.unpack
  local stride = w * 4
  for y = 0, h - 1 do
    local from = y * stride + 1
    if not same or b:sub(from, from + stride - 1) ~= prev.bytes:sub(from, from + stride - 1) then
      local i, last = y * w + 1, y * w + w
      local j = from
      if changed then
        for k = i, last do
          local p = unpack("<I4", b, j)
          if P[k] ~= p then P[k], changed[k] = p, true end
          j = j + 4
        end
        i = last + 1
      end
      while i + 15 <= last do
        P[i], P[i + 1], P[i + 2], P[i + 3], P[i + 4], P[i + 5], P[i + 6], P[i + 7],
        P[i + 8], P[i + 9], P[i + 10], P[i + 11], P[i + 12], P[i + 13], P[i + 14], P[i + 15] = unpack(unpack16, b, j)
        i, j = i + 16, j + 64
      end
      while i <= last do
        P[i] = unpack("<I4", b, j)
        i, j = i + 1, j + 4
      end
    end
  end
  return { w = w, h = h, P = P, bytes = b, changed = changed }
end

local function rgbString(r, g, b) return string.char(r, g, b, 255) end

-- pixel value -> shaded RGBA string, one table per shade
local shadeCache, shadeCount = {}, 0
local function shadeTable(shade)
  local t = shadeCache[shade]
  if t then return t end
  if shadeCount > 64 then shadeCache, shadeCount = {}, 0 end
  t = setmetatable({}, { __index = function(self, p)
    local s = rgbString(floor((p & 255) * shade), floor(((p >> 8) & 255) * shade), floor(((p >> 16) & 255) * shade))
    self[p] = s
    return s
  end })
  shadeCache[shade] = t
  shadeCount = shadeCount + 1
  return t
end

local function rasterTri(ctx, a, b, c, fidv, shade)
  local x0, y0, x1, y1, x2, y2 = a[1], a[2], b[1], b[2], c[1], c[2]
  local area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
  if area > -1e-9 and area < 1e-9 then return end
  local bx, by, bw = ctx.x, ctx.y, ctx.w
  local minx = max(bx, floor(min(x0, x1, x2)))
  local maxx = min(bx + bw - 1, ceil(max(x0, x1, x2)))
  local miny = max(by, floor(min(y0, y1, y2)))
  local maxy = min(by + ctx.h - 1, ceil(max(y0, y1, y2)))
  if minx > maxx or miny > maxy then return end
  local inv = 1 / area
  local dl0, dl1 = (y1 - y2) * inv, (y2 - y0) * inv
  local dl2 = -dl0 - dl1
  local k0, k1, k2 = a[3], b[3], c[3]
  local q0, q1, q2 = a[4], b[4], c[4]
  local uq0, uq1, uq2 = a[5] * q0, b[5] * q1, c[5] * q2
  local vq0, vq1, vq2 = a[6] * q0, b[6] * q1, c[6] * q2
  -- everything is linear along a row, so step instead of recomputing
  local dk = dl0 * k0 + dl1 * k1 + dl2 * k2
  local dq = dl0 * q0 + dl1 * q1 + dl2 * q2
  local du = dl0 * uq0 + dl1 * uq1 + dl2 * uq2
  local dv = dl0 * vq0 + dl1 * vq1 + dl2 * vq2
  local zb, col, fid, texel = ctx.zb, ctx.col, ctx.fid, ctx.texel
  local eps = -1e-7
  local tex = ctx.tex
  local tw, th, P = tex.w, tex.h, tex.P
  local colors = shadeTable(shade)
  local gray = rgbString(floor(166 * shade), floor(166 * shade), floor(174 * shade))
  local cutout = ctx.cutout
  local cx = minx + 0.5
  for py = miny, maxy do
    local cy = py + 0.5
    local l0 = ((x1 - cx) * (y2 - cy) - (x2 - cx) * (y1 - cy)) * inv
    local l1 = ((x2 - cx) * (y0 - cy) - (x0 - cx) * (y2 - cy)) * inv
    local l2 = 1 - l0 - l1
    local from, to = 0, maxx - minx
    if dl0 > 0 then from = max(from, ceil((eps - l0) / dl0)) elseif dl0 < 0 then to = min(to, floor((eps - l0) / dl0)) elseif l0 < eps then to = -1 end
    if dl1 > 0 then from = max(from, ceil((eps - l1) / dl1)) elseif dl1 < 0 then to = min(to, floor((eps - l1) / dl1)) elseif l1 < eps then to = -1 end
    if dl2 > 0 then from = max(from, ceil((eps - l2) / dl2)) elseif dl2 < 0 then to = min(to, floor((eps - l2) / dl2)) elseif l2 < eps then to = -1 end
    if from <= to then
      l0, l1, l2 = l0 + dl0 * from, l1 + dl1 * from, l2 + dl2 * from
      local k = l0 * k0 + l1 * k1 + l2 * k2
      local q = l0 * q0 + l1 * q1 + l2 * q2
      local uq = l0 * uq0 + l1 * uq1 + l2 * uq2
      local vq = l0 * vq0 + l1 * vq1 + l2 * vq2
      local row = (py - by) * bw + 1 + minx - bx
      local n = to - from
      local qe = q + dq * n
      if n > 4 * (abs((uq + du * n) / qe - uq / q) + abs((vq + dv * n) / qe - vq / q) + 1) then
        -- big texels: find where the next one starts and fill up to there
        local i, last = row + from, row + to
        while i <= last do
          local tx, ty = uq / q // 1 | 0, vq / q // 1 | 0
          local run = last - i + 1
          local a = du - tx * dq
          if a < 0 then
            a = (tx * q - uq) / a
            if a < run then run = a end
          end
          a = du - (tx + 1) * dq
          if a > 0 then
            a = ((tx + 1) * q - uq) / a
            if a < run then run = a end
          end
          a = dv - ty * dq
          if a < 0 then
            a = (ty * q - vq) / a
            if a < run then run = a end
          end
          a = dv - (ty + 1) * dq
          if a > 0 then
            a = ((ty + 1) * q - vq) / a
            if a < run then run = a end
          end
          run = run < 1 and 1 or ceil(run)
          if tx < 0 then tx = 0 elseif tx >= tw then tx = tw - 1 end
          if ty < 0 then ty = 0 elseif ty >= th then ty = th - 1 end
          local ti = ty * tw + tx
          local p = P[ti + 1]
          local c = p >= 0x80000000 and colors[p] or not cutout and gray
          if c then
            local z = k
            for j = i, i + run - 1 do
              if z > zb[j] then zb[j], col[j], fid[j], texel[j] = z, c, fidv, ti end
              z = z + dk
            end
          end
          i = i + run
          k, q, uq, vq = k + dk * run, q + dq * run, uq + du * run, vq + dv * run
        end
      else
        for i = row + from, row + to do
          if k > zb[i] then
            local tx, ty = uq / q // 1 | 0, vq / q // 1 | 0
            if tx < 0 then tx = 0 elseif tx >= tw then tx = tw - 1 end
            if ty < 0 then ty = 0 elseif ty >= th then ty = th - 1 end
            local ti = ty * tw + tx
            local p = P[ti + 1]
            if p >= 0x80000000 then
              zb[i], col[i], fid[i], texel[i] = k, colors[p], fidv, ti
            elseif not cutout then
              zb[i], col[i], fid[i], texel[i] = k, gray, fidv, ti
            end
          end
          k, q, uq, vq = k + dk, q + dq, uq + du, vq + dv
        end
      end
    end
  end
end

local function clipNear(pts)
  local near = R.NEAR
  local clipped = {}
  local n = #pts
  for i = 1, n do
    local p, q = pts[i], pts[i % n + 1]
    local pin, qin = p[3] >= near, q[3] >= near
    if pin then clipped[#clipped + 1] = p end
    if pin ~= qin then
      local t = (near - p[3]) / (q[3] - p[3])
      clipped[#clipped + 1] = {
        p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, near,
        p[4] + (q[4] - p[4]) * t, p[5] + (q[5] - p[5]) * t,
      }
    end
  end
  return clipped
end

local function drawPoly(ctx, S, pts, fidv, shade)
  local clipped = clipNear(pts)
  if #clipped < 3 then return end
  local sv = {}
  for i, p in ipairs(clipped) do
    local sx, sy = R.project(S, p[1], p[2], p[3])
    if S.ortho then
      sv[i] = { sx, sy, -p[3], 1, p[4], p[5] }
    else
      local iz = 1 / p[3]
      sv[i] = { sx, sy, iz, iz, p[4], p[5] }
    end
  end
  for i = 2, #sv - 1 do
    rasterTri(ctx, sv[1], sv[i], sv[i + 1], fidv, shade)
  end
end

-- The floor never hides the model, so it is an image of its own and only changes with the camera.
-- The camera never rolls: a screen row has one depth on the floor, so a row is a few runs of two colors.
function R.background(cam, W, H)
  local S = R.setup(cam, W, H)
  local bg = rgbString(R.BG[1], R.BG[2], R.BG[3]):rep(W)
  local runs = { [0] = rgbString(R.FLOOR_A[1], R.FLOOR_A[2], R.FLOOR_A[3]):rep(W), rgbString(R.FLOOR_B[1], R.FLOOR_B[2], R.FLOOR_B[3]):rep(W) }
  local s, cell = R.FLOOR_SIZE, R.FLOOR_CELL
  local out, n = {}, 0
  -- where a + d * x is inside the floor, the first line crossed after that and the distance between lines
  local function range(a, d)
    if d > -1e-12 and d < 1e-12 then
      if a < -s or a > s then return 1, 0 end
      return -math.huge, math.huge
    end
    local p, q = (-s - a) / d, (s - a) / d
    return min(p, q), max(p, q)
  end
  local function nextLine(from, x0, d)
    if x0 == -math.huge then return math.huge, 0 end
    local step = cell / math.abs(d)
    return x0 + (floor((from - x0) / step) + 1) * step, step
  end
  for y = 0, H - 1 do
    local py = H / 2 - y - 0.5
    local k = S.ortho and 1 / S.oscale or 1 / S.focal
    local t, ax, az, dx, dz
    if S.ortho then
      t = S.fy ~= 0 and -(S.ey + S.uy * py * k) / S.fy or -1
      ax, az = S.ex + S.ux * py * k + S.fx * t, S.ez + S.uz * py * k + S.fz * t
      dx, dz = S.rx * k, S.rz * k
    else
      local down = S.fy + S.uy * py * k
      t = down ~= 0 and -S.ey / down or -1
      ax, az = S.ex + (S.fx + S.ux * py * k) * t, S.ez + (S.fz + S.uz * py * k) * t
      dx, dz = S.rx * k * t, S.rz * k * t
    end
    local from, to = 1, 0
    local xa, xb, za, zb
    if t >= R.NEAR then
      -- x is the middle of a pixel from here on
      ax, az = ax + (0.5 - W / 2) * dx, az + (0.5 - W / 2) * dz
      xa, xb = range(ax, dx)
      za, zb = range(az, dz)
      from, to = max(0, xa, za), min(W, xb, zb)
    end
    if from < to then
      local i = min(W, ceil(from))
      if i > 0 then n = n + 1 out[n] = bg:sub(1, i * 4) end
      local nx, sx = nextLine(from, xa, dx)
      local nz, sz = nextLine(from, za, dz)
      local mid = (from + min(nx, nz, to)) / 2
      local c = (floor((ax + dx * mid) / cell) + floor((az + dz * mid) / cell)) % 2
      while true do
        local x = min(nx, nz, to)
        local j = min(W, ceil(x))
        if j > i then
          n = n + 1
          out[n] = runs[c]:sub(1, (j - i) * 4)
          i = j
        end
        if x >= to then break end
        if nx <= nz then nx = nx + sx else nz = nz + sz end
        c = 1 - c
      end
      if i < W then n = n + 1 out[n] = bg:sub(1, (W - i) * 4) end
    else
      n = n + 1
      out[n] = bg
    end
  end
  local img = Image(W, H, ColorMode.RGB)
  img.bytes = table.concat(out)
  return img
end

-- The pixel tables are reused between frames, filling them again is much cheaper than making new ones.
-- Only depth and color are cleared: without a depth the other two mean nothing.
local CLEAR = "\0\0\0\0"
local blankZ, blankC, blankN = {}, {}, 0
local live = { {}, {}, {}, {} }
local function buffers(N)
  for i = blankN + 1, N do blankZ[i], blankC[i] = -math.huge, CLEAR end
  blankN = max(blankN, N)
  table.move(blankZ, 1, N, 1, live[1])
  table.move(blankC, 1, N, 1, live[2])
  return live[1], live[2], live[3], live[4]
end

-- face id and texel under a pixel of the last render, 0 and -1 where there is no model
function R.at(res, px, py)
  local x, y = px - res.x, py - res.y
  if x < 0 or y < 0 or x >= res.w or y >= res.h then return 0, -1 end
  local i = y * res.w + x + 1
  if res.zb[i] == -math.huge then return 0, -1 end
  return res.fid[i], res.texel[i]
end

-- The model only, on a transparent image that covers x, y, w, h of the view.
function R.render(model, cam, W, H, tex, opts)
  opts = opts or {}
  local S = R.setup(cam, W, H)
  local proj, camvs = {}, {}
  local x0, y0, x1, y1 = W, H, 0, 0
  for oi, obj in ipairs(model.objects) do
    local camv, scr = {}, {}
    for vi, p in ipairs(obj.hidden and {} or obj.verts) do
      local x, y, z = R.toCam(S, p[1], p[2], p[3])
      camv[vi] = { x, y, z }
      if z >= R.NEAR then
        local sx, sy = R.project(S, x, y, z)
        scr[vi] = { sx, sy, z }
        if sx < x0 then x0 = sx end
        if sx > x1 then x1 = sx end
        if sy < y0 then y0 = sy end
        if sy > y1 then y1 = sy end
      else
        x0, y0, x1, y1 = 0, 0, W, H -- clipped faces can end anywhere
      end
    end
    camvs[oi] = camv
    proj[oi] = { scr = scr, front = {} }
  end
  x0, y0 = max(0, floor(x0) - 1), max(0, floor(y0) - 1)
  local bw, bh = max(0, min(W, ceil(x1) + 1) - x0), max(0, min(H, ceil(y1) + 1) - y0)
  if bw == 0 or bh == 0 then bw, bh = 0, 0 end
  local zb, col, fid, texel = buffers(bw * bh)
  local ctx = {
    x = x0, y = y0, w = bw, h = bh, zb = zb, col = col, fid = fid, texel = texel,
    tex = tex or { w = 1, h = 1, P = { 0xFFC8C8C8 } },
    cutout = opts.cutout,
  }
  local shades = {}

  local lx, ly, lz = 0.55, 0.85, 0.35
  local ll = sqrt(lx * lx + ly * ly + lz * lz)
  lx, ly, lz = lx / ll, ly / ll, lz / ll

  for oi, obj in ipairs(model.objects) do
    local camv, front = camvs[oi], proj[oi].front
    for fi, f in ipairs(obj.hidden and {} or obj.faces) do
      local nx, ny, nz = U.faceNormal(obj.verts, f)
      local p0 = obj.verts[f.v[1]]
      local facing
      if S.ortho then
        facing = -(nx * S.fx + ny * S.fy + nz * S.fz)
      else
        facing = nx * (S.ex - p0[1]) + ny * (S.ey - p0[2]) + nz * (S.ez - p0[3])
      end
      local visible = facing > 0 or obj.doubleSided
      front[fi] = facing > 0
      if visible and f.uv then
        if facing <= 0 then nx, ny, nz = -nx, -ny, -nz end
        local shade = 1
        if opts.light ~= false then
          local d = nx * lx + ny * ly + nz * lz
          if d < 0 then d = 0 end
          shade = 0.5 + 0.5 * d
        end
        local pts = {}
        for k, vi in ipairs(f.v) do
          local c = camv[vi]
          pts[k] = { c[1], c[2], c[3], f.uv[k][1], f.uv[k][2] }
        end
        shades[oi * R.FACE_MUL + fi] = shade
        drawPoly(ctx, S, pts, oi * R.FACE_MUL + fi, shade)
      end
    end
  end

  -- the editor only works with the real points, not with the ones a mirror made
  local all = {}
  for oi, obj in ipairs(model.objects) do
    all[oi] = proj[oi].scr
    if obj.nv then
      local own = {}
      for vi = 1, obj.nv do own[vi] = all[oi][vi] end
      proj[oi].scr = own
    end
  end

  return { W = W, H = H, x = x0, y = y0, w = bw, h = bh, bytes = table.concat(col, "", 1, bw * bh), zb = zb, col = col, fid = fid, texel = texel, shades = shades, S = S, proj = proj, all = all }
end

-- Only the texture changed since the last render: color the pixels that show those texels again.
-- Returns the changed part as an image and its place in res, nil when nothing is visible.
function R.recolor(res, model, tex, old)
  local tw = tex.w
  local P, Q = tex.P, old
  local tx0, ty0, tx1, ty1 = math.huge, math.huge, -1, -1
  for i in pairs(Q) do
    local x, y = (i - 1) % tw, (i - 1) // tw
    tx0, ty0, tx1, ty1 = min(tx0, x), min(ty0, y), max(tx1, x), max(ty1, y)
  end
  local x0, y0, x1, y1 = res.w, res.h, -1, -1
  for id in pairs(res.shades) do
    local oi, fi = id // R.FACE_MUL, id % R.FACE_MUL
    local f = model.objects[oi].faces[fi]
    local u0, v0, u1, v1 = math.huge, math.huge, -math.huge, -math.huge
    for _, q in ipairs(f.uv) do
      u0, v0, u1, v1 = min(u0, q[1]), min(v0, q[2]), max(u1, q[1]), max(v1, q[2])
    end
    if u0 <= tx1 + 1 and u1 >= tx0 and v0 <= ty1 + 1 and v1 >= ty0 or u0 < 0 or v0 < 0 or u1 > tw or v1 > tex.h then
      local scr = res.all[oi]
      for _, vi in ipairs(f.v) do
        local p = scr[vi]
        if p then
          x0, y0 = min(x0, floor(p[1]) - res.x - 1), min(y0, floor(p[2]) - res.y - 1)
          x1, y1 = max(x1, ceil(p[1]) - res.x + 1), max(y1, ceil(p[2]) - res.y + 1)
        else
          x0, y0, x1, y1 = 0, 0, res.w - 1, res.h - 1
        end
      end
    end
  end
  x0, y0, x1, y1 = max(0, x0), max(0, y0), min(res.w - 1, x1), min(res.h - 1, y1)
  if x0 > x1 or y0 > y1 then return end
  local zb, col, fid, texel, shades = res.zb, res.col, res.fid, res.texel, res.shades
  local none = -math.huge
  local rows = {}
  for y = y0, y1 do
    local row = y * res.w + 1
    for i = row + x0, row + x1 do
      if zb[i] ~= none then
        local t = texel[i] + 1
        if Q[t] then
          local shade, p = shades[fid[i]], P[t]
          col[i] = p >= 0x80000000 and shadeTable(shade)[p] or rgbString(floor(166 * shade), floor(166 * shade), floor(174 * shade))
        end
      end
    end
    rows[#rows + 1] = table.concat(col, "", row + x0, row + x1)
  end
  local img = Image(x1 - x0 + 1, y1 - y0 + 1, ColorMode.RGB)
  img.bytes = table.concat(rows)
  return img, x0, y0
end

return R

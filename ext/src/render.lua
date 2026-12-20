local U
local R = {}

local floor, ceil, min, max, sqrt = math.floor, math.ceil, math.min, math.max, math.sqrt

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

function R.decodeImage(img)
  local w, h = img.width, img.height
  local b = img.bytes
  local TR, TG, TB, TA = {}, {}, {}, {}
  local byte = string.byte
  local j = 1
  for i = 1, w * h do
    local r, g, bl, a = byte(b, j, j + 3)
    TR[i], TG[i], TB[i], TA[i] = r, g, bl, a
    j = j + 4
  end
  return { w = w, h = h, R = TR, G = TG, B = TB, A = TA }
end

local function rasterTri(ctx, a, b, c, fidv, shade, floorMode)
  local x0, y0, x1, y1, x2, y2 = a[1], a[2], b[1], b[2], c[1], c[2]
  local area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
  if area > -1e-9 and area < 1e-9 then return end
  local W, H = ctx.W, ctx.H
  local minx = max(0, floor(min(x0, x1, x2)))
  local maxx = min(W - 1, ceil(max(x0, x1, x2)))
  local miny = max(0, floor(min(y0, y1, y2)))
  local maxy = min(H - 1, ceil(max(y0, y1, y2)))
  if minx > maxx or miny > maxy then return end
  local inv = 1 / area
  local dl0, dl1 = (y1 - y2) * inv, (y2 - y0) * inv
  local k0, k1, k2 = a[3], b[3], c[3]
  local q0, q1, q2 = a[4], b[4], c[4]
  local uq0, uq1, uq2 = a[5] * q0, b[5] * q1, c[5] * q2
  local vq0, vq1, vq2 = a[6] * q0, b[6] * q1, c[6] * q2
  local zb, col, fid, texel = ctx.zb, ctx.col, ctx.fid, ctx.texel
  local eps = -1e-7
  local tex = ctx.tex
  local tw, th = tex.w, tex.h
  local TR, TG, TB, TA = tex.R, tex.G, tex.B, tex.A
  local fa, fb = ctx.floorA, ctx.floorB
  local cell = R.FLOOR_CELL
  local cutout = ctx.cutout
  for py = miny, maxy do
    local cy = py + 0.5
    local cx = minx + 0.5
    local l0 = ((x1 - cx) * (y2 - cy) - (x2 - cx) * (y1 - cy)) * inv
    local l1 = ((x2 - cx) * (y0 - cy) - (x0 - cx) * (y2 - cy)) * inv
    local row = py * W + 1
    for px = minx, maxx do
      local l2 = 1 - l0 - l1
      if l0 >= eps and l1 >= eps and l2 >= eps then
        local i = row + px
        local k = l0 * k0 + l1 * k1 + l2 * k2
        if k > zb[i] then
          local q = l0 * q0 + l1 * q1 + l2 * q2
          local u = (l0 * uq0 + l1 * uq1 + l2 * uq2) / q
          local v = (l0 * vq0 + l1 * vq1 + l2 * vq2) / q
          if floorMode then
            zb[i] = k
            col[i] = ((floor(u / cell) + floor(v / cell)) % 2 == 0) and fa or fb
            fid[i] = 0
            texel[i] = -1
          else
            local tx, ty = floor(u), floor(v)
            if tx < 0 then tx = 0 elseif tx >= tw then tx = tw - 1 end
            if ty < 0 then ty = 0 elseif ty >= th then ty = th - 1 end
            local ti = ty * tw + tx + 1
            if TA[ti] >= 128 then
              zb[i] = k
              col[i] = (floor(TR[ti] * shade) << 16) | (floor(TG[ti] * shade) << 8) | floor(TB[ti] * shade)
              fid[i] = fidv
              texel[i] = ti - 1
            elseif not cutout then
              local gs = floor(166 * shade)
              zb[i] = k
              col[i] = (gs << 16) | (gs << 8) | floor(174 * shade)
              fid[i] = fidv
              texel[i] = ti - 1
            end
          end
        end
      end
      l0 = l0 + dl0
      l1 = l1 + dl1
    end
  end
end

local function drawPoly(ctx, S, pts, fidv, shade, floorMode)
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
    rasterTri(ctx, sv[1], sv[i], sv[i + 1], fidv, shade, floorMode)
  end
end

local function packRGB(c) return (c[1] << 16) | (c[2] << 8) | c[3] end

function R.render(model, cam, W, H, tex, opts)
  opts = opts or {}
  local S = R.setup(cam, W, H)
  local N = W * H
  local zb, col, fid, texel = {}, {}, {}, {}
  local bg = packRGB(R.BG)
  for i = 1, N do
    zb[i] = -math.huge
    col[i] = bg
    fid[i] = 0
    texel[i] = -1
  end
  local ctx = {
    W = W, H = H, zb = zb, col = col, fid = fid, texel = texel,
    tex = tex or { w = 1, h = 1, R = { 200 }, G = { 200 }, B = { 200 }, A = { 255 } },
    floorA = packRGB(R.FLOOR_A), floorB = packRGB(R.FLOOR_B),
    cutout = opts.cutout,
  }

  if opts.floor ~= false then
    local s = R.FLOOR_SIZE
    local corners = { { -s, 0, s }, { s, 0, s }, { s, 0, -s }, { -s, 0, -s } }
    local pts = {}
    for i, c in ipairs(corners) do
      local x, y, z = R.toCam(S, c[1], c[2], c[3])
      pts[i] = { x, y, z, c[1] + 100, c[3] + 100 }
    end
    drawPoly(ctx, S, pts, 0, 1, true)
    for i = 1, N do
      if zb[i] > -math.huge then zb[i] = -math.huge end
    end
  end

  local lx, ly, lz = 0.55, 0.85, 0.35
  local ll = sqrt(lx * lx + ly * ly + lz * lz)
  lx, ly, lz = lx / ll, ly / ll, lz / ll

  local proj = {}
  for oi, obj in ipairs(model.objects) do
    local camv, scr = {}, {}
    for vi, p in ipairs(obj.verts) do
      local x, y, z = R.toCam(S, p[1], p[2], p[3])
      camv[vi] = { x, y, z }
      if z >= R.NEAR then
        local sx, sy = R.project(S, x, y, z)
        scr[vi] = { sx, sy, z }
      end
    end
    local front = {}
    proj[oi] = { scr = scr, front = front }
    for fi, f in ipairs(obj.faces) do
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
        drawPoly(ctx, S, pts, oi * R.FACE_MUL + fi, shade, false)
      end
    end
  end

  local cache, out = {}, {}
  local char = string.char
  for i = 1, N do
    local c = col[i]
    local s = cache[c]
    if not s then
      s = char((c >> 16) & 255, (c >> 8) & 255, c & 255, 255)
      cache[c] = s
    end
    out[i] = s
  end
  return { W = W, H = H, bytes = table.concat(out), fid = fid, texel = texel, S = S, proj = proj }
end

return R

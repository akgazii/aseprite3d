local G = {}
local render, tr

G.COLORS = {
  { 235, 70, 70 },
  { 90, 210, 90 },
  { 70, 130, 255 },
}
G.HOT = { 255, 220, 60 }
G.ARROW = 18
G.RING_SEGS = 48
G.ROT_SNAP = math.rad(15)

function G.init(r, t) render, tr = r, t end

local function axisVec(a)
  if a == 1 then return 1, 0, 0 elseif a == 2 then return 0, 1, 0 end
  return 0, 0, 1
end

local function proj(V, x, y, z)
  local cx, cy, cz = render.toCam(V.S, x, y, z)
  if cz < render.NEAR then return nil end
  local sx, sy = render.project(V.S, cx, cy, cz)
  return sx * V.scale + V.ox, sy * V.scale + V.oy
end
G.proj = proj

local function screenAxis(V, p, a)
  local ax, ay, az = axisVec(a)
  local e = 0.01
  local x1, y1 = proj(V, p[1], p[2], p[3])
  local x2, y2 = proj(V, p[1] + ax * e, p[2] + ay * e, p[3] + az * e)
  if not x1 or not x2 then return 0, 0 end
  return (x2 - x1) / e, (y2 - y1) / e
end

function G.bounds(verts, set)
  local mn = { math.huge, math.huge, math.huge }
  local mx = { -math.huge, -math.huge, -math.huge }
  for vi, p in ipairs(verts) do
    if not set or set[vi] then
      for k = 1, 3 do
        if p[k] < mn[k] then mn[k] = p[k] end
        if p[k] > mx[k] then mx[k] = p[k] end
      end
    end
  end
  if mn[1] == math.huge then return nil end
  return mn, mx
end

function G.boxEdges(V, mn, mx)
  local c = {}
  for i = 0, 7 do
    local x = (i & 1) == 0 and mn[1] or mx[1]
    local y = (i & 2) == 0 and mn[2] or mx[2]
    local z = (i & 4) == 0 and mn[3] or mx[3]
    c[i] = { proj(V, x, y, z) }
  end
  local pairs_ = { { 0, 1 }, { 2, 3 }, { 4, 5 }, { 6, 7 }, { 0, 2 }, { 1, 3 }, { 4, 6 }, { 5, 7 }, { 0, 4 }, { 1, 5 }, { 2, 6 }, { 3, 7 } }
  local out = {}
  for _, e in ipairs(pairs_) do
    local a, b = c[e[1]], c[e[2]]
    if a[1] and b[1] then out[#out + 1] = { a[1], a[2], b[1], b[2] } end
  end
  return out
end

function G.build(kind, verts, set, V, pivot)
  local mn, mx = G.bounds(verts, set)
  if not mn then return nil end
  local c = { (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2, (mn[3] + mx[3]) / 2 }
  local gz = { kind = kind, mn = mn, mx = mx, c = c, handles = {} }
  if kind == "move" or kind == "scale" then
    for a = 1, 3 do
      local len = mx[a] - mn[a]
      for _, sg in ipairs({ 1, -1 }) do
        if not (kind == "scale" and len < 1e-6) then
          local fc = { c[1], c[2], c[3] }
          fc[a] = sg > 0 and mx[a] or mn[a]
          local x, y = proj(V, fc[1], fc[2], fc[3])
          if x then
            local vx, vy = screenAxis(V, fc, a)
            vx, vy = vx * sg, vy * sg
            local l = math.sqrt(vx * vx + vy * vy)
            local dx, dy
            if l < 1e-3 then dx, dy = 0, -1 else dx, dy = vx / l, vy / l end
            local h = { axis = a, sign = sg, x0 = x, y0 = y }
            if kind == "move" then
              h.x1, h.y1 = x + dx * G.ARROW, y + dy * G.ARROW
            else
              h.x1, h.y1 = x + dx * 12, y + dy * 12
            end
            gz.handles[#gz.handles + 1] = h
          end
        end
      end
    end
  else
    local ext = math.max(mx[1] - mn[1], mx[2] - mn[2], mx[3] - mn[3])
    local r = math.max(0.25, ext * 0.6)
    if pivot then
      c = { pivot[1], pivot[2], pivot[3] }
      gz.c = c
    end
    for a = 1, 3 do
      local u = { axisVec(a % 3 + 1) }
      local w = { axisVec((a + 1) % 3 + 1) }
      local pts = {}
      for i = 0, G.RING_SEGS do
        local t = i / G.RING_SEGS * math.pi * 2
        local cs, sn = math.cos(t), math.sin(t)
        local x, y = proj(V, c[1] + r * (cs * u[1] + sn * w[1]), c[2] + r * (cs * u[2] + sn * w[2]), c[3] + r * (cs * u[3] + sn * w[3]))
        pts[#pts + 1] = x and { x, y } or false
      end
      gz.handles[#gz.handles + 1] = { axis = a, ring = pts }
    end
    gz.cx, gz.cy = proj(V, c[1], c[2], c[3])
  end
  return gz
end

local function segDist(px, py, x1, y1, x2, y2)
  local dx, dy = x2 - x1, y2 - y1
  local l2 = dx * dx + dy * dy
  local t = 0
  if l2 > 0 then t = math.max(0, math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2)) end
  local qx, qy = x1 + dx * t - px, y1 + dy * t - py
  return math.sqrt(qx * qx + qy * qy)
end

G.segDist = segDist

function G.hit(gz, x, y)
  if not gz then return nil end
  local best, bd = nil, 7
  for _, h in ipairs(gz.handles) do
    local d
    if h.ring then
      d = math.huge
      for i = 1, #h.ring - 1 do
        local a, b = h.ring[i], h.ring[i + 1]
        if a and b then d = math.min(d, segDist(x, y, a[1], a[2], b[1], b[2])) end
      end
    elseif gz.kind == "move" then
      d = segDist(x, y, h.x0, h.y0, h.x1, h.y1)
      local e = math.sqrt((x - h.x1) ^ 2 + (y - h.y1) ^ 2) - 3
      if e < d then d = e end
    else
      d = math.sqrt((x - h.x1) ^ 2 + (y - h.y1) ^ 2) - 2
    end
    if d < bd then best, bd = h, d end
  end
  return best
end

local function col(c, a) return Color { r = c[1], g = c[2], b = c[3], a = a or 255 } end

function G.draw(gc, gz, hot)
  if not gz then return end
  for _, h in ipairs(gz.handles) do
    local c = (h == hot) and G.HOT or G.COLORS[h.axis]
    gc.color = col(c)
    if h.ring then
      gc.strokeWidth = (h == hot) and 2 or 1
      gc:beginPath()
      local pen = false
      for _, p in ipairs(h.ring) do
        if p then
          if pen then gc:lineTo(p[1], p[2]) else gc:moveTo(p[1], p[2]) pen = true end
        else
          pen = false
        end
      end
      gc:stroke()
    elseif gz.kind == "move" then
      gc.strokeWidth = (h == hot) and 2 or 1
      gc:beginPath()
      gc:moveTo(h.x0, h.y0)
      gc:lineTo(h.x1, h.y1)
      gc:stroke()
      local dx, dy = h.x1 - h.x0, h.y1 - h.y0
      local l = math.sqrt(dx * dx + dy * dy)
      if l > 0 then dx, dy = dx / l, dy / l end
      local s = (h == hot) and 5 or 4
      gc:beginPath()
      gc:moveTo(h.x1 + dx * s, h.y1 + dy * s)
      gc:lineTo(h.x1 - dy * s * 0.6, h.y1 + dx * s * 0.6)
      gc:lineTo(h.x1 + dy * s * 0.6, h.y1 - dx * s * 0.6)
      gc:closePath()
      gc:fill()
    else
      gc.strokeWidth = 1
      gc:beginPath()
      gc:moveTo(h.x0, h.y0)
      gc:lineTo(h.x1, h.y1)
      gc:stroke()
      local s = (h == hot) and 4 or 3
      gc:fillRect(Rectangle(math.floor(h.x1 - s), math.floor(h.y1 - s), s * 2, s * 2))
      gc.color = Color { r = 20, g = 20, b = 30, a = 255 }
      gc:strokeRect(Rectangle(math.floor(h.x1 - s), math.floor(h.y1 - s), s * 2, s * 2))
    end
  end
  gc.strokeWidth = 1
end

function G.begin(gz, h, verts, set, V, mx, my)
  local orig = {}
  for vi, p in ipairs(verts) do orig[vi] = { p[1], p[2], p[3] } end
  local d = { gz = gz, h = h, orig = orig, set = set, mx0 = mx, my0 = my, acc = 0 }
  if h.ring then
    d.a0 = math.atan(my - gz.cy, mx - gz.cx)
    d.prev = d.a0
    local ax, ay, az = axisVec(h.axis)
    local f = ax * V.S.fx + ay * V.S.fy + az * V.S.fz
    d.rsign = (f < 0) and -1 or 1
  else
    local fc = { gz.c[1], gz.c[2], gz.c[3] }
    fc[h.axis] = h.sign > 0 and gz.mx[h.axis] or gz.mn[h.axis]
    d.svx, d.svy = screenAxis(V, fc, h.axis)
  end
  return d
end

local function snapv(v, step)
  if step and step > 0 then return math.floor(v / step + 0.5) * step end
  return v
end

function G.update(d, verts, mx, my, grid)
  local h, gz, orig, set = d.h, d.gz, d.orig, d.set
  local a = h.axis
  if h.ring then
    local ang = math.atan(my - gz.cy, mx - gz.cx)
    local dd = ang - d.prev
    if dd > math.pi then dd = dd - 2 * math.pi elseif dd < -math.pi then dd = dd + 2 * math.pi end
    d.prev = ang
    d.acc = d.acc + dd
    local th = d.rsign * d.acc
    th = math.floor(th / G.ROT_SNAP + 0.5) * G.ROT_SNAP
    local cs, sn = math.cos(th), math.sin(th)
    local c = gz.c
    for vi, q in pairs(orig) do
      if not set or set[vi] then
        local x, y, z = q[1] - c[1], q[2] - c[2], q[3] - c[3]
        local nx, ny, nz = x, y, z
        if a == 1 then ny, nz = y * cs - z * sn, y * sn + z * cs
        elseif a == 2 then nx, nz = x * cs + z * sn, -x * sn + z * cs
        else nx, ny = x * cs - y * sn, x * sn + y * cs end
        local p = verts[vi]
        p[1], p[2], p[3] = c[1] + nx, c[2] + ny, c[3] + nz
      end
    end
    return tr("Rotate %s: %d°", ({ "X", "Y", "Z" })[a], math.floor(math.deg(th) + 0.5))
  end
  local l2 = d.svx * d.svx + d.svy * d.svy
  local t = 0
  if l2 > 1e-9 then t = ((mx - d.mx0) * d.svx + (my - d.my0) * d.svy) / l2 end
  if gz.kind == "move" then
    t = snapv(t, grid)
    for vi, q in pairs(orig) do
      if not set or set[vi] then
        local p = verts[vi]
        p[1], p[2], p[3] = q[1], q[2], q[3]
        p[a] = q[a] + t
      end
    end
    return tr("Move %s: %+.3f", ({ "X", "Y", "Z" })[a], t)
  end
  local L0 = gz.mx[a] - gz.mn[a]
  local L = L0 + t * h.sign
  local minL = (grid and grid > 0) and grid or 0.01
  L = snapv(L, grid)
  if L < minL then L = minL end
  local fixed = h.sign > 0 and gz.mn[a] or gz.mx[a]
  local k = L / L0
  for vi, q in pairs(orig) do
    if not set or set[vi] then
      local p = verts[vi]
      p[1], p[2], p[3] = q[1], q[2], q[3]
      p[a] = fixed + (q[a] - fixed) * k
    end
  end
  return tr("Scale %s: %.3f", ({ "X", "Y", "Z" })[a], L)
end

return G

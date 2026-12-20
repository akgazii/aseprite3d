local V = {}
local tr

function V.init(t) tr = t end

local sqrt = math.sqrt

local TOP = math.rad(89.9)
local FACES = {
  { n = { 0, 0, 1 },  label = "FRONT",   yaw = 0,              pitch = 0,    col = { 70, 110, 200 } },
  { n = { 0, 0, -1 }, label = "BACK", yaw = math.pi,        pitch = 0,    col = { 55, 85, 160 } },
  { n = { 1, 0, 0 },  label = "RIGHT",  yaw = math.pi / 2,    pitch = 0,    col = { 200, 75, 75 } },
  { n = { -1, 0, 0 }, label = "LEFT",  yaw = -math.pi / 2,   pitch = 0,    col = { 160, 60, 60 } },
  { n = { 0, 1, 0 },  label = "TOP",  yaw = 0,              pitch = TOP,  col = { 80, 175, 90 } },
  { n = { 0, -1, 0 }, label = "BOTTOM",  yaw = 0,              pitch = -TOP, col = { 60, 130, 70 } },
}
V.FACES = FACES

local function faceCorners(n)
  local a, b
  if n[1] ~= 0 then a, b = { 0, 1, 0 }, { 0, 0, 1 }
  elseif n[2] ~= 0 then a, b = { 1, 0, 0 }, { 0, 0, 1 }
  else a, b = { 1, 0, 0 }, { 0, 1, 0 } end
  local c = {}
  for _, s in ipairs({ { -1, -1 }, { 1, -1 }, { 1, 1 }, { -1, 1 } }) do
    c[#c + 1] = {
      n[1] + a[1] * s[1] + b[1] * s[2],
      n[2] + a[2] * s[1] + b[2] * s[2],
      n[3] + a[3] * s[1] + b[3] * s[2],
    }
  end
  return c
end

local function proj(S, p, cx, cy, r)
  local x = p[1] * S.rx + p[3] * S.rz
  local y = p[1] * S.ux + p[2] * S.uy + p[3] * S.uz
  local z = p[1] * S.fx + p[2] * S.fy + p[3] * S.fz
  return cx + x * r, cy - y * r, z
end

function V.layout(S, cx, cy, size)
  local r = size / (2 * sqrt(3)) * 1.25
  local out = {}
  for i, f in ipairs(FACES) do
    local facing = -(f.n[1] * S.fx + f.n[2] * S.fy + f.n[3] * S.fz)
    if facing > 0.02 then
      local pts, zsum = {}, 0
      for _, c in ipairs(faceCorners(f.n)) do
        local x, y, z = proj(S, c, cx, cy, r)
        pts[#pts + 1] = { x, y }
        zsum = zsum + z
      end
      local mx, my = proj(S, f.n, cx, cy, r)
      out[#out + 1] = { i = i, face = f, pts = pts, z = zsum, facing = facing, mx = mx, my = my }
    end
  end
  table.sort(out, function(a, b) return a.z > b.z end)
  return out
end

local function inside(pts, x, y)
  local sign = 0
  for k = 1, #pts do
    local a, b = pts[k], pts[k % #pts + 1]
    local cr = (b[1] - a[1]) * (y - a[2]) - (b[2] - a[2]) * (x - a[1])
    if cr ~= 0 then
      local s = cr > 0 and 1 or -1
      if sign == 0 then sign = s elseif s ~= sign then return false end
    end
  end
  return true
end

function V.hit(lay, x, y)
  for k = #lay, 1, -1 do
    if inside(lay[k].pts, x, y) then return lay[k] end
  end
end

function V.draw(gc, lay, hot, cx, cy, size)
  gc.color = Color { r = 0, g = 0, b = 0, a = 60 }
  gc:beginPath()
  local rr = size * 0.62
  for k = 0, 24 do
    local a = k / 24 * math.pi * 2
    local x, y = cx + math.cos(a) * rr, cy + math.sin(a) * rr
    if k == 0 then gc:moveTo(x, y) else gc:lineTo(x, y) end
  end
  gc:closePath()
  gc:fill()

  for _, L in ipairs(lay) do
    local f = L.face
    local sh = 0.55 + 0.45 * L.facing
    local c = f.col
    local isHot = hot and hot.i == L.i
    local cr, cg, cb = c[1] * sh, c[2] * sh, c[3] * sh
    if isHot then cr, cg, cb = 245, 210, 70 end
    gc.color = Color { r = math.floor(cr), g = math.floor(cg), b = math.floor(cb), a = 255 }
    gc:beginPath()
    for k, p in ipairs(L.pts) do
      if k == 1 then gc:moveTo(p[1], p[2]) else gc:lineTo(p[1], p[2]) end
    end
    gc:closePath()
    gc:fill()
    gc.color = Color { r = 20, g = 20, b = 28, a = 255 }
    gc.strokeWidth = 1
    gc:stroke()
  end

  for _, L in ipairs(lay) do
    local f = L.face
    local isHot = hot and hot.i == L.i
    if L.facing > 0.35 then
      local m = gc:measureText(tr(f.label))
      gc.color = isHot and Color { r = 30, g = 30, b = 30, a = 255 } or Color { r = 255, g = 255, b = 255, a = 255 }
      gc:fillText(tr(f.label), math.floor(L.mx - m.width / 2), math.floor(L.my - m.height / 2))
    end
  end
end

function V.shortest(from, to)
  local d = (to - from) % (2 * math.pi)
  if d > math.pi then d = d - 2 * math.pi end
  return from + d
end

return V

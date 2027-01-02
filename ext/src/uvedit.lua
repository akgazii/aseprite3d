local P = {}
local C, V, tr

-- The texture next to the model. Click a face to pick its piece, drag it to another place.
-- With points or edges on it moves single corners instead, and the paint stays where it is.

function P.init(ctx, ops, t) C, V, tr = ctx, ops, t end
local function E() return C.state() end
local MODES = { { "vert", "Vertex Select" }, { "edge", "Edge Select" }, { "face", "Face Select" } }
local BTN = { { "turn", "Turn 90°" }, { "flipx", "Flip X" }, { "flipy", "Flip Y" }, { "smaller", "x 1/2" }, { "bigger", "x 2" }, { "carry", "Move Paint" } }

function P.width(total) return E().uv and math.max(180, math.min(420, total // 2)) or 0 end
function P.over(x, y)
  local r = E().uvRect
  return r and x >= r.x and y >= r.y and x < r.x + r.w and y < r.y + r.h
end

local function picked()
  local e, o = E(), C.active()
  local l = {}
  if o then for fi in pairs(e.fsel) do if o.faces[fi] and o.faces[fi].uv then l[#l + 1] = o.faces[fi] end end end
  return l, o
end

local function mode() return E().uvMode or "face" end

-- picked corners, they only mean something for the object they were picked on
local function corners()
  local e, o = E(), C.active()
  if not e.uvSel or e.uvFor ~= e.sel then e.uvSel, e.uvFor = {}, e.sel end
  for s in pairs(e.uvSel) do
    local f = o and o.faces[s // 1000]
    if not (f and f.uv and f.uv[s % 1000]) then e.uvSel[s] = nil end
  end
  return e.uvSel, o
end

local function on(p)
  local set = E().uvSel
  for _, s in ipairs(p.corners) do if set[s] then return true end end
end

function P.setMode(m)
  local e = E()
  e.uvMode, e.uvSel, e.msg = m, nil, nil
end

-- A and Alt+A while the mouse is over the texture, false in face mode: the normal selection does it then
function P.all(yes)
  if mode() == "face" then return false end
  local set, o = corners()
  local had = next(set)
  for s in pairs(set) do set[s] = nil end
  if yes and o and not (had and E().uvAll) then
    for fi, f in ipairs(o.faces) do for k in ipairs(f.uv or {}) do set[fi * 1000 + k] = true end end
  end
  E().uvAll = next(set) ~= nil
  return true
end

local function place(r)
  local e = E()
  local spr = e.sprite
  local head = (e.uvHead or 22) + 2
  local top = r.y + head
  local fit = math.min((r.w - 12) / spr.width, (r.h - head - 6) / spr.height)
  local z = fit * (e.uvZoom or 1)
  e.uvPan = e.uvPan or { 0, 0 }
  return r.x + r.w / 2 - spr.width * z / 2 + e.uvPan[1], top + (r.h - head) / 2 - spr.height * z / 2 + e.uvPan[2], z
end

function P.draw(gc, x, y, w, h)
  local e = E()
  local r = { x = x, y = y, w = w, h = h }
  e.uvRect = r
  gc:save()
  gc:beginPath()
  gc:rect(Rectangle(x, y, w, h))
  gc:clip()
  gc.color = Color { r = 48, g = 46, b = 54 }
  gc:fillRect(Rectangle(x, y, w, h))
  local ox, oy, z = place(r)
  local sw, sh = e.sprite.width, e.sprite.height
  gc.color = Color { r = 78, g = 76, b = 86 }
  gc:fillRect(Rectangle(ox, oy, sw * z, sh * z))
  if e.texImg then gc:drawImage(e.texImg, Rectangle(0, 0, sw, sh), Rectangle(math.floor(ox), math.floor(oy), math.floor(sw * z), math.floor(sh * z))) end
  local sel = {}
  local list, act = picked()
  for _, f in ipairs(list) do sel[f] = true end
  for pass = 1, 2 do
    gc.color = pass == 1 and Color { r = 255, g = 255, b = 255, a = 70 } or Color { r = 255, g = 170, b = 40 }
    gc:beginPath()
    for _, o in ipairs(pass == 1 and e.model.objects or { act }) do
      if not o.hidden then
        for _, f in ipairs(o.faces) do
          if f.uv and (pass == 1 or sel[f]) then
            for k = 1, #f.uv do
              local a, b = f.uv[k], f.uv[k % #f.uv + 1]
              gc:moveTo(ox + a[1] * z, oy + a[2] * z)
              gc:lineTo(ox + b[1] * z, oy + b[2] * z)
            end
          end
        end
      end
    end
    gc:stroke()
  end
  local m = mode()
  if m ~= "face" and act and not act.hidden then
    corners()
    local pts, lines = V.points(act)
    gc.color = Color { r = 255, g = 160, b = 50 }
    gc.strokeWidth = 2
    gc:beginPath()
    for _, l in ipairs(lines) do
      if on(l[1]) and on(l[2]) then
        gc:moveTo(ox + l[1].x * z, oy + l[1].y * z)
        gc:lineTo(ox + l[2].x * z, oy + l[2].y * z)
      end
    end
    gc:stroke()
    gc.strokeWidth = 1
    for _, p in ipairs(m == "vert" and pts or {}) do
      local a = on(p)
      gc.color = Color { r = 20, g = 20, b = 30 }
      gc:fillRect(Rectangle(math.floor(ox + p.x * z) - 3, math.floor(oy + p.y * z) - 3, 6, 6))
      gc.color = a and Color { r = 255, g = 160, b = 50 } or Color { r = 225, g = 225, b = 235 }
      gc:fillRect(Rectangle(math.floor(ox + p.x * z) - 2, math.floor(oy + p.y * z) - 2, 4, 4))
    end
    local b = e.uvDrag and e.uvDrag.box
    if b then
      gc.color = Color { r = 255, g = 255, b = 255, a = 200 }
      gc:strokeRect(Rectangle(math.min(b[1], b[3]), math.min(b[2], b[4]), math.abs(b[3] - b[1]), math.abs(b[4] - b[2])))
    end
  end
  -- buttons, on as many lines as they need
  e.uvBtns = {}
  local bx, by = x + 3, y + 2
  local function add(id, bw, tip)
    if bx + bw > x + w - 2 and bx > x + 3 then bx, by = x + 3, by + 20 end
    local q = { id = id, x = bx, y = by, w = bw, h = 18, tip = tip }
    e.uvBtns[#e.uvBtns + 1] = q
    bx = bx + bw + 2
  end
  for _, b in ipairs(MODES) do add(b[1], 20, b[2]) end
  for _, b in ipairs(m == "face" and BTN or {}) do add(b[1], gc:measureText(tr(b[2])).width + 10) end
  e.uvHead = by + 20 - y
  gc.color = C.color("window_face", 60, 60, 66)
  gc:fillRect(Rectangle(x, y, w, e.uvHead))
  for i, q in ipairs(e.uvBtns) do
    local pushed = q.id == m or q.id == "carry" and e.uvCarry
    C.rect(gc, pushed and "buttonset_item_pushed" or "buttonset_item_normal", Rectangle(q.x, q.y, q.w, q.h), 80, 80, 88)
    if i <= #MODES then
      if pushed then
        gc.color = Color { r = 71, g = 114, b = 179, a = 255 }
        gc:fillRect(Rectangle(q.x + 1, q.y + 1, q.w - 2, q.h - 3))
      end
      gc:drawImage(C.icons()[q.id], q.x + 2, q.y + 1)
    else
      gc.color = C.color("button_normal_text", 230, 230, 235)
      gc:fillText(tr(BTN[i - #MODES][2]), q.x + 5, q.y + 5)
    end
  end
  gc:restore()
end

-- paint goes with the piece: the texels are read before and written after
local function lift(list)
  local e = E()
  local cel = e.sprite.layers[1] and C.cel()
  if not cel or not e.uvCarry then return nil end
  local x0, y0, x1, y1 = V.bounds(list)
  return { x0 = x0, y0 = y0, w = math.max(1, math.ceil(x1 - x0)), h = math.max(1, math.ceil(y1 - y0)), cel = cel }
end
local function drop(l, list, kind)
  if not l then return end
  local e, cel = E(), l.cel
  local full = Image(e.sprite.width, e.sprite.height, e.sprite.colorMode)
  full:drawImage(cel.image, cel.position)
  local cut = Image(full, Rectangle(l.x0, l.y0, l.w, l.h))
  local x0, y0, x1, y1 = V.bounds(list)
  local nw, nh = math.max(1, math.ceil(x1 - x0)), math.max(1, math.ceil(y1 - y0))
  local new = Image(nw, nh, full.colorMode)
  for y = 0, nh - 1 do
    for x = 0, nw - 1 do
      local sx, sy
      if kind == "turn" then sx, sy = y, l.h - 1 - x
      elseif kind == "flipx" then sx, sy = l.w - 1 - x, y
      elseif kind == "flipy" then sx, sy = x, l.h - 1 - y
      else sx, sy = x * l.w // nw, y * l.h // nh end
      if sx >= 0 and sy >= 0 and sx < l.w and sy < l.h then new:drawPixel(x, y, cut:getPixel(sx, sy)) end
    end
  end
  for y = 0, l.h - 1 do for x = 0, l.w - 1 do full:drawPixel(l.x0 + x, l.y0 + y, full.spec.transparentColor) end end
  for y = 0, nh - 1 do for x = 0, nw - 1 do full:drawPixel(x0 + x, y0 + y, new:getPixel(x, y)) end end
  cel.image, cel.position = full, Point(0, 0)
end

local function commit(l, list, kind)
  app.transaction(tr("3D: move uv"), function()
    drop(l, list, kind)
    C.save(tr("3D: move uv"))
  end)
  E().texDirty = true
end

local function inside(p, x, y) return V.inside(p, x, y) end

local function segDist(x, y, x1, y1, x2, y2)
  local dx, dy = x2 - x1, y2 - y1
  local l = dx * dx + dy * dy
  local t = l > 0 and math.max(0, math.min(1, ((x - x1) * dx + (y - y1) * dy) / l)) or 0
  return math.sqrt((x - x1 - dx * t) ^ 2 + (y - y1 - dy * t) ^ 2)
end

-- the corners of the point or edge under the mouse
local function nearest(o, x, y)
  local ox, oy, z = place(E().uvRect)
  local pts, lines = V.points(o)
  local best, bd = nil, 8
  if mode() == "vert" then
    for _, p in ipairs(pts) do
      local d = math.sqrt((ox + p.x * z - x) ^ 2 + (oy + p.y * z - y) ^ 2)
      if d < bd then best, bd = { p }, d end
    end
  else
    for _, l in ipairs(lines) do
      local d = segDist(x, y, ox + l[1].x * z, oy + l[1].y * z, ox + l[2].x * z, oy + l[2].y * z)
      if d < bd then best, bd = l, d end
    end
  end
  return best
end

local function pointDown(ev)
  local e = E()
  local set, o = corners()
  local hit = o and not o.hidden and nearest(o, ev.x, ev.y)
  if not hit then
    -- a face of another object: work on that one
    local ox, oy, z = place(e.uvRect)
    local u, v = (ev.x - ox) / z, (ev.y - oy) / z
    local own, other = false, nil
    for _, x in ipairs(e.model.objects) do
      for _, f in ipairs((x.hidden or x.locked) and {} or x.faces) do
        if f.uv and inside(f.uv, u, v) then if x == o then own = true else other = other or x end end
      end
    end
    if other and not own then
      C.pick(other, {})
      return
    end
    if not ev.shiftKey then for s in pairs(set) do set[s] = nil end end
    e.drag, e.uvDrag = "uv", { box = { ev.x, ev.y, ev.x, ev.y } }
    return
  end
  local had = true
  for _, p in ipairs(hit) do if not on(p) then had = false end end
  if ev.shiftKey then
    for _, p in ipairs(hit) do for _, s in ipairs(p.corners) do set[s] = not had or nil end end
    return
  end
  if not had then
    for s in pairs(set) do set[s] = nil end
    for _, p in ipairs(hit) do for _, s in ipairs(p.corners) do set[s] = true end end
  end
  local _, _, z = place(e.uvRect)
  e.drag, e.uvDrag = "uv", { x = ev.x, y = ev.y, z = z, at = { 0, 0 }, obj = o, set = set }
end

function P.down(ev)
  local e = E()
  if ev.button ~= MouseButton.LEFT then
    e.drag, e.uvDrag = "uv", { pan = true, x = ev.x, y = ev.y }
    return
  end
  for _, b in ipairs(e.uvBtns or {}) do
    if ev.x >= b.x and ev.x < b.x + b.w and ev.y >= b.y and ev.y < b.y + b.h then
      if b.id == "vert" or b.id == "edge" or b.id == "face" then return P.setMode(b.id) end
      if b.id == "carry" then e.uvCarry = not e.uvCarry return end
      local list = picked()
      if #list == 0 then e.msg = tr("Click a face in the texture first") return end
      local l = lift(list)
      if V.change(list, b.id, e.sprite.width, e.sprite.height) then commit(l, list, b.id) else e.msg = tr("It does not fit in the texture") end
      return
    end
  end
  if mode() ~= "face" then return pointDown(ev) end
  local ox, oy, z = place(e.uvRect)
  local u, v = (ev.x - ox) / z, (ev.y - oy) / z
  local act = C.active()
  local order = { act }
  for _, o in ipairs(e.model.objects) do if o ~= act then order[#order + 1] = o end end
  for _, o in ipairs(order) do
    if not o.hidden and not o.locked then
      for fi, f in ipairs(o.faces) do
        if f.uv and inside(f.uv, u, v) then
          if not (o == act and e.fsel[fi]) then C.pick(o, ev.altKey and { [fi] = true } or V.island(o, fi), ev.shiftKey and o == act) end
          local list = picked()
          e.drag, e.uvDrag = "uv", { x = ev.x, y = ev.y, z = z, list = list, at = { 0, 0 }, paint = lift(list) }
          return
        end
      end
    end
  end
  C.pick(nil)
end

function P.move(ev)
  local e = E()
  local d = e.uvDrag
  if d.pan then
    e.uvPan[1], e.uvPan[2] = e.uvPan[1] + ev.x - d.x, e.uvPan[2] + ev.y - d.y
    d.x, d.y = ev.x, ev.y
  elseif d.box then
    d.box[3], d.box[4] = ev.x, ev.y
  else
    local wx, wy = math.floor((ev.x - d.x) / d.z + 0.5), math.floor((ev.y - d.y) / d.z + 0.5)
    if wx ~= d.at[1] or wy ~= d.at[2] then
      local mx, my
      if d.set then mx, my = V.slide(d.obj, d.set, wx - d.at[1], wy - d.at[2], e.sprite.width, e.sprite.height)
      else mx, my = V.move(d.list, wx - d.at[1], wy - d.at[2], e.sprite.width, e.sprite.height) end
      d.at[1], d.at[2] = d.at[1] + mx, d.at[2] + my
      e.msg = string.format("U %d  V %d", d.at[1], d.at[2])
    end
  end
end

function P.up()
  local e = E()
  local d = e.uvDrag
  e.uvDrag = nil
  if d and d.box then
    local ox, oy, z = place(e.uvRect)
    local b, set, o = d.box, corners()
    local x0, x1, y0, y1 = math.min(b[1], b[3]), math.max(b[1], b[3]), math.min(b[2], b[4]), math.max(b[2], b[4])
    if o and x1 - x0 + y1 - y0 > 4 then
      for _, p in ipairs((V.points(o))) do
        local x, y = ox + p.x * z, oy + p.y * z
        if x >= x0 and x <= x1 and y >= y0 and y <= y1 then for _, s in ipairs(p.corners) do set[s] = true end end
      end
    end
  elseif d and d.at and (d.at[1] ~= 0 or d.at[2] ~= 0) then commit(d.paint, d.list) end
end

function P.wheel(ev)
  local e = E()
  e.uvZoom = math.max(0.5, math.min(16, (e.uvZoom or 1) * ((ev.deltaY or 0) < 0 and 1.2 or 1 / 1.2)))
end

return P

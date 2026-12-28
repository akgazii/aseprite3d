local P = {}
local C, V, tr

-- The texture next to the model. Click a face to pick its piece, drag it to another place.

function P.init(ctx, ops, t) C, V, tr = ctx, ops, t end
local function E() return C.state() end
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

local function place(r)
  local e = E()
  local spr = e.sprite
  local top = r.y + 24
  local fit = math.min((r.w - 12) / spr.width, (r.h - 30) / spr.height)
  local z = fit * (e.uvZoom or 1)
  e.uvPan = e.uvPan or { 0, 0 }
  return r.x + r.w / 2 - spr.width * z / 2 + e.uvPan[1], top + (r.h - 24) / 2 - spr.height * z / 2 + e.uvPan[2], z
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
  gc.color = C.color("window_face", 60, 60, 66)
  gc:fillRect(Rectangle(x, y, w, 22))
  e.uvBtns = {}
  local bx = x + 3
  for _, b in ipairs(BTN) do
    local tw = gc:measureText(tr(b[2])).width + 10
    local q = { id = b[1], x = bx, y = y + 2, w = tw, h = 18 }
    e.uvBtns[#e.uvBtns + 1] = q
    C.rect(gc, b[1] == "carry" and e.uvCarry and "buttonset_item_pushed" or "buttonset_item_normal", Rectangle(q.x, q.y, q.w, q.h), 80, 80, 88)
    gc.color = C.color("button_normal_text", 230, 230, 235)
    gc:fillText(tr(b[2]), q.x + 5, q.y + 5)
    bx = bx + tw + 2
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

local function inside(p, x, y)
  local c = false
  for i = 1, #p do
    local a, b = p[i], p[i % #p + 1]
    if (a[2] > y) ~= (b[2] > y) and x < (b[1] - a[1]) * (y - a[2]) / (b[2] - a[2]) + a[1] then c = not c end
  end
  return c
end

function P.down(ev)
  local e = E()
  if ev.button ~= MouseButton.LEFT then
    e.drag, e.uvDrag = "uv", { pan = true, x = ev.x, y = ev.y }
    return
  end
  for _, b in ipairs(e.uvBtns or {}) do
    if ev.x >= b.x and ev.x < b.x + b.w and ev.y >= b.y and ev.y < b.y + b.h then
      if b.id == "carry" then e.uvCarry = not e.uvCarry return end
      local list = picked()
      if #list == 0 then e.msg = tr("Click a face in the texture first") return end
      local l = lift(list)
      if V.change(list, b.id, e.sprite.width, e.sprite.height) then commit(l, list, b.id) else e.msg = tr("It does not fit in the texture") end
      return
    end
  end
  local ox, oy, z = place(e.uvRect)
  local u, v = (ev.x - ox) / z, (ev.y - oy) / z
  local act = C.active()
  local order = { act }
  for _, o in ipairs(e.model.objects) do if o ~= act then order[#order + 1] = o end end
  for _, o in ipairs(order) do
    if not o.hidden then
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
  else
    local wx, wy = math.floor((ev.x - d.x) / d.z + 0.5), math.floor((ev.y - d.y) / d.z + 0.5)
    if wx ~= d.at[1] or wy ~= d.at[2] then
      local mx, my = V.move(d.list, wx - d.at[1], wy - d.at[2], e.sprite.width, e.sprite.height)
      d.at[1], d.at[2] = d.at[1] + mx, d.at[2] + my
      e.msg = string.format("U %d  V %d", d.at[1], d.at[2])
    end
  end
end

function P.up()
  local e = E()
  local d = e.uvDrag
  e.uvDrag = nil
  if d and d.at and (d.at[1] ~= 0 or d.at[2] ~= 0) then commit(d.paint, d.list) end
end

function P.wheel(ev)
  local e = E()
  e.uvZoom = math.max(0.5, math.min(16, (e.uvZoom or 1) * ((ev.deltaY or 0) < 0 and 1.2 or 1 / 1.2)))
end

return P

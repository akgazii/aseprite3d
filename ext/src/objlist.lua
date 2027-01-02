local P = {}
local C, tr -- C = what the editor lends us, see P.init

-- The list of every object, with its groups. An eye hides, a lock keeps it from being picked.
-- A group is only a name that objects share (o.group), it is gone with its last member.

local WIDTH, HEAD, ROW = 132, 20, 15

function P.init(ctx, t) C, tr = ctx, t end
local function E() return C.state() end
local function inside(r, x, y) return r and x >= r.x and y >= r.y and x < r.x + r.w and y < r.y + r.h end

local function build(rows, r, g, b)
  local img = Image(#rows[1], #rows, ColorMode.RGB)
  for y, row in ipairs(rows) do
    for x = 1, #row do if row:sub(x, x) == "#" then img:drawPixel(x - 1, y - 1, Color { r = r, g = g, b = b, a = 255 }) end end
  end
  return img
end
local EYE = { "..#####..", ".#.....#.", "#..###..#", "#..###..#", "#..###..#", ".#.....#.", "..#####.." }
local SHUT = { ".........", ".........", "#.......#", ".#.....#.", "..#####..", ".#..#..#.", "........." }
local LOCK = { "..###..", ".#...#.", ".#...#.", "#######", "###.###", "###.###", "#######" }
local OPEN = { "..###..", ".#.....", ".#.....", "#######", "###.###", "###.###", "#######" }
local PLUS = { "####.....", "#...####.", "#......#.", "#......#.", "#....#.#.", "#....#...", "####.#...", "...#####.", ".....#...", ".....#..." }
local icons

function P.width(total) return E().list and total >= 420 and WIDTH or 0 end
function P.over(x, y) return inside(E().listRect, x, y) end

-- a group stands where its first member is
local function rowsOf(e)
  local rows, seen = {}, {}
  for _, o in ipairs(e.model.objects) do
    if not o.group then rows[#rows + 1] = { o = o, list = { o } } elseif not seen[o.group] then
      local list = C.members(o.group)
      seen[o.group] = true
      rows[#rows + 1] = { group = o.group, list = list }
      if not (e.folds and e.folds[o.group]) then
        for _, x in ipairs(list) do rows[#rows + 1] = { o = x, list = { x }, depth = 1 } end
      end
    end
  end
  return rows
end

local function all(list, flag)
  for _, o in ipairs(list) do if not o[flag] then return false end end
  return true
end

function P.draw(gc, x, y, w, h)
  local e = E()
  icons = icons or { eye = build(EYE, 200, 200, 212), shut = build(SHUT, 120, 120, 132), lock = build(LOCK, 255, 170, 60), open = build(OPEN, 92, 92, 104), plus = build(PLUS, 235, 235, 240) }
  e.listRect, e.listAreas = { x = x, y = y, w = w, h = h }, {}
  local th = gc:measureText("Ag").height
  gc.color = C.color("window_face", 60, 60, 66)
  gc:fillRect(Rectangle(x, y, w, h))
  gc.color = C.color("button_normal_text", 230, 230, 235)
  gc:fillText(tr("Objects"), x + 6, y + math.floor((HEAD - th) / 2))
  local b = { id = "group", x = x + w - 20, y = y + 1, w = 18, h = 18, tip = "Group" }
  e.listAreas[1] = b
  local hot = e.hover and inside(b, e.hover[1], e.hover[2])
  gc.color = hot and Color { r = 90, g = 90, b = 100 } or Color { r = 48, g = 48, b = 56 }
  gc:fillRect(Rectangle(b.x, b.y, b.w, b.h))
  gc:drawImage(icons.plus, b.x + 5, b.y + 4)

  local rows = rowsOf(e)
  local fit = math.max(1, (h - HEAD) // ROW)
  e.listRow = math.max(0, math.min(#rows - fit, e.listRow or 0))
  gc.color = Color { r = 38, g = 38, b = 44 }
  gc:fillRect(Rectangle(x, y + HEAD, w, h - HEAD))
  local selected = {}
  for _, o in ipairs(C.selObjs()) do selected[o] = true end
  for i = 1, math.min(fit, #rows) do
    local row = rows[i + e.listRow]
    local ry = y + HEAD + (i - 1) * ROW
    local on = #row.list > 0
    for _, o in ipairs(row.list) do if not selected[o] then on = false end end
    gc.color = on and Color { r = 71, g = 114, b = 179 } or i % 2 == 0 and Color { r = 54, g = 54, b = 62 } or Color { r = 47, g = 47, b = 54 }
    gc:fillRect(Rectangle(x, ry, w, ROW - 1))
    local left = x + 6 + (row.depth or 0) * 10
    local hidden, locked = all(row.list, "hidden"), all(row.list, "locked")
    gc.color = hidden and Color { r = 130, g = 130, b = 138 } or Color { r = 235, g = 235, b = 240 }
    if row.group then
      C.triangle(gc, left + 2, ry + ROW / 2 - 1, 3, e.folds and e.folds[row.group] and "right" or "down")
      left = left + 9
    end
    local name = row.group or row.o.name
    while #name > 1 and gc:measureText(name).width > x + w - 30 - left do name = name:sub(1, (utf8.offset(name, -1) or #name) - 1) end
    gc:fillText(name, left, ry + math.floor((ROW - th) / 2))
    gc:drawImage(hidden and icons.shut or icons.eye, x + w - 26, ry + 3)
    gc:drawImage(locked and icons.lock or icons.open, x + w - 12, ry + 3)
    e.listAreas[#e.listAreas + 1] = { row = row, x = x, y = ry, w = w, h = ROW }
  end
  if #rows > fit then
    local full = fit * ROW
    gc.color = Color { r = 120, g = 120, b = 132 }
    gc:fillRect(Rectangle(x, y + HEAD + full * e.listRow // #rows, 2, full * fit // #rows))
  end
end

function P.down(ev)
  local e = E()
  for _, r in ipairs(e.listAreas or {}) do
    if inside(r, ev.x, ev.y) then
      if r.id == "group" then return C.group() end
      local row, right = r.row, r.x + r.w
      if ev.x >= right - 14 then return C.flag(row.list, "locked", not all(row.list, "locked")) end
      if ev.x >= right - 29 then return C.flag(row.list, "hidden", not all(row.list, "hidden")) end
      if row.group and ev.x < r.x + 14 then
        e.folds = e.folds or {}
        e.folds[row.group] = not e.folds[row.group] or nil
        return
      end
      local free = {}
      for _, o in ipairs(row.list) do if not o.locked then free[#free + 1] = o end end
      if #free == 0 then
        e.msg = tr("%s is locked", row.group or row.o.name)
        if ev.button == MouseButton.RIGHT then C.menu(row, ev.x, ev.y) end
        return
      end
      local now, had = {}, true
      for _, o in ipairs(C.selObjs()) do now[o] = true end
      for _, o in ipairs(free) do if not now[o] then had = false end end
      if ev.button == MouseButton.RIGHT then
        if not had then C.select(free) end
        return C.menu(row, ev.x, ev.y)
      end
      if not ev.shiftKey then return C.select(free) end
      for _, o in ipairs(free) do now[o] = not had or nil end
      local list = {}
      for _, o in ipairs(e.model.objects) do if now[o] then list[#list + 1] = o end end
      return C.select(list, not had and free[#free] or nil)
    end
  end
  if ev.button == MouseButton.LEFT then C.select({}) end
end

function P.wheel(ev)
  local e = E()
  e.listRow = math.max(0, (e.listRow or 0) + ((ev.deltaY or 0) > 0 and 2 or -2))
end

return P

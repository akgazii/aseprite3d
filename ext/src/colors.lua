local P = {}
local C, tr -- C = what the editor lends us, see P.init

-- The panel on the right: paint tools, color picker and the palette of the sprite.
local WIDTH, PAD = 112, 6
local TOOLS = { { "pencil", "Pencil" }, { "eraser", "Eraser" }, { "paint_bucket", "Paint Bucket" }, { "eyedropper", "Eyedropper" } }
local SVW, SVH = 25, 16

function P.init(ctx, t) C, tr = ctx, t end

local function E() return C.state() end
local function rect(r) return Rectangle(r.x, r.y, r.w, r.h) end
local function inside(r, x, y) return r and x >= r.x and y >= r.y and x < r.x + r.w and y < r.y + r.h end
local function clamp(v) return math.max(0, math.min(1, v)) end
local function same(a, b) return a.red == b.red and a.green == b.green and a.blue == b.blue and a.alpha == b.alpha end

function P.width(total)
  local e = E()
  return e.colors and total >= 420 and WIDTH or 0
end

-- sprites made by scripts come with an all black palette, the user's default one is more useful then
local function palette()
  local s = E().sprite
  local p = s and s.palettes[1]
  if not p or s.colorMode == ColorMode.INDEXED then return p end
  local first = p:getColor(0)
  for i = 1, #p - 1 do if not same(p:getColor(i), first) then return p end end
  return #p > 1 and app.defaultPalette or p
end

local function entry(i)
  if E().sprite.colorMode == ColorMode.INDEXED then return Color { index = i } end
  return palette():getColor(i)
end

-- gray and black have no hue of their own, keep the one that was picked
local function hsv()
  local e, c = E(), app.fgColor
  local h = e.hsv
  if not h or not same(h.color, c) then
    local s, v = c.hsvSaturation, c.hsvValue
    h = { h = s > 0 and v > 0 and c.hsvHue or h and h.h or 0, s = s, v = v, color = Color(c) }
    e.hsv = h
  end
  return h
end

local function setHsv(h, s, v)
  local a = app.fgColor.alpha
  local c = Color { hue = h, saturation = s, value = v, alpha = a > 0 and a or 255 }
  c = Color { r = c.red, g = c.green, b = c.blue, a = c.alpha }
  E().hsv = { h = h, s = s, v = v, color = c }
  app.fgColor = c
end

local function brush()
  local t = app.tool
  local ok, b = pcall(function() return app.preferences.tool(t).brush end)
  return ok and b or nil
end

local svImg, svHue
local function svImage(h)
  if svHue ~= h then
    svHue, svImg = h, Image(SVW, SVH, ColorMode.RGB)
    local out = {}
    for y = 0, SVH - 1 do
      for x = 0, SVW - 1 do
        local c = Color { hue = h, saturation = x / (SVW - 1), value = 1 - y / (SVH - 1), alpha = 255 }
        out[#out + 1] = string.char(c.red, c.green, c.blue, 255)
      end
    end
    svImg.bytes = table.concat(out)
  end
  return svImg
end

local hueImg
local function hueImage()
  if not hueImg then
    hueImg = Image(36, 1, ColorMode.RGB)
    for x = 0, 35 do hueImg:drawPixel(x, 0, Color { hue = x * 10, saturation = 1, value = 1, alpha = 255 }) end
  end
  return hueImg
end

local function frame(gc, r, on)
  gc.color = on and Color { r = 255, g = 255, b = 255 } or Color { r = 24, g = 24, b = 30 }
  gc:strokeRect(Rectangle(r.x - 1, r.y - 1, r.w + 2, r.h + 2))
end

function P.draw(gc, x0, y0, w, h)
  local e = E()
  e.colorRect = { x = x0, y = y0, w = w, h = h }
  e.colorAreas = {}
  local areas = e.colorAreas
  local function area(id, x, y, aw, ah, tip)
    local r = { id = id, x = x, y = y, w = aw, h = ah, tip = tip }
    areas[#areas + 1] = r
    return r
  end
  gc.color = C.color("window_face", 60, 60, 66)
  gc:fillRect(Rectangle(x0, y0, w, h))
  local text = C.color("button_normal_text", 230, 230, 235)
  local th = gc:measureText("Ag").height
  local x, y, iw = x0 + PAD, y0 + 4, w - PAD * 2

  -- tools
  local tool = app.tool and app.tool.id
  for i, t in ipairs(TOOLS) do
    local r = area("tool", x + (i - 1) * 25, y, 24, 20, t[2])
    r.tool = t[1]
    local on = e.tool == "paint" and tool == t[1]
    local hot = e.hover and inside(r, e.hover[1], e.hover[2])
    C.rect(gc, on and "buttonset_item_pushed" or hot and "buttonset_item_hot" or "buttonset_item_normal", rect(r), 80, 80, 88)
    local ok = pcall(function() gc:drawThemeImage("tool_" .. t[1], Point(r.x + 4, r.y + 1)) end)
    if not ok then
      gc.color = text
      gc:fillText(tr(t[2]):match("^[\1-\127\194-\244][\128-\191]*"), r.x + 9, r.y + 5)
    end
  end
  y = y + 24
  local b = brush()
  if b then
    local less, more = area("size", x + iw - 48, y, 14, 14), area("size", x + iw - 14, y, 14, 14)
    less.d, more.d = -1, 1
    gc.color = text
    gc:fillText(tr("Size"), x, y + math.floor((14 - th) / 2))
    local n = tostring(b.size)
    gc:fillText(n, x + iw - 24 - math.floor(gc:measureText(n).width / 2), y + math.floor((14 - th) / 2))
    for _, r in ipairs({ less, more }) do
      C.rect(gc, "buttonset_item_normal", rect(r), 80, 80, 88)
      gc.color = text
      C.triangle(gc, r.x + 7, r.y + 6, 3, r.d < 0 and "left" or "right")
    end
    y = y + 18
  end

  -- picker
  local c = hsv()
  local sv = area("sv", x, y + 1, iw, 64)
  gc:drawImage(svImage(c.h), Rectangle(0, 0, SVW, SVH), rect(sv))
  frame(gc, sv)
  local px, py = math.floor(sv.x + c.s * (sv.w - 1)), math.floor(sv.y + (1 - c.v) * (sv.h - 1))
  gc.color = c.v > 0.6 and c.s < 0.5 and Color { r = 0, g = 0, b = 0 } or Color { r = 255, g = 255, b = 255 }
  gc:strokeRect(Rectangle(px - 2, py - 2, 5, 5))
  y = y + 70
  local hue = area("hue", x, y, iw, 9)
  gc:drawImage(hueImage(), Rectangle(0, 0, 36, 1), rect(hue))
  frame(gc, hue)
  gc.color = Color { r = 255, g = 255, b = 255 }
  gc:strokeRect(Rectangle(math.floor(hue.x + c.h / 360 * (hue.w - 1)) - 1, hue.y - 1, 3, hue.h + 2))
  y = y + 14

  -- the two colors
  local fg, bg = app.fgColor, app.bgColor
  local back = area("swap", x + 14, y + 6, 24, 12, "Swap Colors")
  local front = { x = x, y = y, w = 24, h = 12 }
  for _, s in ipairs({ { back, bg }, { front, fg } }) do
    gc.color = Color { r = s[2].red, g = s[2].green, b = s[2].blue }
    gc:fillRect(rect(s[1]))
    frame(gc, s[1])
  end
  gc.color = text
  gc:fillText(string.format("#%02x%02x%02x", fg.red, fg.green, fg.blue), x + 46, y + math.floor((18 - th) / 2))
  y = y + 24

  -- palette
  local pal = palette()
  if not pal then return end
  local n, cell = #pal, 12
  local cols = math.floor((iw - 1) / cell)
  local rows = math.max(1, math.floor((y0 + h - 4 - y) / cell))
  local all = math.ceil(n / cols)
  e.palRow = math.max(0, math.min(all - rows, e.palRow or 0))
  area("pal", x, y, cols * cell, math.min(rows, all - e.palRow) * cell).cols = cols
  local mark
  for i = e.palRow * cols, math.min(n, (e.palRow + rows) * cols) - 1 do
    local k = pal:getColor(i)
    local at = i - e.palRow * cols
    local r = Rectangle(x + at % cols * cell, y + at // cols * cell, cell - 1, cell - 1)
    if k.alpha == 0 then
      gc.color = Color { r = 110, g = 110, b = 118 }
      gc:fillRect(r)
      gc.color = Color { r = 70, g = 70, b = 78 }
      gc:fillRect(Rectangle(r.x, r.y, 5, 5))
      gc:fillRect(Rectangle(r.x + 5, r.y + 5, 6, 6))
    else
      gc.color = Color { r = k.red, g = k.green, b = k.blue }
      gc:fillRect(r)
    end
    if not mark and same(k, fg) then mark = r end
  end
  if mark then
    gc.color = Color { r = 0, g = 0, b = 0 }
    gc:strokeRect(Rectangle(mark.x, mark.y, mark.width, mark.height))
    gc.color = Color { r = 255, g = 255, b = 255 }
    gc:strokeRect(Rectangle(mark.x - 1, mark.y - 1, mark.width + 2, mark.height + 2))
  end
  if rows < all then
    gc.color = Color { r = 120, g = 120, b = 132 }
    gc:fillRect(Rectangle(x0 + w - 4, y + rows * cell * e.palRow / all, 2, rows * cell * rows / all))
  end
end

function P.over(x, y)
  local e = E()
  return e.colorRect and inside(e.colorRect, x, y)
end

local function drag(ev)
  local e = E()
  local r, c = e.cdrag.r, hsv()
  local kx, ky = clamp((ev.x - r.x) / (r.w - 1)), clamp((ev.y - r.y) / (r.h - 1))
  if r.id == "sv" then
    setHsv(c.h, kx, 1 - ky)
  elseif r.id == "hue" then
    setHsv(math.min(359, kx * 360), c.s, c.v)
  elseif r.id == "pal" and inside(r, ev.x, ev.y) then
    local i = (e.palRow + (ev.y - r.y) // 12) * r.cols + (ev.x - r.x) // 12
    if i < #palette() then
      if e.cdrag.right then app.bgColor = entry(i) else app.fgColor = entry(i) end
    end
  end
end

function P.down(ev)
  local e = E()
  for _, r in ipairs(e.colorAreas or {}) do
    if inside(r, ev.x, ev.y) then
      if r.id == "tool" then
        app.tool = r.tool
        C.paintTool()
      elseif r.id == "size" then
        local b = brush()
        b.size = math.max(1, math.min(64, b.size + r.d))
      elseif r.id == "swap" then
        local f, b = Color(app.fgColor), Color(app.bgColor)
        app.fgColor, app.bgColor = b, f
      else
        e.drag = "color"
        e.cdrag = { r = r, right = ev.button == MouseButton.RIGHT }
        drag(ev)
      end
      break
    end
  end
  e.dlg:repaint()
end

function P.move(ev)
  drag(ev)
  E().dlg:repaint()
end

function P.wheel(ev)
  local e = E()
  e.palRow = (e.palRow or 0) + ((ev.deltaY or 0) > 0 and 1 or -1)
  e.dlg:repaint()
end

return P

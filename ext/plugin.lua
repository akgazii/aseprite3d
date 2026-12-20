local NS = "aseprite3d"
local OLD_NS = "pikselpoli3d" -- models saved before the rename
local lang, flags, tr
local mesh, unwrap, render, objio, edit, pick, gizmo, viewcube
local E = nil
local prefs = {}
local startModal, startLoopCut

local ACTIONS = {
  { "move", "Move", "G" }, { "rotate", "Rotate", "R" }, { "scale", "Scale", "S" }, { "paint", "Paint", "B" },
  { "mode", "Object / Edit Mode", "Tab" }, { "extrude", "Extrude Faces", "E" }, { "loopcut", "Loop Cut", "Ctrl+R" },
  { "delete", "Delete", "X" }, { "all", "Select All Faces", "A" }, { "duplicate", "Duplicate", "Shift+D" },
  { "copy", "Copy", "Ctrl+C" }, { "paste", "Paste", "Ctrl+V" }, { "join", "Join", "Ctrl+J" }, { "rename", "Rename", "F2" },
  { "add", "Add", "Shift+A" }, { "unwrap", "Unwrap", "U" }, { "mirror", "Mirror X", "M" }, { "frame", "Frame All", "F" },
  { "ortho", "Perspective / Ortho", "5" }, { "front", "Front View", "1" }, { "back", "Back View", "Ctrl+1" },
  { "right", "Right View", "3" }, { "left", "Left View", "Ctrl+3" }, { "top", "Top View", "7" }, { "bottom", "Bottom View", "Ctrl+7" },
  { "full", "Fullscreen", "Ctrl+Space" },
}
local RUN = {}

local function keyFor(id)
  local k = prefs["key_" .. id]
  if k then return k end
  for _, a in ipairs(ACTIONS) do if a[1] == id then return a[3] end end
  return ""
end

local KEY_CODES = { Tab = "Tab", Delete = "Delete", Escape = "Esc", Enter = "Enter", NumpadEnter = "Enter", Space = "Space",
  Backspace = "Backspace", Home = "Home", End = "End", PageUp = "PageUp", PageDown = "PageDown", Insert = "Insert",
  Minus = "-", NumpadSubtract = "-", Period = ".", NumpadDecimal = "." }

local function keyName(ev)
  local code, key = ev.code or "", ev.key or ""
  local k = code:match("^Key(%a)$") or code:match("^Digit(%d)$") or code:match("^Numpad(%d)$") or code:match("^F%d+$") or KEY_CODES[code]
  if k then return k end
  if key == "\t" then return "Tab" end
  if key ~= "" and key:byte() > 32 and key:byte() ~= 127 then return key:upper() end
  return nil
end

local function chordOf(ev)
  local k = keyName(ev)
  if not k then return nil end
  return (ev.ctrlKey and "Ctrl+" or "") .. (ev.altKey and "Alt+" or "") .. (ev.shiftKey and "Shift+" or "") .. k
end

local function loadModules(plugin)
  local base = app.fs.joinPath(plugin.path, "src")
  lang = dofile(app.fs.joinPath(base, "lang.lua"))
  flags = dofile(app.fs.joinPath(base, "flags.lua"))
  tr = lang.tr
  mesh = dofile(app.fs.joinPath(base, "mesh.lua"))
  unwrap = dofile(app.fs.joinPath(base, "unwrap.lua"))
  render = dofile(app.fs.joinPath(base, "render.lua"))
  objio = dofile(app.fs.joinPath(base, "objio.lua"))
  edit = dofile(app.fs.joinPath(base, "edit.lua"))
  pick = dofile(app.fs.joinPath(base, "pick.lua"))
  gizmo = dofile(app.fs.joinPath(base, "gizmo.lua"))
  gizmo.init(render, tr)
  viewcube = dofile(app.fs.joinPath(base, "viewcube.lua"))
  render.init(unwrap)
  mesh.init(tr)
  objio.init(tr)
  viewcube.init(tr)
end

local function activeSprite() return app.sprite or app.activeSprite end
local function activeFrame() return app.frame or app.activeFrame end
local function activeTool() return app.tool or app.activeTool end
local PAINT_TOOLS_SKIP = { move = true, hand = true, zoom = true, rectangle_marquee = true, elliptical_marquee = true,
  lasso = true, polygonal_lasso = true, magic_wand = true, slice = true, text = true }

local function readModelString(spr)
  for _, ns in ipairs({ NS, OLD_NS }) do
    local ok, s = pcall(function() return spr.properties(ns).model end)
    if ok and type(s) == "string" then return s end
  end
  return nil
end

local function loadModel(spr)
  local s = readModelString(spr)
  local m = mesh.deserialize(s)
  if not m then m = mesh.newModel(spr.width, spr.height) end
  m.texW, m.texH = spr.width, spr.height
  E.model = m
  E.savedStr = s
  E.modal = nil
  if E.sel and not m.objects[E.sel] then E.sel = nil end
end

local function saveModel(label)
  local spr = E.sprite
  if not spr then return end
  local s = mesh.serialize(E.model)
  E.savedStr = s
  app.transaction(label or tr("3D: edit"), function()
    spr.properties(NS).model = s
  end)
end

local function refreshTexture()
  local spr = E.sprite
  local img = Image(spr.width, spr.height, ColorMode.RGB)
  local fr = 1
  if activeSprite() == spr and activeFrame() then fr = activeFrame().frameNumber end
  img:drawSprite(spr, fr)
  E.texImg = img
  E.tex = render.decodeImage(img, E.tex)
  E.texDirty = false
end

local function setStatus(msg)
  E.msg = msg
end

local function repaint()
  if E and E.dlg then
    E.dirty3d = true
    E.dlg:repaint()
  end
end

local function later(fn)
  local t
  t = Timer { interval = 0.01, ontick = function()
    t:stop()
    if not E then return end
    E.drag = nil
    local ok, err = pcall(fn)
    if not ok then app.alert { title = "Aseprite3D", text = tostring(err) } end
    repaint()
  end }
  t:start()
end

local function turnCamera(yaw, pitch)
  local cam = E.cam
  local y0, p0 = cam.yaw, cam.pitch
  local y1 = viewcube.shortest(y0, yaw)
  if E.camTween then E.camTween:stop() end
  local k, N = 0, 8
  local t
  t = Timer { interval = 0.016, ontick = function()
    k = k + 1
    if not E or E.cam ~= cam then t:stop() return end
    local a = k / N
    a = a * a * (3 - 2 * a)
    cam.yaw = y0 + (y1 - y0) * a
    cam.pitch = p0 + (pitch - p0) * a
    if k >= N then t:stop() E.camTween = nil end
    repaint()
  end }
  E.camTween = t
  t:start()
end

local function spriteAlive(spr)
  if not spr then return false end
  local ok, w = pcall(function() return spr.width end)
  return ok and w ~= nil
end

local function hitAt(x, y)
  local res = E.last
  if not res then return nil end
  local px, py = math.floor(x / res.scale), math.floor(y / res.scale)
  if px < 0 or py < 0 or px >= res.W or py >= res.H then return nil end
  local i = py * res.W + px + 1
  return res.fid[i], res.texel[i], px, py
end

local function selectedObj()
  return E.sel and E.model.objects[E.sel] or nil
end

local function fillFace(spr, tool, fid, tx, ty)
  local o = E.model.objects[fid // render.FACE_MUL]
  local f = o and o.faces[fid % render.FACE_MUL]
  if not (f and f.uv) then return end
  local x0, y0, x1, y1 = math.huge, math.huge, -math.huge, -math.huge
  for _, c in ipairs(f.uv) do
    x0, y0 = math.min(x0, c[1]), math.min(y0, c[2])
    x1, y1 = math.max(x1, c[1]), math.max(y1, c[2])
  end
  x0, y0 = math.floor(x0), math.floor(y0)
  local w, h = math.max(1, math.ceil(x1) - x0), math.max(1, math.ceil(y1) - y0)
  local ok, err = pcall(function()
    app.transaction(tr("3D: fill face"), function()
      local old = Selection()
      local had = not spr.selection.isEmpty
      if had then old:add(spr.selection) end
      spr.selection = Selection(Rectangle(x0, y0, w, h))
      app.useTool {
        tool = tool, color = app.fgColor, bgColor = app.bgColor,
        points = { Point(tx, ty) }, layer = app.layer or app.activeLayer, frame = activeFrame(),
      }
      if had then spr.selection = old else spr.selection:deselect() end
    end)
  end)
  if not ok then setStatus(tr("Fill failed: %s", tostring(err))) end
end

local function strokeTexel(spr, tool, tid, slot, tx, ty, fid, first)
  if tid == "paint_bucket" then
    if first then fillFace(spr, tool, fid, tx, ty) end
    return
  end
  if not first and tid == "gradient" then return end
  local lp = E.lastPaint[slot]
  if not first and lp and lp.x == tx and lp.y == ty then return end
  local pts
  if lp and lp.f == fid and math.abs(lp.x - tx) <= 24 and math.abs(lp.y - ty) <= 24 then
    pts = { Point(lp.x, lp.y), Point(tx, ty) }
  else
    pts = { Point(tx, ty) }
  end
  E.lastPaint[slot] = { x = tx, y = ty, f = fid }
  local ok, err = pcall(function()
    app.useTool {
      tool = tool, color = app.fgColor, bgColor = app.bgColor, points = pts,
      layer = app.layer or app.activeLayer, frame = activeFrame(),
    }
  end)
  if not ok then setStatus(tr("Paint failed: %s", tostring(err))) end
end

local function mirrorTexel(x, y)
  local res = E.last
  local px, py = math.floor(x / res.scale) + 0.5, math.floor(y / res.scale) + 0.5
  local ox, oy, oz, dx, dy, dz = render.ray(res.S, px, py)
  local hit = pick.raycast(E.model, ox, oy, oz, dx, dy, dz)
  if not hit then return nil end
  if math.abs(hit.x) < 1e-4 then return nil end
  local m = pick.locate(E.model, -hit.x, hit.y, hit.z, 2e-3)
  if not m or not m.u then return nil end
  local tw, th = E.model.texW, E.model.texH
  local tx = math.max(0, math.min(tw - 1, math.floor(m.u)))
  local ty = math.max(0, math.min(th - 1, math.floor(m.v)))
  return tx, ty, m.oi * render.FACE_MUL + m.fi
end

local function paintAt(x, y, first)
  local spr = E.sprite
  if activeSprite() ~= spr then
    setStatus(tr("Open this model's sprite tab to paint on it."))
    return
  end
  local fid, t = hitAt(x, y)
  if not t or t < 0 then
    E.lastPaint = {}
    return
  end
  local tw = E.model.texW
  local tx, ty = t % tw, t // tw
  local tool = activeTool()
  local tid = tool and tool.id or "pencil"
  if PAINT_TOOLS_SKIP[tid] then
    tool, tid = "pencil", "pencil"
  end

  if tid == "eyedropper" then
    local i = t + 1
    local p = E.tex.P[i]
    app.fgColor = Color { r = p & 255, g = (p >> 8) & 255, b = (p >> 16) & 255, a = p >> 24 }
    return
  end

  strokeTexel(spr, tool, tid, "a", tx, ty, fid, first)
  if E.mirror then
    local mx, my, mf = mirrorTexel(x, y)
    if mx and not (mx == tx and my == ty) then
      strokeTexel(spr, tool, tid, "b", mx, my, mf, first)
    end
  end
  E.texDirty = true
end

local function addShape(kind, segs)
  local m = E.model
  local obj
  if kind == "cube" then obj = mesh.addCube(m, 1)
  elseif kind == "plane" then obj = mesh.addPlane(m, 1)
  elseif kind == "cylinder" then obj = mesh.addCylinder(m, segs or 8, 0.5, 1)
  end
  local ok, d = unwrap.unwrap(m, { obj }, m.density)
  if not ok then
    table.remove(m.objects)
    app.alert { title = "Aseprite3D", text = { tr("No room left on the texture for this shape."), tr("Make the sprite bigger (Sprite > Canvas Size) or lower px/unit.") } }
    return
  end
  E.sel = #m.objects
  if #m.objects > 1 then
    local maxX = -math.huge
    for i = 1, #m.objects - 1 do
      local _, mx = mesh.bounds(m.objects[i])
      if mx[1] > maxX then maxX = mx[1] end
    end
    local mn = mesh.bounds(obj)
    mesh.translate(obj, maxX - mn[1] + 0.25, 0, 0)
  end
  if d < m.density then
    setStatus(tr("Added %s (low on space, unwrapped at %d px/unit)", obj.name, d))
  else
    setStatus(tr("Added %s", obj.name))
  end
  saveModel(tr("3D: add shape"))
end

local function withSelected(label, fn)
  local o = selectedObj()
  if not o then
    setStatus(tr("Click an object first"))
    repaint()
    return
  end
  fn(o)
  saveModel(label)
  repaint()
end

local function fselCount()
  local n = 0
  for _ in pairs(E.fsel) do n = n + 1 end
  return n
end

local function withFaces(label, fn)
  local o = selectedObj()
  if E.mode ~= "edit" or not o or fselCount() == 0 then
    setStatus(tr("Pick a face first: Tab for Edit Mode, then click one (Shift to select more)."))
    repaint()
    return
  end
  fn(o)
  saveModel(label)
  repaint()
end

local function fitSides(o, sides)
  local set, saved = {}, {}
  for _, fi in ipairs(sides) do
    set[fi] = true
    saved[fi] = o.faces[fi].uv
    o.faces[fi].uv = nil
  end
  if unwrap.unwrap(E.model, { o }, E.model.density, 1, { [o] = set }) then return true end
  for fi, uv in pairs(saved) do o.faces[fi].uv = uv end
  return false
end

local function doExtrude()
  local o = selectedObj()
  if E.mode ~= "edit" or not o or fselCount() == 0 then
    setStatus(tr("Pick a face first: Tab for Edit Mode, then click one (Shift to select more)."))
    repaint()
    return
  end
  local index, before = E.sel, mesh.copy(o)
  local nx, ny, nz = 0, 0, 0
  for fi in pairs(E.fsel) do
    local a, b, c = unwrap.faceNormal(o.verts, o.faces[fi])
    nx, ny, nz = nx + a, ny + b, nz + c
  end
  local l = math.sqrt(nx * nx + ny * ny + nz * nz)
  local dist = 4 / math.max(1, E.model.density)
  local sides = edit.extrude(o, E.fsel, dist, unwrap.faceNormal)
  if #sides == 0 or l < 1e-9 then
    E.model.objects[index] = before
    return
  end
  fitSides(o, sides)
  startModal("move", {
    label = tr("3D: extrude"), name = tr("Extrude"), axis = { nx / l, ny / l, nz / l }, base = dist, force = true,
    cancel = function() E.model.objects[index] = before end,
    done = function()
      if not fitSides(o, sides) then E.msg = tr("Extruded, but no texture space for the sides so edge pixels were stretched") end
    end,
  })
end

local function doDeleteFaces()
  withFaces(tr("3D: delete faces"), function(o)
    edit.deleteFaces(o, E.fsel)
    E.fsel = {}
    if #o.faces == 0 then
      table.remove(E.model.objects, E.sel)
      E.sel = nil
    end
  end)
end

local function selectAllFaces()
  local o = selectedObj()
  if not o then
    setStatus(tr("Click an object first"))
    repaint()
    return
  end
  local all = E.mode == "edit" and fselCount() == #o.faces
  E.mode = "edit"
  if E.tool == "paint" then E.tool = "move" end
  E.fsel = {}
  if not all then for fi = 1, #o.faces do E.fsel[fi] = true end end
  E.msg = nil
  repaint()
end

local function doDuplicate()
  local o = selectedObj()
  if not o then
    setStatus(tr("Click an object first"))
    repaint()
    return
  end
  local from = E.sel
  E.mode = "object"
  E.fsel = {}
  mesh.duplicate(E.model, o)
  E.sel = #E.model.objects
  startModal("move", { label = tr("3D: duplicate"), name = tr("Duplicate"), force = true, cancel = function()
    table.remove(E.model.objects, E.sel)
    E.sel = from
  end })
end

local CLIP = nil

local function doCopy()
  local o = selectedObj()
  if not o then
    setStatus(tr("Click an object first"))
    repaint()
    return
  end
  if E.texDirty or not E.texImg then refreshTexture() end
  CLIP = { obj = mesh.copy(o), tex = E.texImg:clone(), sprite = E.sprite, density = E.model.density }
  setStatus(tr("Copied %s, Ctrl+V to paste", o.name))
  repaint()
end

local function uvBox(uv)
  local a, b, c, d = math.huge, math.huge, -math.huge, -math.huge
  for _, q in ipairs(uv) do
    a, b = math.min(a, q[1]), math.min(b, q[2])
    c, d = math.max(c, q[1]), math.max(d, q[2])
  end
  return math.floor(a + 0.5), math.floor(b + 0.5), math.floor(c + 0.5), math.floor(d + 0.5)
end

local function doPaste()
  if not CLIP then
    setStatus(tr("Nothing copied yet, select an object and press Ctrl+C"))
    repaint()
    return
  end
  local spr = E.sprite
  local same = CLIP.sprite == spr
  local c = mesh.duplicate(E.model, CLIP.obj)
  E.sel = #E.model.objects
  E.fsel = {}
  if same then
    local mn, mx = mesh.bounds(c)
    mesh.translate(c, (mx[1] - mn[1]) + 0.25, 0, 0)
    saveModel(tr("3D: paste"))
    setStatus(tr("Pasted %s (shares the same texture)", c.name))
    repaint()
    return
  end
  local ok = unwrap.unwrap(E.model, { c }, E.model.density)
  if not ok then
    table.remove(E.model.objects, E.sel)
    E.sel = nil
    setStatus(tr("No texture space, make the sprite bigger or lower px/unit"))
    repaint()
    return
  end
  app.transaction(tr("3D: paste"), function()
    local layer = app.activeLayer
    if not layer or app.activeSprite ~= spr or layer.isGroup then layer = spr.layers[1] end
    local frame = (app.activeSprite == spr and app.activeFrame) or spr.frames[1]
    local cel = layer:cel(frame) or spr:newCel(layer, frame)
    local img = Image(spr.width, spr.height, spr.colorMode)
    img:drawImage(cel.image, cel.position)
    local src = CLIP.tex
    for fi, f in ipairs(c.faces) do
      local of = CLIP.obj.faces[fi]
      if f.uv and of and of.uv then
        local a0, b0, a1, b1 = uvBox(of.uv)
        local x0, y0, x1, y1 = uvBox(f.uv)
        local sw, sh = math.max(1, a1 - a0), math.max(1, b1 - b0)
        local dw, dh = math.max(1, x1 - x0), math.max(1, y1 - y0)
        for y = y0, y1 - 1 do
          for x = x0, x1 - 1 do
            local sx = a0 + math.floor((x - x0 + 0.5) * sw / dw)
            local sy = b0 + math.floor((y - y0 + 0.5) * sh / dh)
            if sx >= 0 and sy >= 0 and sx < src.width and sy < src.height then
              local px = src:getPixel(sx, sy)
              if app.pixelColor.rgbaA(px) > 0 then
                if spr.colorMode == ColorMode.RGB then
                  img:drawPixel(x, y, px)
                else
                  local col = Color(px)
                  img:drawPixel(x, y, col)
                end
              end
            end
          end
        end
      end
    end
    cel.image = img
    cel.position = Point(0, 0)
    saveModel(tr("3D: paste"))
  end)
  E.texDirty = true
  setStatus(tr("Pasted %s with its texture", c.name))
  repaint()
end

local function doRename()
  local o = selectedObj()
  if not o then setStatus(tr("Click an object first")) repaint() return end
  local d = Dialog { title = tr("Rename Object") }
  d:entry { id = "name", text = o.name, focus = true }
  d:button { id = "ok", text = tr("OK"), focus = true }
  d:button { id = "cancel", text = tr("Cancel") }
  d:show()
  local n = d.data.name
  if d.data.ok and n and n:match("%S") then
    n = n:gsub("^%s+", ""):gsub("%s+$", ""):gsub("%s+", "_")
    o.name = n
    saveModel(tr("3D: rename"))
    setStatus(tr("Name: %s", n))
  end
  repaint()
end

local function doMerge()
  local o = selectedObj()
  if not o then setStatus(tr("Select the object to join first")) repaint() return end
  local names, idx = {}, {}
  for i, ob in ipairs(E.model.objects) do
    if ob ~= o then names[#names + 1] = ob.name idx[ob.name] = i end
  end
  if #names == 0 then setStatus(tr("No other object to join with")) repaint() return end
  local d = Dialog { title = tr("Join") }
  d:label { text = tr("Join %s into:", o.name) }
  d:combobox { id = "target", options = names, option = names[1] }
  d:button { id = "ok", text = tr("Join"), focus = true }
  d:button { id = "cancel", text = tr("Cancel") }
  d:show()
  if not d.data.ok then return end
  local ti = idx[d.data.target]
  local t = ti and E.model.objects[ti]
  if not t then return end
  local base = #t.verts
  for _, p in ipairs(o.verts) do t.verts[#t.verts + 1] = { p[1], p[2], p[3] } end
  for _, f in ipairs(o.faces) do
    local nf = mesh.copy(f)
    for k = 1, #nf.v do nf.v[k] = nf.v[k] + base end
    t.faces[#t.faces + 1] = nf
  end
  if o.doubleSided then t.doubleSided = true end
  for i, ob in ipairs(E.model.objects) do
    if ob == o then table.remove(E.model.objects, i) break end
  end
  for i, ob in ipairs(E.model.objects) do if ob == t then E.sel = i end end
  E.fsel = {}
  saveModel(tr("3D: join"))
  setStatus(tr("Joined %s into %s", o.name, t.name))
  repaint()
end

local function doDeleteObject()
  withSelected(tr("3D: delete object"), function(o)
    table.remove(E.model.objects, E.sel)
    E.sel = nil
    E.fsel = {}
    setStatus(tr("Deleted %s", o.name))
  end)
end

local function reunwrap()
  local o = selectedObj()
  local objs = o and { o } or E.model.objects
  if #objs == 0 then return end
  local r = app.alert { title = "Aseprite3D",
    text = { o and tr("Unwrap %s again?", o.name) or tr("Unwrap the whole model again?"),
      tr("Paint on the texture may end up in different places.") },
    buttons = { tr("Unwrap"), tr("Cancel") } }
  if r ~= 1 then return end
  for _, ob in ipairs(objs) do
    for _, f in ipairs(ob.faces) do f.uv = nil end
  end
  local ok, d = unwrap.unwrap(E.model, objs, E.model.density)
  if not ok then
    app.alert(tr("No texture space. Make the sprite bigger or lower px/unit."))
    loadModel(E.sprite)
    return
  end
  setStatus(tr("Unwrapped (%d px/unit)", d))
  saveModel(tr("3D: unwrap"))
  repaint()
end

local function drawUVLayout()
  local spr = E.sprite
  if activeSprite() ~= spr then return end
  app.transaction(tr("3D: UV layout"), function()
    local layer = nil
    for _, l in ipairs(spr.layers) do
      if l.name == "UV Layout" or l.name == "UV rehberi" then layer = l end
    end
    if not layer then
      layer = spr:newLayer()
      layer.name = tr("UV Layout")
      layer.opacity = 160
    end
    local fr = activeFrame()
    local cel = layer:cel(fr) or spr:newCel(layer, fr)
    local img = Image(spr.width, spr.height, spr.colorMode)
    local c = app.pixelColor.rgba(255, 255, 255, 255)
    if spr.colorMode == ColorMode.INDEXED then c = 1 end
    for _, o in ipairs(E.model.objects) do
      for _, f in ipairs(o.faces) do
        if f.uv then
          local n = #f.uv
          for k = 1, n do
            local a, b = f.uv[k], f.uv[k % n + 1]
            local steps = math.max(math.abs(b[1] - a[1]), math.abs(b[2] - a[2]), 1)
            for s = 0, steps do
              local x = math.floor(a[1] + (b[1] - a[1]) * s / steps)
              local y = math.floor(a[2] + (b[2] - a[2]) * s / steps)
              if x >= spr.width then x = spr.width - 1 end
              if y >= spr.height then y = spr.height - 1 end
              img:drawPixel(x, y, c)
            end
          end
        end
      end
    end
    cel.image = img
    cel.position = Point(0, 0)
  end)
  setStatus(tr("UV layout layer added (hide it before painting)"))
  repaint()
end

local function exportObj()
  local spr = E.sprite
  local def = spr.filename ~= "" and (spr.filename:gsub("%.[^%.\\/]*$", "") .. ".obj") or "model.obj"
  local d = Dialog { title = tr("Export OBJ") }
  d:file { id = "path", label = tr("File:"), save = true, filename = def, filetypes = { "obj" } }
  d:label { text = tr("The .mtl and texture .png are saved next to it.") }
  d:button { id = "ok", text = tr("Export"), focus = true }
  d:button { id = "cancel", text = tr("Cancel") }
  d:show()
  if not d.data.ok or not d.data.path or d.data.path == "" then return end
  refreshTexture()
  local ok, res = objio.export(E.model, d.data.path, E.texImg)
  if ok then setStatus(tr("Exported: %s", res)) else app.alert(res) end
  repaint()
end

local function frameCamera()
  local cam = E.cam
  local objs = E.model.objects
  if #objs == 0 then
    local o = cam.ortho
    E.cam = render.newCamera()
    E.cam.ortho = o
    return
  end
  local mn = { math.huge, math.huge, math.huge }
  local mx = { -math.huge, -math.huge, -math.huge }
  for _, ob in ipairs(objs) do
    local a, b = mesh.bounds(ob)
    for k = 1, 3 do
      mn[k] = math.min(mn[k], a[k])
      mx[k] = math.max(mx[k], b[k])
    end
  end
  cam.tx, cam.ty, cam.tz = (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2, (mn[3] + mx[3]) / 2
  local r = math.sqrt((mx[1] - mn[1]) ^ 2 + (mx[2] - mn[2]) ^ 2 + (mx[3] - mn[3]) ^ 2) / 2
  cam.dist = math.max(0.15, r / math.sin(cam.fov / 2) * 1.05)
end

local importObjFile

local function importObj()
  local d = Dialog { title = tr("Import OBJ") }
  d:file { id = "path", label = tr("File:"), open = true, filetypes = { "obj" } }
  d:check { id = "useuv", text = tr("Use UVs from the file (unwraps if there are none)"), selected = true }
  d:check { id = "fit", text = tr("Fit to ~1.5 units and place on the floor"), selected = true }
  d:button { id = "ok", text = tr("Import"), focus = true }
  d:button { id = "cancel", text = tr("Cancel") }
  d:show()
  if not d.data.ok or not d.data.path or d.data.path == "" then return end
  importObjFile(d.data.path, d.data.useuv, d.data.fit)
end

importObjFile = function(path, useuv, fit)
  local d = { data = { useuv = useuv, fit = fit } }
  local objs, hasVT = objio.import(path, E.model.texW, E.model.texH)
  if not objs then
    app.alert(tostring(hasVT))
    return
  end
  if d.data.fit then
    local mn = { math.huge, math.huge, math.huge }
    local mx = { -math.huge, -math.huge, -math.huge }
    for _, o in ipairs(objs) do
      local a, b = mesh.bounds(o)
      for k = 1, 3 do mn[k] = math.min(mn[k], a[k]) mx[k] = math.max(mx[k], b[k]) end
    end
    local size = math.max(mx[1] - mn[1], mx[2] - mn[2], mx[3] - mn[3], 1e-6)
    local f = 1.5 / size
    local cx, cz = (mn[1] + mx[1]) / 2, (mn[3] + mx[3]) / 2
    for _, o in ipairs(objs) do
      for _, p in ipairs(o.verts) do
        p[1], p[2], p[3] = (p[1] - cx) * f, (p[2] - mn[2]) * f, (p[3] - cz) * f
      end
    end
  end
  local needUnwrap = {}
  for _, o in ipairs(objs) do
    o.name = (o.name or tr("Object")):sub(1, 24) .. " " .. E.model.nextId
    E.model.nextId = E.model.nextId + 1
    local missing = false
    for _, f in ipairs(o.faces) do
      if not d.data.useuv then f.uv = nil end
      if not f.uv then missing = true end
    end
    table.insert(E.model.objects, o)
    if missing then needUnwrap[#needUnwrap + 1] = o end
  end
  local note = ""
  if #needUnwrap > 0 then
    for _, o in ipairs(needUnwrap) do for _, f in ipairs(o.faces) do f.uv = nil end end
    local ok, dd = unwrap.unwrap(E.model, needUnwrap, E.model.density)
    if not ok then
      ok, dd = unwrap.unwrap(E.model, E.model.objects, E.model.density)
    end
    note = ok and tr(", unwrapped (%d px/unit)", dd) or tr(", no room for UVs, make the sprite bigger")
  end
  E.sel = #E.model.objects
  frameCamera()
  local nf = 0
  for _, o in ipairs(objs) do nf = nf + #o.faces end
  setStatus(tr("Imported: %d objects, %d faces%s", #objs, nf, note))
  saveModel(tr("3D: import OBJ"))
  repaint()
end

local GRIDS = { 0, 1 / 64, 1 / 32, 1 / 16, 1 / 8, 1 / 4, 1 / 2, 1 }
local TOOLS = {
  { id = "paint", text = "Paint" },
  { id = "move", text = "Move" },
  { id = "scale", text = "Scale" },
  { id = "rotate", text = "Rotate" },
}
local function toolMode()
  return E.tool == "paint" and "paint" or "select"
end

local function setTool(t)
  E.tool = t
  E.msg = nil
  E.hotHandle = nil
  repaint()
end

local function gridLabel(g)
  if g == 0 then return tr("off") end
  if g >= 1 then return tostring(math.floor(g)) end
  return "1/" .. math.floor(1 / g + 0.5)
end

local function themeColor(name, r, g, b)
  local ok, c = pcall(function() return app.theme.color[name] end)
  if ok and c then return c end
  return Color { r = r, g = g, b = b, a = 255 }
end

local function themeRect(gc, part, rc, fr, fg, fb)
  local ok = pcall(function() gc:drawThemeRect(part, rc) end)
  if not ok then
    gc.color = Color { r = fr, g = fg, b = fb, a = 255 }
    gc:fillRect(rc)
  end
end

local function triangle(gc, cx, cy, s, dir)
  gc:beginPath()
  if dir == "down" then
    gc:moveTo(cx - s, cy - s / 2) gc:lineTo(cx + s, cy - s / 2) gc:lineTo(cx, cy + s / 2)
  elseif dir == "left" then
    gc:moveTo(cx + s / 2, cy - s) gc:lineTo(cx + s / 2, cy + s) gc:lineTo(cx - s / 2, cy)
  else
    gc:moveTo(cx - s / 2, cy - s) gc:lineTo(cx - s / 2, cy + s) gc:lineTo(cx + s / 2, cy)
  end
  gc:closePath()
  gc:fill()
end

local function toggleMode()
  E.mode = (E.mode == "edit") and "object" or "edit"
  if E.mode == "edit" and E.tool == "paint" then E.tool = "move" end
  E.msg = nil
  repaint()
end

local function toggleFull()
  local d = E.dlg
  if E.fullBounds then
    d.bounds = E.fullBounds
    E.fullBounds = nil
    app.refresh() -- otherwise the old fullscreen image stays behind the window
  else
    E.fullBounds = d.bounds
    local w, h = 1600, 900
    pcall(function() w, h = app.window.width, app.window.height end)
    d.bounds = Rectangle(0, 0, w, h)
  end
  repaint()
end

local function stepGrid(dir)
  local idx = 4
  for i, g in ipairs(GRIDS) do if math.abs(g - E.grid) < 1e-9 then idx = i end end
  idx = math.max(1, math.min(#GRIDS, idx + dir))
  E.grid = GRIDS[idx]
  E.msg = nil
  repaint()
end

local function menuAdd()
  return {
    { text = tr("Cube"), action = function() addShape("cube") end },
    { text = tr("Cylinder (%d sides)", 8), action = function() addShape("cylinder", 8) end },
    { text = tr("Cylinder (%d sides)", 16), action = function() addShape("cylinder", 16) end },
    { text = tr("Plane"), action = function() addShape("plane") end },
    { sep = true },
    { text = tr("Import Wavefront (.obj)..."), action = function() importObj() end },
  }
end

local function menuModel()
  local scaleBy = function(f)
    if E.mode == "edit" then
      return withFaces(tr("3D: scale faces"), function(o) edit.scaleSelected(o, E.fsel, f) end)
    end
    withSelected(tr("3D: scale"), function(o) mesh.scale(o, f) end)
  end
  return {
    { text = tr("Extrude Faces"), key = keyFor("extrude"), action = doExtrude },
    { text = tr("Loop Cut"), key = keyFor("loopcut"), action = function() startLoopCut() end },
    { text = tr("Delete Faces"), key = keyFor("delete"), action = doDeleteFaces },
    { text = tr("Select All Faces"), key = keyFor("all"), action = function() selectAllFaces() end },
    { sep = true },
    { text = tr("Copy"), key = keyFor("copy"), action = doCopy },
    { text = tr("Paste"), key = keyFor("paste"), action = doPaste },
    { text = tr("Duplicate"), key = keyFor("duplicate"), action = doDuplicate },
    { text = tr("Rename..."), key = keyFor("rename"), action = doRename },
    { text = tr("Join..."), key = keyFor("join"), action = doMerge },
    { text = tr("Rotate 90° on Y"), action = function() withSelected(tr("3D: rotate"), mesh.rotateY90) end },
    { text = tr("Scale ×2"), action = function() scaleBy(2) end },
    { text = tr("Scale ÷2"), action = function() scaleBy(0.5) end },
    { text = tr("Delete Object"), action = doDeleteObject },
  }
end

local function menuUV()
  local items = {
    { text = tr("Unwrap"), key = keyFor("unwrap"), action = reunwrap },
    { text = tr("UV Layout Layer"), action = drawUVLayout },
    { sep = true },
  }
  for _, d in ipairs({ 4, 8, 16, 32, 64 }) do
    items[#items + 1] = { text = tr("%d px/unit", d), check = E.model.density == d,
      action = function() E.model.density = d E.msg = tr("New shapes unwrap at %d px/unit", d) end }
  end
  return items
end

local function menuFile()
  return {
    { text = tr("Import Wavefront (.obj)..."), action = function() importObj() end },
    { text = tr("Export Wavefront (.obj)..."), action = exportObj },
    { sep = true },
    { text = tr("Keyboard Shortcuts..."), action = function() E.panel = {} end },
  }
end

local function setLang(id)
  lang.current = id
  prefs.lang = id
  E.msg = nil
  repaint()
end

local function menuView()
  local items = {
    { text = tr("Perspective"), check = not E.cam.ortho, key = keyFor("ortho"), action = function() E.cam.ortho = false end },
    { text = tr("Orthographic"), check = E.cam.ortho, action = function() E.cam.ortho = true end },
    { text = tr("Frame All"), key = keyFor("frame"), action = frameCamera },
    { text = tr("Reset View"), action = function()
      local o = E.cam.ortho
      E.cam = render.newCamera()
      E.cam.ortho = o
    end },
    { sep = true },
    { text = tr("Lighting"), check = E.light, action = function() E.light = not E.light end },
    { text = tr("Alpha Clip"), check = E.cutout, action = function() E.cutout = not E.cutout end },
    { sep = true },
  }
  for s = 1, 6 do
    items[#items + 1] = { text = tr("Pixel Size %d", s), check = E.scale == s, action = function() E.scale = s end }
  end
  items[#items + 1] = { sep = true }
  for _, l in ipairs(lang.list) do
    items[#items + 1] = { text = l.name, check = lang.current == l.id, action = function() setLang(l.id) end }
  end
  return items
end

local function buildToolbar(gc)
  local th = gc:measureText("Ag").height
  local bh = th + 8
  local items = {}
  local x = 2
  local function add(it, right)
    local tw = it.text and gc:measureText(it.text).width or 0
    it.w = it.w or (tw + 12 + (it.menu and 8 or 0))
    it.h = bh
    it.y = 2
    if right then
      it.right = true
    else
      it.x = x
      x = x + it.w + (it.gap or 2)
    end
    items[#items + 1] = it
    return it
  end
  add { id = "mode", text = E.mode == "edit" and tr("Edit Mode") or tr("Object Mode"), action = toggleMode, gap = 6 }
  add { id = "add", text = tr("Add"), menu = menuAdd }
  add { id = "model", text = tr("Model"), menu = menuModel }
  add { id = "uv", text = tr("UV"), menu = menuUV }
  add { id = "file", text = tr("File"), menu = menuFile, gap = 6 }
  add { id = "gl", w = 12, arrow = "left", action = function() stepGrid(-1) end, gap = 0 }
  add { id = "grid", text = tr("Grid %s", gridLabel(E.grid)), action = function() stepGrid(1) end, gap = 0 }
  add { id = "gr", w = 12, arrow = "right", action = function() stepGrid(1) end, gap = 6 }
  add { id = "mirror", text = tr("Mirror X"), active = E.mirror, action = function() E.mirror = not E.mirror end }
  local rx = gc.width - 2
  local rights = {
    { id = "full", w = bh, icon = "full", action = toggleFull },
    { id = "proj", text = E.cam.ortho and tr("Ortho") or tr("Persp"), action = function() E.cam.ortho = not E.cam.ortho end },
    { id = "view", text = tr("View"), menu = menuView },
  }
  for _, it in ipairs(rights) do
    add(it, true)
    rx = rx - it.w
    it.x = rx
    rx = rx - 2
  end
  return items, bh + 4
end

local function inRect(x, y, it)
  return x >= it.x and y >= it.y and x < it.x + it.w and y < it.y + it.h
end

local function drawToolbar(gc, items, tbh)
  gc.color = themeColor("window_face", 211, 203, 190)
  gc:fillRect(Rectangle(0, 0, gc.width, tbh))
  local hx, hy = E.hover and E.hover[1], E.hover and E.hover[2]
  local openId = E.menu and E.menu.owner
  for _, it in ipairs(items) do
    local rc = Rectangle(it.x, it.y, it.w, it.h)
    local hot = hx and inRect(hx, hy, it)
    local pushed = it.active or openId == it.id
    local part = pushed and "buttonset_item_pushed" or (hot and "buttonset_item_hot" or "buttonset_item_normal")
    themeRect(gc, part, rc, 200, 192, 180)
    gc.color = pushed and themeColor("button_selected_text", 255, 255, 255) or themeColor("button_normal_text", 0, 0, 0)
    if it.text then
      local tw = gc:measureText(it.text).width
      local tx = it.x + (it.w - tw - (it.menu and 8 or 0)) / 2
      gc:fillText(it.text, math.floor(tx), it.y + 4)
      if it.menu then triangle(gc, it.x + it.w - 8, it.y + it.h / 2, 3, "down") end
    elseif it.arrow then
      triangle(gc, it.x + it.w / 2, it.y + it.h / 2, 3, it.arrow)
    elseif it.icon == "full" then
      local m = 4
      gc:strokeRect(Rectangle(it.x + m, it.y + m, it.w - 2 * m, it.h - 2 * m))
    end
  end
end

local function openMenu(it, tbh)
  local items = it.menu()
  E.menu = { owner = it.id, items = items, x = it.x, y = tbh - 2 }
end

local function openMenuAtMouse(items)
  local h = E.hover or { 60, 60 }
  E.menu = { owner = "mouse", items = items, x = h[1], y = h[2] }
  repaint()
end

local function layoutMenu(gc)
  local m = E.menu
  local th = gc:measureText("Ag").height
  m.ih = th + 6
  local w = 60
  for _, item in ipairs(m.items) do
    if item.text then
      local tw = gc:measureText(item.text).width + 28 + (item.key and (gc:measureText(item.key).width + 14) or 0)
      if tw > w then w = tw end
    end
  end
  m.w = w
  local h = 4
  for _, item in ipairs(m.items) do h = h + (item.sep and 5 or m.ih) end
  m.h = h
  if m.x + m.w > gc.width then m.x = math.max(0, gc.width - m.w) end
  if m.y + m.h > gc.height then m.y = math.max(0, gc.height - m.h) end
end

local function menuItemAt(x, y)
  local m = E.menu
  if not m or not m.h then return nil end
  if x < m.x or x >= m.x + m.w or y < m.y or y >= m.y + m.h then return nil end
  local cy = m.y + 2
  for _, item in ipairs(m.items) do
    local h = item.sep and 5 or m.ih
    if y >= cy and y < cy + h then return (not item.sep) and item or nil end
    cy = cy + h
  end
  return nil
end

local function drawMenu(gc)
  local m = E.menu
  layoutMenu(gc)
  themeRect(gc, "menu", Rectangle(m.x, m.y, m.w, m.h), 211, 203, 190)
  local hot = E.hover and menuItemAt(E.hover[1], E.hover[2])
  local cy = m.y + 2
  for _, item in ipairs(m.items) do
    if item.sep then
      gc.color = themeColor("button_normal_text", 0, 0, 0)
      gc:fillRect(Rectangle(m.x + 6, cy + 2, m.w - 12, 1))
      cy = cy + 5
    else
      if item == hot then
        gc.color = themeColor("menuitem_hot_face", 255, 235, 182)
        gc:fillRect(Rectangle(m.x + 2, cy, m.w - 4, m.ih))
        gc.color = themeColor("menuitem_hot_text", 0, 0, 0)
      else
        gc.color = themeColor("menuitem_normal_text", 0, 0, 0)
      end
      if item.check then gc:fillRect(Rectangle(m.x + 8, cy + m.ih / 2 - 2, 4, 4)) end
      gc:fillText(item.text, m.x + 18, cy + 3)
      if item.key then
        local kw = gc:measureText(item.key).width
        gc:fillText(item.key, m.x + m.w - kw - 8, cy + 3)
      end
      cy = cy + m.ih
    end
  end
end

local function statusParts()
  local tm = toolMode()
  local tname = tr(({ paint = "Paint", move = "Move", scale = "Scale", rotate = "Rotate" })[E.tool])
  local head = tm == "paint" and tname or ((E.mode == "edit" and tr("Edit") or tr("Object")) .. ": " .. tname)
  if E.modal and E.modal.kind ~= "loopcut" then
    return E.modal.name, (E.msg or "") .. "  |  " .. tr("X/Y/Z: axis, type a number, click: confirm, Esc: cancel")
  elseif E.modal then
    return tr("Loop Cut"), tr("Point at a face and click to cut it, Esc: cancel")
  end
  if E.msg then return head, E.msg end
  local nv, nf = mesh.counts(E.model)
  local selTxt
  if E.mode == "edit" then
    selTxt = tr("%d faces selected", fselCount())
  else
    selTxt = selectedObj() and selectedObj().name or "-"
  end
  local hint
  if #E.model.objects == 0 then
    hint = tr("Add a shape from the Add menu")
  elseif tm == "paint" then
    hint = tr("Paint on the model with Aseprite's own tools · Right drag: orbit · Wheel: zoom")
  elseif not selectedObj() then
    hint = tr("Click an object to select it · Right click: menu · Right drag: orbit")
  else
    hint = tr("%s | Verts %d Faces %d | %s move, %s rotate, %s scale, %s %s", selTxt, nv, nf, keyFor("move"), keyFor("rotate"), keyFor("scale"),
      keyFor("mode"), E.mode == "edit" and tr("Object Mode") or tr("Edit Mode"))
  end
  return head, hint
end

local function drawPanel(gc)
  local p = E.panel
  local rh = gc:measureText("Ag").height + 5
  local half = math.ceil(#ACTIONS / 2)
  local w = math.min(gc.width - 8, 440)
  local h = (half + 3) * rh + 12
  local x, y = math.floor((gc.width - w) / 2), math.max(0, math.floor((gc.height - h) / 2))
  themeRect(gc, "menu", Rectangle(x, y, w, h), 211, 203, 190)
  local normal, hotText = themeColor("menuitem_normal_text", 0, 0, 0), themeColor("menuitem_hot_text", 0, 0, 0)
  gc.color = normal
  gc:fillText(p.msg or tr("Click a shortcut, then press the new key"), x + 8, y + 6)
  p.rects = {}
  local function item(id, text, key, rx, ry, rw)
    local r = { id = id, x = rx, y = ry, w = rw, h = rh }
    p.rects[#p.rects + 1] = r
    local on = p.wait == id or (E.hover and inRect(E.hover[1], E.hover[2], r))
    if on then
      gc.color = themeColor("menuitem_hot_face", 255, 235, 182)
      gc:fillRect(Rectangle(rx, ry, rw, rh))
    end
    gc.color = on and hotText or normal
    gc:fillText(text, rx + 4, ry + 2)
    if key then gc:fillText(key, rx + rw - gc:measureText(key).width - 4, ry + 2) end
  end
  local cw = math.floor((w - 20) / 2)
  for i, a in ipairs(ACTIONS) do
    local col, row = (i - 1) // half, (i - 1) % half
    local key = keyFor(a[1])
    item(a[1], tr(a[2]), p.wait == a[1] and "..." or (key == "" and "-" or key), x + 6 + col * (cw + 8), y + 8 + (row + 1) * rh, cw)
  end
  item("!reset", tr("Reset all"), nil, x + 6, y + h - rh - 5, cw)
  item("!close", tr("Close"), nil, x + 14 + cw, y + h - rh - 5, cw)
end

local function panelClick(x, y)
  local p = E.panel
  p.msg, p.wait = nil, nil
  for _, r in ipairs(p.rects or {}) do
    if inRect(x, y, r) then
      if r.id == "!close" then
        E.panel = nil
      elseif r.id == "!reset" then
        for _, a in ipairs(ACTIONS) do prefs["key_" .. a[1]] = nil end
      else
        p.wait = r.id
        p.msg = tr("Press a key, Backspace: no shortcut, Esc: cancel")
      end
      break
    end
  end
  repaint()
end

local function panelKey(ev)
  local p, name = E.panel, keyName(ev)
  if not name then return end
  if not p.wait then
    if name == "Esc" then E.panel = nil end
  else
    p.msg = nil
    if name ~= "Esc" then
      local chord = name == "Backspace" and "" or chordOf(ev)
      for _, a in ipairs(ACTIONS) do
        if chord ~= "" and a[1] ~= p.wait and keyFor(a[1]) == chord then
          prefs["key_" .. a[1]] = ""
          p.msg = tr("%s was used by %s, that one has no key now", chord, tr(a[2]))
        end
      end
      prefs["key_" .. p.wait] = chord
    end
    p.wait = nil
  end
  repaint()
end

local function drawStatus(gc, y, h)
  gc.color = themeColor("window_face", 211, 203, 190)
  gc:fillRect(Rectangle(0, y, gc.width, h))
  E.flagRects = {}
  local x = 4
  for _, l in ipairs(lang.list) do
    local s = flags.SIZE
    local r = { x = x, y = y + 2, w = s + 2, h = s + 2, id = l.id }
    local hot = E.hover and inRect(E.hover[1], E.hover[2], r)
    E.flagRects[#E.flagRects + 1] = r
    if lang.current == l.id or hot then
      gc.color = hot and themeColor("button_normal_text", 0, 0, 0) or themeColor("link_text", 44, 76, 145)
      gc:fillRect(Rectangle(r.x, r.y, r.w, r.h))
    end
    gc:drawImage(flags[l.id], r.x + 1, r.y + 1)
    x = x + r.w + 2
  end
  x = x + 4
  local ty = y + math.floor((h - gc:measureText("Ag").height) / 2)
  local head, text = statusParts()
  gc.color = themeColor("link_text", 44, 76, 145)
  gc:fillText(head, x, ty)
  local hw = gc:measureText(head).width
  gc.color = themeColor("button_normal_text", 0, 0, 0)
  gc:fillText(text, x + hw + 10, ty)
end

local function drawOverlays(gc, res, ox, oy, scale)
  local function P2(q) return q[1] * scale + ox, q[2] * scale + oy end
  local o = selectedObj()
  local P = o and res.proj[E.sel]
  if P then
    if E.mode == "edit" then
      gc.color = Color { r = 255, g = 150, b = 30, a = 90 }
      for fi in pairs(E.fsel) do
        local f = o.faces[fi]
        if f and (P.front[fi] or o.doubleSided) then
          local okAll = true
          for _, vi in ipairs(f.v) do if not P.scr[vi] then okAll = false end end
          if okAll then
            gc:beginPath()
            for k, vi in ipairs(f.v) do
              local x, y = P2(P.scr[vi])
              if k == 1 then gc:moveTo(x, y) else gc:lineTo(x, y) end
            end
            gc:closePath()
            gc:fill()
          end
        end
      end
      gc.color = Color { r = 20, g = 20, b = 30, a = 200 }
    else
      gc.color = Color { r = 255, g = 255, b = 255, a = 0 }
    end
    gc.strokeWidth = 1
    gc:beginPath()
    for fi, f in ipairs(E.mode == "edit" and o.faces or {}) do
      if P.front[fi] or o.doubleSided then
        local n = #f.v
        for k = 1, n do
          local a, b = P.scr[f.v[k]], P.scr[f.v[k % n + 1]]
          if a and b then
            local x1, y1 = P2(a)
            local x2, y2 = P2(b)
            gc:moveTo(x1, y1)
            gc:lineTo(x2, y2)
          end
        end
      end
    end
    gc:stroke()
  end

  local V = { S = res.S, scale = scale, ox = ox, oy = oy }
  E.gzView = V
  if E.mode ~= "edit" and toolMode() ~= "paint" then
    local ho = E.hoverObj and E.hoverObj ~= E.sel and E.model.objects[E.hoverObj]
    if ho and not E.drag then
      local mn, mx = gizmo.bounds(ho.verts)
      gc.color = Color { r = 160, g = 210, b = 255, a = 150 }
      gc:beginPath()
      for _, e in ipairs(gizmo.boxEdges(V, mn, mx)) do gc:moveTo(e[1], e[2]) gc:lineTo(e[3], e[4]) end
      gc:stroke()
    end
    if o then
      local mn, mx = gizmo.bounds(o.verts)
      gc.color = Color { r = 60, g = 160, b = 255, a = 255 }
      gc:beginPath()
      for _, e in ipairs(gizmo.boxEdges(V, mn, mx)) do gc:moveTo(e[1], e[2]) gc:lineTo(e[3], e[4]) end
      gc:stroke()
    end
  end
  E.gizmo = nil
  if toolMode() ~= "paint" and o and not E.modal then
    local set = nil
    if E.mode == "edit" then
      set = fselCount() > 0 and edit.selectedVerts(o, E.fsel) or nil
    end
    if E.mode ~= "edit" or set then
      E.gizmo = gizmo.build(E.tool, o.verts, set, V)
      E.gizmoSet = set
    end
  end
  if E.drag == "gizmo" then
    gizmo.draw(gc, E.gizmo, E.gdrag and E.gdrag.h and E.gizmo and E.gizmo.handles[E.gdrag.hi])
  else
    gizmo.draw(gc, E.gizmo, E.hotHandle and E.gizmo and E.gizmo.handles[E.hotHandle])
  end

  local md = E.modal
  if md and md.lines then
    gc.color = Color { r = 255, g = 220, b = 60, a = 255 }
    gc:beginPath()
    for _, e in ipairs(md.lines) do
      local x1, y1 = gizmo.proj(V, e[1][1], e[1][2], e[1][3])
      local x2, y2 = gizmo.proj(V, e[2][1], e[2][2], e[2][3])
      if x1 and x2 then gc:moveTo(x1, y1) gc:lineTo(x2, y2) end
    end
    gc:stroke()
  elseif md and md.axis and md.c then
    local a, c = md.axis, md.c
    local rgb = md.axisNo and gizmo.COLORS[md.axisNo] or gizmo.HOT
    gc.color = Color { r = rgb[1], g = rgb[2], b = rgb[3], a = 255 }
    gc:beginPath()
    local x1, y1 = gizmo.proj(V, c[1], c[2], c[3])
    for _, sg in ipairs({ -1, 1 }) do
      for _, len in ipairs({ 20, 5, 1 }) do
        local x2, y2 = gizmo.proj(V, c[1] + a[1] * len * sg, c[2] + a[2] * len * sg, c[3] + a[3] * len * sg)
        if x1 and x2 then gc:moveTo(x1, y1) gc:lineTo(x2, y2) break end
      end
    end
    gc:stroke()
  end

  if E.mirror then
    local S = res.S
    gc.color = Color { r = 60, g = 90, b = 255, a = 255 }
    gc:beginPath()
    for _, seg in ipairs({ { { 0, 0, -render.FLOOR_SIZE }, { 0, 0, render.FLOOR_SIZE } }, { { 0, 0, 0 }, { 0, 2, 0 } } }) do
      local p = { render.toCam(S, seg[1][1], seg[1][2], seg[1][3]) }
      local q = { render.toCam(S, seg[2][1], seg[2][2], seg[2][3]) }
      if p[3] > render.NEAR and q[3] > render.NEAR then
        local x1, y1 = render.project(S, p[1], p[2], p[3])
        local x2, y2 = render.project(S, q[1], q[2], q[3])
        gc:moveTo(x1 * scale + ox, y1 * scale + oy)
        gc:lineTo(x2 * scale + ox, y2 * scale + oy)
      end
    end
    gc:stroke()
  end

  if toolMode() == "paint" and E.hover and not E.menu then
    local hx, hy = E.hover[1] - ox, E.hover[2] - oy
    if hx >= 0 and hy >= 0 and hx < res.W * scale and hy < res.H * scale then
      local px, py = math.floor(hx / scale), math.floor(hy / scale)
      gc.color = Color { r = 255, g = 255, b = 255, a = 200 }
      gc:strokeRect(Rectangle(px * scale + ox, py * scale + oy, scale, scale))
    end
  end

  gc.color = Color { r = 235, g = 230, b = 240, a = 255 }
  local tx = ox + (E.toolColW or 0) + 10
  gc:fillText(E.cam.ortho and tr("Ortho") or tr("Persp"), tx, oy + 4)
  if o then gc:fillText(o.name, tx, oy + 4 + gc:measureText("Ag").height + 2) end

  do
    local size = 62
    local cx = ox + res.W * scale - size * 0.62 - 8
    local cy = oy + size * 0.62 + 8
    local lay = viewcube.layout(res.S, cx, cy, size)
    local hot = E.hover and not E.drag and viewcube.hit(lay, E.hover[1], E.hover[2])
    E.cube = { lay = lay, cx = cx, cy = cy, r = size * 0.62 }
    viewcube.draw(gc, lay, hot, cx, cy, size)
  end

  local th = gc:measureText("Ag").height
  local bh = th + 8
  local bw = 0
  for _, t in ipairs(TOOLS) do bw = math.max(bw, gc:measureText(tr(t.text)).width + 14) end
  E.toolColW = bw
  E.toolRects = {}
  for i, t in ipairs(TOOLS) do
    local rc = Rectangle(ox + 4, oy + 4 + (i - 1) * (bh + 2), bw, bh)
    E.toolRects[i] = { x = rc.x, y = rc.y, w = rc.width, h = rc.height, id = t.id }
    local active = E.tool == t.id
    local hot = E.hover and E.hover[1] >= rc.x and E.hover[2] >= rc.y and E.hover[1] < rc.x + rc.width and E.hover[2] < rc.y + rc.height
    themeRect(gc, active and "buttonset_item_pushed" or (hot and "buttonset_item_hot" or "buttonset_item_normal"), rc, 200, 192, 180)
    gc.color = active and themeColor("button_selected_text", 255, 255, 255) or themeColor("button_normal_text", 0, 0, 0)
    gc:fillText(tr(t.text), rc.x + 7, rc.y + 4)
  end
end

local onPaintNow
local function onPaint(ev)
  local gc = ev.context
  if not spriteAlive(E.sprite) then
    gc.color = Color { r = 60, g = 50, b = 60, a = 255 }
    gc:fillRect(Rectangle(0, 0, gc.width, gc.height))
    gc.color = Color { r = 235, g = 230, b = 240, a = 255 }
    gc:fillText(tr("The model's sprite was closed. Switch to a sprite tab."), 10, 10)
    return
  end
  local ok, err = pcall(onPaintNow, ev)
  if not ok then
    gc.color = Color { r = 120, g = 30, b = 40, a = 255 }
    gc:fillRect(Rectangle(0, gc.height - 18, gc.width, 18))
    gc.color = Color { r = 255, g = 255, b = 255, a = 255 }
    gc:fillText(tr("Error: %s", tostring(err)), 6, gc.height - 16)
  end
end

local MOVING = { orbit = true, pan = true, zoom = true, move = true, emove = true, gizmo = true }

onPaintNow = function(ev)
  local gc = ev.context
  gc.antialias = false
  local scale = E.scale
  local items, tbh = buildToolbar(gc)
  E.toolbar = items
  local sbh = math.max(gc:measureText("Ag").height, flags.SIZE) + 6
  local view = { x = 0, y = tbh, w = gc.width, h = math.max(16, gc.height - tbh - sbh) }
  E.view = view
  -- bigger pixels while something moves if full quality can't keep up
  if MOVING[E.drag] or E.modal or E.camTween then
    if not E.fast then
      E.fast = scale
      while E.fast < 6 and (E.cost or 0) * (view.w / E.fast) * (view.h / E.fast) > 0.025 do E.fast = E.fast + 1 end
    end
    scale = math.max(scale, E.fast)
  else
    E.fast = nil
  end
  local W = math.max(8, math.floor(view.w / scale))
  local H = math.max(8, math.floor(view.h / scale))
  if E.texDirty or not E.tex then
    refreshTexture()
    E.dirty3d = true
  end
  if E.dirty3d or not E.last or E.last.W ~= W or E.last.H ~= H then
    local t0 = os.clock()
    local res = render.render(E.model, E.cam, W, H, E.tex, { light = E.light, cutout = E.cutout })
    res.scale = scale
    E.last = res
    E.cost = (os.clock() - t0) / (W * H)
    local img = Image(W, H, ColorMode.RGB)
    img.bytes = res.bytes
    E.lastImg = img
    E.dirty3d = false
  end
  gc.color = Color { r = render.BG[1], g = render.BG[2], b = render.BG[3], a = 255 }
  gc:fillRect(Rectangle(view.x, view.y, view.w, view.h))
  gc:drawImage(E.lastImg, Rectangle(0, 0, W, H), Rectangle(view.x, view.y, W * scale, H * scale))
  drawOverlays(gc, E.last, view.x, view.y, scale)
  drawToolbar(gc, items, tbh)
  drawStatus(gc, view.y + view.h, gc.height - (view.y + view.h))
  if E.menu then drawMenu(gc) end
  if E.panel then drawPanel(gc) end
end

local function inView(x, y)
  local v = E.view
  return v and x >= v.x and y >= v.y and x < v.x + v.w and y < v.y + v.h
end

local function objUnpainted(o)
  if not E.tex then return false end
  local T = E.tex
  for _, f in ipairs(o.faces) do
    if f.uv then
      local x0, y0, x1, y1 = math.huge, math.huge, -math.huge, -math.huge
      for _, c in ipairs(f.uv) do
        x0, y0 = math.min(x0, c[1]), math.min(y0, c[2])
        x1, y1 = math.max(x1, c[1]), math.max(y1, c[2])
      end
      for y = math.max(0, math.floor(y0)), math.min(T.h - 1, math.ceil(y1) - 1) do
        for x = math.max(0, math.floor(x0)), math.min(T.w - 1, math.ceil(x1) - 1) do
          if T.P[y * T.w + x + 1] >> 24 > 0 then return false end
        end
      end
    end
  end
  return true
end

local AXES = { { 1, 0, 0 }, { 0, 1, 0 }, { 0, 0, 1 } }

local function refitUV(o)
  if E.mode == "edit" or not objUnpainted(o) then return false end
  local saved = {}
  for fi, f in ipairs(o.faces) do saved[fi] = f.uv f.uv = nil end
  if unwrap.unwrap(E.model, { o }, E.model.density) then return true end
  for fi, f in ipairs(o.faces) do f.uv = saved[fi] end
  return false
end

startModal = function(kind, opt)
  local o = selectedObj()
  if not o or not E.last then return false end
  local set = nil
  if E.mode == "edit" then
    if fselCount() == 0 then return false end
    set = edit.selectedVerts(o, E.fsel)
  end
  local mn, mx = gizmo.bounds(o.verts, set)
  local c = { (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2, (mn[3] + mx[3]) / 2 }
  local S = E.last.S
  local _, _, depth = render.toCam(S, c[1], c[2], c[3])
  local h = E.hover or { E.view.x + E.view.w / 2, E.view.y + E.view.h / 2 }
  local m = opt or {}
  m.kind, m.o, m.set, m.c, m.depth = kind, o, set, c, depth
  m.orig = mesh.copy(o.verts)
  m.x, m.y, m.num = h[1], h[2], ""
  m.label = m.label or tr("3D: " .. kind)
  m.name = m.name or tr(({ move = "Move", scale = "Scale", rotate = "Rotate" })[kind])
  m.viewAxis = { S.fx, S.fy, S.fz }
  m.turn = 0
  if E.mirror and set then
    m.pairs = {}
    for vi in pairs(set) do
      local p = o.verts[vi]
      if math.abs(p[1]) > 1e-4 then
        for vj, q in ipairs(o.verts) do
          if not set[vj] and math.abs(q[1] + p[1]) < 1e-4 and math.abs(q[2] - p[2]) < 1e-4 and math.abs(q[3] - p[3]) < 1e-4 then
            m.pairs[vi] = vj
          end
        end
      end
    end
  end
  E.modal = m
  E.menu, E.drag, E.hotHandle, E.msg = nil, nil, nil, nil
  repaint()
  return true
end

local function viewNow()
  return { S = E.last.S, scale = E.last.scale, ox = E.view.x, oy = E.view.y }
end

local function updateLoopCut(m)
  local h = E.hover
  m.pick, m.lines = nil, nil
  if not h then return end
  local fid = hitAt(h[1] - E.view.x, h[2] - E.view.y)
  if not fid or fid == 0 then return end
  local oi, fi = fid // render.FACE_MUL, fid % render.FACE_MUL
  local o = E.model.objects[oi]
  local f = o and o.faces[fi]
  if not f or #f.v ~= 4 then return end
  local V = viewNow()
  local best, bd = nil, math.huge
  for k = 1, 4 do
    local a, b = o.verts[f.v[k]], o.verts[f.v[k % 4 + 1]]
    local x1, y1 = gizmo.proj(V, a[1], a[2], a[3])
    local x2, y2 = gizmo.proj(V, b[1], b[2], b[3])
    if x1 and x2 then
      local d = gizmo.segDist(h[1], h[2], x1, y1, x2, y2)
      if d < bd then best, bd = k, d end
    end
  end
  if not best then return end
  m.pick = { oi, fi, best }
  local c = mesh.copy(o)
  local old = #c.verts
  edit.loopCut(c, fi, best)
  m.lines = {}
  for _, nf in ipairs(c.faces) do
    for k = 1, #nf.v do
      local a, b = nf.v[k], nf.v[k % #nf.v + 1]
      if a > old and b > old then m.lines[#m.lines + 1] = { c.verts[a], c.verts[b] } end
    end
  end
end

startLoopCut = function()
  E.mode = "edit"
  if E.tool == "paint" then E.tool = "move" end
  E.msg, E.menu, E.drag = nil, nil, nil
  E.modal = { kind = "loopcut" }
  updateLoopCut(E.modal)
  repaint()
end

local function snapTo(v, step)
  if step > 0 then return math.floor(v / step + 0.5) * step end
  return v
end

local function updateModal()
  local m = E.modal
  if m.kind == "loopcut" then return updateLoopCut(m) end
  local o, c, a = m.o, m.c, m.axis
  local h = E.hover or { m.x, m.y }
  local dx, dy = h[1] - m.x, h[2] - m.y
  local S = E.last.S
  local V = viewNow()
  local sx, sy = gizmo.proj(V, c[1], c[2], c[3])
  sx, sy = sx or m.x, sy or m.y
  local k = render.worldPerPixel(S, m.depth) / E.last.scale
  local num = tonumber(m.num)
  local axis = m.axisNo and (({ "X", "Y", "Z" })[m.axisNo] .. ": ") or ""
  local typed = m.num ~= "" and (" [" .. m.num .. "]") or ""
  local move
  if m.kind == "move" then
    if a or num then
      a = a or AXES[1]
      local base = m.axisNo and 0 or m.base or 0
      local t
      if num then
        t = num - base
      else
        local ex, ey = gizmo.proj(V, c[1] + a[1] * 0.01, c[2] + a[2] * 0.01, c[3] + a[3] * 0.01)
        local vx, vy = ((ex or sx) - sx) / 0.01, ((ey or sy) - sy) / 0.01
        local l2 = vx * vx + vy * vy
        -- an axis pointing at the camera has no length on screen, use up/down instead
        if l2 < (0.1 / k) ^ 2 then t = -dy * k else t = (dx * vx + dy * vy) / l2 end
        t = snapTo(t + base, E.grid) - base
      end
      move = function(q) return q[1] + a[1] * t, q[2] + a[2] * t, q[3] + a[3] * t end
      E.msg = string.format("%s%.3f%s", axis, t + base, typed)
    else
      local x = snapTo((S.rx * dx - S.ux * dy) * k, E.grid)
      local y = snapTo(-S.uy * dy * k, E.grid)
      local z = snapTo((S.rz * dx - S.uz * dy) * k, E.grid)
      move = function(q) return q[1] + x, q[2] + y, q[3] + z end
      E.msg = string.format("X %.3f  Y %.3f  Z %.3f", x, y, z)
    end
  elseif m.kind == "scale" then
    local f = num
    if not f then
      local d0 = math.max(8, math.sqrt((m.x - sx) ^ 2 + (m.y - sy) ^ 2))
      f = 1 + (math.sqrt((h[1] - sx) ^ 2 + (h[2] - sy) ^ 2) - math.sqrt((m.x - sx) ^ 2 + (m.y - sy) ^ 2)) / d0
      if E.grid > 0 then f = snapTo(f, 0.05) end
    end
    f = math.max(0.01, f)
    local n = m.axisNo
    local fx, fy, fz = (not n or n == 1) and f or 1, (not n or n == 2) and f or 1, (not n or n == 3) and f or 1
    move = function(q) return c[1] + (q[1] - c[1]) * fx, c[2] + (q[2] - c[2]) * fy, c[3] + (q[3] - c[3]) * fz end
    E.msg = string.format("%s%.2f%s", axis, f, typed)
  else
    a = a or m.viewAxis
    local ang = math.atan(h[2] - sy, h[1] - sx)
    local dd = ang - (m.prev or math.atan(m.y - sy, m.x - sx))
    if dd > math.pi then dd = dd - 2 * math.pi elseif dd < -math.pi then dd = dd + 2 * math.pi end
    m.prev = ang
    m.turn = m.turn + dd
    local facing = a[1] * S.fx + a[2] * S.fy + a[3] * S.fz
    local th = num and math.rad(num) or m.turn * (facing < 0 and -1 or 1)
    if not num and E.grid > 0 then th = snapTo(th, gizmo.ROT_SNAP) end
    local cs, sn = math.cos(th), math.sin(th)
    move = function(q)
      local x, y, z = q[1] - c[1], q[2] - c[2], q[3] - c[3]
      local dot = (a[1] * x + a[2] * y + a[3] * z) * (1 - cs)
      return c[1] + x * cs + (a[2] * z - a[3] * y) * sn + a[1] * dot,
        c[2] + y * cs + (a[3] * x - a[1] * z) * sn + a[2] * dot,
        c[3] + z * cs + (a[1] * y - a[2] * x) * sn + a[3] * dot
    end
    E.msg = string.format("%s%.0f°%s", axis, math.deg(th), typed)
  end
  for vi, q in ipairs(m.orig) do
    if not m.set or m.set[vi] then
      local p = o.verts[vi]
      p[1], p[2], p[3] = move(q)
      if m.set and E.mirror and math.abs(q[1]) <= 1e-4 then p[1] = 0 end
    end
  end
  for vi, vj in pairs(m.pairs or {}) do
    local p, r = o.verts[vi], o.verts[vj]
    r[1], r[2], r[3] = -p[1], p[2], p[3]
  end
  m.changed = true
end

local function confirmModal()
  local m = E.modal
  if m.kind == "loopcut" then
    if m.pick then
      E.modal = nil
      E.sel, E.fsel = m.pick[1], {}
      local n = edit.loopCut(E.model.objects[m.pick[1]], m.pick[2], m.pick[3])
      saveModel(tr("3D: loop cut"))
      setStatus(tr("%d faces cut", n))
    end
    repaint()
    return
  end
  E.modal = nil
  if m.changed or m.force then
    if m.done then m.done() end
    if m.kind == "scale" then refitUV(m.o) end
    saveModel(m.label)
  end
  repaint()
end

local function cancelModal()
  local m = E.modal
  E.modal = nil
  E.msg = nil
  if m.cancel then
    m.cancel()
  elseif m.orig then
    for vi, q in ipairs(m.orig) do
      local p = m.o.verts[vi]
      p[1], p[2], p[3] = q[1], q[2], q[3]
    end
  end
  repaint()
end

local function modalKey(ev)
  local m, k = E.modal, keyName(ev)
  if not k then return end
  if k == "Esc" then return cancelModal() end
  if k == "Enter" or k == "Space" then return confirmModal() end
  if m.kind == "loopcut" then return end
  local axis = ({ X = 1, Y = 2, Z = 3 })[k]
  if axis then
    if m.axisNo == axis then
      m.axisNo, m.axis = nil, m.freeAxis
    else
      if not m.axisNo then m.freeAxis = m.axis end
      m.axisNo, m.axis = axis, AXES[axis]
    end
  elseif k:match("^%d$") or (k == "." and not m.num:find(".", 1, true)) then
    m.num = m.num .. k
  elseif k == "-" then
    m.num = m.num:sub(1, 1) == "-" and m.num:sub(2) or "-" .. m.num
  elseif k == "Backspace" then
    m.num = m.num:sub(1, -2)
  else
    return
  end
  updateModal()
  repaint()
end

local function transform(kind)
  E.tool = kind
  E.msg = nil
  if not startModal(kind) then repaint() end
end

local function beginObjectSelect(lx, ly)
  local fid = hitAt(lx, ly)
  local oi = fid and fid > 0 and (fid // render.FACE_MUL) or nil
  E.sel = oi
  E.fsel = {}
  E.msg = nil
  if oi then
    local o = E.model.objects[oi]
    E.drag = "move"
    E.moveOrig = mesh.copy(o.verts)
    E.moveAcc = { 0, 0, 0 }
    local mn, mx = mesh.bounds(o)
    local _, _, cz = render.toCam(E.last.S, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2, (mn[3] + mx[3]) / 2)
    E.moveDepth = cz
  end
end

local function beginFaceSelect(lx, ly, shift)
  local fid = hitAt(lx, ly)
  E.msg = nil
  if not fid or fid == 0 then
    if not shift then E.fsel = {} end
    return
  end
  local oi, fi = fid // render.FACE_MUL, fid % render.FACE_MUL
  if oi ~= E.sel then
    E.sel = oi
    E.fsel = {}
  end
  if shift then
    if E.fsel[fi] then E.fsel[fi] = nil else E.fsel[fi] = true end
    return
  end
  if not E.fsel[fi] then E.fsel = { [fi] = true } end
  local o = E.model.objects[oi]
  local vs = edit.selectedVerts(o, E.fsel)
  E.drag = "emove"
  E.moveVerts = vs
  E.mirrorMap = nil
  if E.mirror then
    local mm = {}
    for vi in pairs(vs) do
      local p = o.verts[vi]
      if math.abs(p[1]) > 1e-4 then
        for vj, q in ipairs(o.verts) do
          if not vs[vj] and math.abs(q[1] + p[1]) < 1e-4 and math.abs(q[2] - p[2]) < 1e-4 and math.abs(q[3] - p[3]) < 1e-4 then
            mm[vj] = true
          end
        end
      end
    end
    E.mirrorMap = mm
  end
  E.moveOrig = mesh.copy(o.verts)
  E.moveAcc = { 0, 0, 0 }
  local cx, cy, cz = edit.centroid(o, vs)
  local _, _, d = render.toCam(E.last.S, cx, cy, cz)
  E.moveDepth = d
end

local function onMouseDown(ev)
  if not spriteAlive(E.sprite) or not E.view then return end
  E.mx, E.my = ev.x, ev.y
  E.hover = { ev.x, ev.y }
  E.moved = false
  E.drag = nil
  E.downButton, E.downX, E.downY = ev.button, ev.x, ev.y
  if E.panel then return panelClick(ev.x, ev.y) end
  if E.modal then
    if ev.button == MouseButton.LEFT then
      updateModal()
      confirmModal()
    elseif ev.button == MouseButton.RIGHT then
      cancelModal()
    end
    return
  end
  if E.menu then
    local item = menuItemAt(ev.x, ev.y)
    E.menu = nil
    if item and item.action then later(item.action) end
    repaint()
    return
  end
  if not inView(ev.x, ev.y) then
    for _, r in ipairs(E.flagRects or {}) do
      if inRect(ev.x, ev.y, r) then
        setLang(r.id)
        return
      end
    end
    for _, it in ipairs(E.toolbar or {}) do
      if inRect(ev.x, ev.y, it) then
        if it.menu then
          openMenu(it, E.view.y)
        elseif it.action then
          later(it.action)
        end
        break
      end
    end
    repaint()
    return
  end
  for _, r in ipairs(E.toolRects or {}) do
    if ev.x >= r.x and ev.y >= r.y and ev.x < r.x + r.w and ev.y < r.y + r.h then
      setTool(r.id)
      return
    end
  end
  if E.cube and ev.button == MouseButton.LEFT then
    local c = E.cube
    local f = viewcube.hit(c.lay, ev.x, ev.y)
    if f then
      turnCamera(f.face.yaw, f.face.pitch)
      E.msg = tr("View: %s", tr(f.face.label))
      return
    elseif (ev.x - c.cx) ^ 2 + (ev.y - c.cy) ^ 2 <= c.r * c.r then
      turnCamera(math.rad(35), math.rad(28))
      E.msg = tr("View: diagonal")
      return
    end
  end
  local lx, ly = ev.x - E.view.x, ev.y - E.view.y
  if ev.button == MouseButton.LEFT and toolMode() ~= "paint" and E.gizmo and not ev.altKey then
    local h = gizmo.hit(E.gizmo, ev.x, ev.y)
    if h then
      local hi
      for k, hh in ipairs(E.gizmo.handles) do if hh == h then hi = k end end
      local o = selectedObj()
      E.gdrag = gizmo.begin(E.gizmo, h, o.verts, E.gizmoSet, E.gzView, ev.x, ev.y)
      E.gdrag.hi = hi
      E.gdrag.kind = E.gizmo.kind
      E.drag = "gizmo"
      repaint()
      return
    end
  end
  if ev.button == MouseButton.RIGHT or ev.button == MouseButton.MIDDLE then
    E.drag = ev.shiftKey and "pan" or ev.ctrlKey and "zoom" or "orbit"
    return
  end
  if ev.button ~= MouseButton.LEFT then return end
  local tm = toolMode()
  if ev.altKey then
    E.drag = ev.shiftKey and "pan" or "orbit"
  elseif tm == "paint" then
    E.drag = "paint"
    E.lastPaint = {}
    paintAt(lx, ly, true)
  elseif E.mode == "edit" then
    beginFaceSelect(lx, ly, ev.shiftKey)
    if E.tool ~= "move" and E.drag == "emove" then E.drag = nil end
  else
    beginObjectSelect(lx, ly)
    if E.tool ~= "move" and E.drag == "move" then E.drag = nil end
  end
  repaint()
end

local function onMouseMove(ev)
  if not spriteAlive(E.sprite) or not E.view then return end
  E.hover = { ev.x, ev.y }
  if E.modal then
    updateModal()
    repaint()
    return
  end
  if E.drag == "gizmo" then
    local o = selectedObj()
    if o and E.gdrag then
      E.msg = gizmo.update(E.gdrag, o.verts, ev.x, ev.y, E.grid)
      E.moved = true
    end
    repaint()
    return
  end
  if not E.drag then
    E.hotHandle = nil
    if toolMode() ~= "paint" and E.gizmo then
      local h = gizmo.hit(E.gizmo, ev.x, ev.y)
      for k, hh in ipairs(E.gizmo.handles) do if hh == h then E.hotHandle = k end end
    end
    E.hoverObj = nil
    if inView(ev.x, ev.y) and not E.hotHandle then
      local fid = hitAt(ev.x - E.view.x, ev.y - E.view.y)
      if fid and fid > 0 then E.hoverObj = fid // render.FACE_MUL end
    end
    -- only redraw when the highlighted thing changes
    local sig = { tostring(E.hotHandle), tostring(E.hoverObj) }
    for _, list in ipairs({ E.toolbar or {}, E.toolRects or {}, E.flagRects or {}, E.panel and E.panel.rects or {} }) do
      for k, r in ipairs(list) do if inRect(ev.x, ev.y, r) then sig[#sig + 1] = k end end
      sig[#sig + 1] = "/"
    end
    if E.menu then sig[#sig + 1] = tostring(menuItemAt(ev.x, ev.y)) end
    local face = E.cube and viewcube.hit(E.cube.lay, ev.x, ev.y)
    sig[#sig + 1] = face and face.i or "-"
    if toolMode() == "paint" then
      local s = E.last and E.last.scale or E.scale
      sig[#sig + 1] = (ev.x - E.view.x) // s .. "," .. (ev.y - E.view.y) // s
    end
    sig = table.concat(sig, " ")
    if sig ~= E.hoverSig then
      E.hoverSig = sig
      E.dlg:repaint()
    end
    return
  end
  local dx, dy = ev.x - (E.mx or ev.x), ev.y - (E.my or ev.y)
  E.mx, E.my = ev.x, ev.y
  if dx == 0 and dy == 0 then return end
  E.moved = true
  local cam = E.cam
  if E.drag == "orbit" then
    cam.yaw = cam.yaw - dx * 0.012
    cam.pitch = math.max(math.rad(-89), math.min(math.rad(89), cam.pitch + dy * 0.012))
  elseif E.drag == "pan" then
    local S = E.last.S
    local k = render.worldPerPixel(S, cam.dist) / E.last.scale
    cam.tx = cam.tx - S.rx * dx * k + S.ux * dy * k
    cam.ty = cam.ty + S.uy * dy * k
    cam.tz = cam.tz - S.rz * dx * k + S.uz * dy * k
  elseif E.drag == "zoom" then
    cam.dist = math.max(0.1, math.min(60, cam.dist * (1.01 ^ dy)))
  elseif E.drag == "paint" then
    paintAt(ev.x - E.view.x, ev.y - E.view.y, false)
  elseif E.drag == "move" or E.drag == "emove" then
    local o = selectedObj()
    if not o then return end
    local S = E.last.S
    local k = render.worldPerPixel(S, E.moveDepth) / E.last.scale
    local a = E.moveAcc
    a[1] = a[1] + (S.rx * dx - S.ux * dy) * k
    a[2] = a[2] + (-S.uy * dy) * k
    a[3] = a[3] + (S.rz * dx - S.uz * dy) * k
    if ev.ctrlKey then a[2] = 0 end
    local step = E.grid
    local function snap(v) return step > 0 and (math.floor(v / step + 0.5) * step) or v end
    local sx, sy, sz = snap(a[1]), snap(a[2]), snap(a[3])
    local only = E.drag == "emove" and E.moveVerts or nil
    local mm = E.drag == "emove" and E.mirrorMap or nil
    for i, p in ipairs(o.verts) do
      local q = E.moveOrig[i]
      if not only or only[i] then
        local mx = (E.mirror and only and math.abs(q[1]) <= 1e-4) and 0 or sx
        p[1], p[2], p[3] = q[1] + mx, q[2] + sy, q[3] + sz
      elseif mm and mm[i] then
        p[1], p[2], p[3] = q[1] - sx, q[2] + sy, q[3] + sz
      end
    end
  end
  repaint()
end

local function onMouseUp(ev)
  if E.modal then return end
  if E.drag == "orbit" and E.downButton == MouseButton.RIGHT and math.abs(ev.x - E.downX) + math.abs(ev.y - E.downY) < 3 then
    E.drag = nil
    openMenuAtMouse(selectedObj() and menuModel() or menuAdd())
    return
  end
  if E.drag == "gizmo" and E.moved and E.gdrag then
    local kind = E.gdrag.kind
    local o = selectedObj()
    local note = ""
    if kind == "scale" and o and refitUV(o) then note = tr(" (unwrapped for the new size)") end
    saveModel(tr(({ move = "3D: move", scale = "3D: scale", rotate = "3D: rotate" })[kind] or "3D: edit"))
    E.msg = (E.msg or "") .. note
  end
  if E.drag == "gizmo" then E.gdrag = nil end
  if E.drag == "move" and E.moved then saveModel(tr("3D: move")) end
  if E.drag == "emove" and E.moved then saveModel(tr("3D: move faces")) end
  E.drag = nil
  E.lastPaint = {}
  repaint()
end

local function onWheel(ev)
  local d = ev.deltaY or 0
  E.cam.dist = math.max(0.1, math.min(60, E.cam.dist * (1.12 ^ d)))
  repaint()
end

local function lookFrom(label)
  for _, f in ipairs(viewcube.FACES) do
    if f.label == label then
      turnCamera(f.yaw, f.pitch)
      E.msg = tr("View: %s", tr(label))
    end
  end
end

RUN.move = function() transform("move") end
RUN.rotate = function() transform("rotate") end
RUN.scale = function() transform("scale") end
RUN.paint = function() setTool("paint") end
RUN.mode = toggleMode
RUN.extrude = doExtrude
RUN.loopcut = startLoopCut
RUN.delete = function() if E.mode == "edit" then doDeleteFaces() else doDeleteObject() end end
RUN.all = selectAllFaces
RUN.duplicate = doDuplicate
RUN.copy = doCopy
RUN.paste = doPaste
RUN.join = doMerge
RUN.rename = doRename
RUN.add = function() openMenuAtMouse(menuAdd()) end
RUN.unwrap = reunwrap
RUN.mirror = function() E.mirror = not E.mirror end
RUN.frame = frameCamera
RUN.ortho = function() E.cam.ortho = not E.cam.ortho end
RUN.full = toggleFull
for _, v in ipairs({ "front", "back", "right", "left", "top", "bottom" }) do
  RUN[v] = function() lookFrom(v:upper()) end
end

local function onKeyDown(ev)
  if not E or not spriteAlive(E.sprite) then return end
  local function stop() pcall(function() ev:stopPropagation() end) end
  if E.panel then
    stop()
    return panelKey(ev)
  end
  if E.modal then
    stop()
    return modalKey(ev)
  end
  local chord = chordOf(ev)
  if not chord then return end
  if chord == "Esc" and E.menu then
    stop()
    E.menu = nil
    repaint()
    return
  end
  for _, a in ipairs(ACTIONS) do
    if keyFor(a[1]) == chord or (chord == "Delete" and a[1] == "delete") then
      stop()
      E.menu = nil
      later(RUN[a[1]])
      return
    end
  end
end

local function closeEditor()
  if not E then return end
  if E.siteListener then pcall(function() app.events:off(E.siteListener) end) end
  if E.sprite and E.sprListener then pcall(function() E.sprite.events:off(E.sprListener) end) end
  E = nil
end

local function bindSprite(spr)
  if E.sprite and E.sprListener then pcall(function() E.sprite.events:off(E.sprListener) end) end
  E.sprite = spr
  E.sel = nil
  E.fsel = {}
  loadModel(spr)
  E.texDirty = true
  E.sprListener = spr.events:on("change", function()
    if not E then return end
    E.texDirty = true
    local s = readModelString(E.sprite)
    if s ~= E.savedStr then
      loadModel(E.sprite)
    end
    repaint()
  end)
end

local function openEditor(plugin)
  local spr = activeSprite()
  if not spr then
    app.alert { title = "Aseprite3D", text = { tr("Open or create a sprite first, it will be the texture."), tr("A new 128x128 sprite works well.") } }
    return
  end
  if E and E.dlg then
    E.dlg:close()
  end
  E = {
    mode = "object", tool = "move", scale = 3, light = true, grid = 1 / 16, fsel = {}, lastPaint = {}, mirror = false,
    cam = render.newCamera(),
  }
  bindSprite(spr)

  local dlg = Dialog {
    title = "Aseprite3D",
    onclose = function() closeEditor() end,
  }
  E.dlg = dlg
  dlg:canvas { id = "view", width = 480, height = 330, hexpand = true, vexpand = true,
    onpaint = onPaint, onmousedown = onMouseDown, onmousemove = onMouseMove,
    onmouseup = onMouseUp, onwheel = onWheel, onkeydown = onKeyDown }

  E.siteListener = app.events:on("sitechange", function()
    if not E then return end
    local s = activeSprite()
    if s and (s ~= E.sprite or not spriteAlive(E.sprite)) then
      bindSprite(s)
      setStatus(tr("Switched to %s", s.filename ~= "" and app.fs.fileName(s.filename) or tr("(new)")))
    end
    E.texDirty = true
    repaint()
  end)

  dlg:show { wait = false }
  if #E.model.objects > 0 then frameCamera() end
  repaint()
end

function init(plugin)
  loadModules(plugin)
  prefs = plugin.preferences
  lang.current = prefs.lang or "en"
  local group = "view_new"
  plugin:newCommand {
    id = "Aseprite3D",
    title = "Aseprite3D...",
    group = group,
    onclick = function() openEditor(plugin) end,
  }
end

function exit(plugin)
  if E and E.dlg then pcall(function() E.dlg:close() end) end
end

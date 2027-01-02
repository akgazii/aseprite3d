local NS = "aseprite3d"
local OLD_NS = "pikselpoli3d" -- models saved before the rename
local lang, flags, tr
local mesh, unwrap, render, objio, glbio, edit, pick, gizmo, viewcube, ops, icons, anim, timeline, colors
local E = nil
local prefs = {}
local startModal, startLoopCut, startSlide
local more = {} -- lua allows 200 locals in a file, the newer functions live in here

local ACTIONS = {
  { "select", "Select Box", "W" }, { "move", "Move", "G" }, { "rotate", "Rotate", "R" }, { "scale", "Scale", "S" },
  { "paint", "Paint", "B" }, { "mode", "Object / Edit Mode", "Tab" }, { "vert", "Vertex Select", "1" },
  { "edge", "Edge Select", "2" }, { "face", "Face Select", "3" }, { "all", "Select All", "A" },
  { "none", "Select None", "Alt+A" }, { "invert", "Invert Selection", "Ctrl+I" }, { "linked", "Select Linked", "L" },
  { "extrude", "Extrude Faces", "E" }, { "inset", "Inset Faces", "I" }, { "bevel", "Bevel Edges", "Ctrl+B" },
  { "loopcut", "Loop Cut", "Ctrl+R" }, { "merge", "Merge at Center", "M" }, { "fill", "Fill", "F" },
  { "separate", "Separate", "P" }, { "delete", "Delete", "X" }, { "duplicate", "Duplicate", "Shift+D" },
  { "copy", "Copy", "Ctrl+C" }, { "paste", "Paste", "Ctrl+V" }, { "join", "Join", "Ctrl+J" }, { "rename", "Rename", "F2" },
  { "add", "Add", "Shift+A" }, { "hide", "Hide", "H" }, { "unhide", "Show Hidden", "Alt+H" }, { "unwrap", "Unwrap", "U" },
  { "mirror", "Mirror X", "Shift+M" }, { "xray", "X-Ray", "Alt+Z" }, { "frame", "Frame All", "Home" },
  { "ortho", "Perspective / Ortho", "Num5" }, { "front", "Front View", "Num1" }, { "back", "Back View", "Ctrl+Num1" },
  { "right", "Right View", "Num3" }, { "left", "Left View", "Ctrl+Num3" }, { "top", "Top View", "Num7" },
  { "bottom", "Bottom View", "Ctrl+Num7" }, { "full", "Fullscreen", "Ctrl+Space" },
  { "timeline", "Timeline", "T" }, { "play", "Play", "Space" }, { "key", "Insert Key", "K" },
  { "prevframe", "Previous Frame", "Left" }, { "nextframe", "Next Frame", "Right" },
  { "prevkey", "Previous Key", "Down" }, { "nextkey", "Next Key", "Up" },
  { "pasteflip", "Paste Pose Flipped", "Ctrl+Shift+V" }, { "resetpose", "Reset Pose", "Alt+R" },
  { "nextfile", "Next File", "PageDown" }, { "prevfile", "Previous File", "PageUp" },
  { "parent", "Set Parent", "Ctrl+P" }, { "unparent", "Clear Parent", "Alt+P" },
  { "fly", "Fly Around", "Shift+F" }, { "uvedit", "UV Editor", "Shift+U" }, { "ik", "IK", "Shift+I" },
  { "group", "Group", "Ctrl+G" }, { "ungroup", "Ungroup", "Ctrl+Shift+G" }, { "lock", "Lock", "Shift+L" },
  { "objlist", "Object List", "Shift+O" }, { "mirrormod", "Mirror Modifier", "Ctrl+M" },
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
  Minus = "-", NumpadSubtract = "-", Period = ".", NumpadDecimal = ".",
  ArrowLeft = "Left", ArrowRight = "Right", ArrowUp = "Up", ArrowDown = "Down" }

local function keyName(ev)
  local code, key = ev.code or "", ev.key or ""
  local pad = code:match("^Numpad(%d)$")
  local k = code:match("^Key(%a)$") or code:match("^Digit(%d)$") or (pad and "Num" .. pad) or code:match("^F%d+$") or KEY_CODES[code]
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
  more.font = dofile(app.fs.joinPath(base, "font.lua"))
  tr = lang.tr
  mesh = dofile(app.fs.joinPath(base, "mesh.lua"))
  unwrap = dofile(app.fs.joinPath(base, "unwrap.lua"))
  render = dofile(app.fs.joinPath(base, "render.lua"))
  objio = dofile(app.fs.joinPath(base, "objio.lua"))
  glbio = dofile(app.fs.joinPath(base, "glbio.lua"))
  edit = dofile(app.fs.joinPath(base, "edit.lua"))
  pick = dofile(app.fs.joinPath(base, "pick.lua"))
  gizmo = dofile(app.fs.joinPath(base, "gizmo.lua"))
  gizmo.init(render, tr)
  viewcube = dofile(app.fs.joinPath(base, "viewcube.lua"))
  render.init(unwrap)
  mesh.init(tr)
  objio.init(tr)
  viewcube.init(tr)
  ops = dofile(app.fs.joinPath(base, "ops.lua"))
  icons = dofile(app.fs.joinPath(base, "icons.lua"))
  anim = dofile(app.fs.joinPath(base, "anim.lua"))
  anim.init(mesh.full)
  glbio.init(tr, anim)
  timeline = dofile(app.fs.joinPath(base, "timeline.lua"))
  colors = dofile(app.fs.joinPath(base, "colors.lua"))
  more.refs = dofile(app.fs.joinPath(base, "refs.lua"))
  more.refs.init(render)
  more.spin = dofile(app.fs.joinPath(base, "spin.lua"))
  more.spin.init(render, anim, mesh.shown)
  more.ik = dofile(app.fs.joinPath(base, "ik.lua"))
  more.ik.init(anim)
  more.uvops = dofile(app.fs.joinPath(base, "uvops.lua"))
  more.uvedit = dofile(app.fs.joinPath(base, "uvedit.lua"))
  more.glbin = dofile(app.fs.joinPath(base, "glbin.lua"))
  more.glbin.init(tr, anim)
  more.objlist = dofile(app.fs.joinPath(base, "objlist.lua"))
  more.base = base
end

local function activeSprite() return app.sprite or app.activeSprite end
local function activeFrame() return app.frame or app.activeFrame end
local function activeTool() return app.tool or app.activeTool end
local PAINT_TOOLS_SKIP = { move = true, hand = true, zoom = true, rectangle_marquee = true, elliptical_marquee = true,
  lasso = true, polygonal_lasso = true, magic_wand = true, slice = true, text = true }

local function readModelString(spr)
  for _, ns in ipairs({ NS, OLD_NS }) do
    local ok, s = pcall(function() return mesh.unpack(spr.properties(ns).model) end)
    if ok and s then return s end
  end
  return nil
end

local function loadModel(spr)
  local s = readModelString(spr)
  local m = mesh.deserialize(s)
  if not m then m = mesh.newModel(spr.width, spr.height) end
  m.texW, m.texH = spr.width, spr.height
  local picked = {}
  if E.model and E.osel then
    for i, o in ipairs(E.model.objects) do if E.osel[o] then picked[#picked + 1] = m.objects[i] end end
  end
  E.osel = {}
  for _, o in ipairs(picked) do E.osel[o] = true end
  E.model = m
  E.savedStr = s
  E.modal = nil
  anim.ensure(m)
  E.tmp, E.posed, E.shown, E.grab = {}, nil, nil, nil
  if E.sel and not m.objects[E.sel] then E.sel = nil end
end

local function saveModel(label)
  local spr = E.sprite
  if not spr then return end
  anim.ensure(E.model)
  E.model.view = mesh.copy(E.cam)
  local s = mesh.serialize(E.model)
  E.savedStr = s
  app.transaction(label or tr("3D: edit"), function()
    spr.properties(NS).model = mesh.pack(s)
  end)
end

-- the sprite frame that is the texture now. With painted keys the first one is the model's own texture
local function textureFrame()
  local spr = E.sprite
  if anim.hasPaint(E.model) then
    local k = timeline.posing() and anim.paintAt(timeline.clip(), E.frame)
    return k and k.tex <= #spr.frames and k.tex or 1
  end
  return activeSprite() == spr and activeFrame() and activeFrame().frameNumber or 1
end

local function refreshTexture(fr)
  local spr = E.sprite
  local img = Image(spr.width, spr.height, ColorMode.RGB)
  fr = fr or textureFrame()
  img:drawSprite(spr, fr)
  E.texFrame = fr
  E.texImg = img
  E.tex = render.decodeImage(img, E.tex)
  E.texDirty = false
  E.model.texW, E.model.texH = spr.width, spr.height
end

local function setStatus(msg)
  E.msg = msg
end

-- Linux can send mouse moves faster than the view is drawn and then it lags behind the mouse.
-- Moves in between only change the state, the next picture shows all of them.
if app.os then more.linux = app.os.linux == true else more.linux = app.fs.pathSeparator == "/" end
function more.redraw()
  local e = E
  if not (more.linux and more.inMove) then return e.dlg:repaint() end
  if e.waitPaint then e.latePaint = true return end
  e.dlg:repaint()
  local t
  t = Timer { interval = math.max(1 / 60, math.min(0.1, e.paintTime or 0)), ontick = function()
    t:stop()
    e.waitPaint = nil
    if E ~= e or not e.latePaint then return end
    e.latePaint = nil
    more.inMove = true
    more.redraw()
    more.inMove = false
  end }
  e.waitPaint = t
  t:start()
end

function more.moving(fn)
  return function(ev)
    more.inMove = true
    local ok, err = pcall(fn, ev)
    more.inMove = false
    if not ok then error(err, 0) end
  end
end

local function repaint()
  if E and E.dlg then
    E.dirty3d = true
    more.redraw()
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

-- a face made by a mirror stands for the one it is a copy of
function more.realFace(fid)
  local o = E.shown and E.shown.objects[fid // render.FACE_MUL]
  local from = o and o.source and o.source[fid % render.FACE_MUL]
  return from and fid // render.FACE_MUL * render.FACE_MUL + from or fid
end

-- the same, 0 (nothing there) for locked objects
function more.pickable(fid)
  local o = fid and E.model.objects[fid // render.FACE_MUL]
  if o and o.locked then return 0 end
  return fid
end

local function hitAt(x, y)
  local res = E.last
  if not res then return nil end
  local px, py = math.floor(x / res.scale), math.floor(y / res.scale)
  if px < 0 or py < 0 or px >= res.W or py >= res.H then return nil end
  local fid, texel = render.at(res, px, py)
  return more.realFace(fid), texel, px, py
end

local function selectedObj()
  return E.sel and E.model.objects[E.sel] or nil
end

-- every selected object. E.sel is the active one, E.osel only counts while it contains it
local function selObjs()
  local a = selectedObj()
  if not a then return {} end
  if not E.osel[a] then return { a } end
  local l = {}
  for _, o in ipairs(E.model.objects) do if E.osel[o] then l[#l + 1] = o end end
  return l
end

local function selectObjs(list, active)
  E.osel, E.sel = {}, nil
  for _, o in ipairs(list) do E.osel[o] = true end
  active = active or list[#list]
  for i, o in ipairs(E.model.objects) do if o == active then E.sel = i end end
end

-- edit mode: E.smode says which of vsel / esel / fsel the user picks, the other two follow it
local function clearSel() E.fsel, E.vsel, E.esel = {}, {}, {} end

local function selVerts(o)
  local set = {}
  if E.smode == "vert" then
    for v in pairs(E.vsel) do if o.verts[v] then set[v] = true end end
  elseif E.smode == "edge" then
    for k in pairs(E.esel) do
      local a, b = ops.ends(k)
      if o.verts[a] and o.verts[b] then set[a], set[b] = true, true end
    end
  else
    set = edit.selectedVerts(o, E.fsel)
  end
  return next(set) and set or nil
end

local function syncSel(from)
  local o = selectedObj()
  if not o then return clearSel() end
  from = from or E.smode
  if from == "face" then
    E.vsel = edit.selectedVerts(o, E.fsel)
    E.esel = {}
    for fi in pairs(E.fsel) do
      local v = o.faces[fi].v
      for k = 1, #v do E.esel[ops.ekey(v[k], v[k % #v + 1])] = true end
    end
    return
  end
  if from == "edge" then
    E.vsel = {}
    for k in pairs(E.esel) do
      local a, b = ops.ends(k)
      E.vsel[a], E.vsel[b] = true, true
    end
  else
    E.esel = {}
  end
  E.fsel = {}
  for fi, f in ipairs(o.faces) do
    local all = true
    for k, v in ipairs(f.v) do
      local w = f.v[k % #f.v + 1]
      if from == "vert" and E.vsel[v] and E.vsel[w] then E.esel[ops.ekey(v, w)] = true end
      if not E.vsel[v] then all = false end
    end
    if all then E.fsel[fi] = true end
  end
end

local function setSelectMode(m)
  if E.mode ~= "edit" then return end
  E.smode = m
  if m == "edge" and selectedObj() then
    syncSel("edge")
  end
  E.msg = nil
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
        points = { Point(tx, ty) }, layer = app.layer or app.activeLayer, frame = spr.frames[E.paintOn],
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
      layer = app.layer or app.activeLayer, frame = spr.frames[E.paintOn],
    }
  end)
  if not ok then setStatus(tr("Paint failed: %s", tostring(err))) end
end

local function mirrorTexel(x, y)
  local res = E.last
  local px, py = math.floor(x / res.scale) + 0.5, math.floor(y / res.scale) + 0.5
  local ox, oy, oz, dx, dy, dz = render.ray(res.S, px, py)
  local hit = pick.raycast(E.shown or E.model, ox, oy, oz, dx, dy, dz)
  if not hit then return nil end
  if math.abs(hit.x) < 1e-4 then return nil end
  local m = pick.locate(E.shown or E.model, -hit.x, hit.y, hit.z, 2e-3)
  if not m or not m.u then return nil end
  local tw, th = E.model.texW, E.model.texH
  local tx = math.max(0, math.min(tw - 1, math.floor(m.u)))
  local ty = math.max(0, math.min(th - 1, math.floor(m.v)))
  return tx, ty, more.realFace(m.oi * render.FACE_MUL + m.fi)
end

local function eachLayer(list, fn)
  for _, l in ipairs(list) do
    if l.isGroup then eachLayer(l.layers, fn) else fn(l) end
  end
end

-- give this animation frame a texture of its own, a copy of the one it shows
local function paintKey()
  local spr, clip, f = E.sprite, timeline.clip(), math.floor(E.frame)
  local old = anim.keyAt(clip, "paint", f)
  if old and anim.paintUses(E.model, old.tex) < 2 and old.tex > 1 then return old.tex end
  local from, new = textureFrame(), nil
  app.transaction(tr("3D: paint key"), function()
    new = #spr.frames + 1
    spr:newEmptyFrame(new)
    eachLayer(spr.layers, function(l)
      local cel = l:cel(from)
      if cel then
        local c = spr:newCel(l, new, cel.image, cel.position)
        c.opacity = cel.opacity
      end
    end)
    local k = anim.rest()
    k.tex = new
    anim.setKey(clip, "paint", f, k, "step")
    saveModel(tr("3D: paint key"))
  end)
  E.msg = tr("Paint key at frame %d", f)
  return new
end

-- Painting on a later frame of an animation belongs to that frame, like a pose does.
-- The first frame paints the model itself until it gets a key.
local function paintFrame()
  if timeline.posing() then
    timeline.stop()
    local f = math.floor(E.frame)
    local k = anim.keyAt(timeline.clip(), "paint", f)
    if k and anim.paintUses(E.model, k.tex) > 1 or not k and f > 1 and E.autokey then return paintKey() end
  end
  return textureFrame()
end

-- the 2D editor shows the frame that is painted on
local function showFrame()
  if not anim.hasPaint(E.model) or activeSprite() ~= E.sprite then return end
  local f = textureFrame()
  if activeFrame() and activeFrame().frameNumber ~= f then app.frame = E.sprite.frames[f] end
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
  local on = E.model.objects[fid // render.FACE_MUL]
  if on and on.locked and not (activeTool() and activeTool().id == "eyedropper") then
    setStatus(tr("%s is locked", on.name))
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

  E.paintOn = paintFrame()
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
  elseif kind == "cone" then obj = mesh.addCone(m)
  elseif kind == "sphere" then obj = mesh.addSphere(m)
  elseif kind == "torus" then obj = mesh.addTorus(m)
  end
  local ok, d = unwrap.unwrap(m, { obj }, m.density)
  if not ok then
    table.remove(m.objects)
    app.alert { title = "Aseprite3D", text = { tr("No room left on the texture for this shape."), tr("Make the sprite bigger (Sprite > Canvas Size) or lower px/unit.") } }
    return
  end
  E.sel = #m.objects
  E.mode = "object"
  clearSel()
  local cur = E.cursor
  if cur[1] ~= 0 or cur[2] ~= 0 or cur[3] ~= 0 then
    mesh.translate(obj, cur[1], cur[2], cur[3])
  elseif #m.objects > 1 then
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
  for _, ob in ipairs(selObjs()) do fn(ob) end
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
  for _, fi in ipairs(sides) do
    local f = o.faces[fi]
    f.uv = saved[fi]
    if not f.uv then
      f.uv = {}
      for k = 1, #f.v do f.uv[k] = { 0, 0 } end
    end
  end
  return false
end

-- next to a mirror an extrusion would leave a wall in the middle that nobody can see. Sides are the last faces
function more.dropWalls(o, sides)
  if not o.mirror then return sides end
  local first, left = sides[1], 0
  for i = #sides, 1, -1 do
    local wall = true
    for _, v in ipairs(o.faces[sides[i]].v) do if math.abs(o.verts[v][1]) > 1e-4 then wall = false end end
    if wall then table.remove(o.faces, sides[i]) else left = left + 1 end
  end
  local out = {}
  for i = 1, left do out[i] = first + i - 1 end
  return out
end

local function doExtrude()
  local o = selectedObj()
  if E.mode ~= "edit" or not o or fselCount() == 0 then
    setStatus(tr("Pick a face first: Tab for Edit Mode, then click one (Shift to select more)."))
    repaint()
    return
  end
  local index, before = E.sel, mesh.copy(o)
  local keepF, keepV, keepE = E.fsel, E.vsel, E.esel
  E.fsel = mesh.copy(E.fsel)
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
  syncSel("face")
  startModal("move", {
    label = tr("3D: extrude"), name = tr("Extrude"), axis = { nx / l, ny / l, nz / l }, base = dist, force = true,
    cancel = function()
      E.model.objects[index] = before
      E.fsel, E.vsel, E.esel = keepF, keepV, keepE
    end,
    done = function()
      sides = more.dropWalls(o, sides)
      if not fitSides(o, sides) then E.msg = tr("Extruded, but no texture space for the sides so edge pixels were stretched") end
    end,
  })
end

local function dropIfEmpty()
  local o = selectedObj()
  if o and #o.faces == 0 then
    table.remove(E.model.objects, E.sel)
    E.sel = nil
  end
end

-- vertices and edges take every face that uses them, like deleting them in Blender
local function doDeleteFaces()
  local o = selectedObj()
  if not o or not selVerts(o) then
    setStatus(tr("Nothing selected"))
    repaint()
    return
  end
  local set = E.fsel
  if E.smode ~= "face" then
    set = {}
    for fi, f in ipairs(o.faces) do
      for k, v in ipairs(f.v) do
        if E.smode == "vert" and E.vsel[v] or E.smode == "edge" and E.esel[ops.ekey(v, f.v[k % #f.v + 1])] then set[fi] = true end
      end
    end
  end
  edit.deleteFaces(o, set)
  clearSel()
  dropIfEmpty()
  saveModel(tr("3D: delete faces"))
  repaint()
end

-- runs a mesh operation on the active object. fn returns false (and maybe a message) when it can't
local function meshOp(label, fn)
  local o = selectedObj()
  if E.mode ~= "edit" or not o or not selVerts(o) then
    setStatus(tr("Select something in Edit Mode first"))
    repaint()
    return
  end
  local ok, msg = fn(o)
  if ok then
    dropIfEmpty()
    saveModel(label)
  end
  setStatus(msg)
  repaint()
end

local function needFaces() return false, tr("Pick a face first: Tab for Edit Mode, then click one (Shift to select more).") end

local function doMergeVerts()
  meshOp(tr("3D: merge"), function(o)
    local n = ops.mergeCenter(o, selVerts(o))
    if n == 0 then return false, tr("Select at least two points") end
    clearSel()
    return true, tr("%d points merged", n)
  end)
end

local function doMergeClose()
  meshOp(tr("3D: merge"), function(o)
    local n = ops.mergeClose(o, selVerts(o), 0.01)
    if n == 0 then return false, tr("No points close enough to merge") end
    clearSel()
    return true, tr("%d points merged", n)
  end)
end

local function doFill()
  meshOp(tr("3D: fill"), function(o)
    local added = ops.fill(o, selVerts(o))
    if not added then return false, tr("Select at least three points or an open edge") end
    fitSides(o, added)
    syncSel()
    return true, tr("%d faces added", #added)
  end)
end

local function doBridge()
  meshOp(tr("3D: bridge"), function(o)
    local added = ops.bridge(o, E.fsel)
    if not added then return false, tr("Select two faces with the same number of corners") end
    fitSides(o, added)
    clearSel()
    return true, tr("%d faces added", #added)
  end)
end

local function doSubdivide()
  meshOp(tr("3D: subdivide"), function(o)
    if fselCount() == 0 then return needFaces() end
    E.fsel = ops.subdivide(o, E.fsel)
    syncSel("face")
    return true
  end)
end

local function doFlip()
  meshOp(tr("3D: flip normals"), function(o)
    if fselCount() == 0 then return needFaces() end
    ops.flip(o, E.fsel)
    return true
  end)
end

local function doSeparate()
  meshOp(tr("3D: separate"), function(o)
    if fselCount() == 0 then return needFaces() end
    local part = ops.separate(o, E.fsel)
    if not part then return false, tr("Can't separate the whole object") end
    part.name = o.name:gsub(" %d+$", "") .. " " .. E.model.nextId
    part.doubleSided = o.doubleSided
    part.parent, part.mirror, part.group = o.parent, o.mirror, o.group
    E.model.nextId = E.model.nextId + 1
    table.insert(E.model.objects, part)
    clearSel()
    E.mode = "object"
    selectObjs({ part })
    return true, part.name
  end)
end

-- writes the other half into the object
function more.realMirror(o)
  local f = mesh.full(o, true)
  if not o.pivot and #(E.model.anims or {}) > 0 then o.pivot = anim.origin(o) end
  o.verts, o.faces, o.mirror = f.verts, f.faces, nil
end

function more.mirrorModifier()
  local list = selObjs()
  if #list == 0 then setStatus(tr("Click an object first")) return end
  local on = not list[1].mirror
  for _, o in ipairs(list) do
    if on and not o.mirror then
      local mn, mx = mesh.bounds(o)
      if mn[1] < -1e-4 and mx[1] > 1e-4 then ops.half(o) end
    end
    o.mirror = on or nil
  end
  clearSel()
  saveModel(tr("3D: mirror"))
  setStatus(on and tr("Model one half, the other side of the blue line makes itself") or tr("Mirror off"))
end

function more.applyMirror()
  local n = 0
  for _, o in ipairs(selObjs()) do if o.mirror then more.realMirror(o) n = n + 1 end end
  if n == 0 then setStatus(tr("This object has no mirror")) return end
  clearSel()
  saveModel(tr("3D: mirror"))
  setStatus(tr("Both halves are real now"))
end

local function doSymmetrize()
  local list = selObjs()
  if #list == 0 then setStatus(tr("Click an object first")) repaint() return end
  local done = false
  for _, o in ipairs(list) do
    if o.mirror then more.realMirror(o) done = true else done = ops.symmetrize(o) or done end
  end
  clearSel()
  if done then
    saveModel(tr("3D: symmetrize"))
    setStatus(tr("Copied the +X side to -X"))
  else
    setStatus(tr("Nothing on the +X side (right of the blue line)"))
  end
  repaint()
end

local function slideOp(label, name, build, measure, finish)
  local o = selectedObj()
  if E.mode ~= "edit" or not o or not selVerts(o) then
    setStatus(tr("Select something in Edit Mode first"))
    repaint()
    return
  end
  local index, before = E.sel, mesh.copy(o)
  local keepF, keepV, keepE = E.fsel, E.vsel, E.esel
  E.fsel = mesh.copy(E.fsel)
  local verts = selVerts(o)
  local P, extra = build(o)
  if not P then
    E.model.objects[index] = before
    E.fsel = keepF
    setStatus(extra)
    repaint()
    return
  end
  startSlide { label = label, name = name, o = o, P = P, verts = verts, orig = before.verts, measure = measure, force = true,
    cancel = function()
      E.model.objects[index] = before
      E.fsel, E.vsel, E.esel = keepF, keepV, keepE
    end,
    done = function() if finish then finish(o, extra) end end }
end

local function doInset()
  slideOp(tr("3D: inset"), tr("Inset"), function(o)
    if fselCount() == 0 then return nil, select(2, needFaces()) end
    local P = ops.inset(o, E.fsel)
    if not P then return nil, tr("Can't inset the whole object") end
    syncSel("face")
    return P
  end, -1)
end

local function doBevel()
  slideOp(tr("3D: bevel"), tr("Bevel"), function(o)
    syncSel()
    local P, added = ops.bevel(o, E.esel)
    if not P then return nil, tr("Select one or more edges to bevel") end
    E.smode = "face"
    E.fsel = {}
    for _, fi in ipairs(added) do E.fsel[fi] = true end
    syncSel("face")
    return P, added
  end, 1, function(o, added) fitSides(o, added) end)
end

local function selectNone()
  if E.mode == "edit" then clearSel() else selectObjs({}) end
  E.msg = nil
end

local function selectAll()
  E.msg = nil
  if E.mode ~= "edit" then
    local list = {}
    for _, o in ipairs(E.model.objects) do if not o.hidden and not o.locked then list[#list + 1] = o end end
    if #selObjs() == #list then return selectNone() end
    selectObjs(list, selectedObj())
    return
  end
  local o = selectedObj()
  if not o then return end
  local all = fselCount() == #o.faces
  clearSel()
  if not all then
    for fi = 1, #o.faces do E.fsel[fi] = true end
    syncSel("face")
  end
end

local function selectInvert()
  if E.mode ~= "edit" then
    local now, list = {}, {}
    for _, o in ipairs(selObjs()) do now[o] = true end
    for _, o in ipairs(E.model.objects) do if not o.hidden and not o.locked and not now[o] then list[#list + 1] = o end end
    return selectObjs(list)
  end
  local o = selectedObj()
  if not o then return end
  if E.smode == "face" then
    local s = {}
    for fi = 1, #o.faces do if not E.fsel[fi] then s[fi] = true end end
    E.fsel = s
  elseif E.smode == "edge" then
    local s = {}
    for k in pairs(ops.edgeFaces(o)) do if not E.esel[k] then s[k] = true end end
    E.esel = s
  else
    local s = {}
    for v = 1, #o.verts do if not E.vsel[v] then s[v] = true end end
    E.vsel = s
  end
  syncSel()
end

local function selectLinked()
  local o = selectedObj()
  if E.mode ~= "edit" or not o then return end
  local start = selVerts(o)
  if not start and E.hover and E.view then
    local fid = hitAt(E.hover[1] - E.view.x, E.hover[2] - E.view.y)
    if fid and fid // render.FACE_MUL == E.sel then start = { [o.faces[fid % render.FACE_MUL].v[1]] = true } end
  end
  if not start then return end
  local set = {}
  for v in pairs(start) do if not set[v] then for w in pairs(ops.linked(o, v)) do set[w] = true end end end
  E.vsel = set
  syncSel("vert")
end

local function doHide()
  local list = selObjs()
  if E.mode == "edit" or #list == 0 then return end
  for _, o in ipairs(list) do o.hidden = true end
  E.sel = nil
  saveModel(tr("3D: hide"))
  setStatus(tr("%d hidden, %s shows them again", #list, keyFor("unhide")))
end

local function doUnhide()
  local list = {}
  for _, o in ipairs(E.model.objects) do if o.hidden then o.hidden = nil list[#list + 1] = o end end
  if #list == 0 then return end
  selectObjs(list)
  saveModel(tr("3D: show"))
end

local function doDuplicate()
  local list = selObjs()
  if #list == 0 then
    setStatus(tr("Click an object first"))
    repaint()
    return
  end
  local from, copies = selectedObj(), {}
  E.mode = "object"
  clearSel()
  for _, o in ipairs(list) do copies[#copies + 1] = mesh.duplicate(E.model, o) end
  selectObjs(copies)
  startModal("move", { rest = true, label = tr("3D: duplicate"), name = tr("Duplicate"), force = true, cancel = function()
    for _ = 1, #copies do table.remove(E.model.objects) end
    selectObjs(list, from)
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
  if not same then c.parent, c.group = nil, nil end
  E.sel = #E.model.objects
  clearSel()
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

-- ---- groups ----

function more.members(name)
  local l = {}
  for _, o in ipairs(E.model.objects) do if o.group == name then l[#l + 1] = o end end
  return l
end

function more.freeGroup(base)
  local name, i = base, 2
  while #more.members(name) > 0 do name, i = base .. " " .. i, i + 1 end
  return name
end

-- with one group in the selection the others join it, otherwise it makes a new one
function more.group()
  local list, found, many = selObjs(), nil, false
  if #list == 0 then setStatus(tr("Click an object first")) return repaint() end
  local loose = false
  for _, o in ipairs(list) do
    if not o.group then loose = true elseif found and found ~= o.group then many = true else found = o.group end
  end
  local name = loose and found and not many and found
  if not name then
    local i = 1
    while #more.members(tr("Group") .. " " .. i) > 0 do i = i + 1 end
    name = tr("Group") .. " " .. i
  end
  for _, o in ipairs(list) do o.group = name end
  E.list = true
  prefs.list = true
  saveModel(tr("3D: group"))
  setStatus(tr("%d objects in %s", #more.members(name), name))
  repaint()
end

function more.ungroup()
  local list = selObjs()
  for _, o in ipairs(list) do o.group = nil end
  if #list > 0 then saveModel(tr("3D: group")) end
  repaint()
end

-- hides or locks, or takes it back
function more.flag(list, what, yes)
  if #list == 0 then return end
  local out = {}
  for _, o in ipairs(list) do
    o[what] = yes or nil
    if yes then out[o] = true end
  end
  local keep = {}
  for _, o in ipairs(selObjs()) do if not out[o] then keep[#keep + 1] = o end end
  if E.mode == "edit" and #keep == 0 then E.mode = "object" end
  if #keep ~= #selObjs() then
    clearSel()
    selectObjs(keep)
  end
  saveModel(what == "hidden" and (yes and tr("3D: hide") or tr("3D: show")) or tr("3D: lock"))
  repaint()
end

function more.askName(title, old)
  local d = Dialog { title = title }
  d:entry { id = "name", text = old, focus = true }
  d:button { id = "ok", text = tr("OK"), focus = true }
  d:button { id = "cancel", text = tr("Cancel") }
  d:show()
  local n = d.data.ok and d.data.name and d.data.name:gsub("^%s+", ""):gsub("%s+$", "")
  return n and n ~= "" and n ~= old and n or nil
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
  local group = selObjs()
  if #group > 1 then
    local names = {}
    for _, ob in ipairs(group) do if ob.mirror ~= o.mirror then for _, x in ipairs(group) do if x.mirror then more.realMirror(x) end end break end end
    for _, ob in ipairs(group) do
      if ob ~= o then
        names[#names + 1] = ob.name
        local base = #o.verts
        for _, p in ipairs(ob.verts) do o.verts[#o.verts + 1] = p end
        for _, f in ipairs(ob.faces) do
          for k = 1, #f.v do f.v[k] = f.v[k] + base end
          o.faces[#o.faces + 1] = f
        end
        o.doubleSided = o.doubleSided or ob.doubleSided
        for i, x in ipairs(E.model.objects) do if x == ob then table.remove(E.model.objects, i) break end end
      end
    end
    clearSel()
    selectObjs({ o })
    saveModel(tr("3D: join"))
    setStatus(tr("Joined %s into %s", table.concat(names, ", "), o.name))
    repaint()
    return
  end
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
  if t.mirror ~= o.mirror then for _, x in ipairs({ o, t }) do if x.mirror then more.realMirror(x) end end end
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
  clearSel()
  saveModel(tr("3D: join"))
  setStatus(tr("Joined %s into %s", o.name, t.name))
  repaint()
end

local function doDeleteObject()
  local list = selObjs()
  if #list == 0 then
    setStatus(tr("Click an object first"))
    repaint()
    return
  end
  local gone, keep, names = {}, {}, {}
  for _, o in ipairs(list) do gone[o] = true names[#names + 1] = o.name end
  for _, o in ipairs(E.model.objects) do if not gone[o] then keep[#keep + 1] = o end end
  E.model.objects = keep
  E.sel = nil
  clearSel()
  saveModel(tr("3D: delete object"))
  setStatus(tr("Deleted %s", table.concat(names, ", ")))
  repaint()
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
  refreshTexture(anim.hasPaint(E.model) and 1 or nil)
  local ok, res = objio.export(mesh.applied(E.model, anim.origin), d.data.path, E.texImg)
  if ok then setStatus(tr("Exported: %s", res)) else app.alert(res) end
  repaint()
end

local function exportGlb()
  local spr = E.sprite
  local def = spr.filename ~= "" and (spr.filename:gsub("%.[^%.\\/]*$", "") .. ".glb") or "model.glb"
  local d = Dialog { title = tr("Export GLB") }
  d:file { id = "path", label = tr("File:"), save = true, filename = def, filetypes = { "glb" } }
  d:label { text = tr("Model, texture and animations in one file.") }
  if anim.hasPaint(E.model) then
    d:newrow()
    d:label { text = tr("Paint keys are not included.") }
  end
  d:button { id = "ok", text = tr("Export"), focus = true }
  d:button { id = "cancel", text = tr("Cancel") }
  d:show()
  if not d.data.ok or not d.data.path or d.data.path == "" then return end
  refreshTexture(anim.hasPaint(E.model) and 1 or nil)
  local ok, res = glbio.export(mesh.applied(E.model, anim.origin), d.data.path, E.texImg, E.cutout)
  if ok then setStatus(tr("Exported: %s", res)) else app.alert(res) end
  repaint()
end

function more.exportSpin()
  local spr = E.sprite
  local def = spr.filename ~= "" and (spr.filename:gsub("%.[^%.\\/]*$", "") .. ".gif") or "model.gif"
  local clip = E.anim and timeline.clip()
  local d = Dialog { title = tr("Export Turning GIF") }
  d:file { id = "path", label = tr("File:"), save = true, filename = def, filetypes = { "gif" } }
  d:combobox { id = "size", label = tr("Size"), option = "256", options = { "64", "128", "256", "384", "512" } }
  d:slider { id = "secs", label = tr("Seconds"), min = 1, max = 10, value = 3 }
  d:check { id = "back", text = tr("Background"), selected = true }
  if clip then d:check { id = "play", text = tr("Play the animation: %s", clip.name), selected = true } end
  d:button { id = "ok", text = tr("Export"), focus = true }
  d:button { id = "cancel", text = tr("Cancel") }
  d:show()
  if not d.data.ok or not d.data.path or d.data.path == "" then return end
  local path = d.data.path:gsub("%.[^%.\\/]*$", "") .. ".gif"
  refreshTexture()
  E.busy = true
  local B = render.BG
  local ok, res = pcall(more.spin.make, E.model, E.tex, path, { size = tonumber(d.data.size), frames = d.data.secs * 20, fps = 20, yaw = E.cam.yaw,
    pitch = math.max(math.rad(-60), math.min(math.rad(60), E.cam.pitch)), light = E.light, cutout = E.cutout, clip = d.data.play and clip or nil,
    back = d.data.back and Color { r = B[1], g = B[2], b = B[3], a = 255 } or nil })
  E.busy = nil
  app.sprite = spr
  E.texDirty = true
  if ok and res then setStatus(tr("Exported: %s", path)) else app.alert(ok and tr("Could not write %s", path) or tostring(res)) end
  repaint()
end

-- the window of one reference picture, everything changes while you drag
function more.editRef(ref, new)
  local before = mesh.copy(ref)
  local views = { [tr("Front View")] = "front", [tr("Right View")] = "side", [tr("Top View")] = "top" }
  local now
  for k, v in pairs(views) do if v == ref.view then now = k end end
  local d
  local function change()
    local v = d.data
    ref.view = views[v.view]
    ref.size, ref.alpha = v.size / 20, math.floor(v.alpha * 2.55 + 0.5)
    ref.x, ref.y, ref.z = v.x / 20, v.y / 20, v.z / 20
    repaint()
  end
  d = Dialog { title = tr("Reference Image") }
  d:combobox { id = "view", label = tr("View"), option = now, options = { tr("Front View"), tr("Right View"), tr("Top View") }, onchange = change }
  d:slider { id = "size", label = tr("Size"), min = 2, max = 200, value = math.floor(ref.size * 20 + 0.5), onchange = change }
  d:slider { id = "alpha", label = tr("Opacity"), min = 5, max = 100, value = math.floor(ref.alpha / 2.55 + 0.5), onchange = change }
  for _, k in ipairs({ "x", "y", "z" }) do
    d:slider { id = k, label = k:upper(), min = -100, max = 100, value = math.floor(ref[k] * 20 + 0.5), onchange = change }
  end
  d:button { id = "ok", text = tr("OK"), focus = true }
  d:button { id = "remove", text = tr("Delete") }
  d:show()
  if d.data.remove or new and not d.data.ok then
    for i, x in ipairs(E.model.refs) do if x == ref then table.remove(E.model.refs, i) break end end
  elseif not d.data.ok then
    for k, v in pairs(before) do ref[k] = v end
  end
  saveModel(tr("3D: reference"))
  repaint()
end

function more.addRef()
  local d = Dialog { title = tr("Reference Image") }
  d:file { id = "path", label = tr("File:"), open = true, filetypes = { "png", "jpg", "jpeg", "bmp", "gif", "webp", "aseprite" } }
  d:button { id = "ok", text = tr("OK"), focus = true }
  d:button { id = "cancel", text = tr("Cancel") }
  d:show()
  local path = d.data.path
  if not d.data.ok or not path or path == "" then return end
  more.refs.forget(path)
  if not more.refs.image(path) then
    app.alert(tr("Could not open %s", path))
    return
  end
  local mn, mx = { -0.5, 0, -0.5 }, { 0.5, 2, 0.5 }
  for _, o in ipairs(E.model.objects) do
    local a, b = mesh.bounds(o)
    for k = 1, 3 do mn[k], mx[k] = math.min(mn[k], a[k]), math.max(mx[k], b[k]) end
  end
  E.model.refs = E.model.refs or {}
  local ref = { path = path, view = "front", x = 0, y = 1, z = math.floor(mn[3] * 4) / 4 - 0.5, size = 2, alpha = 180 }
  for _, x in ipairs(E.model.refs) do
    if x.view == "front" then ref.view, ref.x, ref.z = "side", math.floor(mn[1] * 4) / 4 - 0.5, 0 end
  end
  table.insert(E.model.refs, ref)
  more.editRef(ref, true)
end

function more.menuRefs()
  local items = { { text = tr("Add Picture..."), action = more.addRef } }
  local list = E.model.refs or {}
  if #list > 0 then
    items[2] = { text = tr("Show"), check = not E.noRefs, action = function() E.noRefs = not E.noRefs end }
    items[3] = { sep = true }
  end
  for _, ref in ipairs(list) do
    items[#items + 1] = { text = app.fs.fileName(ref.path) .. "...", action = function() more.editRef(ref) end }
  end
  return items
end

local function exportAnim()
  local painted, base = {}, "model"
  local function paintName(tex)
    painted[tex] = true
    return base .. "_paint" .. tex
  end
  local json, twice = anim.toJson(E.model)
  if not json then
    app.alert(tr("Two parts are called %s, rename one first", twice))
    return
  end
  local spr = E.sprite
  local def = spr.filename ~= "" and (spr.filename:gsub("%.[^%.\\/]*$", "") .. ".json") or "model.json"
  local d = Dialog { title = tr("Export Animation") }
  d:file { id = "path", label = tr("File:"), save = true, filename = def, filetypes = { "json" } }
  d:label { text = tr("All animations go in one file. Export the model itself as .obj.") }
  d:button { id = "ok", text = tr("Export"), focus = true }
  d:button { id = "cancel", text = tr("Cancel") }
  d:show()
  if not d.data.ok or not d.data.path or d.data.path == "" then return end
  base = app.fs.fileTitle(d.data.path)
  json = anim.toJson(E.model, paintName)
  local f = io.open(d.data.path, "w")
  if not f then app.alert(tr("Could not write %s", d.data.path)) return end
  f:write(json)
  f:close()
  for tex in pairs(painted) do
    if tex <= #spr.frames then
      local img = Image(spr.width, spr.height, ColorMode.RGB)
      img:drawSprite(spr, tex)
      img:saveAs(app.fs.joinPath(app.fs.filePath(d.data.path), paintName(tex) .. ".png"))
    end
  end
  setStatus(tr("Exported: %s", d.data.path))
  repaint()
end

local function frameCamera()
  local cam = E.cam
  local objs = mesh.shown(E.model).objects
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

-- new objects 1.5 units big, standing in the middle of the floor. Returns how much they were scaled
function more.fitObjs(objs)
  local mn, mx = { math.huge, math.huge, math.huge }, { -math.huge, -math.huge, -math.huge }
  for _, o in ipairs(objs) do
    local a, b = mesh.bounds(o)
    for k = 1, 3 do mn[k], mx[k] = math.min(mn[k], a[k]), math.max(mx[k], b[k]) end
  end
  local f = 1.5 / math.max(mx[1] - mn[1], mx[2] - mn[2], mx[3] - mn[3], 1e-6)
  local cx, cz = (mn[1] + mx[1]) / 2, (mn[3] + mx[3]) / 2
  local function put(p) p[1], p[2], p[3] = (p[1] - cx) * f, (p[2] - mn[2]) * f, (p[3] - cz) * f end
  for _, o in ipairs(objs) do
    for _, p in ipairs(o.verts) do put(p) end
    if o.pivot then put(o.pivot) end
  end
  return f
end

function more.importGlb()
  local d = Dialog { title = tr("Import GLB") }
  d:file { id = "path", label = tr("File:"), open = true, filetypes = { "glb" } }
  d:check { id = "tex", text = tr("Bring the textures and colors too"), selected = true }
  d:combobox { id = "limit", label = tr("Biggest texture:"), option = "256", options = { "64", "128", "256", "512", "1024" } }
  d:check { id = "fit", text = tr("Fit to ~1.5 units and place on the floor"), selected = true }
  d:button { id = "ok", text = tr("Import"), focus = true }
  d:button { id = "cancel", text = tr("Cancel") }
  d:show()
  local v = d.data
  if not v.ok or not v.path or v.path == "" then return end
  more.importGlbFile(v.path, { tex = v.tex, limit = tonumber(v.limit), fit = v.fit })
end

function more.growSprite(w, h)
  local spr = E.sprite
  if w > spr.width or h > spr.height then spr:crop(0, 0, math.max(w, spr.width), math.max(h, spr.height)) end
  E.model.texW, E.model.texH = spr.width, spr.height
end

-- fn(image, put) changes the whole picture of the layer that is painted on. put(x, y, color pixel) works in every color mode
function more.onLayer(fn)
  local spr = E.sprite
  local mine = activeSprite() == spr
  local layer = mine and app.activeLayer
  if not layer or layer.isGroup or not layer.isImage then layer = spr.layers[1] end
  local frame = mine and activeFrame() or spr.frames[1]
  local cel = layer:cel(frame) or spr:newCel(layer, frame)
  local img = Image(spr.width, spr.height, spr.colorMode)
  img:drawImage(cel.image, cel.position)
  fn(img, function(x, y, px)
    if x < 0 or y < 0 or x >= img.width or y >= img.height then return end
    if spr.colorMode == ColorMode.RGB then img:drawPixel(x, y, px) else
      local pc = app.pixelColor
      img:drawPixel(x, y, Color { r = pc.rgbaR(px), g = pc.rgbaG(px), b = pc.rgbaB(px), a = pc.rgbaA(px) })
    end
  end)
  cel.image, cel.position = img, Point(0, 0)
end

-- plain colored faces: their place on the texture, then the corners exactly
function more.fillColors(faces, colors)
  more.onLayer(function(img, put)
    for pass = 1, 2 do
      for _, f in ipairs(faces) do
        local l = colors[f]
        local px = app.pixelColor.rgba(l.r, l.g, l.b, 255)
        local x0, y0, x1, y1 = more.uvops.bounds({ f })
        for y = math.floor(y0), math.max(math.floor(y0), math.ceil(y1) - 1) do
          for x = math.floor(x0), math.max(math.floor(x0), math.ceil(x1) - 1) do
            if pass == 1 or more.uvops.inside(f.uv, x + 0.5, y + 0.5) then put(x, y, px) end
          end
        end
      end
    end
  end)
end

function more.importGlbFile(path, opt)
  local fine, res, msg = pcall(more.glbin.import, path)
  if not fine or not res then
    app.alert { title = "Aseprite3D", text = fine and msg or tr("Could not read %s", app.fs.fileName(path)) }
    return
  end
  refreshTexture()
  local spr, m = E.sprite, E.model
  local objs, scale = res.objs, opt.fit and more.fitObjs(res.objs) or 1
  local plain, nf, note = 0, 0, ""
  for _, o in ipairs(objs) do
    nf = nf + #o.faces
    for _, f in ipairs(o.faces) do if not f.uv then plain = plain + 1 end end
  end
  E.busy = true
  local ok, err = pcall(app.transaction, tr("3D: import GLB"), function()
    local pic = opt.tex and more.glbin.atlas(res.looks, opt.limit or 256, plain > 400)
    local ox = 0
    if pic then
      if #m.objects > 0 or not E.texImg:isEmpty() then ox = spr.width end
      more.growSprite(ox + pic.width, pic.height)
      more.onLayer(function(img, put)
        if spr.colorMode == ColorMode.RGB then img:drawImage(pic, Point(ox, 0)) else
          for it in pic:pixels() do put(ox + it.x, it.y, it()) end
        end
      end)
    end
    local function pixel(v)
      local n = math.floor(v + 0.5)
      return math.abs(v - n) < 0.02 and n or v
    end
    local BOX = { { 0, 0 }, { 1, 0 }, { 1, 1 }, { 0, 1 } }
    local need, sets, fill, colorOf = {}, {}, {}, {}
    for _, o in ipairs(objs) do
      for fi, f in ipairs(o.faces) do
        local l = f.look
        f.look = nil
        if f.uv and l.image and (l.w or not opt.tex) then
          for k, q in ipairs(f.uv) do
            if l.w then f.uv[k] = { pixel(ox + l.x + q[1] * l.w), pixel(l.y + q[2] * l.h) } else f.uv[k] = { pixel(q[1] * m.texW), pixel(q[2] * m.texH) } end
          end
        elseif l.w and not l.image then
          f.uv = {}
          for k = 1, #f.v do local b = BOX[(k - 1) % 4 + 1] f.uv[k] = { ox + l.x + b[1] * l.w, l.y + b[2] * l.h } end
        else
          f.uv = nil
          if not sets[o] then sets[o] = {} need[#need + 1] = o end
          sets[o][fi] = true
          fill[#fill + 1], colorOf[f] = f, l
        end
      end
    end
    local used = {}
    for _, o in ipairs(m.objects) do used[o.name] = true end
    local first = #m.objects
    for _, o in ipairs(objs) do
      local name = o.name:gsub("%s+", "_")
      if name == "" then name = tr("Object") end
      if used[name] then
        name = name .. " " .. m.nextId
        m.nextId = m.nextId + 1
      end
      used[name], o.name = true, name
      table.insert(m.objects, o)
    end
    if #objs > 1 then
      local g = more.freeGroup(app.fs.fileTitle(path))
      for _, o in ipairs(objs) do o.group = g end
    end
    anim.ensure(m)
    for _, o in ipairs(objs) do
      o.parent = o.up and objs[o.up].id or nil
      o.up = nil
    end
    if #need > 0 then
      local done, d = false, 0
      while true do
        done, d = unwrap.unwrap(m, need, m.density, 1, sets)
        if done and d * 2 >= m.density or m.texW >= 1024 and m.texH >= 1024 then break end
        if m.texW <= m.texH then more.growSprite(m.texW * 2, m.texH) else more.growSprite(m.texW, m.texH * 2) end
      end
      if done then
        if opt.tex then more.fillColors(fill, colorOf) end
      else
        note = tr(", no room for UVs, make the sprite bigger")
        for _, f in ipairs(fill) do f.uv = {} for k = 1, #f.v do f.uv[k] = { 0, 0 } end end
      end
    end
    if #res.clips > 0 then
      for i = #(m.anims or {}), 1, -1 do if not next(m.anims[i].tracks) then table.remove(m.anims, i) end end
      E.clip, E.frame = #(m.anims or {}) + 1, 1
      for _, c in ipairs(res.clips) do
        local clip = anim.newClip(m, c.name)
        clip.len, clip.fps, clip.loop = c.len, c.fps, c.loop
        for i, keys in pairs(c.tracks) do
          for _, k in ipairs(keys) do
            for a = 1, 3 do k.p[a] = k.p[a] * scale end
            anim.setKey(clip, objs[i].id, k.f, k, k.e)
          end
        end
      end
    end
    E.mode = "object"
    clearSel()
    local new = {}
    for i = first + 1, #m.objects do new[#new + 1] = m.objects[i] end
    selectObjs(new)
    saveModel(tr("3D: import GLB"))
  end)
  E.busy = nil
  E.texDirty = true
  if not ok then
    loadModel(spr)
    app.alert { title = "Aseprite3D", text = tostring(err) }
    return
  end
  if #res.clips > 0 and not E.anim then timeline.toggle() end
  frameCamera()
  if res.bones then note = note .. tr(", bones are not supported, it stands still") end
  setStatus(tr("Imported: %d objects, %d faces%s", #objs, nf, note))
  repaint()
end

-- a sprite of its own with the model that comes with the extension
function more.openGubor()
  local g = dofile(app.fs.joinPath(more.base, "gubor.lua"))
  E.busy = true
  local spr = Sprite(g.w, g.h)
  app.transaction(tr("Example Model: %s", "Gubor"), function()
    local pal = Palette(#g.colors)
    for i, c in ipairs(g.colors) do pal:setColor(i - 1, Color { r = c >> 16, g = c >> 8 & 255, b = c & 255, a = 255 }) end
    spr:setPalette(pal)
    local img = Image(g.w, g.h, ColorMode.RGB)
    img.bytes = g.pixels()
    spr:newCel(spr.layers[1], 1, img, Point(0, 0))
    spr.properties(NS).model = mesh.pack(g.model)
  end)
  E.busy = nil
  more.bindSprite(spr)
  setStatus(tr("Press %s to play, the animations are in the timeline", keyFor("play")))
  repaint()
end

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
    more.fitObjs(objs)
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
  { id = "select", text = "Select Box" },
  { id = "cursor", text = "3D Cursor" },
  { id = "move", text = "Move" },
  { id = "rotate", text = "Rotate" },
  { id = "scale", text = "Scale" },
  { id = "paint", text = "Paint", gap = true },
  { id = "extrude", text = "Extrude Faces", edit = true, gap = true, op = doExtrude },
  { id = "inset", text = "Inset Faces", edit = true, op = doInset },
  { id = "bevel", text = "Bevel Edges", edit = true, op = doBevel },
  { id = "loopcut", text = "Loop Cut", edit = true, op = function() startLoopCut() end },
}
local GIZMO_TOOLS = { move = true, rotate = true, scale = true }
local function toolMode()
  return (E.tool == "paint" or E.tool == "cursor") and E.tool or "select"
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
  timeline.stop()
  E.tmp, E.posed = {}, nil
  E.mode = (E.mode == "edit") and "object" or "edit"
  if E.mode == "edit" and E.tool == "paint" then E.tool = "move" end
  if E.mode == "edit" and selectedObj() then selectObjs({ selectedObj() }) end
  if E.mode == "edit" and not selectedObj() and #E.model.objects == 1 then E.sel = 1 end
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

-- app.sprites starts with the last opened one
local function openFiles()
  local list = {}
  for _, s in ipairs(app.sprites) do table.insert(list, 1, s) end
  return list
end

local function goFile(d)
  local list = openFiles()
  for i, s in ipairs(list) do
    if s == E.sprite then app.sprite = list[(i - 1 + d) % #list + 1] return end
  end
end

local function fileName(s, max)
  local n = s.filename ~= "" and app.fs.fileTitle(s.filename) or tr("(new)")
  if utf8.len(n) and utf8.len(n) > max then n = n:sub(1, utf8.offset(n, max) - 1) .. ".." end
  return n
end

-- open files, a page at a time
local menuFiles, openMenuAtMouse
menuFiles = function(page)
  local list, items, n = openFiles(), {}, 20
  local now = 1
  for i, s in ipairs(list) do if s == E.sprite then now = i end end
  local pages = math.ceil(#list / n)
  page = page and (page - 1) % pages + 1 or (now - 1) // n + 1
  for i = (page - 1) * n + 1, math.min(#list, page * n) do
    items[#items + 1] = { text = fileName(list[i], 40), check = i == now, action = function() app.sprite = list[i] end }
  end
  if pages > 1 then
    items[#items + 1] = { sep = true }
    items[#items + 1] = { text = tr("More Files (%d/%d)", page, pages), action = function()
      for _, it in ipairs(E.toolbar) do
        if it.id == "files" then E.menu = { owner = "files", items = menuFiles(page + 1), x = it.x, y = E.view.y - 2 } end
      end
      repaint()
    end }
  end
  return items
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
    { text = tr("Cone"), action = function() addShape("cone") end },
    { text = tr("Sphere"), action = function() addShape("sphere") end },
    { text = tr("Torus"), action = function() addShape("torus") end },
    { sep = true },
    { text = tr("Reference Image..."), action = function() if #(E.model.refs or {}) > 0 then openMenuAtMouse(more.menuRefs()) else more.addRef() end end },
    { text = tr("Import Wavefront (.obj)..."), action = function() importObj() end },
    { text = tr("Import glTF (.glb)..."), action = function() more.importGlb() end },
  }
end

local function cursorToSelected()
  local o = selectedObj()
  if not o then return end
  local mn, mx
  for _, ob in ipairs(E.mode == "edit" and { o } or selObjs()) do
    local a, b = gizmo.bounds(ob.verts, E.mode == "edit" and selVerts(o) or nil)
    mn, mx = mn or a, mx or b
    for k = 1, 3 do mn[k], mx[k] = math.min(mn[k], a[k]), math.max(mx[k], b[k]) end
  end
  E.cursor = { (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2, (mn[3] + mx[3]) / 2 }
end

local function selectedToCursor()
  withSelected(tr("3D: move"), function(o)
    local mn, mx = mesh.bounds(o)
    mesh.translate(o, E.cursor[1] - (mn[1] + mx[1]) / 2, E.cursor[2] - mn[2], E.cursor[3] - (mn[3] + mx[3]) / 2)
  end)
end

local function menuObject()
  return {
    { text = tr("Duplicate"), key = keyFor("duplicate"), action = doDuplicate },
    { text = tr("Copy"), key = keyFor("copy"), action = doCopy },
    { text = tr("Paste"), key = keyFor("paste"), action = doPaste },
    { text = tr("Join..."), key = keyFor("join"), action = doMerge },
    { text = tr("Rename..."), key = keyFor("rename"), action = doRename },
    { sep = true },
    { text = tr("Rotate 90° on Y"), action = function() withSelected(tr("3D: rotate"), mesh.rotateY90) end },
    { text = tr("Flip X"), action = function()
      withSelected(tr("3D: flip"), function(o)
        ops.flipX(o, anim.origin(o)[1])
      end)
    end },
    { text = tr("Symmetrize X"), action = doSymmetrize },
    { text = tr("Mirror Modifier"), key = keyFor("mirrormod"), check = selectedObj() and selectedObj().mirror, action = more.mirrorModifier },
    { text = tr("Apply Mirror"), action = more.applyMirror },
    { sep = true },
    { text = tr("Group"), key = keyFor("group"), action = RUN.group },
    { text = tr("Ungroup"), key = keyFor("ungroup"), action = RUN.ungroup },
    { text = tr("Lock"), key = keyFor("lock"), action = RUN.lock },
    { text = tr("Unlock All"), action = function() more.flag(E.model.objects, "locked", false) end },
    { text = tr("Object List"), key = keyFor("objlist"), check = E.list, action = RUN.objlist },
    { sep = true },
    { text = tr("Cursor to Selected"), action = cursorToSelected },
    { text = tr("Selected to Cursor"), action = selectedToCursor },
    { text = tr("Reset Cursor"), action = function() E.cursor = { 0, 0, 0 } end },
    { sep = true },
    { text = tr("Hide"), key = keyFor("hide"), action = doHide },
    { text = tr("Show Hidden"), key = keyFor("unhide"), action = doUnhide },
    { text = tr("Delete Object"), key = keyFor("delete"), action = doDeleteObject },
  }
end

local function menuMesh()
  return {
    { text = tr("Extrude Faces"), key = keyFor("extrude"), action = doExtrude },
    { text = tr("Inset Faces"), key = keyFor("inset"), action = doInset },
    { text = tr("Bevel Edges"), key = keyFor("bevel"), action = doBevel },
    { text = tr("Loop Cut"), key = keyFor("loopcut"), action = function() startLoopCut() end },
    { text = tr("Subdivide"), action = doSubdivide },
    { sep = true },
    { text = tr("Merge at Center"), key = keyFor("merge"), action = doMergeVerts },
    { text = tr("Merge by Distance"), action = doMergeClose },
    { text = tr("Fill"), key = keyFor("fill"), action = doFill },
    { text = tr("Bridge Faces"), action = doBridge },
    { sep = true },
    { text = tr("Flip Normals"), action = doFlip },
    { text = tr("Symmetrize X"), action = doSymmetrize },
    { text = tr("Mirror Modifier"), key = keyFor("mirrormod"), check = selectedObj() and selectedObj().mirror, action = more.mirrorModifier },
    { text = tr("Separate"), key = keyFor("separate"), action = doSeparate },
    { text = tr("Cursor to Selected"), action = cursorToSelected },
    { sep = true },
    { text = tr("Delete"), key = keyFor("delete"), action = doDeleteFaces },
  }
end

local function menuModel() return E.mode == "edit" and menuMesh() or menuObject() end

local function menuSelect()
  local items = {
    { text = tr("Select All"), key = keyFor("all"), action = selectAll },
    { text = tr("Select None"), key = keyFor("none"), action = selectNone },
    { text = tr("Invert Selection"), key = keyFor("invert"), action = selectInvert },
  }
  if E.mode == "edit" then
    items[#items + 1] = { text = tr("Select Linked"), key = keyFor("linked"), action = selectLinked }
    items[#items + 1] = { sep = true }
    for _, m in ipairs({ { "vert", "Vertex Select" }, { "edge", "Edge Select" }, { "face", "Face Select" } }) do
      items[#items + 1] = { text = tr(m[2]), key = keyFor(m[1]), check = E.smode == m[1], action = function() setSelectMode(m[1]) end }
    end
  end
  return items
end

local function menuPivot()
  return {
    { text = tr("Pivot: Center"), check = E.pivot ~= "cursor", action = function() E.pivot = "center" end },
    { text = tr("Pivot: 3D Cursor"), check = E.pivot == "cursor", action = function() E.pivot = "cursor" end },
  }
end

local function menuUV()
  local items = {
    { text = tr("Unwrap"), key = keyFor("unwrap"), action = reunwrap },
    { text = tr("UV Editor"), key = keyFor("uvedit"), check = E.uv, action = function() RUN.uvedit() end },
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
    { text = tr("Import glTF (.glb)..."), action = function() more.importGlb() end },
    { sep = true },
    { text = tr("Export Wavefront (.obj)..."), action = exportObj },
    { text = tr("Export glTF (.glb)..."), action = exportGlb },
    { text = tr("Export Animation (.json)..."), action = exportAnim },
    { text = tr("Export Turning GIF..."), action = more.exportSpin },
    { sep = true },
    { text = tr("Example Model: %s", "Gubor"), action = function() more.openGubor() end },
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
    { text = tr("X-Ray"), check = E.xray, key = keyFor("xray"), action = function() E.xray = not E.xray end },
    { text = tr("Mirror X"), check = E.mirror, key = keyFor("mirror"), action = function() E.mirror = not E.mirror end },
    { text = tr("Lighting"), check = E.light, action = function() E.light = not E.light end },
    { text = tr("Color Panel"), check = E.colors, action = function()
      E.colors = not E.colors
      prefs.colors = E.colors
    end },
    { text = tr("Object List"), check = E.list, key = keyFor("objlist"), action = RUN.objlist },
    { text = tr("Touchpad"), check = prefs.touchpad, action = function()
      prefs.touchpad = not prefs.touchpad
      E.msg = prefs.touchpad and tr("Two fingers turn, Shift moves, Ctrl or pinch zooms") or nil
    end },
    { text = tr("Fly Around"), key = keyFor("fly"), action = function() RUN.fly() end },
    { text = tr("Alpha Clip"), check = E.cutout, action = function() E.cutout = not E.cutout end },
    { sep = true },
  }
  for s = 1, 6 do
    items[#items + 1] = { text = tr("Pixel Size %d", s), check = E.scale == s, action = function() E.scale, prefs.scale = s, s end }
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
    if it.img then it.w = 20 + (it.menu and 8 or 0) end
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
  add { id = "mode", text = E.mode == "edit" and tr("Edit Mode") or E.anim and tr("Pose Mode") or tr("Object Mode"), action = toggleMode, gap = 6 }
  if E.mode == "edit" then
    for _, m in ipairs({ "vert", "edge", "face" }) do
      add { id = m, img = m, tip = ({ vert = "Vertex Select", edge = "Edge Select", face = "Face Select" })[m], active = E.smode == m,
        action = function() setSelectMode(m) end, gap = m == "face" and 6 or 0 }
    end
  end
  add { id = "view", text = tr("View"), menu = menuView }
  add { id = "sel", text = tr("Select"), menu = menuSelect }
  add { id = "add", text = tr("Add"), menu = menuAdd }
  add { id = "model", text = E.mode == "edit" and tr("Mesh") or tr("Object"), menu = menuModel }
  add { id = "uv", text = tr("UV"), menu = menuUV }
  add { id = "anim", text = tr("Animation"), active = E.anim, menu = timeline.menu }
  add { id = "file", text = tr("File"), menu = menuFile, gap = 6 }
  local rx = gc.width - 2
  local rights = {
    { id = "full", w = bh, icon = "full", tip = "Fullscreen", action = toggleFull },
    { id = "xray", img = "xray", tip = "X-Ray", active = E.xray, action = function() E.xray = not E.xray end },
    { id = "pivot", img = "pivot", tip = "Pivot Point", menu = menuPivot },
  }
  for _, it in ipairs(rights) do
    add(it, true)
    rx = rx - it.w
    it.x = rx
    rx = rx - 2
  end
  -- these only show up when the window is wide enough
  local function fits(w) return x + w < rx end
  local name = fileName(E.sprite, 24)
  if #app.sprites > 1 and fits(gc:measureText(name).width + 20) then
    add { id = "files", text = name, menu = menuFiles, tip = "Open Files", gap = 6 }
  end
  local label = tr("Grid %s", gridLabel(E.grid))
  local gw = gc:measureText(label).width + 12
  if fits(gw + 30) then
    add { id = "gl", w = 12, arrow = "left", action = function() stepGrid(-1) end, gap = 0 }
    add { id = "grid", text = label, action = function() stepGrid(1) end, gap = 0 }
    add { id = "gr", w = 12, arrow = "right", action = function() stepGrid(1) end, gap = 6 }
  end
  if fits(gc:measureText(tr("Mirror X")).width + 12) then
    add { id = "mirror", text = tr("Mirror X"), active = E.mirror, action = function() E.mirror = not E.mirror end }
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
    elseif it.img then
      if it.active then
        gc.color = Color { r = 71, g = 114, b = 179, a = 255 }
        gc:fillRect(Rectangle(it.x + 1, it.y + 1, it.w - 2, it.h - 3))
      end
      gc:drawImage(icons[it.img], it.x + 2, it.y + math.floor((it.h - icons.SIZE) / 2))
      if it.menu then triangle(gc, it.x + it.w - 6, it.y + it.h / 2, 3, "down") end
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

-- right click in the object list
function more.groupMenu(row, x, y)
  local hidden, locked = true, true
  for _, o in ipairs(row.list) do hidden, locked = hidden and o.hidden, locked and o.locked end
  E.menu = { owner = "list", x = x, y = y, items = {
    { text = tr("Rename..."), action = function()
      if not row.group then
        selectObjs(row.list)
        return RUN.rename()
      end
      local n = more.askName(tr("Rename Group"), row.group)
      if not n then return end
      for _, o in ipairs(row.list) do o.group = n end
      saveModel(tr("3D: rename"))
    end },
    { text = tr("Group"), key = keyFor("group"), action = more.group },
    { text = tr("Ungroup"), key = keyFor("ungroup"), action = more.ungroup },
    { sep = true },
    { text = tr("Hide"), check = hidden, action = function() more.flag(row.list, "hidden", not hidden) end },
    { text = tr("Lock"), check = locked, action = function() more.flag(row.list, "locked", not locked) end },
    { sep = true },
    { text = tr("Delete"), key = keyFor("delete"), action = function() if not locked then RUN.delete() end end },
  } }
  repaint()
end

openMenuAtMouse = function(items)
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
  local tname = tr(({ paint = "Paint", move = "Move", scale = "Scale", rotate = "Rotate", select = "Select Box", cursor = "3D Cursor" })[E.tool])
  local head = tm == "paint" and tname or ((E.mode == "edit" and tr("Edit") or E.anim and tr("Pose") or tr("Object")) .. ": " .. tname)
  if E.modal and E.modal.kind == "slide" then
    return E.modal.name, (E.msg or "") .. "  |  " .. tr("Move the mouse or type a number, click: confirm, Esc: cancel")
  elseif E.modal and E.modal.kind ~= "loopcut" then
    return E.modal.name, (E.msg or "") .. "  |  " .. tr("X/Y/Z: axis, type a number, click: confirm, Esc: cancel")
  elseif E.modal then
    return tr("Loop Cut"), tr("%d cuts (wheel), click a face to cut, Esc: cancel", E.modal.count)
  end
  if E.msg then return head, E.msg end
  local nv, nf = mesh.counts(E.model)
  local selTxt
  if E.mode == "edit" then
    local n = 0
    for _ in pairs(E.smode == "vert" and E.vsel or E.smode == "edge" and E.esel or E.fsel) do n = n + 1 end
    selTxt = tr("%d selected", n)
  else
    local list = selObjs()
    selTxt = #list > 1 and tr("%d objects", #list) or list[1] and list[1].name or "-"
  end
  local hint
  if #E.model.objects == 0 then
    hint = tr("Add a shape from the Add menu")
  elseif tm == "paint" then
    hint = tr("Paint on the model with Aseprite's own tools · Right drag: orbit · Wheel: zoom")
  elseif E.anim and E.mode ~= "edit" then
    hint = tr("%s | %s move, %s rotate, %s scale: makes a key | %s play | %s copy the pose", selTxt, keyFor("move"), keyFor("rotate"), keyFor("scale"), keyFor("play"), keyFor("copy"))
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
  local half = math.ceil(#ACTIONS / 3)
  local w = math.min(gc.width - 8, 640)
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
  local cw = math.floor((w - 28) / 3)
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

-- points of an object that are really visible: one of their faces shows up right next to them
local function visibleVerts(res, oi)
  local o, P = E.model.objects[oi], res.proj[oi]
  local near = {}
  for fi, f in ipairs(o.faces) do
    for _, v in ipairs(f.v) do
      near[v] = near[v] or {}
      near[v][oi * render.FACE_MUL + fi] = true
    end
  end
  local out = {}
  for v, p in pairs(P.scr) do
    local cx, cy = math.floor(p[1]), math.floor(p[2])
    for y = math.max(0, cy - 2), math.min(res.H - 1, cy + 2) do
      for x = math.max(0, cx - 2), math.min(res.W - 1, cx + 2) do
        if near[v] and near[v][(render.at(res, x, y))] then out[v] = true end
      end
    end
  end
  return out
end
local function seenVerts(oi)
  local c = E.seen
  if not c or c.res ~= E.last or c.oi ~= oi or c.n ~= #E.model.objects[oi].verts then
    c = { res = E.last, oi = oi, n = #E.model.objects[oi].verts, set = visibleVerts(E.last, oi) }
    E.seen = c
  end
  return c.set
end

local SHELF = 26

-- the points a transform works on: the edit selection, or every point of the selected objects
-- while posing the third value tells which parts the points belong to, see anim.grab
local function grabbed(rest)
  local o = selectedObj()
  if not o then return nil end
  if E.mode == "edit" then
    local set = selVerts(o)
    if not set then return nil end
    return o.verts, set
  end
  if timeline.posing() and not rest then
    local probes, info = anim.grab(E.model, timeline.clip(), E.frame, E.tmp, selObjs())
    return probes, nil, info
  end
  local list = anim.withKids(E.model, selObjs())
  if #list == 1 and not o.pivot then return o.verts end
  local all = {}
  for _, ob in ipairs(list) do
    for _, p in ipairs(ob.verts) do all[#all + 1] = p end
    all[#all + 1] = ob.pivot
  end
  return all
end

local function poseFrom(kind, info, probes)
  if E.ik and kind == "move" and #info == 1 then
    local o = anim.byId(E.model)[info[1].id]
    if o and more.ik.solve(E.model, timeline.clip(), E.frame, E.tmp, o, probes[1]) then return end
  end
  for id, k in pairs(anim.release(info, probes, kind)) do E.tmp[id] = k end
end

-- what rotating and scaling turns around, nil for the middle
local function turnPoint()
  if E.pivot == "cursor" then return E.cursor end
  local o = selectedObj()
  if E.mode == "object" and not E.anim and o and #selObjs() == 1 then return o.pivot end
end

local function shownVerts(ob)
  local p = E.shown and E.shown.of and E.shown.of[ob]
  return p and p.verts or ob.verts
end

local function selectedCenter()
  local o = selectedObj()
  local mn, mx = gizmo.bounds(o.verts, E.mode == "edit" and selVerts(o) or nil)
  return { (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2, (mn[3] + mx[3]) / 2 }
end

-- screen lines around the faces that point at the camera
local function outline(V, model)
  local out, S = {}, V.S
  for _, ob in ipairs(model.objects) do
    local scr, edge = {}, {}
    for _, f in ipairs(ob.hidden and {} or ob.faces) do
      local nx, ny, nz = unwrap.faceNormal(ob.verts, f)
      local p = ob.verts[f.v[1]]
      local d = S.ortho and -(nx * S.fx + ny * S.fy + nz * S.fz) or nx * (S.ex - p[1]) + ny * (S.ey - p[2]) + nz * (S.ez - p[3])
      if d > 0 then
        for k = 1, #f.v do
          local a, b = f.v[k], f.v[k % #f.v + 1]
          local key = ops.ekey(a, b)
          edge[key] = edge[key] == nil and { a, b } or false
        end
      end
    end
    for _, e in pairs(edge) do
      if e then
        for _, v in ipairs(e) do
          if not scr[v] then scr[v] = { gizmo.proj(V, ob.verts[v][1], ob.verts[v][2], ob.verts[v][3]) } end
        end
        local a, b = scr[e[1]], scr[e[2]]
        if a[1] and b[1] then out[#out + 1] = { a[1], a[2], b[1], b[2] } end
      end
    end
  end
  return out
end

local function drawOverlays(gc, res, ox, oy, scale)
  local function P2(q) return q[1] * scale + ox, q[2] * scale + oy end
  local o = selectedObj()
  gc.strokeWidth = 1
  local function wire(ob, P, all, r, g, b, a)
    gc.color = Color { r = r, g = g, b = b, a = a }
    gc:beginPath()
    local done = {}
    for fi, f in ipairs(ob.faces) do
      if all or P.front[fi] or ob.doubleSided then
        local n = #f.v
        for k = 1, n do
          local va, vb = f.v[k], f.v[k % n + 1]
          local p, q = P.scr[va], P.scr[vb]
          local key = ops.ekey(va, vb)
          if p and q and not done[key] then
            done[key] = true
            local x1, y1 = P2(p)
            local x2, y2 = P2(q)
            gc:moveTo(x1, y1)
            gc:lineTo(x2, y2)
          end
        end
      end
    end
    gc:stroke()
  end
  if E.xray then
    for oi, ob in ipairs(E.model.objects) do
      if not ob.hidden and (E.mode ~= "edit" or oi ~= E.sel) then wire(ob, res.proj[oi], true, 20, 20, 30, 120) end
    end
  end
  local P = o and res.proj[E.sel]
  if P and E.mode == "edit" then
    gc.color = Color { r = 255, g = 150, b = 30, a = 90 }
    for fi in pairs(E.fsel) do
      local f = o.faces[fi]
      if f and (E.xray or P.front[fi] or o.doubleSided) then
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
    if E.xray then wire(o, P, true, 20, 20, 30, 110) end
    wire(o, P, false, 20, 20, 30, 220)
    if E.smode ~= "face" then
      gc.color = Color { r = 255, g = 160, b = 50, a = 255 }
      gc.strokeWidth = E.smode == "edge" and 2 or 1
      gc:beginPath()
      for key in pairs(E.esel) do
        local a, b = ops.ends(key)
        local p, q = P.scr[a], P.scr[b]
        if p and q then
          local x1, y1 = P2(p)
          local x2, y2 = P2(q)
          gc:moveTo(x1, y1)
          gc:lineTo(x2, y2)
        end
      end
      gc:stroke()
      gc.strokeWidth = 1
    end
    if E.smode == "vert" then
      local see = E.xray and {} or seenVerts(E.sel)
      for vi, p in pairs(P.scr) do
        if E.xray or see[vi] or E.vsel[vi] then
          local x, y = P2(p)
          gc.color = E.vsel[vi] and Color { r = 255, g = 160, b = 50, a = 255 } or Color { r = 20, g = 20, b = 30, a = 255 }
          gc:fillRect(Rectangle(math.floor(x) - 2, math.floor(y) - 2, 4, 4))
        end
      end
    end
  end

  local V = { S = res.S, scale = scale, ox = ox, oy = oy }
  E.gzView = V
  if E.mode ~= "edit" and toolMode() ~= "paint" then
    local ho = E.hoverObj and E.hoverObj ~= E.sel and E.model.objects[E.hoverObj]
    if ho and not E.drag then
      local mn, mx = gizmo.bounds(shownVerts(ho))
      gc.color = Color { r = 160, g = 210, b = 255, a = 150 }
      gc:beginPath()
      for _, e in ipairs(gizmo.boxEdges(V, mn, mx)) do gc:moveTo(e[1], e[2]) gc:lineTo(e[3], e[4]) end
      gc:stroke()
    end
    for _, ob in ipairs(selObjs()) do
      local mn, mx = gizmo.bounds(shownVerts(ob))
      gc.color = ob == o and Color { r = 60, g = 160, b = 255, a = 255 } or Color { r = 40, g = 100, b = 190, a = 255 }
      gc:beginPath()
      for _, e in ipairs(gizmo.boxEdges(V, mn, mx)) do gc:moveTo(e[1], e[2]) gc:lineTo(e[3], e[4]) end
      gc:stroke()
    end
  end
  E.gizmo = nil
  if toolMode() ~= "paint" and o and not E.modal and not E.playing then
    local verts, set = grabbed()
    if verts and GIZMO_TOOLS[E.tool] then
      E.gizmo = gizmo.build(E.tool, verts, set, V, turnPoint())
      E.gizmoSet = set
    end
  end
  if E.mode ~= "edit" and toolMode() ~= "paint" then timeline.overlay(gc, V, E.posedW) end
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

  local cur = E.cursor
  if E.tool == "cursor" or E.pivot == "cursor" or cur[1] ~= 0 or cur[2] ~= 0 or cur[3] ~= 0 then
    local x, y = gizmo.proj(V, cur[1], cur[2], cur[3])
    if x then gc:drawImage(icons.cursor, math.floor(x) - 8, math.floor(y) - 8) end
  end
  if E.box then
    local b = E.box
    local x, y, w, h = math.min(b[1], b[3]), math.min(b[2], b[4]), math.abs(b[3] - b[1]), math.abs(b[4] - b[2])
    gc.color = Color { r = 255, g = 255, b = 255, a = 30 }
    gc:fillRect(Rectangle(x, y, w, h))
    gc.color = Color { r = 255, g = 255, b = 255, a = 200 }
    gc:strokeRect(Rectangle(x, y, w, h))
  end

  gc.color = Color { r = 235, g = 230, b = 240, a = 255 }
  local tx = ox + SHELF + 8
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

  E.toolRects = {}
  local ty = oy + 4
  for _, t in ipairs(TOOLS) do
    if not t.edit or E.mode == "edit" then
      if t.gap then ty = ty + 5 end
      local r = { x = ox + 4, y = ty, w = 22, h = 22, id = t.id, op = t.op, tip = t.text }
      E.toolRects[#E.toolRects + 1] = r
      local active = E.tool == t.id
      local hot = E.hover and inRect(E.hover[1], E.hover[2], r)
      gc.color = active and Color { r = 71, g = 114, b = 179, a = 255 } or hot and Color { r = 90, g = 90, b = 100, a = 240 } or Color { r = 48, g = 48, b = 56, a = 230 }
      gc:fillRect(Rectangle(r.x + 1, r.y, r.w - 2, r.h))
      gc:fillRect(Rectangle(r.x, r.y + 1, r.w, r.h - 2))
      gc:drawImage(icons[t.id], r.x + 3, r.y + 3)
      ty = ty + 23
    end
  end
end

local function paintContext(ev)
  return more.font.wrap(ev.context, lang.current)
end

local onPaintNow
local function onPaint(ev)
  local gc = paintContext(ev)
  if not spriteAlive(E.sprite) then
    gc.color = Color { r = 60, g = 50, b = 60, a = 255 }
    gc:fillRect(Rectangle(0, 0, gc.width, gc.height))
    gc.color = Color { r = 235, g = 230, b = 240, a = 255 }
    gc:fillText(tr("The model's sprite was closed. Switch to a sprite tab."), 10, 10)
    return
  end
  local t0 = os.clock()
  local ok, err = pcall(onPaintNow, ev)
  E.paintTime = os.clock() - t0
  if not ok then
    gc.color = Color { r = 120, g = 30, b = 40, a = 255 }
    gc:fillRect(Rectangle(0, gc.height - 18, gc.width, 18))
    gc.color = Color { r = 255, g = 255, b = 255, a = 255 }
    gc:fillText(tr("Error: %s", tostring(err)), 6, gc.height - 16)
  end
end

-- Everything the picture of the model depends on, except the texture.
-- Selecting, menus and tools ask for a repaint too, they don't need a new picture.
local function pictureChanged(model, W, H)
  local c = E.cam
  local old, new = E.picture or {}, { W, H, c.tx, c.ty, c.tz, c.yaw, c.pitch, c.dist, c.fov, c.ortho, E.light or false, E.cutout or false, not E.noRefs and more.refs.key(E.model.refs) or "" }
  local n = #new
  for _, o in ipairs(model.objects) do
    new[n + 1], new[n + 2], new[n + 3], new[n + 4] = o.hidden or false, o.doubleSided or false, #o.verts, #o.faces
    n = n + 4
    for _, p in ipairs(o.verts) do
      new[n + 1], new[n + 2], new[n + 3] = p[1], p[2], p[3]
      n = n + 3
    end
    for _, f in ipairs(o.faces) do
      n = n + 1
      new[n] = #f.v
      for k, v in ipairs(f.v) do
        local q = f.uv and f.uv[k]
        new[n + 1], new[n + 2], new[n + 3] = v, q and q[1] or false, q and q[2] or false
        n = n + 3
      end
    end
  end
  E.picture = new
  if #old ~= n then return true end
  for i = 1, n do if old[i] ~= new[i] then return true end end
  return false
end

local MOVING = { tl = true, orbit = true, pan = true, zoom = true, move = true, emove = true, gizmo = true }

onPaintNow = function(ev)
  local gc = paintContext(ev)
  gc.antialias = false
  local scale = E.scale
  local items, tbh = buildToolbar(gc)
  E.toolbar = items
  local sbh = math.max(gc:measureText("Ag").height, flags.SIZE) + 6
  local view = { x = 0, y = tbh, w = gc.width, h = math.max(16, gc.height - tbh - sbh) }
  local tlh, rows = timeline.height(view.h)
  view.h = math.max(16, view.h - tlh)
  local cw = colors.width(gc.width)
  view.w = view.w - cw
  local uw = more.uvedit.width(view.w)
  view.w = view.w - uw
  local lw = more.objlist.width(view.w)
  view.w = view.w - lw
  E.view = view
  if E.texFrame ~= textureFrame() then E.texDirty = true end
  -- bigger pixels while something moves if full quality can't keep up
  if MOVING[E.drag] or E.fly or E.modal or E.camTween or E.playing then
    if not E.fast then
      E.fast = scale
      while E.fast < 6 and (E.cost or 0) * (view.w / E.fast) * (view.h / E.fast) > (more.linux and 0.015 or 0.025) do E.fast = E.fast + 1 end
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
    E.posed, E.posedW = nil, nil
    if timeline.posing() then E.posed, E.posedW = anim.posed(E.model, timeline.clip(), E.frame, E.tmp) end
    E.shown = E.posed or mesh.shown(E.model)
    local shown = E.shown
    local texels = E.tex.changed
    E.tex.changed = {}
    local moved = pictureChanged(shown, W, H)
    if moved then E.dirty3d = true end
    -- no list: the texture is new or has another size
    if not moved and E.last and texels and not (E.cutout and next(texels)) then
      E.last.scale = scale
      if next(texels) and E.lastImg then
        local img, x, y = render.recolor(E.last, shown, E.tex, texels)
        if img then E.lastImg:drawImage(img, Point(x, y)) end
      end
      E.dirty3d = false
    end
  end
  if E.dirty3d or not E.last then
    local t0 = os.clock()
    local res = render.render(E.shown or E.model, E.cam, W, H, E.tex, { light = E.light, cutout = E.cutout })
    res.scale = scale
    E.last = res
    E.lastImg = nil
    if res.w > 0 then
      E.lastImg = Image(res.w, res.h, ColorMode.RGB)
      E.lastImg.bytes = res.bytes
    end
    local c = E.cam
    local key = table.concat({ W, H, c.tx, c.ty, c.tz, c.yaw, c.pitch, c.dist, c.fov, tostring(c.ortho), not E.noRefs and more.refs.key(E.model.refs) or "" }, " ")
    if key ~= E.bgKey then
      E.bgKey, E.bgImg = key, render.background(c, W, H)
      if not E.noRefs then more.refs.draw(E.bgImg, E.model.refs, c, W, H) end
    end
    E.cost = (os.clock() - t0) / (W * H)
    E.dirty3d = false
  end
  gc.color = Color { r = render.BG[1], g = render.BG[2], b = render.BG[3], a = 255 }
  gc:fillRect(Rectangle(view.x, view.y, view.w, view.h))
  gc:drawImage(E.bgImg, Rectangle(0, 0, W, H), Rectangle(view.x, view.y, W * scale, H * scale))
  if E.lastImg then
    local l = E.last
    gc:drawImage(E.lastImg, Rectangle(0, 0, l.w, l.h), Rectangle(view.x + l.x * scale, view.y + l.y * scale, l.w * scale, l.h * scale))
  end
  drawOverlays(gc, E.last, view.x, view.y, scale)
  if uw > 0 then more.uvedit.draw(gc, view.x + view.w, view.y, uw, view.h) else E.uvRect, E.uvBtns = nil, nil end
  if lw > 0 then more.objlist.draw(gc, view.x + view.w + uw, view.y, lw, view.h) else E.listRect, E.listAreas = nil, nil end
  if cw > 0 then colors.draw(gc, view.x + view.w + uw + lw, view.y, cw, view.h) else E.colorRect, E.colorAreas = nil, nil end
  drawToolbar(gc, items, tbh)
  if E.anim then timeline.draw(gc, view.y + view.h, tlh, rows) else E.tlRect, E.tlButtons = nil, nil end
  drawStatus(gc, view.y + view.h + tlh, gc.height - (view.y + view.h + tlh))
  if E.hover and not E.menu and not E.panel and not E.drag and not E.modal then
    for _, list in ipairs({ E.toolRects or {}, items, E.tlButtons or {}, E.colorAreas or {}, E.listAreas or {}, E.uvBtns or {} }) do
      for _, r in ipairs(list) do
        if r.tip and inRect(E.hover[1], E.hover[2], r) then
          local key = RUN[r.id] and keyFor(r.id) or ""
          local text = tr(r.tip) .. (key ~= "" and "  (" .. key .. ")" or "")
          local m = gc:measureText(text)
          local x, y = r.x + r.w + 5, r.y + 3
          if list == E.tlButtons then x, y = r.x, r.y - m.height - 8 end
          if list == E.colorAreas or list == E.listAreas or list == E.uvBtns then x, y = math.min(r.x, gc.width - m.width - 12), r.y + r.h + 3 end
          if list == items then x, y = math.min(r.x, gc.width - m.width - 12), r.y + r.h + 3 end
          gc.color = Color { r = 24, g = 24, b = 30, a = 240 }
          gc:fillRect(Rectangle(x, y, m.width + 10, m.height + 6))
          gc.color = Color { r = 235, g = 235, b = 240, a = 255 }
          gc:fillText(text, x + 5, y + 3)
        end
      end
    end
  end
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
  if timeline.posing() then timeline.stop() end
  local verts, set, info = grabbed(opt and opt.rest)
  if not verts then return false end
  local mn, mx = gizmo.bounds(verts, set)
  local c = kind ~= "move" and turnPoint() or { (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2, (mn[3] + mx[3]) / 2 }
  local S = E.last.S
  local _, _, depth = render.toCam(S, c[1], c[2], c[3])
  local h = E.hover or { E.view.x + E.view.w / 2, E.view.y + E.view.h / 2 }
  local m = opt or {}
  m.kind, m.o, m.set, m.c, m.depth = kind, o, set, c, depth
  m.verts = verts
  m.grab, m.tmp0 = info, mesh.copy(E.tmp)
  m.orig = mesh.copy(verts)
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

local function snapTo(v, step)
  if step > 0 then return math.floor(v / step + 0.5) * step end
  return v
end

-- one number (inset, bevel, sliding a loop cut) driven by the mouse
startSlide = function(m)
  m.kind = "slide"
  m.num = ""
  local mn, mx = gizmo.bounds(m.orig, m.verts)
  m.c = { (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2, (mn[3] + mx[3]) / 2 }
  local _, _, depth = render.toCam(E.last.S, m.c[1], m.c[2], m.c[3])
  m.depth = depth
  local h = E.hover or { E.view.x + E.view.w / 2, E.view.y + E.view.h / 2 }
  m.x, m.y = h[1], h[2]
  m.verts = nil
  E.modal = m
  E.menu, E.drag, E.hotHandle, E.msg = nil, nil, nil, nil
  ops.slide(m.P, 0)
  repaint()
end

local function viewNow()
  return { S = E.last.S, scale = E.last.scale, ox = E.view.x, oy = E.view.y }
end

local function updateLoopCut(m)
  local h = E.hover
  m.pick, m.lines = nil, nil
  if not h then return end
  local fid = more.pickable(hitAt(h[1] - E.view.x, h[2] - E.view.y))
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
  ops.loopCuts(c, fi, best, m.count)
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
  E.modal = { kind = "loopcut", count = 1 }
  updateLoopCut(E.modal)
  repaint()
end

local function updateModal()
  local m = E.modal
  if m.kind == "loopcut" then return updateLoopCut(m) end
  if m.kind == "slide" then
    local h = E.hover or { m.x, m.y }
    local V = viewNow()
    local t = tonumber(m.num)
    if not t then
      if m.along then
        local x1, y1 = gizmo.proj(V, m.c[1], m.c[2], m.c[3])
        local x2, y2 = gizmo.proj(V, m.c[1] + m.along[1] * 0.1, m.c[2] + m.along[2] * 0.1, m.c[3] + m.along[3] * 0.1)
        local vx, vy = ((x2 or 0) - (x1 or 0)) * 10, ((y2 or 0) - (y1 or 0)) * 10
        t = ((h[1] - m.x) * vx + (h[2] - m.y) * vy) / math.max(25, vx * vx + vy * vy)
        if E.grid > 0 then t = snapTo(t, 0.05) end
      else
        local x, y = gizmo.proj(V, m.c[1], m.c[2], m.c[3])
        x, y = x or m.x, y or m.y
        local d = math.sqrt((h[1] - x) ^ 2 + (h[2] - y) ^ 2) - math.sqrt((m.x - x) ^ 2 + (m.y - y) ^ 2)
        t = snapTo(d * m.measure * render.worldPerPixel(V.S, m.depth) / V.scale, E.grid)
      end
    end
    t = math.max(m.P.min or 0, math.min(m.P.max, t))
    ops.slide(m.P, t)
    E.msg = string.format("%.3f%s", t, m.num ~= "" and " [" .. m.num .. "]" or "")
    m.changed = true
    return
  end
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
      local p = m.verts[vi]
      p[1], p[2], p[3] = move(q)
      if m.set and (E.mirror or o.mirror) and math.abs(q[1]) <= 1e-4 then p[1] = 0 end
    end
  end
  for vi, vj in pairs(m.pairs or {}) do
    local p, r = o.verts[vi], o.verts[vj]
    r[1], r[2], r[3] = -p[1], p[2], p[3]
  end
  if m.grab then poseFrom(m.kind, m.grab, m.verts) end
  m.changed = true
end

local function confirmModal()
  local m = E.modal
  if m.kind == "loopcut" then
    if m.pick then
      local o = E.model.objects[m.pick[1]]
      E.sel = m.pick[1]
      clearSel()
      local f = o.faces[m.pick[2]]
      local a, b = o.verts[f.v[m.pick[3]]], o.verts[f.v[m.pick[3] % 4 + 1]]
      local P, edges, n = ops.loopCuts(o, m.pick[2], m.pick[3], m.count)
      if E.smode ~= "face" then
        for _, e in ipairs(edges) do E.esel[ops.ekey(e[1], e[2])] = true end
        syncSel("edge")
      end
      startSlide { label = tr("3D: loop cut"), name = tr("Loop Cut"), o = o, P = P, orig = { a, b }, along = { b[1] - a[1], b[2] - a[2], b[3] - a[3] },
        force = true, cancel = function()
          ops.slide(P, 0)
          saveModel(tr("3D: loop cut"))
        end, done = function() E.msg = tr("%d faces cut", n) end }
    end
    repaint()
    return
  end
  E.modal = nil
  if m.changed or m.force then
    if m.done then m.done() end
    if m.grab then
      timeline.commit(m.label)
    else
      if m.kind == "scale" then for _, ob in ipairs(anim.withKids(E.model, selObjs())) do refitUV(ob) end end
      saveModel(m.label)
    end
  end
  repaint()
end

local function cancelModal()
  local m = E.modal
  E.modal = nil
  E.msg = nil
  if m.grab then E.tmp = m.tmp0 end
  if m.cancel then
    m.cancel()
  elseif m.orig then
    for vi, q in ipairs(m.orig) do
      local p = m.verts[vi]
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
  k = k:match("^Num(%d)$") or k
  if m.kind == "loopcut" then
    if k:match("^[1-9]$") then
      m.count = tonumber(k)
      updateLoopCut(m)
      repaint()
    end
    return
  end
  local axis = m.kind ~= "slide" and ({ X = 1, Y = 2, Z = 3 })[k]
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
  E.msg = nil
  if not startModal(kind) then
    E.tool = kind
    repaint()
  end
end

local function beginDrag(kind)
  if timeline.posing() then timeline.stop() end
  local verts, set, info = grabbed()
  if not verts then return end
  E.drag, E.grab = kind, info
  E.moveAll, E.moveVerts = verts, set
  E.moveOrig = mesh.copy(verts)
  E.moveAcc = { 0, 0, 0 }
  local mn, mx = gizmo.bounds(verts, set)
  local _, _, cz = render.toCam(E.last.S, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2, (mn[3] + mx[3]) / 2)
  E.moveDepth = cz
end

local function beginBox(ev)
  E.drag = "box"
  E.box = { ev.x, ev.y, ev.x, ev.y, add = ev.shiftKey, sub = ev.ctrlKey }
end

local function beginObjectSelect(lx, ly, ev)
  local fid = more.pickable(hitAt(lx, ly))
  local oi = fid and fid > 0 and (fid // render.FACE_MUL) or nil
  local o = oi and E.model.objects[oi]
  E.msg = nil
  clearSel()
  if not o then
    if not ev.shiftKey and not ev.ctrlKey then selectObjs({}) end
    return beginBox(ev)
  end
  local list = selObjs()
  local had = false
  for i, x in ipairs(list) do
    if x == o then
      had = true
      if ev.shiftKey then table.remove(list, i) end
      break
    end
  end
  if ev.shiftKey then
    if not had then list[#list + 1] = o end
    selectObjs(list, not had and o or nil)
    return
  end
  if had and #list > 1 then
    E.collapse = o
    selectObjs(list, o)
  else
    selectObjs({ o })
  end
  if E.tool == "select" then beginBox(ev) else beginDrag("move") end
end

-- nearest point or edge of the active object under the mouse
local function pickElem(o, x, y)
  local P = E.last.proj[E.sel]
  if not P then return nil end
  local sc, ox, oy = E.last.scale, E.view.x, E.view.y
  local best, bd = nil, 9
  if E.smode == "vert" then
    local see = seenVerts(E.sel)
    for v, p in pairs(P.scr) do
      if E.xray or see[v] then
        local d = math.sqrt((p[1] * sc + ox - x) ^ 2 + (p[2] * sc + oy - y) ^ 2)
        if d < bd then best, bd = v, d end
      end
    end
    return best
  end
  local see = seenVerts(E.sel)
  for fi, f in ipairs(o.faces) do
    if E.xray or P.front[fi] or o.doubleSided then
      for k = 1, #f.v do
        local a, b = f.v[k], f.v[k % #f.v + 1]
        local p, q = P.scr[a], P.scr[b]
        if p and q and (E.xray or see[a] or see[b]) then
          local d = gizmo.segDist(x, y, p[1] * sc + ox, p[2] * sc + oy, q[1] * sc + ox, q[2] * sc + oy)
          if d < bd then best, bd = ops.ekey(a, b), d end
        end
      end
    end
  end
  return best
end

local function beginElemSelect(lx, ly, ev)
  E.msg = nil
  local o = selectedObj()
  local hit = o and not o.hidden and pickElem(o, ev.x, ev.y)
  if not hit then
    local fid = more.pickable(hitAt(lx, ly))
    local oi = fid and fid > 0 and fid // render.FACE_MUL
    if oi and oi ~= E.sel then
      clearSel()
      selectObjs({ E.model.objects[oi] })
      hit = pickElem(selectedObj(), ev.x, ev.y)
    end
  end
  if not hit then
    if not ev.shiftKey and not ev.ctrlKey then clearSel() end
    return beginBox(ev)
  end
  local set = E.smode == "vert" and E.vsel or E.esel
  if ev.shiftKey then
    set[hit] = not set[hit] or nil
    syncSel()
    return
  end
  if not set[hit] then
    if E.smode == "vert" then E.vsel = { [hit] = true } else E.esel = { [hit] = true } end
    syncSel()
  end
  if E.tool == "select" then beginBox(ev) E.box.keep = true end
end

local function beginFaceSelect(lx, ly, ev)
  local fid = more.pickable(hitAt(lx, ly))
  E.msg = nil
  if not fid or fid == 0 then
    if not ev.shiftKey and not ev.ctrlKey then clearSel() end
    return beginBox(ev)
  end
  local oi, fi = fid // render.FACE_MUL, fid % render.FACE_MUL
  if oi ~= E.sel then
    clearSel()
    selectObjs({ E.model.objects[oi] })
  end
  if ev.shiftKey then
    E.fsel[fi] = not E.fsel[fi] or nil
  elseif not E.fsel[fi] then
    E.fsel = { [fi] = true }
  end
  syncSel()
  if not ev.shiftKey and E.tool == "select" then beginBox(ev) E.box.keep = true end
end

local function beginElemDrag()
  local o = selectedObj()
  local vs = o and selVerts(o)
  if not vs then return end
  beginDrag("emove")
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
end

local function finishBox(ev)
  local b = E.box
  E.box = nil
  local x0, y0, x1, y1 = math.min(b[1], b[3]), math.min(b[2], b[4]), math.max(b[1], b[3]), math.max(b[2], b[4])
  if x1 - x0 < 4 and y1 - y0 < 4 then return end
  local res = E.last
  local sc, ox, oy = res.scale, E.view.x, E.view.y
  local function inside(p) return p and p[1] * sc + ox >= x0 and p[1] * sc + ox <= x1 and p[2] * sc + oy >= y0 and p[2] * sc + oy <= y1 end
  if E.mode ~= "edit" then
    local hit, list = {}, {}
    for y = math.max(0, (y0 - oy) // sc), math.min(res.H - 1, (y1 - oy) // sc) do
      for x = math.max(0, (x0 - ox) // sc), math.min(res.W - 1, (x1 - ox) // sc) do
        local f = render.at(res, x, y)
        if f > 0 then hit[f // render.FACE_MUL] = true end
      end
    end
    local now = {}
    if b.add or b.sub then for _, o in ipairs(selObjs()) do now[o] = true end end
    for oi, o in ipairs(E.model.objects) do
      if hit[oi] and not o.locked then now[o] = not b.sub or nil end
      if now[o] then list[#list + 1] = o end
    end
    return selectObjs(list)
  end
  local o = selectedObj()
  local P = o and res.proj[E.sel]
  if not P then return end
  if not b.add and not b.sub then clearSel() end
  local value = not b.sub or nil
  local see = seenVerts(E.sel)
  if E.smode == "vert" then
    for v, p in pairs(P.scr) do if (E.xray or see[v]) and inside(p) then E.vsel[v] = value end end
  else
    for fi, f in ipairs(o.faces) do
      if E.xray or P.front[fi] or o.doubleSided then
        local n, cx, cy, ok = #f.v, 0, 0, true
        for k = 1, n do
          local p, q = P.scr[f.v[k]], P.scr[f.v[k % n + 1]]
          if not p then ok = false break end
          cx, cy = cx + p[1] / n, cy + p[2] / n
          if E.smode == "edge" and inside(p) and inside(q) then E.esel[ops.ekey(f.v[k], f.v[k % n + 1])] = value end
        end
        if E.smode == "face" and ok and inside({ cx, cy }) then
          if E.xray or render.at(res, math.floor(cx), math.floor(cy)) == E.sel * render.FACE_MUL + fi then E.fsel[fi] = value end
        end
      end
    end
  end
  syncSel()
end

-- Alt+click: the whole loop
local function loopSelect(x, y, add)
  local o = selectedObj()
  if E.mode ~= "edit" or not o then return end
  local keep = E.smode
  E.smode = "edge"
  local key = pickElem(o, x, y)
  E.smode = keep
  if not key then return end
  if not add then clearSel() end
  if keep == "face" then
    local fid = hitAt(x - E.view.x, y - E.view.y)
    local ent = ops.edgeFaces(o)[key]
    local e = ent[1]
    for _, c in ipairs(ent) do if fid and fid % render.FACE_MUL == c[1] then e = c end end
    for fi in pairs(ops.faceLoop(o, e[1], e[2])) do E.fsel[fi] = true end
    syncSel("face")
  else
    for k in pairs(ops.edgeLoop(o, key)) do E.esel[k] = true end
    syncSel("edge")
  end
end

local function placeCursor(lx, ly)
  local res = E.last
  local ox, oy, oz, dx, dy, dz = render.ray(res.S, lx / res.scale, ly / res.scale)
  local hit = pick.raycast(E.shown or E.model, ox, oy, oz, dx, dy, dz)
  local p = hit and { hit.x, hit.y, hit.z }
  if not p and math.abs(dy) > 1e-6 and -oy / dy > 0 then
    local t = -oy / dy
    p = { ox + dx * t, 0, oz + dz * t }
  end
  if not p then return end
  for k = 1, 3 do
    if E.grid > 0 then p[k] = math.floor(p[k] / E.grid + 0.5) * E.grid end
    if p[k] == 0 then p[k] = 0.0 end
  end
  E.cursor = p
  E.msg = string.format("X %.3f  Y %.3f  Z %.3f", p[1], p[2], p[3])
end

-- ---- flying: the mouse looks, WASD moves, Q and E go down and up ----

more.keys = { W = { 0, 0, 1 }, S = { 0, 0, -1 }, A = { -1, 0, 0 }, D = { 1, 0, 0 }, E = { 0, 1, 0 }, Q = { 0, -1, 0 },
  Up = { 0, 0, 1 }, Down = { 0, 0, -1 }, Left = { -1, 0, 0 }, Right = { 1, 0, 0 } }

-- the camera turns around its target, for looking around the eye has to stay where it is
function more.flyLook(dyaw, dpitch)
  local cam = E.cam
  local a = render.setup(cam, 10, 10)
  cam.yaw = cam.yaw - dyaw
  cam.pitch = math.max(math.rad(-89), math.min(math.rad(89), cam.pitch + dpitch))
  local b = render.setup(cam, 10, 10)
  cam.tx, cam.ty, cam.tz = cam.tx + a.ex - b.ex, cam.ty + a.ey - b.ey, cam.tz + a.ez - b.ez
  repaint()
end

function more.stopFly()
  if not E.fly then return end
  E.fly.timer:stop()
  E.fly, E.msg = nil, nil
  repaint()
end

function more.startFly()
  if E.fly then return more.stopFly() end
  E.menu, E.drag, E.modal = nil, nil, nil
  E.cam.ortho = false
  local f = { keys = {}, speed = 2, x = E.hover and E.hover[1], y = E.hover and E.hover[2] }
  E.fly = f
  E.msg = tr("Fly: WASD moves, Q / E down and up, wheel speed, click or Esc stops")
  f.timer = Timer { interval = 1 / 60, ontick = function()
    if not E or E.fly ~= f then f.timer:stop() return end
    local m, now = { 0, 0, 0 }, os.clock()
    for k, t in pairs(f.keys) do
      -- without a key up event a key counts until its repeats stop
      if not f.ups and now - t > 0.6 then f.keys[k] = nil else for i = 1, 3 do m[i] = m[i] + more.keys[k][i] end end
    end
    if m[1] == 0 and m[2] == 0 and m[3] == 0 then return end
    local S, cam, step = render.setup(E.cam, 10, 10), E.cam, f.speed / 60
    cam.tx = cam.tx + (S.rx * m[1] + S.fx * m[3]) * step
    cam.ty = cam.ty + (m[2] + S.fy * m[3]) * step
    cam.tz = cam.tz + (S.rz * m[1] + S.fz * m[3]) * step
    repaint()
  end }
  f.timer:start()
  repaint()
end

function more.onKeyUp(ev)
  if not E or not E.fly then return end
  E.fly.ups = true
  local k = keyName(ev)
  if k then E.fly.keys[k] = nil end
end

function more.onMagnify(ev)
  if not E or not E.view then return end
  E.cam.dist = math.max(0.1, math.min(60, E.cam.dist / math.max(0.2, 1 + (ev.magnification or 0))))
  repaint()
end

local function onMouseDown(ev)
  if not spriteAlive(E.sprite) or not E.view then return end
  E.mx, E.my = ev.x, ev.y
  E.hover = { ev.x, ev.y }
  E.moved = false
  E.drag, E.grab = nil, nil
  E.downButton, E.downX, E.downY = ev.button, ev.x, ev.y
  if E.panel then return panelClick(ev.x, ev.y) end
  if E.fly then return more.stopFly() end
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
  if timeline.overTimeline() then
    timeline.down(ev)
    repaint()
    return
  end
  if colors.over(ev.x, ev.y) then return colors.down(ev) end
  if more.objlist.over(ev.x, ev.y) then
    more.objlist.down(ev)
    repaint()
    return
  end
  if more.uvedit.over(ev.x, ev.y) then
    more.uvedit.down(ev)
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
    if inRect(ev.x, ev.y, r) then
      if r.op then
        later(function()
          r.op()
          if E.modal and E.modal.x then E.modal.arm = true end
        end)
      else
        setTool(r.id)
      end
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
      local _
      E.gverts, _, E.grab = grabbed()
      E.gdrag = gizmo.begin(E.gizmo, h, E.gverts, E.gizmoSet, E.gzView, ev.x, ev.y)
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
  elseif tm == "cursor" then
    placeCursor(lx, ly)
  elseif E.mode == "edit" then
    if E.smode == "face" then beginFaceSelect(lx, ly, ev) else beginElemSelect(lx, ly, ev) end
    if E.tool == "move" and not E.drag and not ev.shiftKey then beginElemDrag() end
  else
    beginObjectSelect(lx, ly, ev)
    if E.tool ~= "move" and E.drag == "move" then E.drag = nil end
  end
  repaint()
end

local function onMouseMove(ev)
  if not spriteAlive(E.sprite) or not E.view then return end
  E.hover = { ev.x, ev.y }
  if E.modal then
    local m = E.modal
    -- started from a button: measure from where the mouse enters the view
    if m.arm then
      if inView(ev.x, ev.y) and ev.x > E.view.x + SHELF + 4 then
        m.arm = nil
        m.x, m.y = ev.x, ev.y
      end
      return
    end
    updateModal()
    repaint()
    return
  end
  if E.drag == "box" then
    E.box[3], E.box[4] = ev.x, ev.y
    E.moved = true
    more.redraw()
    return
  end
  if E.fly then
    local f = E.fly
    if f.x then more.flyLook((ev.x - f.x) * 0.006, (ev.y - f.y) * 0.006) end
    f.x, f.y = ev.x, ev.y
    return
  end
  if E.drag == "uv" then
    more.uvedit.move(ev)
    repaint()
    return
  end
  if E.drag == "tl" then return timeline.move(ev) end
  if E.drag == "color" then return colors.move(ev) end
  if E.drag == "gizmo" then
    if E.gverts and E.gdrag then
      E.msg = gizmo.update(E.gdrag, E.gverts, ev.x, ev.y, E.grid)
      local half = selectedObj()
      if E.gizmoSet and half and half.mirror then
        for vi in pairs(E.gizmoSet) do if math.abs(E.gdrag.orig[vi][1]) <= 1e-4 then E.gverts[vi][1] = 0 end end
      end
      if E.grab then poseFrom(E.gdrag.kind, E.grab, E.gverts) end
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
      local fid = more.pickable(hitAt(ev.x - E.view.x, ev.y - E.view.y))
      if fid and fid > 0 then E.hoverObj = fid // render.FACE_MUL end
    end
    -- only redraw when the highlighted thing changes
    local sig = { tostring(E.hotHandle), tostring(E.hoverObj) }
    for _, list in ipairs({ E.toolbar or {}, E.toolRects or {}, E.flagRects or {}, E.tlButtons or {}, E.colorAreas or {}, E.listAreas or {}, E.uvBtns or {}, E.panel and E.panel.rects or {} }) do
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
      more.redraw()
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
    for i, p in ipairs(E.moveAll) do
      local q = E.moveOrig[i]
      if not only or only[i] then
        local mx = ((E.mirror or o.mirror) and only and math.abs(q[1]) <= 1e-4) and 0 or sx
        p[1], p[2], p[3] = q[1] + mx, q[2] + sy, q[3] + sz
      elseif mm and mm[i] then
        p[1], p[2], p[3] = q[1] - sx, q[2] + sy, q[3] + sz
      end
    end
    if E.grab then poseFrom("move", E.grab, E.moveAll) end
  end
  repaint()
end

local function onMouseUp(ev)
  if E.modal then return end
  if E.drag == "uv" then
    E.drag = nil
    more.uvedit.up()
    repaint()
    return
  end
  if E.drag == "tl" then
    E.drag = nil
    timeline.up()
    repaint()
    return
  end
  local still = math.abs(ev.x - (E.downX or ev.x)) + math.abs(ev.y - (E.downY or ev.y)) < 3
  if E.drag == "box" then
    E.drag = nil
    if E.collapse and still then selectObjs({ E.collapse }) end
    E.collapse = nil
    finishBox(ev)
    repaint()
    return
  end
  if E.drag == "move" and E.collapse and still then selectObjs({ E.collapse }) end
  E.collapse = nil
  if E.drag == "orbit" and E.downButton == MouseButton.LEFT and still then
    E.drag = nil
    loopSelect(ev.x, ev.y, ev.shiftKey)
    repaint()
    return
  end
  if E.drag == "pan" and E.downButton == MouseButton.RIGHT and still then
    E.drag = nil
    placeCursor(ev.x - E.view.x, ev.y - E.view.y)
    repaint()
    return
  end
  if E.drag == "orbit" and E.downButton == MouseButton.RIGHT and math.abs(ev.x - E.downX) + math.abs(ev.y - E.downY) < 3 then
    E.drag = nil
    openMenuAtMouse(selectedObj() and menuModel() or menuAdd())
    return
  end
  if E.grab and E.moved and (E.drag == "gizmo" or E.drag == "move") then
    local kind = E.drag == "move" and "move" or E.gdrag.kind
    timeline.commit(tr("3D: pose"))
    if kind == "scale" then E.msg = nil end
    E.drag = E.drag == "gizmo" and "gizmo" or nil
  elseif E.drag == "gizmo" and E.moved and E.gdrag then
    local kind = E.gdrag.kind
    local o = selectedObj()
    local note = ""
    if kind == "scale" and o and #anim.withKids(E.model, selObjs()) == 1 and refitUV(o) then note = tr(" (unwrapped for the new size)") end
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
  if E.modal and E.modal.kind == "loopcut" then
    E.modal.count = math.max(1, math.min(9, E.modal.count + (d < 0 and 1 or -1)))
    updateLoopCut(E.modal)
    repaint()
    return
  end
  if timeline.overTimeline() then return timeline.wheel(ev) end
  if colors.over(ev.x, ev.y) then return colors.wheel(ev) end
  if more.objlist.over(ev.x, ev.y) then
    more.objlist.wheel(ev)
    return repaint()
  end
  if more.uvedit.over(ev.x, ev.y) then
    more.uvedit.wheel(ev)
    return repaint()
  end
  if E.fly then
    E.fly.speed = math.max(0.2, math.min(20, E.fly.speed * (d < 0 and 1.2 or 1 / 1.2)))
    E.msg = tr("Speed %.1f", E.fly.speed)
    return repaint()
  end
  if prefs.touchpad and not ev.ctrlKey then
    local cam, dx = E.cam, ev.deltaX or 0
    if ev.shiftKey and E.last then
      -- windows turns Shift + scroll sideways by itself
      local S, k = E.last.S, render.worldPerPixel(E.last.S, cam.dist) / E.last.scale * 20
      cam.tx = cam.tx + S.rx * dx * k - S.ux * d * k
      cam.ty = cam.ty - S.uy * d * k
      cam.tz = cam.tz + S.rz * dx * k - S.uz * d * k
    else
      cam.yaw = cam.yaw + dx * 0.12
      cam.pitch = math.max(math.rad(-89), math.min(math.rad(89), cam.pitch + d * 0.12))
    end
    return repaint()
  end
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
RUN.nextfile = function() goFile(1) end
RUN.prevfile = function() goFile(-1) end
RUN.extrude = doExtrude
RUN.loopcut = startLoopCut
RUN.delete = function()
  if timeline.overTimeline() then return timeline.deleteKeys() end
  if E.mode == "edit" then doDeleteFaces() else doDeleteObject() end
end
function more.overUV() return E.hover and more.uvedit.over(E.hover[1], E.hover[2]) end
RUN.all = function() if not (more.overUV() and more.uvedit.all(true)) then selectAll() end end
RUN.none = function() if not (more.overUV() and more.uvedit.all(false)) then selectNone() end end
RUN.invert = selectInvert
RUN.linked = selectLinked
RUN.select = function() setTool("select") end
RUN.vert = function() if more.overUV() then more.uvedit.setMode("vert") else setSelectMode("vert") end end
RUN.edge = function() if more.overUV() then more.uvedit.setMode("edge") else setSelectMode("edge") end end
RUN.face = function() if more.overUV() then more.uvedit.setMode("face") else setSelectMode("face") end end
RUN.inset = function() if timeline.posing() then timeline.insertKey() else doInset() end end
RUN.bevel = doBevel
RUN.merge = doMergeVerts
RUN.fill = doFill
RUN.separate = doSeparate
RUN.hide = doHide
RUN.unhide = doUnhide
RUN.xray = function() E.xray = not E.xray end
RUN.duplicate = doDuplicate
RUN.copy = function() if timeline.posing() then timeline.copy() else doCopy() end end
RUN.paste = function() if timeline.posing() then timeline.paste(false) else doPaste() end end
RUN.timeline = function() timeline.toggle() end
RUN.play = function() timeline.play() end
RUN.key = function() timeline.insertKey() end
RUN.prevframe = function() timeline.step(-1) end
RUN.nextframe = function() timeline.step(1) end
RUN.prevkey = function() timeline.jump(-1) end
RUN.nextkey = function() timeline.jump(1) end
RUN.pasteflip = function() timeline.paste(true) end
RUN.resetpose = function() timeline.resetPose() end
RUN.parent = function() timeline.parent() end
RUN.unparent = function() timeline.unparent() end
RUN.join = doMerge
RUN.rename = doRename
RUN.add = function() openMenuAtMouse(menuAdd()) end
RUN.unwrap = reunwrap
RUN.mirror = function() E.mirror = not E.mirror end
RUN.frame = frameCamera
RUN.ortho = function() E.cam.ortho = not E.cam.ortho end
RUN.full = toggleFull
RUN.fly = more.startFly

-- the arrows belong to the timeline while it is open, without it they slide the view
function more.slide(dx, dy)
  if not E.last then return end
  local S, cam = E.last.S, E.cam
  local k = cam.dist * 0.06
  cam.tx = cam.tx + (S.rx * dx + S.ux * dy) * k
  cam.ty = cam.ty + S.uy * dy * k
  cam.tz = cam.tz + (S.rz * dx + S.uz * dy) * k
end
for id, d in pairs({ prevframe = { -1, 0 }, nextframe = { 1, 0 }, nextkey = { 0, 1 }, prevkey = { 0, -1 } }) do
  local run = RUN[id]
  RUN[id] = function() if E.anim then run() else more.slide(d[1], d[2]) end end
end
RUN.uvedit = function()
  E.uv = not E.uv
  if E.uv then
    if E.anim then timeline.toggle() end
    if E.mode ~= "edit" and selectedObj() then toggleMode() end
    setSelectMode("face")
  end
end
RUN.group = function() more.group() end
RUN.ungroup = function() more.ungroup() end
RUN.lock = function() more.flag(selObjs(), "locked", true) end
RUN.objlist = function()
  E.list = not E.list
  prefs.list = E.list
end
RUN.mirrormod = more.mirrorModifier
RUN.ik = function()
  E.ik = not E.ik
  E.msg = E.ik and tr("IK on: move a hand or foot, the parts above it bend") or tr("IK off")
end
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
  if E.fly then
    stop()
    local k = keyName(ev)
    if more.keys[k] then E.fly.keys[k] = os.clock() elseif k == "Esc" or chordOf(ev) == keyFor("fly") then more.stopFly() end
    return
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
  timeline.stop()
  if E.fly then E.fly.timer:stop() end
  if E.colorListener then
    pcall(function() app.events:off(E.colorListener) end)
    pcall(function() app.events:off(E.colorListener2) end)
  end
  if E.siteListener then pcall(function() app.events:off(E.siteListener) end) end
  if E.sprite and E.sprListener then pcall(function() E.sprite.events:off(E.sprListener) end) end
  E = nil
end

local function bindSprite(spr)
  if E.sprite and E.sprListener then pcall(function() E.sprite.events:off(E.sprListener) end) end
  timeline.stop()
  E.sprite = spr
  E.sel = nil
  E.frame, E.clip, E.ksel = 1, 1, {}
  clearSel()
  loadModel(spr)
  -- every file opens the way it was last saved, with the timeline if it is animated
  E.camTween = nil
  if E.model.view then
    for k, v in pairs(E.model.view) do E.cam[k] = v end
    E.camOwner = true
  elseif E.camOwner then
    E.cam, E.camOwner = render.newCamera(), nil
    frameCamera()
  end
  for _, c in ipairs(E.model.anims or {}) do
    if next(c.tracks) and not E.anim then timeline.toggle() end
  end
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

more.bindSprite = bindSprite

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
    mode = "object", tool = "move", scale = prefs.scale or (more.linux and 2 or 1), light = true, grid = 1 / 16, fsel = {}, vsel = {}, esel = {}, osel = {}, smode = "face", frame = 1, clip = 1, tmp = {}, ksel = {}, autokey = true, cursor = { 0, 0, 0 }, pivot = "center", lastPaint = {}, mirror = false, colors = prefs.colors ~= false, list = prefs.list == true,
    cam = render.newCamera(),
  }
  bindSprite(spr)

  local dlg = Dialog {
    title = "Aseprite3D",
    onclose = function() closeEditor() end,
  }
  E.dlg = dlg
  dlg:canvas { id = "view", width = 600, height = 380, hexpand = true, vexpand = true,
    onpaint = onPaint, onmousedown = onMouseDown, onmousemove = more.moving(onMouseMove),
    onmouseup = onMouseUp, onwheel = more.moving(onWheel), onkeydown = onKeyDown, onkeyup = more.onKeyUp, ontouchmagnify = more.onMagnify }

  E.siteListener = app.events:on("sitechange", function()
    if not E or E.busy then return end
    local s = activeSprite()
    if s and (s ~= E.sprite or not spriteAlive(E.sprite)) then
      bindSprite(s)
      setStatus(tr("Switched to %s", s.filename ~= "" and app.fs.fileName(s.filename) or tr("(new)")))
    end
    E.texDirty = true
    repaint()
  end)

  local function recolor() if E and E.dlg then E.dlg:repaint() end end
  E.colorListener = app.events:on("fgcolorchange", recolor)
  E.colorListener2 = app.events:on("bgcolorchange", recolor)

  dlg:show { wait = false }
  toggleFull()
  if #E.model.objects > 0 then frameCamera() end
  repaint()
end

function init(plugin)
  loadModules(plugin)
  timeline.init({
    state = function() return E end, save = saveModel, repaint = repaint, later = later, keyFor = keyFor,
    selObjs = selObjs, active = selectedObj, selectedCenter = selectedCenter, toggleMode = toggleMode, export = exportAnim, ik = function() RUN.ik() end,
    selectObjs = function(list, active) clearSel() selectObjs(list, active) end,
    openMenu = function(items, x, y) E.menu = { owner = "timeline", items = items, x = x, y = y } end,
    color = themeColor, rect = themeRect, triangle = triangle, proj = gizmo.proj, outline = outline,
    showFrame = showFrame, paintKey = paintKey,
  }, anim, tr)
  colors.init({
    state = function() return E end, color = themeColor, rect = themeRect, triangle = triangle,
    paintTool = function() setTool("paint") end,
  }, tr)
  more.uvedit.init({
    state = function() return E end, active = selectedObj, save = saveModel, color = themeColor, rect = themeRect, icons = function() return icons end,
    cel = function()
      local l = app.layer
      return l and l.isImage and l.isEditable and l.sprite == E.sprite and l:cel(textureFrame()) or nil
    end,
    pick = function(o, faces, add)
      if not o then return clearSel() end
      local old = add and E.fsel or {}
      if E.mode ~= "edit" then E.mode = "edit" end
      for i, x in ipairs(E.model.objects) do if x == o then E.sel = i end end
      E.osel, E.smode = {}, "face"
      clearSel()
      for fi in pairs(old) do E.fsel[fi] = true end
      for fi in pairs(faces) do E.fsel[fi] = true end
      syncSel("face")
    end,
  }, more.uvops, tr)
  more.objlist.init({
    state = function() return E end, color = themeColor, triangle = triangle, selObjs = selObjs,
    members = more.members, group = more.group, flag = more.flag, menu = more.groupMenu,
    select = function(list, active)
      clearSel()
      if E.mode == "edit" and #list ~= 1 then E.mode = "object" end
      selectObjs(list, active)
    end,
  }, tr)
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

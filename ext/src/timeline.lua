local T = {}
local C, A, tr -- C = what the editor lends us, see T.init

local HEAD, RULER, ROW, NAMES = 20, 13, 14, 104
local POSES, KEYS = nil, nil

function T.init(ctx, anim, t) C, A, tr = ctx, anim, t end

local function E() return C.state() end

function T.posing() local e = E() return e.anim and e.mode == "object" end

function T.clip()
  local e = E()
  local m = e.model
  if not m.anims or #m.anims == 0 then A.newClip(m, tr("Anim")) end
  e.clip = math.max(1, math.min(#m.anims, e.clip or 1))
  return m.anims[e.clip]
end

function T.stop()
  local e = E()
  if e and e.playing then
    e.playing:stop()
    e.playing = nil
    e.frame = math.floor(e.frame)
    C.showFrame()
  end
end

function T.toggle()
  local e = E()
  T.stop()
  e.anim = not e.anim
  e.tmp, e.ksel, e.msg = {}, {}, nil
  if e.anim then
    A.ensure(e.model)
    T.clip()
    if e.mode == "edit" then C.toggleMode() end
  end
end

local function scrollTo(f)
  local e, g = E(), E().tlGrid
  if not g then return end
  local s = e.tlScroll or 0
  if f <= s then s = f - 1 elseif f > s + g.cols then s = f - g.cols end
  e.tlScroll = math.max(0, math.floor(s))
end

function T.setFrame(f)
  local e = E()
  if not e.anim then return end
  T.stop()
  f = math.max(1, math.min(T.clip().len, math.floor(f + 0.5)))
  if f ~= e.frame then e.tmp = {} end
  e.frame = f
  scrollTo(f)
  C.showFrame()
  C.repaint()
end

function T.step(d)
  local e = E()
  if not e.anim then return end
  local len = T.clip().len
  T.setFrame((math.floor(e.frame) - 1 + d) % len + 1)
end

function T.jump(d)
  local e = E()
  if not e.anim then return end
  local list = A.keyFrames(T.clip())
  local now, to = math.floor(e.frame), nil
  for i = d > 0 and 1 or #list, d > 0 and #list or 1, d do
    if (list[i] - now) * d > 0 then to = list[i] break end
  end
  if to then T.setFrame(to) end
end

function T.play()
  local e = E()
  if not e.anim then return end
  if e.playing then T.stop() return C.repaint() end
  e.tmp, e.msg = {}, nil
  if not T.clip().loop and e.frame >= T.clip().len then e.frame = 1 end
  -- os.clock only follows real time on windows, elsewhere it counts the work: that is the time a slow frame took
  local real = app.fs.pathSeparator == "\\"
  local last = os.clock()
  local timer
  timer = Timer { interval = 1 / 30, ontick = function()
    if E() ~= e or e.playing ~= timer then timer:stop() return end
    local clip, now = T.clip(), os.clock()
    e.frame = e.frame + math.min(0.5, real and now - last or math.max(1 / 30, now - last)) * clip.fps
    last = now
    if clip.loop then
      e.frame = (e.frame - 1) % clip.len + 1
    elseif e.frame >= clip.len then
      e.frame = clip.len
      T.stop()
    end
    C.repaint()
  end }
  e.playing = timer
  timer:start()
end

-- ---- poses and keys ----

local function targets()
  local e, l = E(), C.selObjs()
  if #l > 0 then return l end
  local all = {}
  for _, o in ipairs(e.model.objects) do if not o.hidden and not o.locked then all[#all + 1] = o end end
  return all
end

local function ready()
  local e = E()
  if T.posing() then T.stop() return true end
  e.msg = tr("Open the timeline first (%s)", C.keyFor("timeline"))
  C.repaint()
  return false
end

-- a pose made with the transform tools: key it, or keep it until the frame changes
function T.commit(label)
  local e = E()
  if not e.autokey then
    e.msg = tr("Not saved yet, press %s to key this pose", C.keyFor("key"))
    return
  end
  for id, k in pairs(e.tmp) do A.setKey(T.clip(), id, math.floor(e.frame), k) end
  e.tmp = {}
  C.save(label)
end

function T.insertKey()
  if not ready() then return end
  local e, clip = E(), T.clip()
  local f = math.floor(e.frame)
  if e.tool == "paint" then
    C.paintKey()
    return C.repaint()
  end
  local list = targets()
  for _, o in ipairs(list) do
    A.setKey(clip, o.id, f, A.poseOf(clip, o.id, f, e.tmp))
    e.tmp[o.id] = nil
  end
  C.save(tr("3D: insert key"))
  e.msg = tr("%d keys at frame %d", #list, f)
  C.repaint()
end

local function selectedKeys()
  local out = {}
  for s in pairs(E().ksel) do
    local id, f = s:match("^(%w+):(%d+)$")
    out[#out + 1] = { tonumber(id) or id, tonumber(f) }
  end
  return out
end
local function keySel(list)
  local e = E()
  e.ksel = {}
  for _, k in ipairs(list) do e.ksel[k[1] .. ":" .. k[2]] = true end
end

function T.hasKeys() return E().anim and next(E().ksel) ~= nil end

function T.deleteKeys()
  local e = E()
  T.stop()
  local list = selectedKeys()
  if #list == 0 then
    for _, o in ipairs(targets()) do list[#list + 1] = { o.id, math.floor(e.frame) } end
  end
  local n = 0
  for _, k in ipairs(list) do if A.delKey(T.clip(), k[1], k[2]) then n = n + 1 end end
  e.ksel = {}
  if n > 0 then C.save(tr("3D: delete keys")) end
  e.msg = n > 0 and tr("%d keys deleted", n) or tr("No key here")
  C.repaint()
end

local function setEase(kind)
  local e = E()
  local list = selectedKeys()
  if #list == 0 then for _, o in ipairs(targets()) do list[#list + 1] = { o.id, math.floor(e.frame) } end end
  local n = 0
  for _, s in ipairs(list) do
    local k = A.keyAt(T.clip(), s[1], s[2])
    if k then k.e, n = kind, n + 1 end
  end
  if n > 0 then C.save(tr("3D: key type")) else e.msg = tr("No key here") end
  C.repaint()
end

function T.copy()
  local e = E()
  if not e.anim then return end
  if T.overTimeline() and T.hasKeys() then
    local list, first = selectedKeys(), math.huge
    for _, k in ipairs(list) do first = math.min(first, k[2]) end
    KEYS, POSES = {}, nil
    for _, k in ipairs(list) do
      local key = A.keyAt(T.clip(), k[1], k[2])
      if key then KEYS[#KEYS + 1] = { id = k[1], df = k[2] - first, pose = A.copyPose(key), e = key.e } end
    end
    e.msg = tr("%d keys copied", #KEYS)
  else
    local clip, f = T.clip(), math.floor(e.frame)
    POSES, KEYS = {}, nil
    for _, o in ipairs(targets()) do POSES[#POSES + 1] = { name = o.name, pose = A.poseOf(clip, o.id, f, e.tmp) } end
    e.msg = tr("Pose of %d parts copied", #POSES)
  end
  C.repaint()
end

function T.paste(flipped)
  if not ready() then return end
  local e, clip = E(), T.clip()
  local f, n = math.floor(e.frame), 0
  if KEYS and not flipped then
    local ids, now = A.byId(e.model), {}
    for _, k in ipairs(KEYS) do
      if (ids[k.id] or k.id == "paint") and f + k.df <= clip.len then
        A.setKey(clip, k.id, f + k.df, k.pose, k.e)
        now[#now + 1] = { k.id, f + k.df }
        n = n + 1
      end
    end
    keySel(now)
  elseif POSES then
    local sel = C.selObjs()
    for _, c in ipairs(POSES) do
      local to
      for _, o in ipairs(e.model.objects) do if o.name == c.name then to = o end end
      if flipped and to then to = A.counterpart(e.model, to)
      elseif #POSES == 1 and #sel == 1 then to = sel[1] end
      if to then
        A.setKey(clip, to.id, f, flipped and A.flipPose(c.pose) or c.pose)
        e.tmp[to.id] = nil
        n = n + 1
      end
    end
  end
  if n > 0 then
    C.save(tr("3D: paste pose"))
    e.msg = tr("%d keys at frame %d", n, f)
  else
    e.msg = tr("Nothing to paste, copy a pose first")
  end
  C.repaint()
end

function T.resetPose()
  if not ready() then return end
  local e = E()
  for _, o in ipairs(targets()) do e.tmp[o.id] = A.rest() end
  T.commit(tr("3D: reset pose"))
  C.repaint()
end

-- ---- parts ----

function T.parent()
  local e = E()
  local list, top = C.selObjs(), C.active()
  if #list < 2 then
    e.msg = tr("Select the parts, then Shift click the parent last")
    return C.repaint()
  end
  A.ensure(e.model)
  if top.parent then
    for _, o in ipairs(list) do
      if o ~= top and A.isUnder(e.model, top, o.id) then
        e.msg = tr("%s is already under %s", top.name, o.name)
        return C.repaint()
      end
    end
  end
  for _, o in ipairs(list) do if o ~= top then o.parent = top.id end end
  C.save(tr("3D: parent"))
  e.msg = tr("%d parts now follow %s", #list - 1, top.name)
  C.repaint()
end

function T.unparent()
  for _, o in ipairs(C.selObjs()) do o.parent = nil end
  C.save(tr("3D: clear parent"))
  C.repaint()
end

function T.origin(where)
  local e = E()
  local list = C.selObjs()
  if #list == 0 then
    e.msg = tr("Click an object first")
    return C.repaint()
  end
  A.ensure(e.model)
  local W = T.posing() and A.matrices(e.model, T.clip(), e.frame, e.tmp)
  for _, o in ipairs(list) do
    if where == "cursor" then
      o.pivot = W and A.toRest(W[o.id], e.cursor) or { e.cursor[1], e.cursor[2], e.cursor[3] }
    elseif where == "selected" then
      o.pivot = C.selectedCenter()
    else
      o.pivot = nil
      o.pivot = A.origin(o)
    end
  end
  C.save(tr("3D: origin"))
  e.msg = tr("This part now turns around the orange dot")
  C.repaint()
end

-- ---- clips ----

local function settings(clip, title)
  local d = Dialog { title = title }
  d:entry { id = "name", label = tr("Name:"), text = clip.name, focus = true }
  d:number { id = "len", label = tr("Frames:"), text = tostring(clip.len), decimals = 0 }
  d:number { id = "fps", label = tr("FPS:"), text = tostring(clip.fps), decimals = 0 }
  d:check { id = "loop", text = tr("Loop"), selected = clip.loop }
  d:button { id = "ok", text = tr("OK"), focus = true }
  d:button { id = "cancel", text = tr("Cancel") }
  d:show()
  if not d.data.ok then return false end
  T.applySettings(clip, d.data)
  return true
end

function T.applySettings(clip, v)
  local name = (v.name or ""):gsub("^%s+", ""):gsub("%s+$", "")
  for _, c in ipairs(E().model.anims) do if c ~= clip and c.name == name then name = "" end end
  if name ~= "" then clip.name = name end
  clip.len = math.max(1, math.min(999, math.floor(v.len or clip.len)))
  clip.fps = math.max(1, math.min(60, math.floor(v.fps or clip.fps)))
  clip.loop = v.loop and true or false
  for id, keys in pairs(clip.tracks) do
    for i = #keys, 1, -1 do if keys[i].f > clip.len then table.remove(keys, i) end end
    if #keys == 0 then clip.tracks[id] = nil end
  end
  local e = E()
  e.ksel, e.tmp = {}, {}
  e.frame = math.min(e.frame, clip.len)
end

function T.newClip(copy)
  local e = E()
  T.stop()
  local old = T.clip()
  local c, i = A.newClip(e.model, copy and old.name or tr("Anim"))
  if copy then
    c.len, c.fps, c.loop = old.len, old.fps, old.loop
    for id, keys in pairs(old.tracks) do
      for _, k in ipairs(keys) do A.setKey(c, id, k.f, k, k.e) end
    end
  end
  e.clip, e.frame, e.ksel, e.tmp = i, 1, {}, {}
  return c
end

local function menuClips()
  local e = E()
  local items = {}
  T.clip()
  for i, c in ipairs(e.model.anims) do
    items[i] = { text = c.name, check = i == e.clip, action = function()
      T.stop()
      e.clip, e.ksel, e.tmp = i, {}, {}
      T.setFrame(1)
    end }
  end
  items[#items + 1] = { sep = true }
  local function add(copy)
    local c = T.newClip(copy)
    if settings(c, tr("New Animation")) then
      C.save(tr("3D: new animation"))
    else
      table.remove(e.model.anims)
      e.clip = math.max(1, #e.model.anims)
    end
  end
  items[#items + 1] = { text = tr("New Animation..."), action = function() add(false) end }
  items[#items + 1] = { text = tr("Duplicate Animation..."), action = function() add(true) end }
  items[#items + 1] = { text = tr("Animation Settings..."), action = T.settings }
  items[#items + 1] = { text = tr("Delete Animation"), action = function()
    T.stop()
    table.remove(e.model.anims, e.clip)
    e.ksel, e.tmp, e.frame = {}, {}, 1
    C.save(tr("3D: delete animation"))
  end }
  return items
end

function T.settings()
  T.stop()
  if settings(T.clip(), tr("Animation Settings")) then C.save(tr("3D: animation settings")) end
end

local function menuKeys()
  local e = E()
  local k
  for _, s in ipairs(selectedKeys()) do k = k or A.keyAt(T.clip(), s[1], s[2]) end
  local ease = k and k.e
  return {
    { text = tr("Insert Key"), key = C.keyFor("key"), action = T.insertKey },
    { text = tr("Delete Keys"), key = C.keyFor("delete"), action = T.deleteKeys },
    { text = tr("Copy"), key = C.keyFor("copy"), action = T.copyKeys },
    { text = tr("Paste"), key = C.keyFor("paste"), action = function() T.paste(false) end },
    { text = tr("Select All Keys"), action = function()
      local all = {}
      for id, keys in pairs(T.clip().tracks) do for _, x in ipairs(keys) do all[#all + 1] = { id, x.f } end end
      keySel(all)
    end },
    { sep = true },
    { text = tr("Smooth"), check = ease == "smooth", action = function() setEase("smooth") end },
    { text = tr("Spline"), check = ease == "spline", action = function() setEase("spline") end },
    { text = tr("Linear"), check = ease == "linear", action = function() setEase("linear") end },
    { text = tr("Hold"), check = ease == "step", action = function() setEase("step") end },
  }
end

-- from the menu the mouse is not over the timeline anymore
function T.copyKeys()
  local e = E()
  e.tlForce = T.hasKeys()
  T.copy()
  e.tlForce = nil
end

function T.menu()
  local e = E()
  return {
    { text = tr("Timeline"), check = e.anim, key = C.keyFor("timeline"), action = T.toggle },
    { text = tr("Play"), key = C.keyFor("play"), check = e.playing ~= nil, action = T.play },
    { text = tr("Onion Skin"), check = e.onion, action = function() e.onion = not e.onion end },
    { sep = true },
    { text = tr("Insert Key"), key = C.keyFor("key"), action = T.insertKey },
    { text = tr("IK"), key = C.keyFor("ik"), check = e.ik, action = C.ik },
    { text = tr("Auto Key"), check = e.autokey, action = function() e.autokey = not e.autokey end },
    { text = tr("Copy Pose"), key = C.keyFor("copy"), action = T.copy },
    { text = tr("Paste Pose"), key = C.keyFor("paste"), action = function() T.paste(false) end },
    { text = tr("Paste Pose Flipped"), key = C.keyFor("pasteflip"), action = function() T.paste(true) end },
    { text = tr("Reset Pose"), key = C.keyFor("resetpose"), action = T.resetPose },
    { sep = true },
    { text = tr("Set Parent"), key = C.keyFor("parent"), action = T.parent },
    { text = tr("Clear Parent"), key = C.keyFor("unparent"), action = T.unparent },
    { text = tr("Origin to 3D Cursor"), action = function() T.origin("cursor") end },
    { text = tr("Origin to Selected"), action = function() T.origin("selected") end },
    { text = tr("Origin to Center"), action = function() T.origin("center") end },
    { sep = true },
    { text = tr("Export Animation (.json)..."), action = C.export },
  }
end

-- ---- drawing ----

local function rowsOf(model, clip)
  local tree = A.tree(model)
  if #A.keys(clip, "paint") > 0 then table.insert(tree, 1, { o = { id = "paint", name = tr("Paint") }, depth = 0, paint = true }) end
  return tree
end

function T.height(total)
  local e = E()
  if not e.anim then return 0 end
  local rows = math.max(1, math.min(#rowsOf(e.model, T.clip()), math.max(3, math.floor(total * 0.3 / ROW))))
  return HEAD + RULER + rows * ROW + 2, rows
end

local function inside(r, x, y) return r and x >= r.x and y >= r.y and x < r.x + r.w and y < r.y + r.h end

function T.overTimeline()
  local e = E()
  return e.tlForce or e.anim and e.hover and inside(e.tlRect, e.hover[1], e.hover[2])
end

local function rgba(r, g, b, a) return Color { r = r, g = g, b = b, a = a or 255 } end

local function diamond(gc, x, y, s)
  gc:beginPath()
  gc:moveTo(x, y - s)
  gc:lineTo(x + s, y)
  gc:lineTo(x, y + s)
  gc:lineTo(x - s, y)
  gc:closePath()
  gc:fill()
end

function T.draw(gc, y0, h, rows)
  local e = E()
  local clip = T.clip()
  local W = gc.width
  e.tlRect = { x = 0, y = y0, w = W, h = h }
  local th = gc:measureText("Ag").height
  local face, text = C.color("window_face", 60, 60, 66), C.color("button_normal_text", 230, 230, 235)
  gc.color = face
  gc:fillRect(Rectangle(0, y0, W, h))

  -- buttons
  e.tlButtons = {}
  local x = 4
  local function button(id, w, label, on, tip, act)
    local r = { id = id, x = x, y = y0 + 2, w = w or gc:measureText(label).width + 12, h = HEAD - 4, tip = tip, act = act, key = id }
    e.tlButtons[#e.tlButtons + 1] = r
    local hot = e.hover and inside(r, e.hover[1], e.hover[2])
    C.rect(gc, on and "buttonset_item_pushed" or hot and "buttonset_item_hot" or "buttonset_item_normal", Rectangle(r.x, r.y, r.w, r.h), 80, 80, 88)
    gc.color = on and C.color("button_selected_text", 255, 255, 255) or text
    if label then gc:fillText(label, x + 6, r.y + math.floor((r.h - th) / 2)) end
    x = x + r.w + 2
    return r
  end
  local function mid(r) return r.x + r.w / 2, r.y + r.h / 2 - 1 end
  local cx, cy = mid(button("prevkey", 18, nil, false, "Previous Key", function() T.jump(-1) end))
  C.triangle(gc, cx + 1, cy, 3, "left")
  gc:fillRect(Rectangle(cx - 5, cy - 3, 1, 7))
  cx, cy = mid(button("play", 22, nil, e.playing ~= nil, "Play", T.play))
  if e.playing then
    gc:fillRect(Rectangle(cx - 3, cy - 3, 2, 7))
    gc:fillRect(Rectangle(cx + 1, cy - 3, 2, 7))
  else
    C.triangle(gc, cx, cy, 4, "right")
  end
  cx, cy = mid(button("nextkey", 18, nil, false, "Next Key", function() T.jump(1) end))
  C.triangle(gc, cx - 1, cy, 3, "right")
  gc:fillRect(Rectangle(cx + 4, cy - 3, 1, 7))
  x = x + 4
  gc.color = text
  local now = math.floor(e.frame)
  gc:fillText(now .. "/" .. clip.len, x, y0 + math.floor((HEAD - th) / 2))
  x = x + gc:measureText("000/000").width + 4
  local r = button("clips", gc:measureText(clip.name).width + 22, clip.name, false, "Animations", nil)
  C.triangle(gc, r.x + r.w - 8, r.y + r.h / 2, 3, "down")
  button("settings", nil, clip.fps .. " fps", false, "Animation Settings", T.settings)
  button("loop", nil, tr("Loop"), clip.loop, "Loop", function()
    clip.loop = not clip.loop
    C.save(tr("3D: animation settings"))
  end)
  x = x + 4
  button("key", nil, tr("Insert Key"), false, "Insert Key", T.insertKey)
  button("autokey", nil, tr("Auto Key"), e.autokey, "Auto Key", function() e.autokey = not e.autokey end)
  button("onion", nil, tr("Onion Skin"), e.onion, "Onion Skin", function() e.onion = not e.onion end)

  -- frames
  local gx, gy = NAMES, y0 + HEAD
  local avail = W - gx - 4
  local cw = math.max(7, math.min(20, math.floor(avail / clip.len)))
  local cols = math.min(clip.len, math.floor(avail / cw))
  e.tlScroll = math.max(0, math.min(clip.len - cols, e.tlScroll or 0))
  local first = e.tlScroll
  if e.playing and (now <= first or now > first + cols) then
    first = math.max(0, math.min(clip.len - cols, now - 1))
    e.tlScroll = first
  end
  local tree = rowsOf(e.model, clip)
  e.tlRow = math.max(0, math.min(#tree - rows, e.tlRow or 0))
  local g = { x = gx, y = gy + RULER, cw = cw, cols = cols, first = first, rows = rows, tree = tree }
  e.tlGrid = g

  gc.color = rgba(38, 38, 44)
  gc:fillRect(Rectangle(gx, gy, cols * cw, RULER + rows * ROW))
  gc.color = rgba(175, 175, 185)
  for c = 1, cols do
    local f = first + c
    local lx = gx + (c - 1) * cw
    if f == 1 or f % 5 == 0 then
      local t = tostring(f)
      local tw = gc:measureText(t).width
      if lx + tw + 1 < gx + cols * cw then gc:fillText(t, lx + 1, gy + math.floor((RULER - th) / 2)) end
    end
  end
  local selected = {}
  for _, o in ipairs(C.selObjs()) do selected[o] = true end
  local drag = e.tl and e.tl.kind == "keys" and e.tl.df or 0
  for i = 1, rows do
    local row = tree[i + e.tlRow]
    local ry = g.y + (i - 1) * ROW
    if row then
      gc.color = selected[row.o] and rgba(71, 114, 179) or i % 2 == 0 and rgba(54, 54, 62) or rgba(47, 47, 54)
      gc:fillRect(Rectangle(0, ry, NAMES - 1, ROW - 1))
      gc.color = row.o.hidden and rgba(130, 130, 138) or rgba(235, 235, 240)
      local name, left = row.o.name, 4 + math.min(5, row.depth) * 7
      while #name > 1 and gc:measureText(name).width > NAMES - left - 4 do name = name:sub(1, (utf8.offset(name, -1) or #name) - 1) end
      gc:fillText(name, left, ry + math.floor((ROW - th) / 2))
      if row.depth > 0 then
        gc.color = rgba(130, 130, 145)
        gc:fillRect(Rectangle(left - 5, ry, 1, ROW / 2))
        gc:fillRect(Rectangle(left - 5, ry + ROW / 2, 3, 1))
      end
      for c = 1, cols do
        gc.color = (first + c) % 5 == 0 and rgba(66, 66, 76) or rgba(54, 54, 62)
        gc:fillRect(Rectangle(gx + (c - 1) * cw, ry, cw - 1, ROW - 1))
      end
    end
  end
  -- current frame
  if now > first and now <= first + cols then
    local lx = gx + (now - 1 - first) * cw
    gc.color = rgba(71, 114, 179, 130)
    gc:fillRect(Rectangle(lx, gy, cw - 1, RULER + rows * ROW))
    gc.color = rgba(120, 175, 255)
    gc:fillRect(Rectangle(lx, gy + RULER - 2, cw - 1, 2))
  end
  for i = 1, rows do
    local row = tree[i + e.tlRow]
    if row then
      local my = g.y + (i - 1) * ROW + ROW / 2 - 0.5
      local prev
      for _, k in ipairs(A.keys(clip, row.o.id or 0)) do
        local on = e.ksel[row.o.id .. ":" .. k.f]
        local f = on and math.max(1, math.min(clip.len, k.f + drag)) or k.f
        local mx = gx + (f - 1 - first) * cw + (cw - 1) / 2
        if prev and drag == 0 then
          local a, b = math.max(gx, prev), math.min(gx + cols * cw, mx)
          if b > a then
            gc.color = rgba(150, 150, 165, 120)
            gc:fillRect(Rectangle(a, my, b - a, 1))
          end
        end
        prev = mx
        if f > first and f <= first + cols then
          gc.color = on and rgba(255, 165, 50) or row.paint and rgba(255, 130, 175) or rgba(235, 235, 240)
          if k.e == "step" then gc:fillRect(Rectangle(mx - 2, my - 2, 5, 5))
          elseif k.e == "spline" then
            gc:fillRect(Rectangle(mx - 1, my - 3, 3, 7))
            gc:fillRect(Rectangle(mx - 3, my - 1, 7, 3))
            gc:fillRect(Rectangle(mx - 2, my - 2, 5, 5))
          else diamond(gc, mx, my, 4) end
          if k.e == "linear" then
            gc.color = rgba(40, 40, 46)
            diamond(gc, mx, my, 2)
          end
        end
      end
    end
  end
  if e.tl and e.tl.kind == "box" then
    local b = e.tl
    gc.color = rgba(255, 255, 255, 170)
    gc:strokeRect(Rectangle(math.min(b.x0, b.x1), math.min(b.y0, b.y1), math.abs(b.x1 - b.x0), math.abs(b.y1 - b.y0)))
  end
  -- scrollbars
  gc.color = rgba(120, 120, 132)
  if cols < clip.len then
    local full = cols * cw
    gc:fillRect(Rectangle(gx + full * first / clip.len, y0 + h - 2, full * cols / clip.len, 2))
  end
  if rows < #tree then
    local full = rows * ROW
    gc:fillRect(Rectangle(W - 3, g.y + full * e.tlRow / #tree, 2, full * rows / #tree))
  end
end

-- origins, parents and onion skin over the 3D view
function T.overlay(gc, V, W)
  local e = E()
  local ids = A.byId(e.model)
  local function at(o)
    local P = A.origin(o)
    local w = W and W[o.id]
    if not w then return C.proj(V, P[1], P[2], P[3]) end
    return C.proj(V, A.move(w, P[1], P[2], P[3]))
  end
  if e.onion and T.posing() and not e.playing and not e.drag and not e.modal then
    local clip, now = T.clip(), math.floor(e.frame)
    local before, after
    for _, f in ipairs(A.keyFrames(clip)) do
      if f < now then before = f elseif f > now and not after then after = f end
    end
    for _, s in ipairs({ { before, 255, 90, 90 }, { after, 90, 150, 255 } }) do
      if s[1] then
        local m = A.posed(e.model, clip, s[1], nil)
        gc.color = rgba(s[2], s[3], s[4], 150)
        gc:beginPath()
        for _, l in ipairs(C.outline(V, m)) do gc:moveTo(l[1], l[2]) gc:lineTo(l[3], l[4]) end
        gc:stroke()
      end
    end
  end
  for _, o in ipairs(C.selObjs()) do
    if T.posing() or o.pivot or o.parent then
      local x, y = at(o)
      local p = o.parent and ids[o.parent]
      if x and p then
        local px, py = at(p)
        if px then
          gc.color = rgba(255, 165, 50, 130)
          gc:beginPath()
          gc:moveTo(x, y)
          gc:lineTo(px, py)
          gc:stroke()
        end
      end
      if x then
        gc.color = rgba(30, 30, 36)
        gc:fillRect(Rectangle(math.floor(x) - 3, math.floor(y) - 3, 6, 6))
        gc.color = rgba(255, 165, 50)
        gc:fillRect(Rectangle(math.floor(x) - 2, math.floor(y) - 2, 4, 4))
      end
    end
  end
end

-- ---- mouse ----

local function cellAt(x, y)
  local g = E().tlGrid
  local f = g.first + math.floor((x - g.x) / g.cw) + 1
  local i = math.floor((y - g.y) / ROW) + 1
  local row = i >= 1 and i <= g.rows and g.tree[i + E().tlRow] or nil
  return math.max(1, math.min(T.clip().len, f)), row, x >= g.x and x < g.x + g.cols * g.cw
end

function T.down(ev)
  local e = E()
  for _, r in ipairs(e.tlButtons or {}) do
    if inside(r, ev.x, ev.y) then
      if r.id == "clips" then
        C.openMenu(menuClips(), r.x, r.y + r.h)
      else
        C.later(r.act)
      end
      return
    end
  end
  local g = e.tlGrid
  if not g or ev.y < g.y - RULER then return end
  T.stop()
  local f, row, onGrid = cellAt(ev.x, ev.y)
  if ev.x < g.x then
    if not row or row.paint then return end
    if row.o.locked then
      e.msg = tr("%s is locked", row.o.name)
      return
    end
    local list, had = C.selObjs(), false
    if not ev.shiftKey then list = {} end
    for i, o in ipairs(list) do if o == row.o then had = true table.remove(list, i) break end end
    if not had then list[#list + 1] = row.o end
    C.selectObjs(list, not had and row.o or nil)
    return C.repaint()
  end
  if not onGrid then return end
  e.drag = "tl"
  if ev.y < g.y then
    e.ksel = {}
    e.tl = { kind = "scrub" }
    return T.setFrame(f)
  end
  local key = row and A.keyAt(T.clip(), row.o.id, f)
  local name = key and row.o.id .. ":" .. f
  if ev.button == MouseButton.RIGHT then
    e.drag = nil
    if key and not e.ksel[name] then e.ksel = { [name] = true } end
    T.setFrame(f)
    return C.openMenu(menuKeys(), ev.x, ev.y)
  end
  if key then
    if ev.shiftKey then
      e.ksel[name] = not e.ksel[name] or nil
      e.drag = nil
      return C.repaint()
    end
    if not e.ksel[name] then e.ksel = { [name] = true } end
    if not row.paint and not row.o.locked then C.selectObjs({ row.o }) end
    T.setFrame(f)
    e.tl = { kind = "keys", f0 = f, df = 0 }
  else
    if not ev.shiftKey then e.ksel = {} end
    if row and not row.paint and not row.o.locked then C.selectObjs({ row.o }) end
    T.setFrame(f)
    e.tl = { kind = "box", x0 = ev.x, y0 = ev.y, x1 = ev.x, y1 = ev.y }
  end
end

function T.move(ev)
  local e = E()
  local d = e.tl
  if not d or not e.tlGrid then return end
  local f = cellAt(ev.x, ev.y)
  if d.kind == "scrub" then
    T.setFrame(f)
  elseif d.kind == "keys" then
    d.df = f - d.f0
    e.dlg:repaint()
  else
    d.x1, d.y1 = ev.x, ev.y
    e.dlg:repaint()
  end
end

function T.up()
  local e = E()
  local d = e.tl
  e.tl = nil
  if not d then return end
  if d.kind == "keys" and d.df ~= 0 then
    keySel(A.moveKeys(T.clip(), selectedKeys(), d.df))
    C.save(tr("3D: move keys"))
    T.setFrame(d.f0 + d.df)
  elseif d.kind == "box" and (math.abs(d.x1 - d.x0) > 3 or math.abs(d.y1 - d.y0) > 3) then
    local g = e.tlGrid
    local x0, x1, y0, y1 = math.min(d.x0, d.x1), math.max(d.x0, d.x1), math.min(d.y0, d.y1), math.max(d.y0, d.y1)
    for i = 1, g.rows do
      local row = g.tree[i + e.tlRow]
      local my = g.y + (i - 0.5) * ROW
      if row and my >= y0 - ROW / 2 and my <= y1 + ROW / 2 then
        for _, k in ipairs(A.keys(T.clip(), row.o.id)) do
          local mx = g.x + (k.f - 0.5 - g.first) * g.cw
          if mx >= x0 and mx <= x1 then e.ksel[row.o.id .. ":" .. k.f] = true end
        end
      end
    end
  end
end

function T.wheel(ev)
  local e = E()
  local d = (ev.deltaY or 0) > 0 and 1 or -1
  local g = e.tlGrid
  if g and #g.tree > g.rows and not ev.shiftKey then
    e.tlRow = e.tlRow + d
  else
    e.tlScroll = (e.tlScroll or 0) + d * 3
  end
  e.dlg:repaint()
end

return T

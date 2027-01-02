local M = {}
local tr

function M.init(t) tr = t end

function M.newModel(texW, texH)
  return { version = 1, texW = texW, texH = texH, density = 16, nextId = 1, objects = {} }
end

local function addObject(model, name, verts, faces, doubleSided)
  local obj = { name = name .. " " .. model.nextId, verts = verts, faces = faces, doubleSided = doubleSided or nil }
  model.nextId = model.nextId + 1
  table.insert(model.objects, obj)
  return obj
end

function M.addCube(model, s)
  s = s or 1
  local h = s / 2
  local verts = {
    { -h, 0, -h }, { h, 0, -h }, { h, 0, h }, { -h, 0, h },
    { -h, s, -h }, { h, s, -h }, { h, s, h }, { -h, s, h },
  }
  local faces = {
    { v = { 4, 3, 7, 8 } },
    { v = { 2, 1, 5, 6 } },
    { v = { 3, 2, 6, 7 } },
    { v = { 1, 4, 8, 5 } },
    { v = { 8, 7, 6, 5 } },
    { v = { 1, 2, 3, 4 } },
  }
  return addObject(model, tr("Cube"), verts, faces)
end

function M.addPlane(model, s)
  s = s or 1
  local h = s / 2
  local verts = { { -h, 0, 0 }, { h, 0, 0 }, { h, s, 0 }, { -h, s, 0 } }
  return addObject(model, tr("Plane"), verts, { { v = { 1, 2, 3, 4 } } }, true)
end

function M.addCylinder(model, segs, r, height)
  segs, r, height = segs or 8, r or 0.5, height or 1
  local verts, faces = {}, {}
  for ring = 0, 1 do
    for i = 0, segs - 1 do
      local a = (i + 0.5) / segs * math.pi * 2
      verts[#verts + 1] = { r * math.cos(a), ring * height, -r * math.sin(a) }
    end
  end
  for i = 1, segs do
    local j = i % segs + 1
    faces[#faces + 1] = { v = { i, j, segs + j, segs + i } }
  end
  local top, bottom = {}, {}
  for i = 1, segs do
    top[i] = segs + i
    bottom[i] = segs - i + 1
  end
  faces[#faces + 1] = { v = top }
  faces[#faces + 1] = { v = bottom }
  return addObject(model, tr("Cylinder"), verts, faces)
end

function M.addCone(model, segs, r, height)
  segs, r, height = segs or 8, r or 0.5, height or 1
  local verts, faces, bottom = {}, {}, {}
  for i = 0, segs - 1 do
    local a = (i + 0.5) / segs * math.pi * 2
    verts[#verts + 1] = { r * math.cos(a), 0, -r * math.sin(a) }
  end
  verts[#verts + 1] = { 0, height, 0 }
  for i = 1, segs do
    faces[#faces + 1] = { v = { i, i % segs + 1, segs + 1 } }
    bottom[i] = segs - i + 1
  end
  faces[#faces + 1] = { v = bottom }
  return addObject(model, tr("Cone"), verts, faces)
end

function M.addSphere(model, segs, rings, r)
  segs, rings, r = segs or 8, rings or 6, r or 0.5
  local verts, faces = {}, {}
  for j = 1, rings - 1 do
    local b = j / rings * math.pi
    for i = 0, segs - 1 do
      local a = (i + 0.5) / segs * math.pi * 2
      verts[#verts + 1] = { r * math.sin(b) * math.cos(a), r - r * math.cos(b), -r * math.sin(b) * math.sin(a) }
    end
  end
  local low, high = #verts + 1, #verts + 2
  verts[low], verts[high] = { 0, 0, 0 }, { 0, 2 * r, 0 }
  local top = (rings - 2) * segs
  for i = 1, segs do
    local n = i % segs + 1
    faces[#faces + 1] = { v = { n, i, low } }
    for j = 0, rings - 3 do
      local a = j * segs
      faces[#faces + 1] = { v = { a + i, a + n, a + segs + n, a + segs + i } }
    end
    faces[#faces + 1] = { v = { top + i, top + n, high } }
  end
  return addObject(model, tr("Sphere"), verts, faces)
end

function M.addTorus(model, segs, sides, R, r)
  segs, sides, R, r = segs or 10, sides or 6, R or 0.35, r or 0.15
  local verts, faces = {}, {}
  for i = 0, segs - 1 do
    local a = i / segs * math.pi * 2
    for j = 0, sides - 1 do
      local b = (j + 0.5) / sides * math.pi * 2
      local d = R + r * math.cos(b)
      verts[#verts + 1] = { d * math.cos(a), r + r * math.sin(b), -d * math.sin(a) }
    end
  end
  for i = 0, segs - 1 do
    for j = 0, sides - 1 do
      local i2, j2 = (i + 1) % segs, (j + 1) % sides
      faces[#faces + 1] = { v = { i * sides + j + 1, i2 * sides + j + 1, i2 * sides + j2 + 1, i * sides + j2 + 1 } }
    end
  end
  return addObject(model, tr("Torus"), verts, faces)
end

function M.counts(model)
  local nv, nf = 0, 0
  for _, o in ipairs(model.objects) do
    nv = nv + #o.verts
    nf = nf + #o.faces
  end
  return nv, nf
end

function M.bounds(obj)
  local mn = { math.huge, math.huge, math.huge }
  local mx = { -math.huge, -math.huge, -math.huge }
  for _, p in ipairs(obj.verts) do
    for k = 1, 3 do
      if p[k] < mn[k] then mn[k] = p[k] end
      if p[k] > mx[k] then mx[k] = p[k] end
    end
  end
  return mn, mx
end

function M.translate(obj, dx, dy, dz)
  for _, p in ipairs(obj.verts) do
    p[1], p[2], p[3] = p[1] + dx, p[2] + dy, p[3] + dz
  end
  local o = obj.pivot
  if o then obj.pivot = { o[1] + dx, o[2] + dy, o[3] + dz } end
end

function M.scale(obj, f)
  local mn, mx = M.bounds(obj)
  local cx, cz, by = (mn[1] + mx[1]) / 2, (mn[3] + mx[3]) / 2, mn[2]
  for _, p in ipairs(obj.verts) do
    p[1] = cx + (p[1] - cx) * f
    p[2] = by + (p[2] - by) * f
    p[3] = cz + (p[3] - cz) * f
  end
end

function M.rotateY90(obj)
  local mn, mx = M.bounds(obj)
  local cx, cz = (mn[1] + mx[1]) / 2, (mn[3] + mx[3]) / 2
  if obj.pivot then cx, cz = obj.pivot[1], obj.pivot[3] end
  for _, p in ipairs(obj.verts) do
    local x, z = p[1] - cx, p[3] - cz
    p[1], p[3] = cx + z, cz - x
  end
end

function M.copy(t)
  if type(t) ~= "table" then return t end
  local r = {}
  for k, v in pairs(t) do r[k] = M.copy(v) end
  return r
end

function M.duplicate(model, obj)
  local o = M.copy(obj)
  o.id = nil
  o.name = obj.name:gsub(" %d+$", "") .. " " .. model.nextId
  model.nextId = model.nextId + 1
  table.insert(model.objects, o)
  return o
end

-- An object whose other half is made by itself: o.mirror copies everything to the other side of x = 0.
-- The real points and faces come first (nv, nf), source[face] tells which face a made one is a copy of.
-- real = true gives a mesh of its own that doesn't need the mirror anymore, without the walls in the middle.
function M.full(o, real)
  if not o.mirror then return o end
  local out = {}
  for k, v in pairs(o) do out[k] = v end
  out.verts, out.faces, out.source, out.nv, out.nf, out.mirror = {}, {}, {}, #o.verts, #o.faces, nil
  local twin = {}
  for i, p in ipairs(o.verts) do out.verts[i] = real and { p[1], p[2], p[3] } or p end
  for i, p in ipairs(o.verts) do
    if math.abs(p[1]) < 1e-4 then
      twin[i] = i
      if real then out.verts[i][1] = 0 end
    else
      out.verts[#out.verts + 1] = { -p[1], p[2], p[3] }
      twin[i] = #out.verts
    end
  end
  local wall = {}
  for fi, f in ipairs(o.faces) do
    wall[fi] = true
    for _, v in ipairs(f.v) do if twin[v] ~= v then wall[fi] = nil end end
    if not real then out.faces[fi] = f elseif not wall[fi] or o.doubleSided then out.faces[#out.faces + 1] = M.copy(f) end
  end
  for fi, f in ipairs(o.faces) do
    if not wall[fi] then
      local n, nf = #f.v, { v = {}, uv = f.uv and {} }
      for k = 1, n do
        nf.v[k] = twin[f.v[n + 1 - k]]
        if f.uv then nf.uv[k] = { f.uv[n + 1 - k][1], f.uv[n + 1 - k][2] } end
      end
      out.faces[#out.faces + 1] = nf
      out.source[#out.faces] = fi
    end
  end
  if real then out.source, out.nv, out.nf = nil, nil, nil end
  return out
end

local function anyMirror(model)
  for _, o in ipairs(model.objects) do if o.mirror then return true end end
end

-- what there is to see: the model itself, or a copy with the other halves. of[object] is its picture
function M.shown(model)
  if not anyMirror(model) then return model end
  local out = { objects = {}, of = {} }
  for i, o in ipairs(model.objects) do
    out.objects[i] = M.full(o)
    out.of[o] = out.objects[i]
  end
  return out
end

-- for files: every mirror made real. Parts keep turning around the same point
function M.applied(model, origin)
  if not anyMirror(model) then return model end
  local out = {}
  for k, v in pairs(model) do out[k] = v end
  out.objects = {}
  for i, o in ipairs(model.objects) do
    out.objects[i] = M.full(o, true)
    if o.mirror then out.objects[i].pivot = origin(o) end
  end
  return out
end

local function ser(v, out)
  local t = type(v)
  if t == "table" then
    out[#out + 1] = "{"
    local n = #v
    for i = 1, n do
      ser(v[i], out)
      out[#out + 1] = ","
    end
    for k, val in pairs(v) do
      if not (math.type(k) == "integer" and k >= 1 and k <= n) then
        out[#out + 1] = "[" .. string.format("%q", k) .. "]="
        ser(val, out)
        out[#out + 1] = ","
      end
    end
    out[#out + 1] = "}"
  elseif t == "number" then
    if math.type(v) == "integer" then
      out[#out + 1] = tostring(v)
    else
      out[#out + 1] = string.format("%.6g", v)
    end
  elseif t == "string" then
    out[#out + 1] = string.format("%q", v)
  elseif t == "boolean" then
    out[#out + 1] = tostring(v)
  else
    out[#out + 1] = "nil"
  end
end

function M.serialize(model)
  local out = { "return " }
  ser(model, out)
  return table.concat(out)
end

-- .aseprite files cut strings at 64 KB, so a bigger model is saved as a list of pieces
function M.pack(s)
  if #s <= 60000 then return s end
  local out = {}
  for i = 1, #s, 60000 do out[#out + 1] = s:sub(i, i + 59999) end
  return out
end

function M.unpack(v)
  if type(v) == "string" then return v end
  if type(v) ~= "table" then return nil end
  local out = {}
  for i = 1, #v do out[i] = v[i] end
  return table.concat(out)
end

function M.deserialize(s)
  if type(s) ~= "string" or s == "" then return nil end
  local fn = load(s, "model", "t", {})
  if not fn then return nil end
  local ok, m = pcall(fn)
  if ok and type(m) == "table" and m.objects then return m end
  return nil
end

return M

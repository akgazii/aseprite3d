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
  o.name = obj.name:gsub(" %d+$", "") .. " " .. model.nextId
  model.nextId = model.nextId + 1
  table.insert(model.objects, o)
  return o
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

function M.deserialize(s)
  if type(s) ~= "string" or s == "" then return nil end
  local fn = load(s, "model", "t", {})
  if not fn then return nil end
  local ok, m = pcall(fn)
  if ok and type(m) == "table" and m.objects then return m end
  return nil
end

return M

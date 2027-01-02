local G = {}
local tr, anim

-- One .glb with the parts, the texture and every animation.
-- glTF has the same axes as the editor and its v goes down like the pixels, so nothing is flipped.

function G.init(t, a) tr, anim = t, a end

local floor, ceil, abs, sqrt = math.floor, math.ceil, math.abs, math.sqrt

local function num(v)
  if v ~= v or v == math.huge or v == -math.huge then v = 0 end
  local s = string.format("%.7g", v)
  return s == "-0" and "0" or s
end
local function list(t)
  local r = {}
  for i, v in ipairs(t) do r[i] = num(v) end
  return "[" .. table.concat(r, ",") .. "]"
end
local function str(s) return '"' .. s:gsub('[%c"\\]', function(c) return string.format("\\u%04x", c:byte()) end) .. '"' end

-- ---- faces ----

local function normal(verts, v)
  local x, y, z = 0, 0, 0
  for i = 1, #v do
    local a, b = verts[v[i]], verts[v[i % #v + 1]]
    x = x + (a[2] - b[2]) * (a[3] + b[3])
    y = y + (a[3] - b[3]) * (a[1] + b[1])
    z = z + (a[1] - b[1]) * (a[2] + b[2])
  end
  local l = sqrt(x * x + y * y + z * z)
  if l < 1e-12 then return nil end
  return { x / l, y / l, z / l }
end

-- corners of the triangles of a face, cuts ears so faces with a dent work too
local function triangles(verts, v, n)
  local out, left = {}, {}
  for i = 1, #v do left[i] = i end
  local ax, ay, az = abs(n[1]), abs(n[2]), abs(n[3])
  local a, b, sign = 1, 2, n[3]
  if ax >= ay and ax >= az then a, b, sign = 2, 3, n[1] elseif ay >= az then a, b, sign = 3, 1, n[2] end
  sign = sign < 0 and -1 or 1
  local function side(i, j, k)
    local p, q, r = verts[v[i]], verts[v[j]], verts[v[k]]
    return ((q[a] - p[a]) * (r[b] - p[b]) - (q[b] - p[b]) * (r[a] - p[a])) * sign
  end
  while #left > 3 do
    local cut
    for i = 1, #left do
      local p, q, r = left[(i - 2) % #left + 1], left[i], left[i % #left + 1]
      if side(p, q, r) > 1e-12 then
        local free = true
        for _, k in ipairs(left) do
          local vk = v[k]
          if vk ~= v[p] and vk ~= v[q] and vk ~= v[r] and side(p, q, k) >= 0 and side(q, r, k) >= 0 and side(r, p, k) >= 0 then
            free = false
            break
          end
        end
        if free then cut = i break end
      end
    end
    cut = cut or 2 -- nothing but thin leftovers
    out[#out + 1] = { left[(cut - 2) % #left + 1], left[cut], left[cut % #left + 1] }
    table.remove(left, cut)
  end
  out[#out + 1] = left
  return out
end

-- ---- animation ----

local CHANNELS = { { "p", "translation", "VEC3", 3 }, { "r", "rotation", "VEC4", 4 }, { "s", "scale", "VEC3", 3 } }

local function same(a, b, key)
  local plus, minus = true, key == "r"
  for i = 1, #a do
    if abs(a[i] - b[i]) > 1e-6 then plus = false end
    if abs(a[i] + b[i]) > 1e-6 then minus = false end
  end
  return plus or minus
end

-- Frames and values of one channel. The curves of the editor are cut into short straight pieces, players
-- agree on those. When every key holds there is one value per key and the player holds it.
local function bake(clip, id, key)
  local keys = anim.keys(clip, id)
  local last = clip.loop and clip.len + 1 or math.max(2, clip.len) -- a single frame still needs some length
  local function value(f)
    if clip.loop and f >= last then f = 1 end
    return (anim.sample(clip, id, f) or anim.rest())[key]
  end
  local marks, hold = { 1 }, #keys > 0
  for _, k in ipairs(keys) do
    if k.f > 1 and k.f < last then marks[#marks + 1] = k.f end
    if k.e ~= "step" then hold = false end
  end
  if last > 1 then marks[#marks + 1] = last end
  local frames, values = {}, {}
  local function put(f, v)
    local before = values[#values]
    if key == "r" and before and before[1] * v[1] + before[2] * v[2] + before[3] * v[3] + before[4] * v[4] < 0 then
      v = { -v[1], -v[2], -v[3], -v[4] }
    end
    frames[#frames + 1], values[#values + 1] = f, v
  end
  local steps = math.max(1, ceil(60 / clip.fps))
  for i, f in ipairs(marks) do
    local v = value(f)
    put(f, v)
    local to = marks[i + 1]
    if to and not hold then
      local now = keys[#keys]
      for _, k in ipairs(keys) do if k.f <= f then now = k end end
      if now and now.e == "step" and (clip.loop or keys[1].f <= f) then
        if not same(v, value(to), key) then put(to - math.min(0.01, clip.fps * 0.001), v) end
      elseif not same(v, value(to), key) then
        local n = ceil((to - f) * steps)
        for s = 1, n - 1 do
          local g = f + (to - f) * s / n
          put(g, value(g))
        end
      end
    end
  end
  return frames, values, hold and "STEP" or "LINEAR"
end

-- ---- file ----

-- the texture like it looks in the editor: empty pixels are gray, or holes with Alpha Clip
local function pngOf(texImg, cutout)
  local img, holes = texImg:clone(), false
  local pc = app.pixelColor
  for it in img:pixels() do
    local p = it()
    if pc.rgbaA(p) < 128 then
      if cutout then holes = true else it(pc.rgba(166, 166, 174, 255)) end
    end
  end
  local path = app.fs.joinPath(app.fs.tempPath, "aseprite3d_texture.png")
  img:saveAs(path)
  local f = io.open(path, "rb")
  if not f then return nil, path end
  local bytes = f:read("a")
  f:close()
  if bytes:sub(1, 8) ~= "\137PNG\r\n\26\n" then return nil, path end
  return bytes, holes
end

function G.export(model, path, texImg, cutout)
  if #model.objects == 0 then return false, tr("Nothing to export") end
  path = path:gsub("%.[^%.\\/]*$", "") .. ".glb"
  anim.ensure(model)
  local bin, size = {}, 0
  local views, accessors = {}, {}
  local function view(bytes, target)
    views[#views + 1] = string.format('{"buffer":0,"byteOffset":%d,"byteLength":%d%s}', size, #bytes, target and ',"target":' .. target or "")
    bytes = bytes .. ("\0"):rep(-#bytes % 4)
    bin[#bin + 1] = bytes
    size = size + #bytes
    return #views - 1
  end
  local function floats(rows, kind, n, target, range)
    local pack, fmt, out = string.pack, "<" .. ("f"):rep(n), {}
    local mn, mx = {}, {}
    for i, r in ipairs(rows) do
      out[i] = pack(fmt, table.unpack(r, 1, n))
      if range then
        local s = { string.unpack(fmt, out[i]) }
        for k = 1, n do mn[k], mx[k] = math.min(mn[k] or s[k], s[k]), math.max(mx[k] or s[k], s[k]) end
      end
    end
    local extra = ""
    if range then
      for k = 1, n do mn[k], mx[k] = string.format("%.9g", mn[k]), string.format("%.9g", mx[k]) end
      extra = ',"min":[' .. table.concat(mn, ",") .. '],"max":[' .. table.concat(mx, ",") .. "]"
    end
    accessors[#accessors + 1] = string.format('{"bufferView":%d,"componentType":5126,"count":%d,"type":"%s"%s}', view(table.concat(out), target), #rows, kind, extra)
    return #accessors - 1
  end

  local png, holes = pngOf(texImg, cutout)
  if not png then return false, tr("Could not write %s", holes) end
  local name = app.fs.fileTitle(path)
  local image = view(png)

  local ids, index = anim.byId(model), {}
  for i, o in ipairs(model.objects) do index[o.id] = i - 1 end
  -- parents that go round in a circle would make a broken file
  local parentOf = {}
  for _, o in ipairs(model.objects) do
    local p = o.parent and ids[o.parent]
    if p and not anim.isUnder(model, p, o.id) then parentOf[o] = p end
  end

  local nodes, meshes, roots, kids, base = {}, {}, {}, {}, {}
  local materials, materialOf = {}, {}
  local function material(double)
    if not materialOf[double] then
      materials[#materials + 1] = string.format('{"name":%s,"pbrMetallicRoughness":{"baseColorTexture":{"index":0},"metallicFactor":0,"roughnessFactor":1}%s%s}',
        str(double and name .. "_double" or name), holes and ',"alphaMode":"MASK","alphaCutoff":0.5' or "", double and ',"doubleSided":true' or "")
      materialOf[double] = #materials
    end
    return materialOf[double] - 1
  end
  for _, o in ipairs(model.objects) do
    local p = parentOf[o]
    if p then
      kids[p] = kids[p] or {}
      table.insert(kids[p], index[o.id])
    else
      roots[#roots + 1] = index[o.id]
    end
  end
  for _, o in ipairs(model.objects) do
    local P, Q = anim.origin(o), parentOf[o] and anim.origin(parentOf[o]) or { 0, 0, 0 }
    if #o.verts == 0 then P = o.pivot or Q end
    base[o] = { P[1] - Q[1], P[2] - Q[2], P[3] - Q[3] }
    local pos, nor, uvs, idx = {}, {}, {}, {}
    for _, face in ipairs(o.faces) do
      local n = #face.v >= 3 and normal(o.verts, face.v)
      if n then
        local first = #pos
        for k, vi in ipairs(face.v) do
          local v, uv = o.verts[vi], face.uv and face.uv[k] or { 0, 0 }
          pos[first + k] = { v[1] - P[1], v[2] - P[2], v[3] - P[3] }
          nor[first + k] = n
          uvs[first + k] = { uv[1] / model.texW, uv[2] / model.texH }
        end
        for _, t in ipairs(triangles(o.verts, face.v, n)) do
          for k = 1, 3 do idx[#idx + 1] = first + t[k] - 1 end
        end
      end
    end
    local meshRef = ""
    if #idx > 0 then
      local big = #pos > 65535
      local fmt, out = big and "<I4" or "<I2", {}
      for i, v in ipairs(idx) do out[i] = string.pack(fmt, v) end
      local a, b, c = floats(pos, "VEC3", 3, 34962, true), floats(nor, "VEC3", 3, 34962), floats(uvs, "VEC2", 2, 34962)
      accessors[#accessors + 1] = string.format('{"bufferView":%d,"componentType":%d,"count":%d,"type":"SCALAR"}', view(table.concat(out), 34963), big and 5125 or 5123, #idx)
      meshes[#meshes + 1] = string.format('{"name":%s,"primitives":[{"attributes":{"POSITION":%d,"NORMAL":%d,"TEXCOORD_0":%d},"indices":%d,"material":%d}]}',
        str(anim.partName(o)), a, b, c, #accessors - 1, material(o.doubleSided and true or false))
      meshRef = ',"mesh":' .. #meshes - 1
    end
    local children = kids[o] and ',"children":[' .. table.concat(kids[o], ",") .. "]" or ""
    nodes[#nodes + 1] = string.format('{"name":%s,"translation":%s%s%s}', str(anim.partName(o)), list(base[o]), meshRef, children)
  end
  if #meshes == 0 then return false, tr("Nothing to export") end

  -- a channel that moves in one animation is written in all of them, or the part would stay where the last one left it
  local anims, tracks, rest = {}, {}, anim.rest()
  for _, c in ipairs(model.anims or {}) do
    for _, o in ipairs(model.objects) do
      for _, ch in ipairs(CHANNELS) do
        local frames, values, how = bake(c, o.id, ch[1])
        local t = { frames = frames, values = values, how = how }
        tracks[c] = tracks[c] or {}
        tracks[c][o] = tracks[c][o] or {}
        tracks[c][o][ch[1]] = t
        for _, v in ipairs(values) do if not same(v, rest[ch[1]], ch[1]) then tracks[o] = tracks[o] or {} tracks[o][ch[1]] = true break end end
      end
    end
  end
  for _, c in ipairs(model.anims or {}) do
    local samplers, channels, timeOf = {}, {}, {}
    for _, o in ipairs(model.objects) do
      for _, ch in ipairs(CHANNELS) do
        if tracks[o] and tracks[o][ch[1]] then
          local t = tracks[c][o][ch[1]]
          local rows, values = {}, t.values
          for i, f in ipairs(t.frames) do rows[i] = { (f - 1) / c.fps } end
          local id = table.concat(t.frames, " ")
          timeOf[id] = timeOf[id] or floats(rows, "SCALAR", 1, nil, true)
          if ch[1] == "p" then
            values = {}
            for i, v in ipairs(t.values) do values[i] = { v[1] + base[o][1], v[2] + base[o][2], v[3] + base[o][3] } end
          end
          samplers[#samplers + 1] = string.format('{"input":%d,"output":%d,"interpolation":"%s"}', timeOf[id], floats(values, ch[3], ch[4]), t.how)
          channels[#channels + 1] = string.format('{"sampler":%d,"target":{"node":%d,"path":"%s"}}', #samplers - 1, index[o.id], ch[2])
        end
      end
    end
    if #channels > 0 then
      anims[#anims + 1] = string.format('{"name":%s,"samplers":[%s],"channels":[%s],"extras":{"fps":%d,"len":%d,"loop":%s}}', str(c.name), table.concat(samplers, ","), table.concat(channels, ","), c.fps, c.len, tostring(c.loop == true))
    end
  end

  local json = string.format('{"asset":{"version":"2.0","generator":"Aseprite3D"},"scene":0,"scenes":[{"name":%s,"nodes":[%s]}],"nodes":[%s],"meshes":[%s],"materials":[%s],'
    .. '"textures":[{"sampler":0,"source":0}],"samplers":[{"magFilter":9728,"minFilter":9728,"wrapS":33071,"wrapT":33071}],"images":[{"name":%s,"mimeType":"image/png","bufferView":%d}],%s'
    .. '"accessors":[%s],"bufferViews":[%s],"buffers":[{"byteLength":%d}]}',
    str(name), table.concat(roots, ","), table.concat(nodes, ","), table.concat(meshes, ","), table.concat(materials, ","), str(name), image,
    #anims > 0 and '"animations":[' .. table.concat(anims, ",") .. "]," or "", table.concat(accessors, ","), table.concat(views, ","), size)
  json = json .. (" "):rep(-#json % 4)

  local f = io.open(path, "wb")
  if not f then return false, tr("Could not write %s", path) end
  f:write("glTF", string.pack("<I4I4", 2, 12 + 8 + #json + 8 + size), string.pack("<I4", #json), "JSON", json, string.pack("<I4", size), "BIN\0")
  for _, b in ipairs(bin) do f:write(b) end
  f:close()
  return true, path, #anims
end

return G

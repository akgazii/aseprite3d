local I = {}
local tr, anim

-- Reads a .glb: parts, parents, textures, colors and the animations that move parts.
-- Bones are not parts: a skinned mesh comes in standing in its first pose.

function I.init(t, a) tr, anim = t, a end

local floor, max, min, abs, sqrt = math.floor, math.max, math.min, math.abs, math.sqrt

local ESC = { b = "\b", f = "\f", n = "\n", r = "\r", t = "\t" }
local function decode(s)
  local pos, value = 1, nil
  local function skip() pos = s:find("[^ \t\r\n]", pos) or #s + 1 return s:sub(pos, pos) end
  local function text()
    local out, i = {}, pos + 1
    while true do
      local a = s:find('["\\]', i) or error("json")
      out[#out + 1] = s:sub(i, a - 1)
      if s:byte(a) == 34 then pos = a + 1 return table.concat(out) end
      local c = s:sub(a + 1, a + 1)
      i = a + 2
      if c == "u" then
        local code = tonumber(s:sub(a + 2, a + 5), 16) or 63
        i = a + 6
        if code >= 0xD800 and code < 0xDC00 and s:sub(i, i + 1) == "\\u" then
          code = 0x10000 + ((code - 0xD800) << 10) + ((tonumber(s:sub(i + 2, i + 5), 16) or 0xDC00) - 0xDC00)
          i = i + 6
        end
        out[#out + 1] = utf8.char(code)
      else out[#out + 1] = ESC[c] or c end
    end
  end
  value = function()
    local c = skip()
    if c == '"' then return text() end
    if c == "{" or c == "[" then
      local t, close, n = {}, c == "{" and "}" or "]", 0
      pos = pos + 1
      if skip() == close then pos = pos + 1 return t end
      while true do
        if c == "{" then
          skip()
          local k = text()
          if skip() ~= ":" then error("json") end
          pos = pos + 1
          t[k] = value()
        else
          n = n + 1
          t[n] = value()
        end
        local d = skip()
        pos = pos + 1
        if d == close then return t elseif d ~= "," then error("json") end
      end
    end
    local w = s:match("^[%w%.%+%-]+", pos) or error("json")
    pos = pos + #w
    if w == "true" then return true elseif w == "false" then return false elseif w == "null" then return nil end
    return tonumber(w) or error("json")
  end
  return value()
end
I.decode = decode

-- ---- numbers ----

local KINDS = { [5120] = { "b", 1, 127 }, [5121] = { "B", 1, 255 }, [5122] = { "h", 2, 32767 }, [5123] = { "H", 2, 65535 }, [5125] = { "I4", 4 }, [5126] = { "f", 4 } }
local COUNT = { SCALAR = 1, VEC2 = 2, VEC3 = 3, VEC4 = 4, MAT2 = 4, MAT3 = 9, MAT4 = 16 }

-- rows of an accessor, each one a list of numbers
local function rows(g, i)
  local a = g.json.accessors[i + 1]
  local kind, n = KINDS[a.componentType], COUNT[a.type]
  local out = {}
  if not a.bufferView then
    for r = 1, a.count do out[r] = {} for k = 1, n do out[r][k] = 0 end end
    return out
  end
  local v = g.json.bufferViews[a.bufferView + 1]
  local stride = v.byteStride or n * kind[2]
  local at, fmt = (v.byteOffset or 0) + (a.byteOffset or 0) + 1, "<" .. kind[1]:rep(n)
  for r = 1, a.count do
    local row = { string.unpack(fmt, g.bin, at) }
    row[n + 1] = nil
    if a.normalized and kind[3] then for k = 1, n do row[k] = max(-1, row[k] / kind[3]) end end
    out[r] = row
    at = at + stride
  end
  return out
end

-- ---- matrices: m = 3x3 by rows, t = offset ----

local function mul(a, b)
  local m, x, y = {}, a.m, b.m
  for i = 0, 2 do for j = 1, 3 do m[i * 3 + j] = x[i * 3 + 1] * y[j] + x[i * 3 + 2] * y[3 + j] + x[i * 3 + 3] * y[6 + j] end end
  return { m = m, t = { anim.move(a, b.t[1], b.t[2], b.t[3]) } }
end
local function inverse(a)
  local m = anim.inverse(a.m)
  if not m then return nil end
  local w = { m = m, t = { 0, 0, 0 } }
  local x, y, z = anim.move(w, a.t[1], a.t[2], a.t[3])
  w.t = { -x, -y, -z }
  return w
end
local function fromList(M)
  return { m = { M[1], M[5], M[9], M[2], M[6], M[10], M[3], M[7], M[11] }, t = { M[13], M[14], M[15] } }
end
local function fromTRS(p, r, s)
  local l = sqrt(r[1] * r[1] + r[2] * r[2] + r[3] * r[3] + r[4] * r[4])
  if l < 1e-9 then r, l = { 0, 0, 0, 1 }, 1 end
  local m = anim.qmat({ r[1] / l, r[2] / l, r[3] / l, r[4] / l })
  for i = 0, 2 do for j = 1, 3 do m[i * 3 + j] = m[i * 3 + j] * s[j] end end
  return { m = m, t = { p[1], p[2], p[3] } }
end

-- world matrix of every node, over = { [node] = { translation, rotation, scale } } while animated
local function worlds(g, over)
  local W = {}
  local function get(i, depth)
    if W[i] then return W[i] end
    local n, o = g.json.nodes[i], over and over[i] or {}
    local w
    if n.matrix and not next(o) then w = fromList(n.matrix) else
      w = fromTRS(o.translation or n.translation or { 0, 0, 0 }, o.rotation or n.rotation or { 0, 0, 0, 1 }, o.scale or n.scale or { 1, 1, 1 })
    end
    if g.parent[i] and depth < 200 then w = mul(get(g.parent[i], depth + 1), w) end
    W[i] = w
    return w
  end
  for i = 1, #g.json.nodes do get(i, 0) end
  return W
end

-- ---- looks: a texture or a plain color ----

local function srgb(v)
  v = max(0, min(1, v))
  return v <= 0.0031308 and v * 12.92 or 1.055 * v ^ (1 / 2.4) - 0.055
end

local function lookOf(g, color, image)
  local r, gr, b = floor(srgb(color[1]) * 255 + 0.5), floor(srgb(color[2]) * 255 + 0.5), floor(srgb(color[3]) * 255 + 0.5)
  local key = (image or -1) .. ":" .. r .. "," .. gr .. "," .. b
  if not g.looks[key] then
    g.looks[key] = { image = image, r = r, g = gr, b = b }
    table.insert(g.looks, g.looks[key])
  end
  return g.looks[key]
end

local function material(g, i)
  local m = i and g.json.materials and g.json.materials[i + 1] or {}
  local old = m.extensions and m.extensions.KHR_materials_pbrSpecularGlossiness
  local p = m.pbrMetallicRoughness or old and { baseColorFactor = old.diffuseFactor, baseColorTexture = old.diffuseTexture } or {}
  local out = { color = p.baseColorFactor or { 1, 1, 1, 1 }, double = m.doubleSided }
  local t = p.baseColorTexture
  local tex = t and g.json.textures and g.json.textures[t.index + 1]
  if tex then
    out.image = tex.source
    for _, e in pairs(tex.extensions or {}) do out.image = out.image or e.source end
    out.set = t.texCoord or 0
    out.move = t.extensions and t.extensions.KHR_texture_transform
  end
  return out
end

-- ---- faces ----

local function normal(V, a, b, c)
  a, b, c = V[a], V[b], V[c]
  local x1, y1, z1, x2, y2, z2 = b[1] - a[1], b[2] - a[2], b[3] - a[3], c[1] - a[1], c[2] - a[2], c[3] - a[3]
  local x, y, z = y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2
  local l = sqrt(x * x + y * y + z * z)
  if l < 1e-14 then return nil end
  return { x / l, y / l, z / l }
end
local function dot(a, b) return a[1] * b[1] + a[2] * b[2] + a[3] * b[3] end

-- files only hold triangles. Two flat ones that share their longest edge were a rectangle before
local function quads(o)
  local V, F = o.verts, o.faces
  local edges, list, N = {}, {}, {}
  for fi, f in ipairs(F) do
    N[fi] = normal(V, f.v[1], f.v[2], f.v[3])
    for k = 1, 3 do edges[f.v[k] .. ">" .. f.v[k % 3 + 1]] = { fi, k } end
  end
  for fi, f in ipairs(F) do
    for k = 1, 3 do
      local a, b = f.v[k], f.v[k % 3 + 1]
      local e = a < b and edges[b .. ">" .. a]
      if e and e[1] ~= fi and N[fi] and N[e[1]] and dot(N[fi], N[e[1]]) > 0.9999 and F[e[1]].look == f.look then
        local p, q = V[a], V[b]
        list[#list + 1] = { fi, k, e[1], e[2], (p[1] - q[1]) ^ 2 + (p[2] - q[2]) ^ 2 + (p[3] - q[3]) ^ 2, #list }
      end
    end
  end
  table.sort(list, function(x, y) if abs(x[5] - y[5]) > 1e-9 then return x[5] > y[5] end return x[6] < y[6] end)
  local used, new = {}, {}
  local function near(f, i, h, j)
    if not f.uv or not h.uv then return not f.uv and not h.uv end
    return abs(f.uv[i][1] - h.uv[j][1]) < 1e-4 and abs(f.uv[i][2] - h.uv[j][2]) < 1e-4
  end
  for _, e in ipairs(list) do
    local f, h = F[e[1]], F[e[3]]
    local a, b, c = e[2], e[2] % 3 + 1, (e[2] + 1) % 3 + 1
    local hb, ha, d = e[4], e[4] % 3 + 1, (e[4] + 1) % 3 + 1
    if not used[f] and not used[h] and near(f, a, h, ha) and near(f, b, h, hb) then
      local v = { f.v[a], h.v[d], f.v[b], f.v[c] }
      local ok = v[2] ~= v[4]
      for k = 1, 4 do
        local n = ok and normal(V, v[k], v[k % 4 + 1], v[(k + 1) % 4 + 1])
        if not n or dot(n, N[e[1]]) < 0.9 then ok = false end
      end
      if ok then
        used[f], used[h] = { v = v, uv = f.uv and { f.uv[a], h.uv[d], f.uv[b], f.uv[c] }, look = f.look }, true
      end
    end
  end
  for _, f in ipairs(F) do
    local u = used[f]
    if u ~= true then new[#new + 1] = u or f end
  end
  o.faces = new
end

local function points(g, prim)
  local i = prim.attributes.POSITION
  g.points[i] = g.points[i] or rows(g, i)
  return g.points[i]
end

local function addPrimitive(g, o, prim, place, flip)
  local mode = prim.mode or 4
  if mode < 4 or not prim.attributes or not prim.attributes.POSITION then return end
  local P = points(g, prim)
  local mat = material(g, prim.material)
  local set = mat.image and prim.attributes["TEXCOORD_" .. (mat.move and mat.move.texCoord or mat.set)]
  local UV = set and rows(g, set)
  local C = prim.attributes.COLOR_0 and rows(g, prim.attributes.COLOR_0)
  local idx = {}
  if prim.indices then for i, r in ipairs(rows(g, prim.indices)) do idx[i] = r[1] + 1 end else for i = 1, #P do idx[i] = i end end
  if mat.double then o.doubleSided = true end
  if UV and mat.move then
    local off, sc = mat.move.offset or { 0, 0 }, mat.move.scale or { 1, 1 }
    local c, s = math.cos(mat.move.rotation or 0), math.sin(mat.move.rotation or 0)
    for _, q in ipairs(UV) do
      local x, y = q[1] * sc[1], q[2] * sc[2]
      q[1], q[2] = x * c + y * s + off[1], y * c - x * s + off[2]
    end
  end
  -- points that were split for their normals or uvs become one again
  local mn, step, map = o.mn, 50000 / o.size, {}
  local part = o.prims
  local function point(i)
    if map[i] then return map[i] end
    local p = P[i] or error("index")
    local key = string.format("%d %d %d", floor((p[1] - mn[1]) * step + 0.5), floor((p[2] - mn[2]) * step + 0.5), floor((p[3] - mn[3]) * step + 0.5))
    if not part[key] then
      o.verts[#o.verts + 1] = { place(p, i) }
      part[key] = #o.verts
    end
    map[i] = part[key]
    return map[i]
  end
  local function face(a, b, c)
    if flip then b, c = c, b end
    local v = { point(a), point(b), point(c) }
    if v[1] == v[2] or v[2] == v[3] or v[3] == v[1] or not normal(o.verts, v[1], v[2], v[3]) then return end
    local f = { v = v }
    local color = mat.color
    if C then
      color = {}
      for k = 1, 3 do color[k] = mat.color[k] * (C[a][k] + C[b][k] + C[c][k]) / 3 end
    end
    if UV then
      -- a texture that repeats: back into the picture as far as it goes
      local u, w = floor(min(UV[a][1], UV[b][1], UV[c][1]) + 1e-4), floor(min(UV[a][2], UV[b][2], UV[c][2]) + 1e-4)
      f.uv = {}
      for k, i in ipairs({ a, b, c }) do f.uv[k] = { max(0, min(1, UV[i][1] - u)), max(0, min(1, UV[i][2] - w)) } end
    end
    f.look = lookOf(g, color, UV and mat.image)
    o.faces[#o.faces + 1] = f
    g.faces = g.faces + 1
  end
  if mode == 4 then for i = 1, #idx - 2, 3 do face(idx[i], idx[i + 1], idx[i + 2]) end
  elseif mode == 5 then for i = 1, #idx - 2 do if i % 2 == 1 then face(idx[i], idx[i + 1], idx[i + 2]) else face(idx[i + 1], idx[i], idx[i + 2]) end end
  else for i = 2, #idx - 1 do face(idx[1], idx[i], idx[i + 1]) end end
end

local function det(m)
  return m[1] * (m[5] * m[9] - m[6] * m[8]) - m[2] * (m[4] * m[9] - m[6] * m[7]) + m[3] * (m[4] * m[8] - m[5] * m[7])
end

-- ---- animation ----

local function sampler(g, s)
  local T, V = rows(g, s.input), rows(g, s.output)
  local how = s.interpolation or "LINEAR"
  return function(t, turns)
    local n = #T
    local i = 1
    while i < n and T[i + 1][1] <= t + 1e-6 do i = i + 1 end
    local cubic = how == "CUBICSPLINE"
    local function val(k) return V[cubic and k * 3 - 1 or k] end
    if i == n or t <= T[1][1] or how == "STEP" then return val(i) end
    local a, b, h = val(i), val(i + 1), T[i + 1][1] - T[i][1]
    local x, out = (t - T[i][1]) / h, {}
    local sign = 1
    if turns and not cubic then
      local d = 0
      for k = 1, 4 do d = d + a[k] * b[k] end
      if d < 0 then sign = -1 end
    end
    for k = 1, #a do
      if cubic then
        local q, c = x * x, x * x * x
        out[k] = (2 * c - 3 * q + 1) * a[k] + (c - 2 * q + x) * h * V[i * 3][k] + (3 * q - 2 * c) * b[k] + (c - q) * h * V[i * 3 + 1][k]
      else out[k] = a[k] + (b[k] * sign - a[k]) * x end
    end
    return out
  end, T, how
end

local RATES = { 8, 10, 12, 15, 20, 24, 25, 30, 60 }

-- where part L is, as a pose around its pivot
local function poseFrom(L, P)
  local m, k = L.m, anim.rest()
  for j = 1, 3 do k.s[j] = sqrt(m[j] ^ 2 + m[3 + j] ^ 2 + m[6 + j] ^ 2) end
  local R = {}
  for i = 0, 2 do for j = 1, 3 do R[i * 3 + j] = m[i * 3 + j] / max(1e-9, k.s[j]) end end
  k.r = anim.matq(R)
  local x, y, z = anim.move(L, P[1], P[2], P[3])
  k.p = { x - P[1], y - P[2], z - P[3] }
  return k
end

local function off(a, b, size)
  local d = 0
  for i = 1, 3 do d = max(d, abs(a.p[i] - b.p[i]) / (size * 0.002), abs(a.s[i] - b.s[i]) / 0.005) end
  local q = abs(a.r[1] * b.r[1] + a.r[2] * b.r[2] + a.r[3] * b.r[3] + a.r[4] * b.r[4])
  return max(d, (1 - q) / 1e-5)
end

-- as few keys as possible: a new one only where the curve is not there yet
local function fitKeys(poses, len, loop, size, hold)
  local clip = { len = len, loop = loop, tracks = {} }
  local still = true
  for f = 1, len do if off(poses[f], anim.rest(), size) > 1 then still = false break end end
  if still then return nil end
  if hold then
    for f = 1, len do if f == 1 or off(poses[f], poses[f - 1], size) > 1 then anim.setKey(clip, "x", f, poses[f], "step") end end
    return clip.tracks.x
  end
  anim.setKey(clip, "x", 1, poses[1])
  if not loop then anim.setKey(clip, "x", len, poses[len]) end
  while true do
    local add, worst, at = {}, 1, nil
    for f = 1, len do
      if anim.keyAt(clip, "x", f) then
        if at then add[#add + 1] = at end
        worst, at = 1, nil
      else
        local d = off(poses[f], anim.sample(clip, "x", f), size)
        if d > worst then worst, at = d, f end
      end
    end
    if at then add[#add + 1] = at end
    if #add == 0 then return clip.tracks.x end
    for _, f in ipairs(add) do anim.setKey(clip, "x", f, poses[f]) end
  end
end

local function clips(g, objs, W0, size)
  local out = {}
  for ai, a in ipairs(g.json.animations or {}) do
    local chans, last, times, hold = {}, 0, {}, true
    for _, c in ipairs(a.channels) do
      if c.target.node and c.target.path ~= "weights" then
        local fn, T, how = sampler(g, a.samplers[c.sampler + 1])
        chans[#chans + 1] = { node = c.target.node + 1, path = c.target.path, fn = fn }
        if how ~= "STEP" then hold = false end
        for _, t in ipairs(T) do times[t[1]] = true last = max(last, t[1]) end
      end
    end
    if #chans > 0 then
      local x = a.extras or {}
      local fps = tonumber(x.fps)
      for _, r in ipairs(fps and {} or RATES) do
        local all = true
        for t in pairs(times) do if abs(t * r - floor(t * r + 0.5)) > 0.03 then all = false break end end
        if all then fps = r break end
      end
      fps = max(1, min(60, floor(fps or 30)))
      local len = max(1, min(998, floor(last * fps + 0.5)))
      local poses = {}
      for f = 1, len + 1 do
        local over = {}
        for _, c in ipairs(chans) do
          over[c.node] = over[c.node] or {}
          over[c.node][c.path] = c.fn(min(last, (f - 1) / fps), c.path == "rotation")
        end
        local W, D = worlds(g, over), {}
        for i, o in ipairs(objs) do D[i] = o.back and mul(W[o.node], o.back) or nil end
        poses[f] = {}
        for i, o in ipairs(objs) do
          local L = D[i]
          local up = o.up and D[o.up] and inverse(D[o.up])
          if L and up then L = mul(up, L) end
          poses[f][i] = L and poseFrom(L, o.pivot) or anim.rest()
        end
      end
      local loop = x.loop
      if loop == nil then
        loop = len > 1
        for i = 1, #objs do if off(poses[1][i], poses[len + 1][i], size) > 2 then loop = false break end end
      end
      if not loop then len = len + 1 end
      local c = { name = a.name and a.name ~= "" and a.name or tr("Anim") .. " " .. ai, fps = fps, len = len, loop = loop, tracks = {} }
      for i = 1, #objs do
        local mine = {}
        for f = 1, len do mine[f] = poses[f][i] end
        c.tracks[i] = fitKeys(mine, len, loop, size, hold)
      end
      out[#out + 1] = c
    end
  end
  return out
end

-- ---- file ----

I.LIMIT = 30000

-- { objs, looks, clips }. Faces have uv from 0 to 1 and a look, objs[i].up is the number of the parent
-- nil and a message when it can't
function I.import(path)
  local f = io.open(path, "rb")
  if not f then return nil, tr("Could not open %s", path) end
  local s = f:read("a")
  f:close()
  if s:sub(1, 4) ~= "glTF" or #s < 20 or string.unpack("<I4", s, 5) ~= 2 then return nil, tr("This is not a .glb file") end
  local g = { looks = {}, parent = {}, points = {}, faces = 0, bin = "" }
  local at = 13
  while at + 8 <= #s do
    local n, kind = string.unpack("<I4c4", s, at)
    if kind == "JSON" then g.json = decode(s:sub(at + 8, at + 7 + n)) elseif kind == "BIN\0" and g.bin == "" then g.bin = s:sub(at + 8, at + 7 + n) end
    at = at + 8 + n
  end
  local J = g.json
  for _, e in ipairs(J.extensionsRequired or {}) do
    if e:find("draco") or e:find("meshopt") or e:find("basisu") then return nil, tr("This file is compressed (%s), export it without compression", e) end
  end
  for _, b in ipairs(J.buffers or {}) do if b.uri then return nil, tr("The data is in other files, export it as one .glb") end end
  J.nodes = J.nodes or {}
  for i, n in ipairs(J.nodes) do for _, c in ipairs(n.children or {}) do g.parent[c + 1] = i end end
  -- only what is in the scene
  local seen, order = {}, {}
  local function visit(i)
    if seen[i] or not J.nodes[i] then return end
    seen[i] = true
    order[#order + 1] = i
    for _, c in ipairs(J.nodes[i].children or {}) do visit(c + 1) end
  end
  local scene = J.scenes and J.scenes[(J.scene or 0) + 1]
  if scene then for _, i in ipairs(scene.nodes or {}) do visit(i + 1) end else for i = 1, #J.nodes do if not g.parent[i] then visit(i) end end end

  local count = 0
  for _, i in ipairs(order) do
    for _, p in ipairs(J.nodes[i].mesh and J.meshes[J.nodes[i].mesh + 1].primitives or {}) do
      local a = J.accessors[(p.indices or p.attributes.POSITION) + 1]
      count = count + (a and a.count or 0) // 3
    end
  end
  if count > I.LIMIT then return nil, tr("This model has %d triangles, it has to be under %d", count, I.LIMIT) end

  local W, objs, of, bones = worlds(g), {}, {}, false
  for _, i in ipairs(order) do
    local n = J.nodes[i]
    local m = n.mesh and J.meshes[n.mesh + 1]
    if m then
      local w = W[i]
      local o = { name = n.name or m.name or tr("Object"), verts = {}, faces = {}, prims = {}, node = i, pivot = { w.t[1], w.t[2], w.t[3] } }
      local skin = n.skin and J.skins[n.skin + 1]
      local joints
      if skin then
        bones, joints = true, {}
        local inv = skin.inverseBindMatrices and rows(g, skin.inverseBindMatrices)
        for k, j in ipairs(skin.joints) do joints[k] = inv and mul(W[j + 1], fromList(inv[k])) or W[j + 1] end
      end
      local low, size = { math.huge, math.huge, math.huge }, 1e-9
      for pass = 1, 2 do
        for _, prim in ipairs(m.primitives) do
          for _, p in ipairs(prim.attributes.POSITION and points(g, prim) or {}) do
            for k = 1, 3 do if pass == 1 then low[k] = min(low[k], p[k]) else size = max(size, p[k] - low[k]) end end
          end
        end
      end
      o.mn, o.size = low, size
      for _, prim in ipairs(m.primitives) do
        local place = function(p) return anim.move(w, p[1], p[2], p[3]) end
        if joints and prim.attributes.JOINTS_0 then
          local Jo, We = rows(g, prim.attributes.JOINTS_0), rows(g, prim.attributes.WEIGHTS_0)
          place = function(p, vi)
            local x, y, z, all = 0, 0, 0, 0
            for k = 1, 4 do
              local b, q = joints[Jo[vi][k] + 1], We[vi][k]
              if b and q > 0 then
                local a1, a2, a3 = anim.move(b, p[1], p[2], p[3])
                x, y, z, all = x + a1 * q, y + a2 * q, z + a3 * q, all + q
              end
            end
            if all < 1e-6 then return anim.move(w, p[1], p[2], p[3]) end
            return x / all, y / all, z / all
          end
        end
        addPrimitive(g, o, prim, place, not joints and det(w.m) < 0)
      end
      if joints then o.pivot = nil else o.back = inverse(w) end
      o.prims, o.mn, o.size = nil, nil, nil
      if #o.faces > 0 then
        quads(o)
        objs[#objs + 1] = o
        of[i] = #objs
      end
    end
  end
  if #objs == 0 then return nil, tr("No faces found in the file") end
  local mn, mx = math.huge, -math.huge
  for _, o in ipairs(objs) do
    for _, p in ipairs(o.verts) do mn, mx = min(mn, p[1], p[2], p[3]), max(mx, p[1], p[2], p[3]) end
    local p = g.parent[o.node]
    while p and not of[p] do p = g.parent[p] end
    if o.back and p and objs[of[p]].back then o.up = of[p] end
  end
  local moves = clips(g, objs, W, max(1e-6, mx - mn))
  for _, l in ipairs(g.looks) do
    local im = l.image and J.images and J.images[l.image + 1]
    local v = im and im.bufferView and J.bufferViews[im.bufferView + 1]
    if v then
      local b = (v.byteOffset or 0) + 1
      l.bytes, l.ext = g.bin:sub(b, b + v.byteLength - 1), (im.mimeType or "image/png"):match("/(%w+)")
    end
  end
  for _, o in ipairs(objs) do o.node, o.back = nil, nil end
  return { objs = objs, looks = g.looks, clips = moves, bones = bones }
end

-- ---- texture ----

local function picture(bytes, ext, n)
  local path = app.fs.joinPath(app.fs.tempPath, "aseprite3d_import" .. n .. "." .. (ext == "jpeg" and "jpg" or ext))
  local f = io.open(path, "wb")
  if not f then return nil end
  f:write(bytes)
  f:close()
  local ok, img = pcall(function() return Image { fromFile = path } end)
  if not ok or not img then return nil end
  if img.colorMode ~= ColorMode.RGB then
    local spr = Sprite { fromFile = path }
    img = Image(spr.width, spr.height, ColorMode.RGB)
    img:drawSprite(spr, 1)
    spr:close()
  end
  return img
end

-- one picture with every texture of the file in it. Looks get x, y, w, h.
-- Plain colors get a small square when swatch is true. nil when there is nothing to draw
function I.atlas(looks, limit, swatch)
  local loaded, list = {}, {}
  for i, l in ipairs(looks) do
    l.w = nil
    local img
    if l.bytes then
      if loaded[l.image] == nil then
        img = picture(l.bytes, l.ext, i) or false
        if img and max(img.width, img.height) > limit then
          local k = limit / max(img.width, img.height)
          img:resize(max(1, floor(img.width * k)), max(1, floor(img.height * k)))
        end
        loaded[l.image] = img
      end
      img = loaded[l.image] and loaded[l.image]:clone()
      if img and (l.r < 255 or l.g < 255 or l.b < 255) then
        local pc = app.pixelColor
        for it in img:pixels() do
          local p = it()
          it(pc.rgba(pc.rgbaR(p) * l.r // 255, pc.rgbaG(p) * l.g // 255, pc.rgbaB(p) * l.b // 255, pc.rgbaA(p)))
        end
      end
    elseif swatch then
      img = Image(8, 8, ColorMode.RGB)
      img:clear(Color { r = l.r, g = l.g, b = l.b, a = 255 })
    end
    if img then
      l.w, l.h = img.width, img.height
      list[#list + 1] = { l = l, img = img }
    end
  end
  if #list == 0 then return nil end
  table.sort(list, function(a, b) if a.l.h ~= b.l.h then return a.l.h > b.l.h end return a.l.w > b.l.w end)
  local area, wide = 0, 0
  for _, e in ipairs(list) do area, wide = area + e.l.w * e.l.h, max(wide, e.l.w) end
  local W = wide
  while W * W < area do W = W * 2 end
  local x, y, row, right = 0, 0, 0, 0
  for _, e in ipairs(list) do
    if x + e.l.w > W then x, y, row = 0, y + row, 0 end
    e.l.x, e.l.y = x, y
    x, row = x + e.l.w, max(row, e.l.h)
    right = max(right, x)
  end
  local out = Image(right, y + row, ColorMode.RGB)
  for _, e in ipairs(list) do out:drawImage(e.img, Point(e.l.x, e.l.y)) end
  return out
end

return I

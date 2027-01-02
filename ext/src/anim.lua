local A = {}

-- Every object is a rigid part. A pose is an offset, a rotation (quaternion) and a scale around its origin,
-- on top of the modeled position, and it carries the parts parented to it.
-- clip = { name, len, fps, loop, tracks = { ["id"] = { { f, p, r, s, e }, ... } } }, frames start at 1
-- The "paint" track has keys with tex, the sprite frame that is the texture from there on.

local sqrt = math.sqrt

local function qmul(a, b)
  return {
    a[4] * b[1] + a[1] * b[4] + a[2] * b[3] - a[3] * b[2],
    a[4] * b[2] - a[1] * b[3] + a[2] * b[4] + a[3] * b[1],
    a[4] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[4],
    a[4] * b[4] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
  }
end
local function qconj(q) return { -q[1], -q[2], -q[3], q[4] } end
local function qnorm(q)
  local l = sqrt(q[1] * q[1] + q[2] * q[2] + q[3] * q[3] + q[4] * q[4])
  if l < 1e-9 then return { 0, 0, 0, 1 } end
  return { q[1] / l, q[2] / l, q[3] / l, q[4] / l }
end
local function qmat(q)
  local x, y, z, w = q[1], q[2], q[3], q[4]
  return {
    1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w),
    2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w),
    2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y),
  }
end
local function matq(m)
  local t = m[1] + m[5] + m[9]
  if t > 0 then
    local s = sqrt(t + 1) * 2
    return qnorm { (m[8] - m[6]) / s, (m[3] - m[7]) / s, (m[4] - m[2]) / s, s / 4 }
  elseif m[1] > m[5] and m[1] > m[9] then
    local s = sqrt(1 + m[1] - m[5] - m[9]) * 2
    return qnorm { s / 4, (m[2] + m[4]) / s, (m[3] + m[7]) / s, (m[8] - m[6]) / s }
  elseif m[5] > m[9] then
    local s = sqrt(1 + m[5] - m[1] - m[9]) * 2
    return qnorm { (m[2] + m[4]) / s, s / 4, (m[6] + m[8]) / s, (m[3] - m[7]) / s }
  end
  local s = sqrt(1 + m[9] - m[1] - m[5]) * 2
  return qnorm { (m[3] + m[7]) / s, (m[6] + m[8]) / s, s / 4, (m[4] - m[2]) / s }
end
A.qmul, A.matq, A.qmat = qmul, matq, qmat

local function mul(a, b)
  local r = {}
  for i = 0, 2 do
    for j = 1, 3 do r[i * 3 + j] = a[i * 3 + 1] * b[j] + a[i * 3 + 2] * b[3 + j] + a[i * 3 + 3] * b[6 + j] end
  end
  return r
end
local function apply(m, x, y, z)
  return m[1] * x + m[2] * y + m[3] * z, m[4] * x + m[5] * y + m[6] * z, m[7] * x + m[8] * y + m[9] * z
end
local function inverse(m)
  local a, b, c, d, e, f, g, h, i = table.unpack(m)
  local A1, B1, C1 = e * i - f * h, f * g - d * i, d * h - e * g
  local det = a * A1 + b * B1 + c * C1
  if math.abs(det) < 1e-12 then return nil end
  return { A1 / det, (c * h - b * i) / det, (b * f - c * e) / det,
    B1 / det, (a * i - c * g) / det, (c * d - a * f) / det,
    C1 / det, (b * g - a * h) / det, (a * e - b * d) / det }
end

A.inverse = inverse

-- mesh.full, which gives mirrored objects their other half
local full = function(o) return o end
function A.init(f) full = f end

function A.rest() return { p = { 0, 0, 0 }, r = { 0, 0, 0, 1 }, s = { 1, 1, 1 } } end
local function copyPose(k)
  return { p = { k.p[1], k.p[2], k.p[3] }, r = { k.r[1], k.r[2], k.r[3], k.r[4] }, s = { k.s[1], k.s[2], k.s[3] }, tex = k.tex }
end
A.copyPose = copyPose

-- ---- objects ----

-- copies get their own id, parents that are gone are forgotten
function A.ensure(model)
  local seen, top = {}, 0
  for _, o in ipairs(model.objects) do if o.id then top = math.max(top, o.id) end end
  model.lastId = math.max(model.lastId or 0, top)
  for _, o in ipairs(model.objects) do
    if not o.id or seen[o.id] then
      model.lastId = model.lastId + 1
      o.id = model.lastId
    end
    seen[o.id] = o
  end
  for _, o in ipairs(model.objects) do if o.parent and (not seen[o.parent] or o.parent == o.id) then o.parent = nil end end
  for _, c in ipairs(model.anims or {}) do
    for id in pairs(c.tracks) do if id ~= "paint" and not seen[tonumber(id)] then c.tracks[id] = nil end end
  end
  return seen
end

function A.byId(model)
  local m = {}
  for _, o in ipairs(model.objects) do if o.id then m[o.id] = o end end
  return m
end

function A.origin(o)
  if o.pivot then return o.pivot end
  local mn, mx = { math.huge, math.huge, math.huge }, { -math.huge, -math.huge, -math.huge }
  for _, p in ipairs(o.verts) do
    for k = 1, 3 do mn[k], mx[k] = math.min(mn[k], p[k]), math.max(mx[k], p[k]) end
  end
  return { (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2, (mn[3] + mx[3]) / 2 }
end

function A.isUnder(model, o, id)
  local ids, n = A.byId(model), 0
  while o and o.parent and n < 100 do
    if o.parent == id then return true end
    o, n = ids[o.parent], n + 1
  end
  return false
end

-- the list plus everything parented to it
function A.withKids(model, list)
  local out, have = {}, {}
  for _, o in ipairs(list) do have[o] = true end
  for _, o in ipairs(model.objects) do
    local take = have[o]
    for _, t in ipairs(list) do if not take and t.id and A.isUnder(model, o, t.id) then take = true end end
    if take then out[#out + 1] = o end
  end
  return out
end

-- parents first, for the timeline
function A.tree(model)
  local out, kids, ids = {}, {}, A.byId(model)
  for i, o in ipairs(model.objects) do
    local p = o.parent and ids[o.parent] and o.parent or 0
    kids[p] = kids[p] or {}
    table.insert(kids[p], { o = o, i = i })
  end
  local function walk(p, depth)
    for _, e in ipairs(kids[p] or {}) do
      out[#out + 1] = { o = e.o, i = e.i, depth = depth }
      if e.o.id and depth < 100 then walk(e.o.id, depth + 1) end
    end
  end
  walk(0, 0)
  return out
end

-- ---- clips and keys ----

function A.newClip(model, name)
  model.anims = model.anims or {}
  local used = {}
  for _, c in ipairs(model.anims) do used[c.name] = true end
  local n, base = name, name
  local i = 2
  while used[n] do n, i = base .. " " .. i, i + 1 end
  local c = { name = n, len = 24, fps = 12, loop = true, tracks = {} }
  table.insert(model.anims, c)
  return c, #model.anims
end

function A.keys(clip, id) return clip.tracks[tostring(id)] or {} end

function A.keyAt(clip, id, f)
  for i, k in ipairs(A.keys(clip, id)) do if k.f == f then return k, i end end
end

function A.setKey(clip, id, f, pose, ease)
  local t = tostring(id)
  clip.tracks[t] = clip.tracks[t] or {}
  local list = clip.tracks[t]
  local old, i = A.keyAt(clip, id, f)
  local k = copyPose(pose)
  k.f, k.e = f, ease or old and old.e or "smooth"
  if old then list[i] = k else
    list[#list + 1] = k
    table.sort(list, function(a, b) return a.f < b.f end)
  end
  return k
end

function A.delKey(clip, id, f)
  local _, i = A.keyAt(clip, id, f)
  if not i then return false end
  local t = tostring(id)
  table.remove(clip.tracks[t], i)
  if #clip.tracks[t] == 0 then clip.tracks[t] = nil end
  return true
end

-- move keys by df frames. keys = list of { id, f }. A moved key replaces one that is in its way
function A.moveKeys(clip, keys, df)
  local taken = {}
  for _, k in ipairs(keys) do
    local key = A.keyAt(clip, k[1], k[2])
    if key then
      A.delKey(clip, k[1], k[2])
      taken[#taken + 1] = { k[1], key }
    end
  end
  local out = {}
  for _, t in ipairs(taken) do
    local f = math.max(1, math.min(clip.len, t[2].f + df))
    A.setKey(clip, t[1], f, t[2], t[2].e)
    out[#out + 1] = { t[1], f }
  end
  return out
end

function A.hasPaint(model)
  for _, c in ipairs(model.anims or {}) do if #A.keys(c, "paint") > 0 then return true end end
  return false
end

-- the paint key that is on screen at f, nil before the first one
function A.paintAt(clip, f)
  local now
  for _, k in ipairs(A.keys(clip, "paint")) do if k.f <= f then now = k end end
  return now
end

-- how many keys use a sprite frame as their texture
function A.paintUses(model, tex)
  local n = 0
  for _, c in ipairs(model.anims or {}) do
    for _, k in ipairs(A.keys(c, "paint")) do if k.tex == tex then n = n + 1 end end
  end
  return n
end

-- every frame that has a key, sorted
function A.keyFrames(clip)
  local set, out = {}, {}
  for _, list in pairs(clip.tracks) do for _, k in ipairs(list) do set[k.f] = true end end
  for f in pairs(set) do out[#out + 1] = f end
  table.sort(out)
  return out
end

-- slope at a key that never overshoots
local function slope(v0, v1, v2, t0, t1, t2)
  local a, b = (v1 - v0) / (t1 - t0), (v2 - v1) / (t2 - t1)
  if a * b <= 0 then return 0 end
  local m = (v2 - v0) / (t2 - t0)
  local top = 3 * math.min(math.abs(a), math.abs(b))
  return math.max(-top, math.min(top, m))
end

-- the same without the brake: a spline swings past a key instead of stopping there
local function free(v0, v1, v2, t0, t1, t2) return (v2 - v0) / (t2 - t0) end

local function channel(k0, k1, k2, k3, t0, t1, t2, t3, n, f, key)
  local h = t2 - t1
  local t = (f - t1) / h
  local out = {}
  local s0, s2, s3 = 1, 1, 1
  if key == "r" then
    local function d(a, b) return a[1] * b[1] + a[2] * b[2] + a[3] * b[3] + a[4] * b[4] end
    if k0 and d(k0.r, k1.r) < 0 then s0 = -1 end
    if d(k1.r, k2.r) < 0 then s2 = -1 end
    if k3 then s3 = d(k2.r, k3.r) < 0 and -s2 or s2 end
  end
  for i = 1, n do
    local a, b = k1[key][i], k2[key][i] * s2
    if k1.e == "linear" then
      out[i] = a + (b - a) * t
    else
      local spline = k1.e == "spline"
      local way, last = spline and free or slope, spline and b - a or 0
      local m1 = k0 and way(k0[key][i] * s0, a, b, t0, t1, t2) * h or last
      local m2 = k3 and way(a, b, k3[key][i] * s3, t1, t2, t3) * h or last
      local t_2, t_3 = t * t, t * t * t
      out[i] = (2 * t_3 - 3 * t_2 + 1) * a + (t_3 - 2 * t_2 + t) * m1 + (3 * t_2 - 2 * t_3) * b + (t_3 - t_2) * m2
    end
  end
  return out
end

-- a looping clip goes from the last key back to the first one, len frames later
function A.sample(clip, id, f)
  local keys = A.keys(clip, id)
  local n = #keys
  if n == 0 then return nil end
  if n == 1 then return copyPose(keys[1]) end
  local len = clip.len
  local function at(i)
    if i >= 1 and i <= n then return keys[i], keys[i].f end
    if not clip.loop then return nil end
    if i < 1 then return keys[i + n], keys[i + n].f - len end
    return keys[i - n], keys[i - n].f + len
  end
  local i = 0
  while i < n and keys[i + 1].f <= f do i = i + 1 end
  local k1, t1 = at(i)
  local k2, t2 = at(i + 1)
  if not k1 then return copyPose(k2) end
  if not k2 or k1.e == "step" or t2 - t1 < 1e-6 then return copyPose(k1) end
  local k0, t0 = at(i - 1)
  local k3, t3 = at(i + 2)
  if k0 and t1 - t0 < 1e-6 then k0 = nil end
  if k3 and t3 - t2 < 1e-6 then k3 = nil end
  return {
    p = channel(k0, k1, k2, k3, t0, t1, t2, t3, 3, f, "p"),
    r = qnorm(channel(k0, k1, k2, k3, t0, t1, t2, t3, 4, f, "r")),
    s = channel(k0, k1, k2, k3, t0, t1, t2, t3, 3, f, "s"),
  }
end

function A.poseOf(clip, id, f, tmp)
  return tmp and tmp[id] and copyPose(tmp[id]) or clip and A.sample(clip, id, f) or A.rest()
end

-- world matrix of every part: m (3x3), t, q (rotation only)
function A.matrices(model, clip, f, tmp)
  local ids, W = A.byId(model), {}
  local function get(o, depth)
    if W[o.id] then return W[o.id] end
    local k, P = A.poseOf(clip, o.id, f, tmp), A.origin(o)
    local m = qmat(k.r)
    for i = 0, 2 do for j = 1, 3 do m[i * 3 + j] = m[i * 3 + j] * k.s[j] end end
    local x, y, z = apply(m, P[1], P[2], P[3])
    local w = { m = m, t = { P[1] + k.p[1] - x, P[2] + k.p[2] - y, P[3] + k.p[3] - z }, q = k.r }
    local parent = o.parent and ids[o.parent]
    if parent and depth < 100 then
      local pw = get(parent, depth + 1)
      local tx, ty, tz = apply(pw.m, w.t[1], w.t[2], w.t[3])
      w = { m = mul(pw.m, m), t = { tx + pw.t[1], ty + pw.t[2], tz + pw.t[3] }, q = qmul(pw.q, k.r) }
    end
    W[o.id] = w
    return w
  end
  for _, o in ipairs(model.objects) do get(o, 0) end
  return W
end

function A.move(w, x, y, z)
  x, y, z = apply(w.m, x, y, z)
  return x + w.t[1], y + w.t[2], z + w.t[3]
end

function A.toRest(w, p)
  local inv = inverse(w.m)
  if not inv then return { p[1], p[2], p[3] } end
  return { apply(inv, p[1] - w.t[1], p[2] - w.t[2], p[3] - w.t[3]) }
end

-- a model with moved points that shares its faces with the real one
function A.posed(model, clip, f, tmp)
  local W = A.matrices(model, clip, f, tmp)
  local out = { objects = {}, of = {} }
  for i, o in ipairs(model.objects) do
    local w = W[o.id]
    local m, t = w.m, w.t
    local verts = {}
    local o, real = full(o), o
    for vi, p in ipairs(o.verts) do
      local x, y, z = apply(m, p[1], p[2], p[3])
      verts[vi] = { x + t[1], y + t[2], z + t[3] }
    end
    out.objects[i] = { verts = verts, faces = o.faces, doubleSided = o.doubleSided, hidden = o.hidden, source = o.source, nv = o.nv, nf = o.nf }
    out.of[real] = out.objects[i]
  end
  return out, W
end

-- ---- posing with the normal transform tools ----
-- They only know how to move points, so each part gives them its origin and six points around it.

function A.grab(model, clip, f, tmp, list)
  local ids = A.byId(model)
  local W = A.matrices(model, clip, f, tmp)
  local info, probes = {}, {}
  for _, o in ipairs(list) do
    local under = false
    for _, t in ipairs(list) do if t ~= o and A.isUnder(model, o, t.id) then under = true end end
    if not under then
      local w, P = W[o.id], A.origin(o)
      local x, y, z = apply(w.m, P[1], P[2], P[3])
      x, y, z = x + w.t[1], y + w.t[2], z + w.t[3]
      local h = 0.1
      for _, p in ipairs(o.verts) do
        h = math.max(h, math.abs(p[1] - P[1]), math.abs(p[2] - P[2]), math.abs(p[3] - P[3]))
      end
      h = math.min(h, 0.5)
      local parent = o.parent and ids[o.parent] and W[o.parent]
      info[#info + 1] = { id = o.id, P = { P[1], P[2], P[3] }, h = h, first = #probes, parent = parent, pose = A.poseOf(clip, o.id, f, tmp), q = w.q }
      probes[#probes + 1] = { x, y, z }
      for a = 1, 3 do
        for _, sg in ipairs({ 1, -1 }) do
          local q = { x, y, z }
          q[a] = q[a] + h * sg
          probes[#probes + 1] = q
        end
      end
    end
  end
  return probes, info
end

function A.release(info, probes, kind)
  local out = {}
  for _, g in ipairs(info) do
    local b = g.first
    local k = copyPose(g.pose)
    local D = {}
    for a = 1, 3 do
      local u, v = probes[b + a * 2], probes[b + a * 2 + 1]
      for i = 1, 3 do D[(i - 1) * 3 + a] = (u[i] - v[i]) / (2 * g.h) end
    end
    if kind == "scale" then
      local R = qmat(g.q)
      for a = 1, 3 do
        local x, y, z = apply(D, R[a], R[3 + a], R[6 + a])
        k.s[a] = k.s[a] * sqrt(x * x + y * y + z * z)
      end
    else
      local c = probes[b + 1]
      local x, y, z = c[1], c[2], c[3]
      local inv = g.parent and inverse(g.parent.m)
      if inv then x, y, z = apply(inv, x - g.parent.t[1], y - g.parent.t[2], z - g.parent.t[3]) end
      k.p = { x - g.P[1], y - g.P[2], z - g.P[3] }
      if kind == "rotate" then
        local dq = matq(D)
        local pq = g.parent and g.parent.q or { 0, 0, 0, 1 }
        k.r = qnorm(qmul(qmul(qconj(pq), qmul(dq, pq)), k.r))
      end
    end
    out[g.id] = k
  end
  return out
end

-- ---- mirrored poses ----

function A.flipPose(k)
  return { p = { -k.p[1], k.p[2], k.p[3] }, r = { k.r[1], -k.r[2], -k.r[3], k.r[4] }, s = { k.s[1], k.s[2], k.s[3] } }
end

local SIDES = { { "left", "right" }, { "sol", "sag" }, { "l", "r" } }

-- "arm_left" -> "arm_right", "kolSag" -> "kolSol"
function A.otherSide(name)
  local num = name:match("[ _]%d+$") or ""
  local base = name:sub(1, #name - #num)
  for _, s in ipairs(SIDES) do
    for way = 1, 2 do
      local a, b = s[way], s[3 - way]
      local tail = base:sub(-#a)
      local before = base:sub(-#a - 1, -#a - 1)
      local split = before:match("[%s_%.%-]") or (before:match("%l") and tail:match("^%u"))
      if tail:lower() == a and split then
        if tail:match("^%u%l") then b = b:sub(1, 1):upper() .. b:sub(2) elseif tail:match("^%u") then b = b:upper() end
        return base:sub(1, #base - #a) .. b, num
      end
      local head, after = base:sub(1, #a), base:sub(#a + 1, #a + 1)
      split = after:match("[%s_%.%-]") or (#a > 1 and after:match("%u"))
      if head:lower() == a and split then
        if head:match("^%u%l") then b = b:sub(1, 1):upper() .. b:sub(2) elseif head:match("^%u") then b = b:upper() end
        return b .. base:sub(#a + 1), num
      end
    end
  end
  return nil
end

function A.counterpart(model, o)
  local want = A.otherSide(o.name)
  if not want then return o end
  for _, x in ipairs(model.objects) do
    if x.name == want or x.name:gsub("[ _]%d+$", "") == want then return x end
  end
  return o
end

-- ---- export ----

local function num(v)
  local s = string.format("%.5f", v):gsub("0+$", ""):gsub("%.$", "")
  return s == "-0" and "0" or s
end
local function list(t)
  local r = {}
  for i, v in ipairs(t) do r[i] = num(v) end
  return "[" .. table.concat(r, ",") .. "]"
end
local function str(s) return '"' .. s:gsub('[%c"\\]', function(c) return string.format("\\u%04x", c:byte()) end) .. '"' end
function A.partName(o) return (o.name:gsub("%s", "_")) end

-- nil and the name if two parts would end up with the same one
-- paintName(sprite frame) gives the texture name of a paint key
function A.toJson(model, paintName)
  local ids, used = A.byId(model), {}
  local parts = {}
  for _, e in ipairs(A.tree(model)) do
    local n = A.partName(e.o)
    if used[n] then return nil, n end
    used[n] = true
    local parent = e.o.parent and ids[e.o.parent]
    parts[#parts + 1] = string.format('    {"name":%s,"parent":%s,"origin":%s}', str(n), str(parent and A.partName(parent) or ""), list(A.origin(e.o)))
  end
  local anims = {}
  for _, c in ipairs(model.anims or {}) do
    local tracks = {}
    for _, e in ipairs(A.tree(model)) do
      local keys = {}
      for _, k in ipairs(A.keys(c, e.o.id)) do
        keys[#keys + 1] = string.format('          {"f":%d,"p":%s,"r":%s,"s":%s,"e":%s}', k.f, list(k.p), list(k.r), list(k.s), str(k.e))
      end
      if #keys > 0 then
        tracks[#tracks + 1] = string.format('        {"part":%s,"keys":[\n%s\n        ]}', str(A.partName(e.o)), table.concat(keys, ",\n"))
      end
    end
    local paint = {}
    for _, k in ipairs(paintName and A.keys(c, "paint") or {}) do
      paint[#paint + 1] = string.format('{"f":%d,"tex":%s}', k.f, str(paintName(k.tex)))
    end
    anims[#anims + 1] = string.format('    {"name":%s,"fps":%s,"frames":%d,"loop":%s,"paint":[%s],"tracks":[\n%s\n    ]}', str(c.name), num(c.fps), c.len, tostring(c.loop == true), table.concat(paint, ","), table.concat(tracks, ",\n"))
  end
  return string.format('{\n  "parts":[\n%s\n  ],\n  "anims":[\n%s\n  ]\n}\n', table.concat(parts, ",\n"), table.concat(anims, ",\n"))
end

return A

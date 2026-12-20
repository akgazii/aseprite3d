local X = {}

local function ekey(a, b)
  if a > b then a, b = b, a end
  return a * 65536 + b
end

local function edgeMap(obj)
  local m = {}
  for fi, f in ipairs(obj.faces) do
    local n = #f.v
    for k = 1, n do
      local key = ekey(f.v[k], f.v[k % n + 1])
      local l = m[key]
      if not l then l = {} m[key] = l end
      l[#l + 1] = { fi, k }
    end
  end
  return m
end
X.edgeMap = edgeMap

function X.selectedVerts(obj, sel)
  local vs = {}
  for fi in pairs(sel) do
    local f = obj.faces[fi]
    if f then for _, vi in ipairs(f.v) do vs[vi] = true end end
  end
  return vs
end

function X.centroid(obj, vs)
  local cx, cy, cz, n = 0, 0, 0, 0
  for vi in pairs(vs) do
    local p = obj.verts[vi]
    cx, cy, cz, n = cx + p[1], cy + p[2], cz + p[3], n + 1
  end
  if n == 0 then return 0, 0, 0 end
  return cx / n, cy / n, cz / n
end

function X.scaleSelected(obj, sel, f)
  local vs = X.selectedVerts(obj, sel)
  local cx, cy, cz = X.centroid(obj, vs)
  for vi in pairs(vs) do
    local p = obj.verts[vi]
    p[1], p[2], p[3] = cx + (p[1] - cx) * f, cy + (p[2] - cy) * f, cz + (p[3] - cz) * f
  end
end

function X.extrude(obj, sel, dist, faceNormal)
  local selList = {}
  for fi in pairs(sel) do if obj.faces[fi] then selList[#selList + 1] = fi end end
  table.sort(selList)
  if #selList == 0 then return {} end

  local nx, ny, nz = 0, 0, 0
  for _, fi in ipairs(selList) do
    local a, b, c = faceNormal(obj.verts, obj.faces[fi])
    nx, ny, nz = nx + a, ny + b, nz + c
  end
  local l = math.sqrt(nx * nx + ny * ny + nz * nz)
  if l < 1e-9 then return {} end
  nx, ny, nz = nx / l * dist, ny / l * dist, nz / l * dist

  local count = {}
  for _, fi in ipairs(selList) do
    local f = obj.faces[fi]
    local n = #f.v
    for k = 1, n do
      local key = ekey(f.v[k], f.v[k % n + 1])
      count[key] = (count[key] or 0) + 1
    end
  end

  local dup = {}
  for _, fi in ipairs(selList) do
    for _, vi in ipairs(obj.faces[fi].v) do
      if not dup[vi] then
        local p = obj.verts[vi]
        obj.verts[#obj.verts + 1] = { p[1] + nx, p[2] + ny, p[3] + nz }
        dup[vi] = #obj.verts
      end
    end
  end

  local sides = {}
  for _, fi in ipairs(selList) do
    local f = obj.faces[fi]
    local n = #f.v
    for k = 1, n do
      local a, b = f.v[k], f.v[k % n + 1]
      if count[ekey(a, b)] == 1 then
        local side = { v = { a, b, dup[b], dup[a] } }
        if f.uv then
          local ua, ub = f.uv[k], f.uv[k % n + 1]
          side.uv = { { ua[1], ua[2] }, { ub[1], ub[2] }, { ub[1], ub[2] }, { ua[1], ua[2] } }
        end
        obj.faces[#obj.faces + 1] = side
        sides[#sides + 1] = #obj.faces
      end
    end
  end

  for _, fi in ipairs(selList) do
    local f = obj.faces[fi]
    for k, vi in ipairs(f.v) do f.v[k] = dup[vi] end
  end
  return sides
end

function X.loopCut(obj, startFace, k, t)
  t = t or 0.5
  local faces = obj.faces
  local f0 = faces[startFace]
  if not f0 or #f0.v ~= 4 then return 0 end
  local em = edgeMap(obj)
  local ring = {}
  local visited = {}

  local function walk(fi, e)
    while true do
      if visited[fi] then return end
      local f = faces[fi]
      if #f.v ~= 4 then return end
      visited[fi] = true
      ring[#ring + 1] = { fi, e }
      local oe = (e + 1) % 4 + 1
      local a, b = f.v[oe], f.v[oe % 4 + 1]
      local nb = nil
      for _, ent in ipairs(em[ekey(a, b)] or {}) do
        if ent[1] ~= fi then nb = ent end
      end
      if not nb then return end
      fi, e = nb[1], nb[2]
      if visited[fi] then return end
    end
  end
  walk(startFace, k)
  do
    local a, b = f0.v[k], f0.v[k % 4 + 1]
    for _, ent in ipairs(em[ekey(a, b)] or {}) do
      if ent[1] ~= startFace then walk(ent[1], ent[2]) end
    end
  end

  local mids = {}
  local function midVert(a, b)
    local key = ekey(a, b)
    local m = mids[key]
    if m then return m.i end
    local pa, pb = obj.verts[a], obj.verts[b]
    local lo, hi = a, b
    if lo > hi then lo, hi = hi, lo end
    local pl, ph = obj.verts[lo], obj.verts[hi]
    obj.verts[#obj.verts + 1] = { pl[1] + (ph[1] - pl[1]) * t, pl[2] + (ph[2] - pl[2]) * t, pl[3] + (ph[3] - pl[3]) * t }
    mids[key] = { i = #obj.verts, lo = lo, hi = hi }
    return #obj.verts
  end
  local function midUV(face, ia, ib)
    if not face.uv then return nil end
    local a, b = face.v[ia], face.v[ib]
    local ua, ub = face.uv[ia], face.uv[ib]
    local tt = (a < b) and t or (1 - t)
    return { ua[1] + (ub[1] - ua[1]) * tt, ua[2] + (ub[2] - ua[2]) * tt }
  end

  local inRing = {}
  local newFaces = {}
  for _, r in ipairs(ring) do
    local fi, e = r[1], r[2]
    inRing[fi] = true
    local f = faces[fi]
    local i1, i2, i3, i4 = e, e % 4 + 1, (e + 1) % 4 + 1, (e + 2) % 4 + 1
    local a, b, c, d = f.v[i1], f.v[i2], f.v[i3], f.v[i4]
    local m1, m2 = midVert(a, b), midVert(c, d)
    local A = { v = { a, m1, m2, d } }
    local B = { v = { m1, b, c, m2 } }
    if f.uv then
      local ua, ub, uc, ud = f.uv[i1], f.uv[i2], f.uv[i3], f.uv[i4]
      local um1, um2 = midUV(f, i1, i2), midUV(f, i3, i4)
      A.uv = { { ua[1], ua[2] }, um1, { um2[1], um2[2] }, { ud[1], ud[2] } }
      B.uv = { { um1[1], um1[2] }, { ub[1], ub[2] }, { uc[1], uc[2] }, um2 }
    end
    faces[fi] = A
    newFaces[#newFaces + 1] = B
  end
  for _, nf in ipairs(newFaces) do faces[#faces + 1] = nf end

  for fi, f in ipairs(faces) do
    if not inRing[fi] then
      local n = #f.v
      local k2 = 1
      while k2 <= n do
        local a, b = f.v[k2], f.v[k2 % n + 1]
        local m = mids[ekey(a, b)]
        if m then
          local uv = midUV(f, k2, k2 % n + 1)
          table.insert(f.v, k2 + 1, m.i)
          if f.uv then table.insert(f.uv, k2 + 1, uv) end
          n = n + 1
          k2 = k2 + 1
        end
        k2 = k2 + 1
      end
    end
  end
  return #ring
end

function X.deleteFaces(obj, sel)
  local keep = {}
  for fi, f in ipairs(obj.faces) do
    if not sel[fi] then keep[#keep + 1] = f end
  end
  obj.faces = keep
  local used = {}
  for _, f in ipairs(keep) do for _, vi in ipairs(f.v) do used[vi] = true end end
  local remap, nv = {}, {}
  for vi, p in ipairs(obj.verts) do
    if used[vi] then
      nv[#nv + 1] = p
      remap[vi] = #nv
    end
  end
  obj.verts = nv
  for _, f in ipairs(keep) do
    for k, vi in ipairs(f.v) do f.v[k] = remap[vi] end
  end
end

return X

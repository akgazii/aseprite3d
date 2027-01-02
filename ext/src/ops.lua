local O = {}

local function ekey(a, b)
  if a > b then a, b = b, a end
  return a * 65536 + b
end
O.ekey = ekey
function O.ends(key) return key // 65536, key % 65536 end

local function sub(a, b) return { a[1] - b[1], a[2] - b[2], a[3] - b[3] } end
local function dot(a, b) return a[1] * b[1] + a[2] * b[2] + a[3] * b[3] end
local function cross(a, b) return { a[2] * b[3] - a[3] * b[2], a[3] * b[1] - a[1] * b[3], a[1] * b[2] - a[2] * b[1] } end
local function unit(a)
  local l = math.sqrt(dot(a, a))
  if l < 1e-12 then return { 0, 0, 0 } end
  return { a[1] / l, a[2] / l, a[3] / l }
end

local function normal(o, f)
  local n = { 0, 0, 0 }
  for k = 1, #f.v do
    local a, b = o.verts[f.v[k]], o.verts[f.v[k % #f.v + 1]]
    n[1] = n[1] + (a[2] - b[2]) * (a[3] + b[3])
    n[2] = n[2] + (a[3] - b[3]) * (a[1] + b[1])
    n[3] = n[3] + (a[1] - b[1]) * (a[2] + b[2])
  end
  return unit(n)
end

local function edgeFaces(o)
  local m = {}
  for fi, f in ipairs(o.faces) do
    for k = 1, #f.v do
      local key = ekey(f.v[k], f.v[k % #f.v + 1])
      m[key] = m[key] or {}
      table.insert(m[key], { fi, k })
    end
  end
  return m
end
O.edgeFaces = edgeFaces

-- how the texture moves when a point of this face moves
local function uvSlope(o, f)
  if not f.uv then return nil end
  local p, best, bi = o.verts[f.v[1]], 1e-12, nil
  for k = 2, #f.v - 1 do
    local c = cross(sub(o.verts[f.v[k]], p), sub(o.verts[f.v[k + 1]], p))
    if dot(c, c) > best then best, bi = dot(c, c), k end
  end
  if not bi then return nil end
  local e1, e2 = sub(o.verts[f.v[bi]], p), sub(o.verts[f.v[bi + 1]], p)
  local u0, u1, u2 = f.uv[1], f.uv[bi], f.uv[bi + 1]
  local a, b, c = dot(e1, e1), dot(e1, e2), dot(e2, e2)
  local det = a * c - b * b
  local a1, b1, a2, b2 = u1[1] - u0[1], u1[2] - u0[2], u2[1] - u0[1], u2[2] - u0[2]
  return function(d)
    local x, y = dot(d, e1), dot(d, e2)
    local s, t = (x * c - y * b) / det, (y * a - x * b) / det
    return { s * a1 + t * a2, s * b1 + t * b2 }
  end
end

-- Inset, bevel and loop cut build their faces once, then slide points along fixed directions by an amount.
local function newSlide() return { pts = {}, uvs = {}, dir = {} } end
local function slideVert(o, P, pos, dir)
  local p = { pos[1], pos[2], pos[3] }
  o.verts[#o.verts + 1] = p
  P.pts[#P.pts + 1] = { p, { pos[1], pos[2], pos[3] }, dir }
  P.dir[p] = { P.pts[#P.pts][2], dir }
  return #o.verts
end
local function slideUV(P, base, d)
  local t = { base[1], base[2] }
  if d then P.uvs[#P.uvs + 1] = { t, { base[1], base[2] }, d } end
  return t
end

function O.slide(P, t)
  for _, e in ipairs(P.pts) do
    for k = 1, 3 do e[1][k] = e[2][k] + e[3][k] * t end
  end
  for _, e in ipairs(P.uvs) do
    for k = 1, 2 do e[1][k] = e[2][k] + e[3][k] * t end
  end
end

-- biggest amount before an edge shrinks to nothing
local function limit(o, P)
  local best = math.huge
  local zero = { 0, 0, 0 }
  for _, f in ipairs(o.faces) do
    for k = 1, #f.v do
      local a, b = o.verts[f.v[k]], o.verts[f.v[k % #f.v + 1]]
      local da, db = P.dir[a], P.dir[b]
      if da or db then
        local d0 = sub(db and db[1] or b, da and da[1] or a)
        local dd = sub(db and db[2] or zero, da and da[2] or zero)
        local l, m = dot(d0, d0), dot(dd, d0)
        if l > 1e-12 and m < -1e-12 then best = math.min(best, -l / m) end
      end
    end
  end
  return best * 0.98
end

function O.compact(o)
  local used, remap, nv = {}, {}, {}
  for _, f in ipairs(o.faces) do for _, vi in ipairs(f.v) do used[vi] = true end end
  for vi, p in ipairs(o.verts) do
    if used[vi] then
      nv[#nv + 1] = p
      remap[vi] = #nv
    end
  end
  o.verts = nv
  for _, f in ipairs(o.faces) do for k, vi in ipairs(f.v) do f.v[k] = remap[vi] end end
  return remap
end

local function miter(d1, d2)
  local k = math.max(0.2, 1 + dot(d1, d2))
  return { (d1[1] + d2[1]) / k, (d1[2] + d2[2]) / k, (d1[3] + d2[3]) / k }
end

function O.inset(o, sel)
  local P = newSlide()
  local ef = edgeFaces(o)
  local inward, border = {}, {}
  for fi in pairs(sel) do
    local f = o.faces[fi]
    local n = normal(o, f)
    for k = 1, #f.v do
      local a, b = f.v[k], f.v[k % #f.v + 1]
      local inside = 0
      for _, e in ipairs(ef[ekey(a, b)]) do if sel[e[1]] then inside = inside + 1 end end
      if inside == 1 then
        local d = cross(n, unit(sub(o.verts[b], o.verts[a])))
        inward[a], inward[b] = inward[a] or {}, inward[b] or {}
        table.insert(inward[a], d)
        table.insert(inward[b], d)
        border[#border + 1] = { fi, k }
      end
    end
  end
  if #border == 0 then return nil end
  local dup, dirs = {}, {}
  for v, l in pairs(inward) do
    if #l == 2 then
      dirs[v] = miter(l[1], l[2])
    else
      local s = { 0, 0, 0 }
      for _, d in ipairs(l) do s = { s[1] + d[1], s[2] + d[2], s[3] + d[3] } end
      dirs[v] = unit(s)
    end
  end
  for v, d in pairs(dirs) do dup[v] = slideVert(o, P, o.verts[v], d) end
  local corner = {}
  for fi in pairs(sel) do
    local f = o.faces[fi]
    local slope = uvSlope(o, f)
    corner[fi] = {}
    for k, v in ipairs(f.v) do
      if dup[v] and f.uv then corner[fi][k] = slope and slope(dirs[v]) or { 0, 0 } end
    end
  end
  for _, e in ipairs(border) do
    local f = o.faces[e[1]]
    local k, k2 = e[2], e[2] % #f.v + 1
    local a, b = f.v[k], f.v[k2]
    local s = { v = { a, b, dup[b], dup[a] } }
    if f.uv then
      local c = corner[e[1]]
      s.uv = { slideUV(P, f.uv[k]), slideUV(P, f.uv[k2]), slideUV(P, f.uv[k2], c[k2]), slideUV(P, f.uv[k], c[k]) }
    end
    o.faces[#o.faces + 1] = s
  end
  for fi in pairs(sel) do
    local f = o.faces[fi]
    for k, v in ipairs(f.v) do
      if dup[v] then
        f.v[k] = dup[v]
        if f.uv then f.uv[k] = slideUV(P, f.uv[k], corner[fi][k]) end
      end
    end
  end
  P.max = limit(o, P)
  return P
end

-- edges: set of edge keys. Returns the slide and the list of new faces.
function O.bevel(o, edges)
  local ef = edgeFaces(o)
  local bev, any = {}, false
  local touched = {}
  for key in pairs(edges) do
    if ef[key] and #ef[key] == 2 and ef[key][1][1] ~= ef[key][2][1] then
      bev[key], any = true, true
      local a, b = O.ends(key)
      touched[a], touched[b] = true, true
    end
  end
  if not any then return nil end
  local P = newSlide()
  local V = o.verts
  local group = {}
  local slid = {}
  local function slot(v, key) return v .. ":" .. key end

  -- edges that are not beveled but end at one that is: the corner slides along them
  for _, f in ipairs(o.faces) do
    local n = #f.v
    for k, v in ipairs(f.v) do
      if touched[v] then
        local p, q = f.v[(k - 2) % n + 1], f.v[k % n + 1]
        local kp, kq = ekey(p, v), ekey(v, q)
        local ep, eq = unit(sub(V[p], V[v])), unit(sub(V[q], V[v]))
        local c = cross(ep, eq)
        local sin = math.max(0.2, math.sqrt(dot(c, c)))
        local function add(key, e)
          local s = slid[slot(v, key)] or { v = v, e = e, sum = 0, n = 0 }
          s.sum, s.n = s.sum + 1 / sin, s.n + 1
          slid[slot(v, key)] = s
        end
        if bev[kp] and not bev[kq] then add(kq, eq) end
        if bev[kq] and not bev[kp] then add(kp, ep) end
      end
    end
  end
  for _, s in pairs(slid) do
    local l = s.sum / s.n
    s.dir = { s.e[1] * l, s.e[2] * l, s.e[3] * l }
    s.i = slideVert(o, P, V[s.v], s.dir)
    group[s.i] = s.v
  end

  local from, to = {}, {}
  local newLists = {}
  for fi, f in ipairs(o.faces) do
    local n, nrm = #f.v, normal(o, f)
    local slope = uvSlope(o, f)
    local nv, nuv = {}, {}
    local changed = false
    for k, v in ipairs(f.v) do
      local function put(i, dir)
        if nv[#nv] == i then return end
        nv[#nv + 1] = i
        if f.uv then nuv[#nuv + 1] = slideUV(P, f.uv[k], dir and slope and slope(dir)) end
      end
      if not touched[v] then
        put(v)
      else
        local p, q = f.v[(k - 2) % n + 1], f.v[k % n + 1]
        local kp, kq = ekey(p, v), ekey(v, q)
        changed = true
        if bev[kp] and bev[kq] then
          local d = miter(cross(nrm, unit(sub(V[v], V[p]))), cross(nrm, unit(sub(V[q], V[v]))))
          local i = slideVert(o, P, V[v], d)
          group[i] = v
          put(i, d)
        else
          local sp, sq = slid[slot(v, kp)], slid[slot(v, kq)]
          if bev[kp] then put(sq.i, sq.dir)
          elseif bev[kq] then put(sp.i, sp.dir)
          else
            if sp then put(sp.i, sp.dir) else put(v) end
            if sq then put(sq.i, sq.dir) else put(v) end
          end
        end
        group[v] = v
        if bev[kp] then to[fi .. ":" .. kp] = { nv[#nv], nuv[#nuv] } end
        if bev[kq] then from[fi .. ":" .. kq] = { nv[#nv], nuv[#nuv] } end
      end
    end
    if changed then newLists[fi] = { nv, f.uv and nuv or nil } end
  end
  for fi, l in pairs(newLists) do o.faces[fi].v, o.faces[fi].uv = l[1], l[2] end

  local added = {}
  local function flat(uv, n)
    local r = {}
    for k = 1, n do r[k] = uv and { uv[1], uv[2] } or { 0, 0 } end
    return r
  end
  for key in pairs(bev) do
    local F, G = ef[key][1][1], ef[key][2][1]
    local Fa, Fb, Ga, Gb = from[F .. ":" .. key], to[F .. ":" .. key], to[G .. ":" .. key], from[G .. ":" .. key]
    o.faces[#o.faces + 1] = { v = { Fb[1], Fa[1], Ga[1], Gb[1] }, uv = flat(Fa[2], 4) }
    added[#added + 1] = #o.faces
  end

  -- close the hole left at each corner
  local have = {}
  for fi, f in ipairs(o.faces) do
    for k = 1, #f.v do
      local a, b = f.v[k], f.v[k % #f.v + 1]
      if group[a] and group[a] == group[b] then have[a .. ":" .. b] = { a, b, fi } end
    end
  end
  local nxt = {}
  for _, e in pairs(have) do
    if not have[e[2] .. ":" .. e[1]] then nxt[e[2]] = e[1] end
  end
  for start in pairs(nxt) do
    local loop, i = {}, start
    while i and #loop <= 64 do
      loop[#loop + 1] = i
      local n = nxt[i]
      nxt[i] = nil
      i = n
      if i == start then break end
    end
    if i == start and #loop >= 3 then
      local uv
      for _, f in ipairs(o.faces) do
        if f.uv and not uv then for k, v in ipairs(f.v) do if v == loop[1] then uv = f.uv[k] end end end
      end
      o.faces[#o.faces + 1] = { v = loop, uv = flat(uv, #loop) }
      added[#added + 1] = #o.faces
    end
  end
  O.compact(o)
  P.max = limit(o, P)
  return P, added
end

-- walk over quads from edge k of a face. from[key] is the end every cut measures from.
local function quadRing(o, fi, k)
  local f0 = o.faces[fi]
  if not f0 or #f0.v ~= 4 then return nil end
  local ef = edgeFaces(o)
  local ring, seen, from = {}, {}, {}
  from[ekey(f0.v[k], f0.v[k % 4 + 1])] = f0.v[k]
  local function walk(face, e)
    while true do
      local f = o.faces[face]
      if seen[face] or #f.v ~= 4 then return end
      seen[face] = true
      ring[#ring + 1] = { face, e }
      local a, b = f.v[e], f.v[e % 4 + 1]
      local c, d = f.v[(e + 1) % 4 + 1], f.v[(e + 2) % 4 + 1]
      local key = ekey(c, d)
      from[key] = from[key] or (from[ekey(a, b)] == a and d or c)
      local nb
      for _, ent in ipairs(ef[key]) do if ent[1] ~= face then nb = ent end end
      if not nb then return end
      face, e = nb[1], nb[2]
    end
  end
  walk(fi, k)
  for _, ent in ipairs(ef[ekey(f0.v[k], f0.v[k % 4 + 1])]) do
    if ent[1] ~= fi then walk(ent[1], ent[2]) end
  end
  return ring, from
end

function O.faceLoop(o, fi, k)
  local ring = quadRing(o, fi, k)
  local s = {}
  for _, r in ipairs(ring or {}) do s[r[1]] = true end
  return s
end

-- count cuts next to each other. Slides by a fraction of the edge, from P.min to P.max.
function O.loopCuts(o, fi, k, count)
  local ring, from = quadRing(o, fi, k)
  if not ring then return nil end
  local P = newSlide()
  local cuts = {}
  local edges = {}
  local function cut(key)
    if cuts[key] then return cuts[key] end
    local a, b = O.ends(key)
    if from[key] == b then a, b = b, a end
    local pa, d = o.verts[a], sub(o.verts[b], o.verts[a])
    local l = { from = a }
    for j = 1, count do
      local t = j / (count + 1)
      l[j] = slideVert(o, P, { pa[1] + d[1] * t, pa[2] + d[2] * t, pa[3] + d[3] * t }, d)
    end
    cuts[key] = l
    return l
  end
  local function mix(ua, ub, j)
    local d = { ub[1] - ua[1], ub[2] - ua[2] }
    local t = j / (count + 1)
    return slideUV(P, { ua[1] + d[1] * t, ua[2] + d[2] * t }, d)
  end
  local inRing, extra = {}, {}
  for _, r in ipairs(ring) do
    local f, e = o.faces[r[1]], r[2]
    inRing[r[1]] = true
    local i1, i2, i3, i4 = e, e % 4 + 1, (e + 1) % 4 + 1, (e + 2) % 4 + 1
    local a, b, c, d = f.v[i1], f.v[i2], f.v[i3], f.v[i4]
    local L, M = cut(ekey(a, b)), cut(ekey(c, d))
    -- rows go from edge d-a to edge b-c
    local rows = { { a, d, f.uv and f.uv[i1], f.uv and f.uv[i4] } }
    for s = 1, count do
      local j = L.from == a and s or count + 1 - s
      local j2 = M.from == d and s or count + 1 - s
      local row = { L[j], M[j2] }
      if f.uv then
        row[3] = L.from == a and mix(f.uv[i1], f.uv[i2], j) or mix(f.uv[i2], f.uv[i1], j)
        row[4] = M.from == d and mix(f.uv[i4], f.uv[i3], j2) or mix(f.uv[i3], f.uv[i4], j2)
      end
      rows[#rows + 1] = row
      edges[#edges + 1] = { L[j], M[j2] }
    end
    rows[#rows + 1] = { b, c, f.uv and f.uv[i2], f.uv and f.uv[i3] }
    for s = 1, count + 1 do
      local x, y = rows[s], rows[s + 1]
      local nf = { v = { x[1], y[1], y[2], x[2] }, uv = f.uv and { x[3], y[3], y[4], x[4] } or nil }
      if s == 1 then extra[#extra + 1] = { r[1], nf } else extra[#extra + 1] = { nil, nf } end
    end
  end
  for fi2, f in ipairs(o.faces) do
    if not inRing[fi2] then
      local nv, nuv, hit = {}, {}, false
      for j = 1, #f.v do
        local j2 = j % #f.v + 1
        local a, b = f.v[j], f.v[j2]
        nv[#nv + 1] = a
        if f.uv then nuv[#nuv + 1] = f.uv[j] end
        local l = cuts[ekey(a, b)]
        if l then
          hit = true
          for s = 1, count do
            local i = l.from == a and s or count + 1 - s
            nv[#nv + 1] = l[i]
            if f.uv then nuv[#nuv + 1] = l.from == a and mix(f.uv[j], f.uv[j2], i) or mix(f.uv[j2], f.uv[j], i) end
          end
        end
      end
      if hit then f.v, f.uv = nv, f.uv and nuv or nil end
    end
  end
  for _, e in ipairs(extra) do
    if e[1] then o.faces[e[1]] = e[2] else o.faces[#o.faces + 1] = e[2] end
  end
  P.max = 1 / (count + 1) - 0.02
  P.min = -P.max
  return P, edges, #ring
end

-- edges that continue straight through corners where four edges meet
function O.edgeLoop(o, key)
  local ef = edgeFaces(o)
  local around = {}
  for k in pairs(ef) do
    local a, b = O.ends(k)
    around[a], around[b] = around[a] or {}, around[b] or {}
    table.insert(around[a], k)
    table.insert(around[b], k)
  end
  local out = { [key] = true }
  local function walk(k, v)
    while true do
      if #around[v] ~= 4 then return end
      local mine = {}
      for _, e in ipairs(ef[k]) do mine[e[1]] = true end
      local nextKey
      for _, k2 in ipairs(around[v]) do
        local shares = k2 == k
        for _, e in ipairs(ef[k2]) do if mine[e[1]] then shares = true end end
        if not shares then nextKey = k2 end
      end
      if not nextKey or out[nextKey] then return end
      out[nextKey] = true
      local a, b = O.ends(nextKey)
      v = a == v and b or a
      k = nextKey
    end
  end
  local a, b = O.ends(key)
  walk(key, a)
  walk(key, b)
  return out
end

function O.linked(o, start)
  local out, changed = { [start] = true }, true
  while changed do
    changed = false
    for _, f in ipairs(o.faces) do
      local hit = false
      for _, v in ipairs(f.v) do if out[v] then hit = true end end
      if hit then for _, v in ipairs(f.v) do if not out[v] then out[v], changed = true, true end end end
    end
  end
  return out
end

-- map[old vertex] = vertex it becomes. Faces that collapse are dropped.
function O.weld(o, map)
  local keep = {}
  for _, f in ipairs(o.faces) do
    local nv, nuv = {}, {}
    for k, v in ipairs(f.v) do
      v = map[v] or v
      if nv[#nv] ~= v then
        nv[#nv + 1] = v
        if f.uv then nuv[#nuv + 1] = f.uv[k] end
      end
    end
    while #nv > 1 and nv[1] == nv[#nv] do
      nv[#nv], nuv[#nv] = nil, nil
    end
    local seen, distinct = {}, 0
    for _, v in ipairs(nv) do if not seen[v] then seen[v], distinct = true, distinct + 1 end end
    if distinct >= 3 then
      f.v, f.uv = nv, f.uv and nuv or nil
      keep[#keep + 1] = f
    end
  end
  o.faces = keep
  return O.compact(o)
end

function O.mergeCenter(o, set)
  local c, n, first = { 0, 0, 0 }, 0, nil
  for v in pairs(set) do
    local p = o.verts[v]
    c = { c[1] + p[1], c[2] + p[2], c[3] + p[3] }
    n, first = n + 1, first and math.min(first, v) or v
  end
  if n < 2 then return 0 end
  o.verts[first] = { c[1] / n, c[2] / n, c[3] / n }
  local map = {}
  for v in pairs(set) do map[v] = first end
  O.weld(o, map)
  return n - 1
end

function O.mergeClose(o, set, eps)
  local map, kept, n = {}, {}, 0
  for v, p in ipairs(o.verts) do
    if not set or set[v] then
      for _, k in ipairs(kept) do
        local d = sub(o.verts[k], p)
        if dot(d, d) <= eps * eps then map[v] = k break end
      end
      if map[v] then n = n + 1 else kept[#kept + 1] = v end
    end
  end
  if n > 0 then O.weld(o, map) end
  return n
end

-- close open borders inside the selection, or make one face out of the selected points
function O.fill(o, set)
  local have, nxt, added = {}, {}, {}
  for _, f in ipairs(o.faces) do
    for k = 1, #f.v do have[f.v[k] .. ":" .. f.v[k % #f.v + 1]] = { f.v[k], f.v[k % #f.v + 1] } end
  end
  for _, e in pairs(have) do
    if set[e[1]] and set[e[2]] and not have[e[2] .. ":" .. e[1]] then nxt[e[2]] = e[1] end
  end
  for v in pairs(set) do
    if nxt[v] then
      local loop, i = {}, v
      while i do
        loop[#loop + 1] = i
        local n = nxt[i]
        nxt[i] = nil
        i = n
        if i == v then break end
      end
      if i == v and #loop >= 3 then
        o.faces[#o.faces + 1] = { v = loop }
        added[#added + 1] = #o.faces
      end
    end
  end
  if #added > 0 then return added end

  local list, c = {}, { 0, 0, 0 }
  for v in pairs(set) do
    list[#list + 1] = v
    for k = 1, 3 do c[k] = c[k] + o.verts[v][k] end
  end
  if #list < 3 then return nil end
  table.sort(list)
  for k = 1, 3 do c[k] = c[k] / #list end
  local e1 = unit(sub(o.verts[list[1]], c))
  local n, best = nil, 1e-9
  for _, v in ipairs(list) do
    local x = cross(e1, sub(o.verts[v], c))
    if dot(x, x) > best then best, n = dot(x, x), unit(x) end
  end
  if not n then return nil end
  local e2 = cross(n, e1)
  local ang = {}
  for _, v in ipairs(list) do
    local d = sub(o.verts[v], c)
    ang[v] = math.atan(dot(d, e2), dot(d, e1))
  end
  table.sort(list, function(a, b) return ang[a] < ang[b] end)
  local same, opposite = 0, 0
  for k = 1, #list do
    local a, b = list[k], list[k % #list + 1]
    if have[a .. ":" .. b] then same = same + 1 end
    if have[b .. ":" .. a] then opposite = opposite + 1 end
  end
  local flip = same > opposite
  if same == opposite then
    local m = { 0, 0, 0 }
    for _, p in ipairs(o.verts) do for k = 1, 3 do m[k] = m[k] + p[k] / #o.verts end end
    flip = dot(n, sub(c, m)) < 0
  end
  if flip then
    for i = 1, #list // 2 do list[i], list[#list + 1 - i] = list[#list + 1 - i], list[i] end
  end
  o.faces[#o.faces + 1] = { v = list }
  return { #o.faces }
end

function O.bridge(o, sel)
  local ids = {}
  for fi in pairs(sel) do ids[#ids + 1] = fi end
  if #ids ~= 2 then return nil end
  table.sort(ids)
  local A, g = o.faces[ids[1]].v, o.faces[ids[2]].v
  local n = #A
  if #g ~= n then return nil end
  local used = {}
  for _, v in ipairs(A) do used[v] = true end
  for _, v in ipairs(g) do if used[v] then return nil end end
  local B = {}
  for i = 1, n do B[i] = g[n + 1 - i] end
  local bestR, bestD = 0, math.huge
  for r = 0, n - 1 do
    local s = 0
    for i = 1, n do
      local d = sub(o.verts[A[i]], o.verts[B[(i - 1 + r) % n + 1]])
      s = s + dot(d, d)
    end
    if s < bestD then bestD, bestR = s, r end
  end
  table.remove(o.faces, ids[2])
  table.remove(o.faces, ids[1])
  local added = {}
  for i = 1, n do
    local j = i % n + 1
    o.faces[#o.faces + 1] = { v = { A[i], A[j], B[(j - 1 + bestR) % n + 1], B[(i - 1 + bestR) % n + 1] } }
    added[#added + 1] = #o.faces
  end
  return added
end

function O.subdivide(o, sel)
  local mids = {}
  local function mid(a, b)
    local key = ekey(a, b)
    if not mids[key] then
      local p, q = o.verts[a], o.verts[b]
      o.verts[#o.verts + 1] = { (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, (p[3] + q[3]) / 2 }
      mids[key] = #o.verts
    end
    return mids[key]
  end
  local function avg(list)
    local u, v = 0, 0
    for _, c in ipairs(list) do u, v = u + c[1], v + c[2] end
    return { u / #list, v / #list }
  end
  local total = #o.faces
  local picked = {}
  for fi = 1, total do
    if sel[fi] then
      local f = o.faces[fi]
      local n = #f.v
      local m, parts = {}, {}
      for k = 1, n do m[k] = mid(f.v[k], f.v[k % n + 1]) end
      local function uvMid(k) return f.uv and avg { f.uv[k], f.uv[k % n + 1] } end
      local center
      if n == 3 then
        parts[1] = { v = { m[1], m[2], m[3] }, uv = f.uv and { uvMid(1), uvMid(2), uvMid(3) } or nil }
      else
        local c = { 0, 0, 0 }
        for _, v in ipairs(f.v) do for k = 1, 3 do c[k] = c[k] + o.verts[v][k] / n end end
        o.verts[#o.verts + 1] = c
        center = #o.verts
      end
      for k = 1, n do
        local p = (k - 2) % n + 1
        local nf = { v = { f.v[k], m[k], center or m[p], center and m[p] or nil } }
        if f.uv then
          local u = { f.uv[k][1], f.uv[k][2] }
          nf.uv = center and { u, uvMid(k), avg(f.uv), uvMid(p) } or { u, uvMid(k), uvMid(p) }
        end
        parts[#parts + 1] = nf
      end
      for i, nf in ipairs(parts) do
        if i == 1 then o.faces[fi] = nf picked[fi] = true
        else o.faces[#o.faces + 1] = nf picked[#o.faces] = true end
      end
    end
  end
  for fi = 1, total do
    if not sel[fi] then
      local f = o.faces[fi]
      local nv, nuv = {}, {}
      for k = 1, #f.v do
        local k2 = k % #f.v + 1
        nv[#nv + 1] = f.v[k]
        if f.uv then nuv[#nuv + 1] = f.uv[k] end
        local m = mids[ekey(f.v[k], f.v[k2])]
        if m then
          nv[#nv + 1] = m
          if f.uv then nuv[#nuv + 1] = avg { f.uv[k], f.uv[k2] } end
        end
      end
      f.v, f.uv = nv, f.uv and nuv or nil
    end
  end
  return picked
end

local function reversed(l)
  local r = {}
  for i = #l, 1, -1 do r[#r + 1] = l[i] end
  return r
end

function O.flip(o, sel)
  for fi, f in ipairs(o.faces) do
    if not sel or sel[fi] then f.v, f.uv = reversed(f.v), f.uv and reversed(f.uv) or nil end
  end
end

function O.flipX(o, cx)
  for _, p in ipairs(o.verts) do p[1] = 2 * cx - p[1] end
  O.flip(o)
end

-- keep the +X half and mirror it to -X
-- keeps the +X half and closes nothing, false when there is nothing on that side
function O.half(o)
  return O.symmetrize(o, true)
end

function O.symmetrize(o, half)
  local verts, faces, map, cuts = {}, {}, {}, {}
  local function keep(i)
    if not map[i] then
      local p = o.verts[i]
      verts[#verts + 1] = { math.abs(p[1]) < 1e-4 and 0 or p[1], p[2], p[3] }
      map[i] = #verts
    end
    return map[i]
  end
  local function cut(a, b)
    local key = ekey(a, b)
    local p, q = o.verts[a], o.verts[b]
    local t = p[1] / (p[1] - q[1])
    if not cuts[key] then
      verts[#verts + 1] = { 0, p[2] + (q[2] - p[2]) * t, p[3] + (q[3] - p[3]) * t }
      cuts[key] = #verts
    end
    return cuts[key], t
  end
  for _, f in ipairs(o.faces) do
    local nv, nuv, right = {}, {}, false
    for k = 1, #f.v do
      local k2 = k % #f.v + 1
      local a, b = f.v[k], f.v[k2]
      local xa, xb = o.verts[a][1], o.verts[b][1]
      if xa > 1e-4 then right = true end
      if xa > -1e-4 then
        nv[#nv + 1] = keep(a)
        if f.uv then nuv[#nuv + 1] = { f.uv[k][1], f.uv[k][2] } end
      end
      if (xa > 1e-4 and xb < -1e-4) or (xa < -1e-4 and xb > 1e-4) then
        local i, t = cut(a, b)
        nv[#nv + 1] = i
        if f.uv then
          local u, w = f.uv[k], f.uv[k2]
          nuv[#nuv + 1] = { u[1] + (w[1] - u[1]) * t, u[2] + (w[2] - u[2]) * t }
        end
      end
    end
    if right and #nv >= 3 then faces[#faces + 1] = { v = nv, uv = f.uv and nuv or nil } end
  end
  if #faces == 0 then return false end
  if half then
    o.verts, o.faces = verts, faces
    O.compact(o)
    return true
  end
  local twin = {}
  for i = 1, #verts do
    local p = verts[i]
    if p[1] == 0 then twin[i] = i else
      verts[#verts + 1] = { -p[1], p[2], p[3] }
      twin[i] = #verts
    end
  end
  for i = 1, #faces do
    local f = faces[i]
    local nv, nuv = {}, {}
    for k = #f.v, 1, -1 do
      nv[#nv + 1] = twin[f.v[k]]
      if f.uv then nuv[#nuv + 1] = { f.uv[k][1], f.uv[k][2] } end
    end
    faces[#faces + 1] = { v = nv, uv = f.uv and nuv or nil }
  end
  o.verts, o.faces = verts, faces
  O.compact(o)
  return true
end

-- cut the selected faces out, returns the verts and faces of the new part
function O.separate(o, sel)
  local part, rest = { verts = {}, faces = {} }, {}
  for i, p in ipairs(o.verts) do part.verts[i] = { p[1], p[2], p[3] } end
  for fi, f in ipairs(o.faces) do
    if sel[fi] then part.faces[#part.faces + 1] = f else rest[#rest + 1] = f end
  end
  if #part.faces == 0 or #rest == 0 then return nil end
  o.faces = rest
  O.compact(o)
  O.compact(part)
  return part
end

return O

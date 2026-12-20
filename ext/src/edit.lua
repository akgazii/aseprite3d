local X = {}

local function ekey(a, b)
  if a > b then a, b = b, a end
  return a * 65536 + b
end

function X.selectedVerts(obj, sel)
  local vs = {}
  for fi in pairs(sel) do
    local f = obj.faces[fi]
    if f then for _, vi in ipairs(f.v) do vs[vi] = true end end
  end
  return vs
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

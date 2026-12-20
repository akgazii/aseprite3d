local U = {}

local function normalize(x, y, z)
  local l = math.sqrt(x * x + y * y + z * z)
  if l < 1e-12 then return 0, 0, 1 end
  return x / l, y / l, z / l
end

function U.faceNormal(verts, face)
  local nx, ny, nz = 0, 0, 0
  local vs = face.v
  local n = #vs
  for i = 1, n do
    local a, b = verts[vs[i]], verts[vs[i % n + 1]]
    nx = nx + (a[2] - b[2]) * (a[3] + b[3])
    ny = ny + (a[3] - b[3]) * (a[1] + b[1])
    nz = nz + (a[1] - b[1]) * (a[2] + b[2])
  end
  return normalize(nx, ny, nz)
end

local function basis(nx, ny, nz)
  if math.abs(ny) > 0.999 then
    local s = ny > 0 and -1 or 1
    return { 1, 0, 0 }, { 0, 0, s }
  end
  local ex, ey, ez = normalize(nz, 0, -nx)
  local ux = ny * ez - nz * ey
  local uy = nz * ex - nx * ez
  local uz = nx * ey - ny * ex
  return { ex, ey, ez }, { ux, uy, uz }
end

local function find(p, i)
  while p[i] ~= i do
    p[i] = p[p[i]]
    i = p[i]
  end
  return i
end

local function buildIslands(obj, density, only)
  local verts, faces = obj.verts, obj.faces
  local normals = {}
  for fi, f in ipairs(faces) do
    normals[fi] = { U.faceNormal(verts, f) }
  end
  local parent = {}
  for fi = 1, #faces do parent[fi] = fi end
  local edges = {}
  for fi, f in ipairs(faces) do
    if only and not only[fi] then goto nextface end
    local n = #f.v
    for i = 1, n do
      local a, b = f.v[i], f.v[i % n + 1]
      if a > b then a, b = b, a end
      local key = a * 65536 + b
      local other = edges[key]
      if other then
        local na, nb = normals[fi], normals[other]
        if na[1] * nb[1] + na[2] * nb[2] + na[3] * nb[3] > 0.9995 then
          local ra, rb = find(parent, fi), find(parent, other)
          if ra ~= rb then parent[ra] = rb end
        end
      else
        edges[key] = fi
      end
    end
    ::nextface::
  end
  local groups, order = {}, {}
  for fi = 1, #faces do
    if only and not only[fi] then goto continue end
    local r = find(parent, fi)
    if not groups[r] then
      groups[r] = {}
      order[#order + 1] = r
    end
    table.insert(groups[r], fi)
    ::continue::
  end

  local islands = {}
  for _, r in ipairs(order) do
    local list = groups[r]
    local n = normals[list[1]]
    local e1, up = basis(n[1], n[2], n[3])
    local minA, minB = math.huge, math.huge
    local raw = {}
    for _, fi in ipairs(list) do
      local cs = {}
      for k, vi in ipairs(faces[fi].v) do
        local p = verts[vi]
        local a = (p[1] * e1[1] + p[2] * e1[2] + p[3] * e1[3]) * density
        local b = -(p[1] * up[1] + p[2] * up[2] + p[3] * up[3]) * density
        cs[k] = { a, b }
        if a < minA then minA = a end
        if b < minB then minB = b end
      end
      raw[fi] = cs
    end
    local oa, ob = math.floor(minA + 1e-4), math.floor(minB + 1e-4)
    local w, h = 1, 1
    local corners = {}
    for fi, cs in pairs(raw) do
      local out = {}
      for k, c in ipairs(cs) do
        local lu = math.floor(c[1] - oa + 0.5)
        local lv = math.floor(c[2] - ob + 0.5)
        out[k] = { lu, lv }
        if lu > w then w = lu end
        if lv > h then h = lv end
      end
      corners[fi] = out
    end
    islands[#islands + 1] = { faces = list, w = w, h = h, corners = corners }
  end
  return islands
end

local function occupancy(model, skip, texW, texH, pad)
  local occ = {}
  for _, o in ipairs(model.objects) do
    local sk = skip[o]
    if sk ~= true then
      for fi, f in ipairs(o.faces) do
        if f.uv and not (sk and sk[fi]) then
          local mnu, mnv, mxu, mxv = math.huge, math.huge, -math.huge, -math.huge
          for _, c in ipairs(f.uv) do
            if c[1] < mnu then mnu = c[1] end
            if c[2] < mnv then mnv = c[2] end
            if c[1] > mxu then mxu = c[1] end
            if c[2] > mxv then mxv = c[2] end
          end
          local x0, y0 = math.max(0, math.floor(mnu)), math.max(0, math.floor(mnv))
          local x1 = math.min(texW - 1, math.ceil(mxu) - 1 + pad)
          local y1 = math.min(texH - 1, math.ceil(mxv) - 1 + pad)
          for y = y0, y1 do
            for x = x0, x1 do occ[y * texW + x] = true end
          end
        end
      end
    end
  end
  return occ
end

local function fits(occ, texW, x, y, w, h)
  for yy = y, y + h - 1 do
    local row = yy * texW
    for xx = x, x + w - 1 do
      if occ[row + xx] then return false end
    end
  end
  return true
end

local function place(occ, texW, texH, w, h)
  for y = 0, texH - h do
    for x = 0, texW - w do
      if not occ[y * texW + x] and fits(occ, texW, x, y, w, h) then
        for yy = y, y + h - 1 do
          for xx = x, x + w - 1 do occ[yy * texW + xx] = true end
        end
        return x, y
      end
    end
  end
  return nil
end

function U.unwrap(model, objs, density, pad, faceSets)
  density = density or model.density or 16
  pad = pad or 1
  local texW, texH = model.texW, model.texH
  local skip = {}
  for _, o in ipairs(objs) do skip[o] = (faceSets and faceSets[o]) or true end

  local d = density
  while d >= 1 do
    local occ = occupancy(model, skip, texW, texH, pad)
    local all = {}
    for _, o in ipairs(objs) do
      for _, isl in ipairs(buildIslands(o, d, faceSets and faceSets[o] or nil)) do
        isl.obj = o
        all[#all + 1] = isl
      end
    end
    table.sort(all, function(a, b)
      if a.h ~= b.h then return a.h > b.h end
      return a.w > b.w
    end)
    local ok = true
    for _, isl in ipairs(all) do
      if isl.w + pad > texW or isl.h + pad > texH then ok = false break end
      local x, y = place(occ, texW, texH, isl.w + pad, isl.h + pad)
      if not x then ok = false break end
      isl.x, isl.y = x, y
    end
    if ok then
      for _, isl in ipairs(all) do
        for fi, cs in pairs(isl.corners) do
          local uv = {}
          for k, c in ipairs(cs) do uv[k] = { isl.x + c[1], isl.y + c[2] } end
          isl.obj.faces[fi].uv = uv
        end
      end
      return true, d
    end
    if d <= 1 then break end
    d = math.max(1, math.floor(d * 0.75))
  end
  return false, 0
end

return U

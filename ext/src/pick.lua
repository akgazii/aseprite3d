local P = {}

local function sub(a, b) return a[1] - b[1], a[2] - b[2], a[3] - b[3] end

local function rayTri(ox, oy, oz, dx, dy, dz, a, b, c, twoSided)
  local e1x, e1y, e1z = sub(b, a)
  local e2x, e2y, e2z = sub(c, a)
  local px, py, pz = dy * e2z - dz * e2y, dz * e2x - dx * e2z, dx * e2y - dy * e2x
  local det = e1x * px + e1y * py + e1z * pz
  if twoSided then
    if det > -1e-12 and det < 1e-12 then return nil end
  elseif det < 1e-12 then
    return nil
  end
  local inv = 1 / det
  local tx, ty, tz = ox - a[1], oy - a[2], oz - a[3]
  local u = (tx * px + ty * py + tz * pz) * inv
  if u < -1e-6 or u > 1 + 1e-6 then return nil end
  local qx, qy, qz = ty * e1z - tz * e1y, tz * e1x - tx * e1z, tx * e1y - ty * e1x
  local v = (dx * qx + dy * qy + dz * qz) * inv
  if v < -1e-6 or u + v > 1 + 1e-6 then return nil end
  local t = (e2x * qx + e2y * qy + e2z * qz) * inv
  if t <= 1e-6 then return nil end
  return t, u, v
end

local function lerpUV(f, i, j, k, b1, b2)
  if not f.uv then return nil end
  local a, b, c = f.uv[i], f.uv[j], f.uv[k]
  local w = 1 - b1 - b2
  return a[1] * w + b[1] * b1 + c[1] * b2, a[2] * w + b[2] * b1 + c[2] * b2
end

function P.raycast(model, ox, oy, oz, dx, dy, dz)
  local best, bt = nil, math.huge
  for oi, o in ipairs(model.objects) do
    local vs = o.verts
    for fi, f in ipairs(o.hidden and {} or o.faces) do
      local n = #f.v
      for k = 2, n - 1 do
        local t, b1, b2 = rayTri(ox, oy, oz, dx, dy, dz, vs[f.v[1]], vs[f.v[k]], vs[f.v[k + 1]], o.doubleSided)
        if t and t < bt then
          bt = t
          local u, v = lerpUV(f, 1, k, k + 1, b1, b2)
          best = { oi = oi, fi = fi, x = ox + dx * t, y = oy + dy * t, z = oz + dz * t, u = u, v = v }
        end
      end
    end
  end
  return best
end

function P.locate(model, x, y, z, eps)
  eps = eps or 1e-3
  local best, bd = nil, math.huge
  for oi, o in ipairs(model.objects) do
    local vs = o.verts
    for fi, f in ipairs(o.hidden and {} or o.faces) do
      local n = #f.v
      for k = 2, n - 1 do
        local a, b, c = vs[f.v[1]], vs[f.v[k]], vs[f.v[k + 1]]
        local e1x, e1y, e1z = sub(b, a)
        local e2x, e2y, e2z = sub(c, a)
        local nx, ny, nz = e1y * e2z - e1z * e2y, e1z * e2x - e1x * e2z, e1x * e2y - e1y * e2x
        local nl = math.sqrt(nx * nx + ny * ny + nz * nz)
        if nl > 1e-12 then
          local px, py, pz = x - a[1], y - a[2], z - a[3]
          local dist = math.abs((px * nx + py * ny + pz * nz) / nl)
          if dist < eps and dist < bd then
            local d00 = e1x * e1x + e1y * e1y + e1z * e1z
            local d01 = e1x * e2x + e1y * e2y + e1z * e2z
            local d11 = e2x * e2x + e2y * e2y + e2z * e2z
            local d20 = px * e1x + py * e1y + pz * e1z
            local d21 = px * e2x + py * e2y + pz * e2z
            local den = d00 * d11 - d01 * d01
            if math.abs(den) > 1e-18 then
              local b1 = (d11 * d20 - d01 * d21) / den
              local b2 = (d00 * d21 - d01 * d20) / den
              if b1 >= -1e-4 and b2 >= -1e-4 and b1 + b2 <= 1 + 1e-4 then
                bd = dist
                local u, v = lerpUV(f, 1, k, k + 1, b1, b2)
                best = { oi = oi, fi = fi, u = u, v = v }
              end
            end
          end
        end
      end
    end
  end
  return best
end

return P

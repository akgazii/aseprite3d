local V = {}

-- Moving the uvs of faces by hand. Everything stays on whole pixels so the paint stays sharp.
-- list = faces. Faces that share a corner in the texture belong together.

function V.bounds(list)
  local x0, y0, x1, y1 = math.huge, math.huge, -math.huge, -math.huge
  for _, f in ipairs(list) do
    for _, c in ipairs(f.uv or {}) do x0, y0, x1, y1 = math.min(x0, c[1]), math.min(y0, c[2]), math.max(x1, c[1]), math.max(y1, c[2]) end
  end
  return x0, y0, x1, y1
end

function V.island(obj, fi)
  local at = {}
  local function key(v, c) return v .. ":" .. c[1] .. "," .. c[2] end
  for i, f in ipairs(obj.faces) do
    for k, c in ipairs(f.uv or {}) do
      local s = key(f.v[k], c)
      at[s] = at[s] or {}
      table.insert(at[s], i)
    end
  end
  local seen, todo = { [fi] = true }, { fi }
  while #todo > 0 do
    local f = obj.faces[table.remove(todo)]
    for k, c in ipairs(f.uv or {}) do
      for _, i in ipairs(at[key(f.v[k], c)]) do if not seen[i] then seen[i] = true todo[#todo + 1] = i end end
    end
  end
  return seen
end

local function each(list, fn) for _, f in ipairs(list) do for _, c in ipairs(f.uv or {}) do c[1], c[2] = fn(c[1], c[2]) end end end
local function round(v) return math.floor(v + 0.5) end

function V.move(list, dx, dy, w, h)
  local x0, y0, x1, y1 = V.bounds(list)
  dx = math.max(-x0, math.min(w - x1, round(dx)))
  dy = math.max(-y0, math.min(h - y1, round(dy)))
  each(list, function(x, y) return x + dx, y + dy end)
  return dx, dy
end

-- keeps the top left corner, false if it would leave the texture
function V.change(list, kind, w, h)
  local x0, y0, x1, y1 = V.bounds(list)
  local bw, bh = x1 - x0, y1 - y0
  local nw, nh = bw, bh
  if kind == "turn" then nw, nh = bh, bw elseif kind == "bigger" then nw, nh = bw * 2, bh * 2
  elseif kind == "smaller" then nw, nh = math.max(1, round(bw / 2)), math.max(1, round(bh / 2)) end
  if nw > w or nh > h then return false end
  local ox, oy = math.min(x0, w - nw), math.min(y0, h - nh)
  each(list, function(x, y)
    x, y = x - x0, y - y0
    if kind == "turn" then x, y = bh - y, x
    elseif kind == "flipx" then x = bw - x
    elseif kind == "flipy" then y = bh - y
    elseif nw ~= bw or nh ~= bh then x, y = round(x * nw / math.max(1, bw)), round(y * nh / math.max(1, bh)) end
    return ox + x, oy + y
  end)
  return true
end

-- ---- single points ----
-- A selection is a set of corners, face * 1000 + corner. Corners of one vertex at one place are one point.

local function key(v, c) return v .. ":" .. c[1] .. "," .. c[2] end

-- every point of the object: { x, y, corners }, and the lines between them
function V.points(obj)
  local of, list, lines, have = {}, {}, {}, {}
  for fi, f in ipairs(obj.faces) do
    for k, c in ipairs(f.uv or {}) do
      local s = key(f.v[k], c)
      if not of[s] then
        of[s] = { x = c[1], y = c[2], corners = {} }
        list[#list + 1] = of[s]
      end
      table.insert(of[s].corners, fi * 1000 + k)
    end
    for k, c in ipairs(f.uv or {}) do
      local n = k % #f.uv + 1
      local a, b = key(f.v[k], c), key(f.v[n], f.uv[n])
      if a ~= b and not have[a .. "/" .. b] then
        have[a .. "/" .. b], have[b .. "/" .. a] = true, true
        lines[#lines + 1] = { of[a], of[b] }
      end
    end
  end
  return list, lines
end

-- moves the corners of the set, dx and dy get smaller at the border of the texture
function V.slide(obj, set, dx, dy, w, h)
  local list = {}
  for s in pairs(set) do
    local f = obj.faces[s // 1000]
    if f and f.uv and f.uv[s % 1000] then list[#list + 1] = f.uv[s % 1000] end
  end
  if #list == 0 then return 0, 0 end
  return V.move({ { uv = list } }, dx, dy, w, h)
end

-- is x, y inside the polygon p
function V.inside(p, x, y)
  local c = false
  for i = 1, #p do
    local a, b = p[i], p[i % #p + 1]
    if (a[2] > y) ~= (b[2] > y) and x < (b[1] - a[1]) * (y - a[2]) / (b[2] - a[2]) + a[1] then c = not c end
  end
  return c
end

return V

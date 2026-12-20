local O = {}
local tr

function O.init(t) tr = t end

local function fmt(x)
  local s = string.format("%.6f", x)
  s = s:gsub("0+$", ""):gsub("%.$", "")
  if s == "-0" then s = "0" end
  return s
end

local function stripExt(path)
  return (path:gsub("%.[^%.\\/]*$", ""))
end

local function baseName(path)
  return path:match("([^\\/]+)$") or path
end

function O.export(model, path, texImg)
  local base = stripExt(path)
  local objPath, mtlPath, pngPath = base .. ".obj", base .. ".mtl", base .. ".png"
  local name = baseName(base)

  local mtl = io.open(mtlPath, "w")
  if not mtl then return false, tr("Could not write %s", mtlPath) end
  mtl:write("# Aseprite3D\n",
    "newmtl ", name, "\n",
    "Ka 1 1 1\nKd 1 1 1\nKs 0 0 0\nd 1\nillum 1\n",
    "map_Kd ", name, ".png\n")
  mtl:close()

  local f = io.open(objPath, "w")
  if not f then return false, tr("Could not write %s", objPath) end
  f:write("# Aseprite3D\n", "mtllib ", name, ".mtl\n")
  local tw, th = model.texW, model.texH
  local vOff, tOff = 0, 0
  for _, o in ipairs(model.objects) do
    local id = o.name:gsub("%s", "_")
    f:write("o ", id, "\ng ", id, "\n")
    for _, p in ipairs(o.verts) do
      f:write("v ", fmt(p[1]), " ", fmt(p[2]), " ", fmt(p[3]), "\n")
    end
    local tcount = 0
    for _, face in ipairs(o.faces) do
      for k = 1, #face.v do
        local uv = face.uv and face.uv[k] or { 0, 0 }
        f:write("vt ", fmt(uv[1] / tw), " ", fmt(1 - uv[2] / th), "\n")
      end
    end
    f:write("usemtl ", name, "\n")
    for _, face in ipairs(o.faces) do
      local parts = {}
      for k, vi in ipairs(face.v) do
        tcount = tcount + 1
        parts[k] = (vOff + vi) .. "/" .. (tOff + tcount)
      end
      f:write("f ", table.concat(parts, " "), "\n")
    end
    vOff = vOff + #o.verts
    tOff = tOff + tcount
  end
  f:close()

  if texImg then texImg:saveAs(pngPath) end
  return true, objPath
end

function O.import(path, texW, texH)
  local f = io.open(path, "r")
  if not f then return nil, tr("Could not open %s", path) end
  local V, VT = {}, {}
  local objects = {}
  local cur = nil
  local hasVT = false
  local function newObj(name)
    cur = { name = name, faces = {}, map = {}, verts = {} }
    objects[#objects + 1] = cur
  end
  for line in f:lines() do
    local tag, rest = line:match("^%s*(%S+)%s*(.*)$")
    if tag == "v" then
      local x, y, z = rest:match("^(%S+)%s+(%S+)%s+(%S+)")
      V[#V + 1] = { tonumber(x) or 0, tonumber(y) or 0, tonumber(z) or 0 }
    elseif tag == "vt" then
      local u, v = rest:match("^(%S+)%s+(%S+)")
      VT[#VT + 1] = { tonumber(u) or 0, tonumber(v) or 0 }
    elseif tag == "o" or tag == "g" then
      if not cur or #cur.faces > 0 then newObj(rest ~= "" and rest or tr("Object")) else cur.name = rest end
    elseif tag == "f" then
      if not cur then newObj(path:match("([^\\/]+)%.%w+$") or tr("Object")) end
      local face = { v = {}, uv = {} }
      local ok = true
      for tok in rest:gmatch("%S+") do
        local vi, ti = tok:match("^(-?%d+)/?(-?%d*)")
        vi = tonumber(vi)
        if not vi then ok = false break end
        if vi < 0 then vi = #V + vi + 1 end
        local lv = cur.map[vi]
        if not lv then
          local p = V[vi]
          if not p then ok = false break end
          cur.verts[#cur.verts + 1] = { p[1], p[2], p[3] }
          lv = #cur.verts
          cur.map[vi] = lv
        end
        face.v[#face.v + 1] = lv
        ti = tonumber(ti)
        if ti then
          if ti < 0 then ti = #VT + ti + 1 end
          local t = VT[ti]
          if t then
            face.uv[#face.uv + 1] = { t[1] * texW, (1 - t[2]) * texH }
            hasVT = true
          end
        end
      end
      if ok and #face.v >= 3 then
        if #face.uv ~= #face.v then face.uv = nil end
        cur.faces[#cur.faces + 1] = face
      end
    end
  end
  f:close()
  local out = {}
  for _, o in ipairs(objects) do
    if #o.faces > 0 then
      o.map = nil
      out[#out + 1] = o
    end
  end
  if #out == 0 then return nil, tr("No faces found in the file") end
  return out, hasVT
end

return O

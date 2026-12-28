local F = {}
local render

-- Reference pictures: flat images that stand in the scene behind the model, only for looking at.
-- ref = { path, view = "front" | "side" | "top", x, y, z, size (height in units), alpha (0-255), hidden }
-- They are never selected, painted or exported.

local floor, ceil, min, max, abs = math.floor, math.ceil, math.min, math.max, math.abs
local cache = {}

function F.init(r) render = r end

-- big photos are made smaller once, the editor shows them with big pixels anyway
function F.image(path)
  local c = cache[path]
  if c ~= nil then return c or nil end
  cache[path] = false
  if not app.fs.isFile(path) then return nil end
  local ok, img = pcall(function() return Image { fromFile = path } end)
  if not ok or not img then return nil end
  if img.colorMode ~= ColorMode.RGB then
    local ok2, rgb = pcall(function()
      local spr = Sprite { fromFile = path }
      local o = Image(spr.width, spr.height, ColorMode.RGB)
      o:drawSprite(spr, 1)
      spr:close()
      return o
    end)
    if not ok2 then return nil end
    img = rgb
  end
  local top = max(img.width, img.height)
  if top > 512 then img:resize(max(1, img.width * 512 // top), max(1, img.height * 512 // top)) end
  local px = {}
  for y = 0, img.height - 1 do
    local row = img.bytes:sub(y * img.rowStride + 1, y * img.rowStride + img.width * 4)
    for x = 0, img.width - 1 do px[#px + 1] = row:sub(x * 4 + 1, x * 4 + 4) end
  end
  cache[path] = { w = img.width, h = img.height, px = px }
  return cache[path]
end

function F.forget(path) cache[path] = nil end

-- right and up of the picture in the world
local AXES = { front = { { 1, 0, 0 }, { 0, 1, 0 } }, side = { { 0, 0, -1 }, { 0, 1, 0 } }, top = { { 1, 0, 0 }, { 0, 0, -1 } } }

-- draws the pictures on the background, the model comes over them later
function F.draw(bg, refs, cam, W, H)
  local S = render.setup(cam, W, H)
  local clear = "\0\0\0\0"
  for _, r in ipairs(refs or {}) do
    local pic = not r.hidden and F.image(r.path)
    if pic then
      local R, U = AXES[r.view][1], AXES[r.view][2]
      local hh = r.size / 2
      local hw = hh * pic.w / pic.h
      -- plane coordinates are linear in the pixel once they are divided by the depth
      local cx, cy, cz = render.toCam(S, r.x, r.y, r.z)
      local function dir(a) return a[1] * S.rx + a[3] * S.rz, a[1] * S.ux + a[2] * S.uy + a[3] * S.uz, a[1] * S.fx + a[2] * S.fy + a[3] * S.fz end
      local ax, ay, az = dir(R)
      local bx, by, bz = dir(U)
      local nx, ny, nz = ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx
      local x0, y0, x1, y1 = W, H, 0, 0
      for _, c in ipairs({ { -1, -1 }, { 1, -1 }, { 1, 1 }, { -1, 1 } }) do
        local x, y, z = cx + ax * hw * c[1] + bx * hh * c[2], cy + ay * hw * c[1] + by * hh * c[2], cz + az * hw * c[1] + bz * hh * c[2]
        if z < render.NEAR and not S.ortho then x0, y0, x1, y1 = 0, 0, W, H else
          local sx, sy = render.project(S, x, y, z)
          x0, y0, x1, y1 = min(x0, sx), min(y0, sy), max(x1, sx), max(y1, sy)
        end
      end
      x0, y0, x1, y1 = max(0, floor(x0)), max(0, floor(y0)), min(W, ceil(x1)), min(H, ceil(y1))
      if x1 > x0 and y1 > y0 and abs(S.ortho and nz or nx * cx + ny * cy + nz * cz) > 1e-6 then
        local out, n = {}, 0
        local k = S.ortho and 1 / S.oscale or 1 / S.focal
        local px, pw, ph = pic.px, pic.w, pic.h
        for y = y0, y1 - 1 do
          local dy = (H / 2 - y - 0.5) * k
          for x = x0, x1 - 1 do
            local dx = (x + 0.5 - W / 2) * k
            local qx, qy, qz
            if S.ortho then
              qx, qy = dx - cx, dy - cy
              qz = -(nx * qx + ny * qy) / nz
            else
              local d = nx * dx + ny * dy + nz
              local t = (nx * cx + ny * cy + nz * cz) / d
              if t < render.NEAR or t ~= t then qx = nil else qx, qy, qz = dx * t - cx, dy * t - cy, t - cz end
            end
            n = n + 1
            out[n] = clear
            if qx then
              local u = ((qx * ax + qy * ay + qz * az) / hw + 1) / 2 * pw // 1 | 0
              local v = (1 - (qx * bx + qy * by + qz * bz) / hh) / 2 * ph // 1 | 0
              if u >= 0 and v >= 0 and u < pw and v < ph then out[n] = px[v * pw + u + 1] end
            end
          end
        end
        local img = Image(x1 - x0, y1 - y0, ColorMode.RGB)
        img.bytes = table.concat(out)
        bg:drawImage(img, Point(x0, y0), r.alpha or 255)
      end
    end
  end
end

-- everything the pictures depend on, for the background cache
function F.key(refs)
  local t = {}
  for _, r in ipairs(refs or {}) do t[#t + 1] = table.concat({ r.path, r.view, r.x, r.y, r.z, r.size, r.alpha or 255, tostring(r.hidden) }, " ") end
  return table.concat(t, "|")
end

return F

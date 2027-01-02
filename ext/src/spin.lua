local S = {}
local render, anim, shown

-- A .gif of the model turning once around, with the animation running if there is one.

function S.init(r, a, s) render, anim, shown = r, a, s end

-- opt = { size, frames, fps, pitch, back = "none" | Color, light, cutout, clip }
function S.make(model, tex, path, opt)
  local mn, mx = { math.huge, math.huge, math.huge }, { -math.huge, -math.huge, -math.huge }
  local count = opt.frames
  local still = shown and shown(model) or model
  local function posed(i)
    if not opt.clip then return still end
    local c = opt.clip
    return (anim.posed(model, c, 1 + (i / opt.fps * c.fps) % c.len))
  end
  for i = 0, opt.clip and count - 1 or 0 do
    for _, o in ipairs(posed(i).objects) do
      for _, p in ipairs(o.hidden and {} or o.verts) do
        for k = 1, 3 do mn[k], mx[k] = math.min(mn[k], p[k]), math.max(mx[k], p[k]) end
      end
    end
  end
  if mn[1] == math.huge then return false end
  local cam = render.newCamera()
  cam.tx, cam.ty, cam.tz = (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2, (mn[3] + mx[3]) / 2
  local r = math.sqrt((mx[1] - mn[1]) ^ 2 + (mx[2] - mn[2]) ^ 2 + (mx[3] - mn[3]) ^ 2) / 2
  cam.fov = math.rad(35)
  cam.dist = math.max(0.2, r / math.sin(cam.fov / 2) * 1.02)
  cam.pitch = opt.pitch or math.rad(15)
  local size = opt.size
  local spr = Sprite(size, size, ColorMode.RGB)
  for i = 2, count do spr:newEmptyFrame(i) end
  for i = 0, count - 1 do
    cam.yaw = (opt.yaw or 0) + i / count * math.pi * 2
    local res = render.render(posed(i), cam, size, size, tex, { light = opt.light, cutout = opt.cutout })
    local img = Image(size, size, ColorMode.RGB)
    if opt.back then img:clear(opt.back) end
    if res.w > 0 then
      local part = Image(res.w, res.h, ColorMode.RGB)
      part.bytes = res.bytes
      img:drawImage(part, Point(res.x, res.y))
    end
    spr:newCel(spr.layers[1], i + 1, img, Point(0, 0))
    spr.frames[i + 1].duration = 1 / opt.fps
  end
  local ok = spr:saveCopyAs(path)
  spr:close()
  return ok ~= false
end

return S

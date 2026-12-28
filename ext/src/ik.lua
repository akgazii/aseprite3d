local K = {}
local anim

-- Pulling a hand bends the elbow and the shoulder. The part keeps its own turn, the parts above it rotate.

function K.init(a) anim = a end

local function sub(a, b) return { a[1] - b[1], a[2] - b[2], a[3] - b[3] } end
local function len(a) return math.sqrt(a[1] * a[1] + a[2] * a[2] + a[3] * a[3]) end
local function conj(q) return { -q[1], -q[2], -q[3], q[4] } end
local function norm(q)
  local l = math.sqrt(q[1] ^ 2 + q[2] ^ 2 + q[3] ^ 2 + q[4] ^ 2)
  return { q[1] / l, q[2] / l, q[3] / l, q[4] / l }
end
local function between(a, b)
  local la, lb = len(a), len(b)
  if la < 1e-6 or lb < 1e-6 then return { 0, 0, 0, 1 } end
  local d = (a[1] * b[1] + a[2] * b[2] + a[3] * b[3]) / (la * lb)
  if d < -0.9999 then -- the other way round, any axis across will do
    local x = math.abs(a[1]) < 0.9 * la and { 1, 0, 0 } or { 0, 1, 0 }
    return norm { a[2] * x[3] - a[3] * x[2], a[3] * x[1] - a[1] * x[3], a[1] * x[2] - a[2] * x[1], 0 }
  end
  return norm { (a[2] * b[3] - a[3] * b[2]) / (la * lb), (a[3] * b[1] - a[1] * b[3]) / (la * lb), (a[1] * b[2] - a[2] * b[1]) / (la * lb), 1 + d }
end

-- the parts that may bend: at most two above it, never the root the whole body hangs on
function K.chain(model, o)
  local ids, out = anim.byId(model), {}
  local p = o.parent and ids[o.parent]
  while p and p.parent and ids[p.parent] and #out < 2 do
    out[#out + 1] = p
    p = ids[p.parent]
  end
  return out
end

-- tmp gets the new poses. target is where the origin of o should go, in the world
function K.solve(model, clip, f, tmp, o, target)
  local chain = K.chain(model, o)
  if #chain == 0 then return false end
  local ids = anim.byId(model)
  local W = anim.matrices(model, clip, f, tmp)
  local keep = W[o.id].q
  local P = anim.origin(o)
  local function at(part, w)
    local q = anim.origin(part)
    return { anim.move(w[part.id], q[1], q[2], q[3]) }
  end
  local function turn(j, from, to)
    local w = anim.matrices(model, clip, f, tmp)
    local pq = w[j.parent].q
    local k = anim.poseOf(clip, j.id, f, tmp)
    k.r = norm(anim.qmul(anim.qmul(conj(pq), anim.qmul(between(from, to), pq)), k.r))
    tmp[j.id] = k
    return anim.matrices(model, clip, f, tmp)
  end
  if #chain == 1 then
    local a = at(chain[1], W)
    turn(chain[1], sub({ anim.move(W[o.id], P[1], P[2], P[3]) }, a), sub(target, a))
  else
    local a, b, c = at(chain[2], W), at(chain[1], W), at(o, W)
    local l1, l2 = len(sub(b, a)), len(sub(c, b))
    local d = sub(target, a)
    local dist = len(d)
    if l1 < 1e-6 or l2 < 1e-6 or dist < 1e-6 then return false end
    for i = 1, 3 do d[i] = d[i] / dist end
    dist = math.max(math.abs(l1 - l2) + 1e-4, math.min(l1 + l2 - 1e-4, dist))
    -- the elbow stays on the side it is on now, a straight limb bends forward
    local function across(v)
      local k = v[1] * d[1] + v[2] * d[2] + v[3] * d[3]
      v = { v[1] - d[1] * k, v[2] - d[2] * k, v[3] - d[3] * k }
      return v, len(v)
    end
    local e = sub(c, a)
    local el = len(e)
    local k = el > 1e-6 and ((b[1] - a[1]) * e[1] + (b[2] - a[2]) * e[2] + (b[3] - a[3]) * e[3]) / (el * el) or 0
    local side = { b[1] - a[1] - e[1] * k, b[2] - a[2] - e[2] * k, b[3] - a[3] - e[3] * k }
    local pole, pl = across(side)
    if len(side) < l1 * 1e-3 or pl < 1e-6 then pole, pl = across({ 0, 0, 1 }) end
    if pl < 1e-3 then pole, pl = across({ 0, 1, 0 }) end
    local x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist)
    local h = math.sqrt(math.max(0, l1 * l1 - x * x))
    local elbow, tip = {}, {}
    for i = 1, 3 do elbow[i], tip[i] = d[i] * x + pole[i] / pl * h, a[i] + d[i] * dist end
    W = turn(chain[2], sub(b, a), elbow)
    b, c = at(chain[1], W), at(o, W)
    turn(chain[1], sub(c, b), sub(tip, b))
  end
  W = anim.matrices(model, clip, f, tmp)
  local k = anim.poseOf(clip, o.id, f, tmp)
  k.r = norm(anim.qmul(conj(W[ids[o.parent].id].q), keep))
  tmp[o.id] = k
  return true
end

return K

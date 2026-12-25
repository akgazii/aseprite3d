local F = { SIZE = 14 }

local COLORS = {
  w = Color { r = 252, g = 251, b = 243 },
  r = Color { r = 157, g = 67, b = 67 },
  b = Color { r = 13, g = 47, b = 135 },
}

local function build(rows)
  local img = Image(F.SIZE, F.SIZE, ColorMode.RGB)
  for y, row in ipairs(rows) do
    for x = 1, #row do img:drawPixel(x - 1, y - 1, COLORS[row:sub(x, x)]) end
  end
  return img
end

F.en = build {
  "rwbbbbrrwbbbww",
  "rrwbbbrrwbbwwr",
  "wrrwrbwrwbwrrw",
  "brrwwwwrwwrrww",
  "bbrrwwwrwrrwbb",
  "wwwwwwwrwwwwbb",
  "rrrrrrrrrrrrrr",
  "bbrrwwrrwwrrrr",
  "bbbwwrrrwrrbbb",
  "bbwwrrwrwwrrbb",
  "bwwrrwwrwwwrwb",
  "wwrrbbwrwrwwrw",
  "wrrbbbwrwbwwwr",
  "rrbbbbwrwbbwww",
}

F.tr = build {
  "rrrrrrrrrrrrrr",
  "rrrrrrrrrrrrrr",
  "rrrrrrrrrrrrrr",
  "rrrwwwwwwrrrrr",
  "rrwwrrrrrrrrrr",
  "rwwrrrrrrrrwrr",
  "rwwrrrrrrrwwwr",
  "rwwrrrrrrrwwrr",
  "rwwrrrrrrrwrwr",
  "rrwwrrrrrrrrrr",
  "rrwwwwrrwrrrrr",
  "rrrrwwwwrrrrrr",
  "rrrrrrrrrrrrrr",
  "rrrrrrrrrrrrrr",
}

F.fr = build {
  "bbbbbwwwwrrrrr",
  "bbbbbwwwwrrrrr",
  "bbbbbwwwwrrrrr",
  "bbbbbwwwwrrrrr",
  "bbbbbwwwwrrrrr",
  "bbbbbwwwwrrrrr",
  "bbbbbwwwwrrrrr",
  "bbbbbwwwwrrrrr",
  "bbbbbwwwwrrrrr",
  "bbbbbwwwwrrrrr",
  "bbbbbwwwwrrrrr",
  "bbbbbwwwwrrrrr",
  "bbbbbwwwwrrrrr",
  "bbbbbwwwwrrrrr",
}

return F

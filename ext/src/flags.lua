local F = { SIZE = 14 }

local COLORS = {
  w = Color { r = 252, g = 251, b = 243 },
  r = Color { r = 157, g = 67, b = 67 },
  b = Color { r = 13, g = 47, b = 135 },
  g = Color { r = 48, g = 124, b = 74 },
  y = Color { r = 232, g = 188, b = 72 },
  k = Color { r = 24, g = 22, b = 28 },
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

F.es = build {
  "rrrrrrrrrrrrrr",
  "rrrrrrrrrrrrrr",
  "rrrrrrrrrrrrrr",
  "rrrrrrrrrrrrrr",
  "yyyyyyyyyyyyyy",
  "yyyrryyyyyyyyy",
  "yyrwwryyyyyyyy",
  "yyrwwryyyyyyyy",
  "yyyrryyyyyyyyy",
  "yyyyyyyyyyyyyy",
  "rrrrrrrrrrrrrr",
  "rrrrrrrrrrrrrr",
  "rrrrrrrrrrrrrr",
  "rrrrrrrrrrrrrr",
}

F.de = build {
  "kkkkkkkkkkkkkk",
  "kkkkkkkkkkkkkk",
  "kkkkkkkkkkkkkk",
  "kkkkkkkkkkkkkk",
  "kkkkkkkkkkkkkk",
  "rrrrrrrrrrrrrr",
  "rrrrrrrrrrrrrr",
  "rrrrrrrrrrrrrr",
  "rrrrrrrrrrrrrr",
  "yyyyyyyyyyyyyy",
  "yyyyyyyyyyyyyy",
  "yyyyyyyyyyyyyy",
  "yyyyyyyyyyyyyy",
  "yyyyyyyyyyyyyy",
}

F.zh = build {
  "rrrrrrrrrrrrrr",
  "rrrrrrryrrrrrr",
  "rrryrrrryrrrrr",
  "rrryrrrrrrrrrr",
  "ryyyyyrrrrrrrr",
  "rryyyrrryrrrrr",
  "rryryrryrrrrrr",
  "rrrrrrrrrrrrrr",
  "rrrrrrrrrrrrrr",
  "rrrrrrrrrrrrrr",
  "rrrrrrrrrrrrrr",
  "rrrrrrrrrrrrrr",
  "rrrrrrrrrrrrrr",
  "rrrrrrrrrrrrrr",
}

F.it = build {
  "gggggwwwwrrrrr",
  "gggggwwwwrrrrr",
  "gggggwwwwrrrrr",
  "gggggwwwwrrrrr",
  "gggggwwwwrrrrr",
  "gggggwwwwrrrrr",
  "gggggwwwwrrrrr",
  "gggggwwwwrrrrr",
  "gggggwwwwrrrrr",
  "gggggwwwwrrrrr",
  "gggggwwwwrrrrr",
  "gggggwwwwrrrrr",
  "gggggwwwwrrrrr",
  "gggggwwwwrrrrr",
}

F.ru = build {
  "wwwwwwwwwwwwww",
  "wwwwwwwwwwwwww",
  "wwwwwwwwwwwwww",
  "wwwwwwwwwwwwww",
  "wwwwwwwwwwwwww",
  "bbbbbbbbbbbbbb",
  "bbbbbbbbbbbbbb",
  "bbbbbbbbbbbbbb",
  "bbbbbbbbbbbbbb",
  "rrrrrrrrrrrrrr",
  "rrrrrrrrrrrrrr",
  "rrrrrrrrrrrrrr",
  "rrrrrrrrrrrrrr",
  "rrrrrrrrrrrrrr",
}

F.ja = build {
  "wwwwwwwwwwwwww",
  "wwwwwwwwwwwwww",
  "wwwwwwwwwwwwww",
  "wwwwwrrrrwwwww",
  "wwwwrrrrrrwwww",
  "wwwrrrrrrrrwww",
  "wwwrrrrrrrrwww",
  "wwwrrrrrrrrwww",
  "wwwrrrrrrrrwww",
  "wwwwrrrrrrwwww",
  "wwwwwrrrrwwwww",
  "wwwwwwwwwwwwww",
  "wwwwwwwwwwwwww",
  "wwwwwwwwwwwwww",
}

F.ko = build {
  "wwwwwwwwwwwwww",
  "wwkwwwwwwwwkww",
  "wkwkwwwwwwkwkw",
  "kwkwwwwwwwwkwk",
  "wkwwwrrrrwwwkw",
  "wwwwrrrrrrwwww",
  "wwwwrrrbbrwwww",
  "wwwwbrrbbbwwww",
  "wwwwbbbbbbwwww",
  "wkwwwbbbbwwwkw",
  "kwkwwwwwwwwkwk",
  "wkwkwwwwwwkwkw",
  "wwkwwwwwwwwkww",
  "wwwwwwwwwwwwww",
}

return F

"""Makes aseprite3d.js for LibreSprite out of the same Lua code the Aseprite extension has."""
import pathlib, re, sys
here = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(here / "src"))
import lua2js

ext = here.parent / "ext"
files = {"plugin": (ext / "plugin.lua").read_text("utf-8")}
for p in sorted((ext / "src").glob("*.lua")): files[p.stem] = p.read_text("utf-8")
# the letters of all languages go into one font, a glyph is: character, advance, 12 rows of 12 bits
font, seen = (here / "src" / "latin.txt").read_text("utf-8").splitlines(), set()
for block in re.findall(r"DATA\.\w+ = \[\[\n(.*?)\]\]", files["font"], re.S): font += block.splitlines()
font = [l for l in font if l and not (l[0] in seen or seen.add(l[0]))]
files["font"] = "local Z = {}\nfunction Z.wrap(gc) return gc end\nreturn Z"

def swap(name, old, new):
    if files[name].count(old) != 1: sys.exit(f"{name}.lua changed, this is not there once any more: {old}")
    files[name] = files[name].replace(old, new)
# comparing every point is slow here, render.js has a faster one
swap("plugin", "local moved = pictureChanged(shown, W, H)", "local moved = app.pictureChanged(E, shown, W, H, not E.noRefs and more.refs.key(E.model.refs) or '')")
# nobody has Aseprite's tools here
KEY = "Paint on the model with Aseprite's own tools · "
files["plugin"] = files["plugin"].replace(KEY, "")
files["lang"] = re.sub(re.escape(KEY) + r'(.*?"\] = ")[^"]*? · ', r"\1", files["lang"])

version = re.search(r'"version": "([^"]+)"', (ext / "package.json").read_text("utf-8"))[1]
mods, _ = lua2js.convert(files)
part = lambda n: (here / "src" / n).read_text("utf-8")
out = f"""// Aseprite3D {version} for LibreSprite. Made by build.py from the Lua code of the Aseprite extension, don't edit this file.
// Letters from Fusion Pixel Font, Copyright (c) 2022 TakWolf, SIL Open Font License 1.1 (see OFL.txt).
(() => {{
"use strict";
{part("runtime.js")}
const $FONT = {lua2js.js(chr(10).join(font))};
{part("gfx.js")}
{part("host.js")}
{part("window.js")}
{part("render.js")}
const $MODULES = {{
{",".join(f"{chr(10)}{k}: {v}" for k, v in mods.items())}
}};
start();
}})();
"""
(here / "aseprite3d.js").write_text(out, "utf-8", newline="\n")
print("aseprite3d.js", len(out.encode("utf-8")) // 1024, "KB,", len(font), "letters")

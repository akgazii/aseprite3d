import pathlib
import zipfile

root = pathlib.Path(__file__).resolve().parent
src = root / "ext"
out = root / "Aseprite3D.aseprite-extension"
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for p in sorted(src.rglob("*")):
        if p.is_file() and not p.name.startswith("__pref"):
            z.write(p, p.relative_to(src).as_posix())
print(out)

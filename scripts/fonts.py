"""Cut the web fonts down to the characters the site uses. Run again after changing the songs or the street.

    python3 -m venv /tmp/fonts && /tmp/fonts/bin/pip install fonttools brotli
    /tmp/fonts/bin/python scripts/fonts.py [folder with the .ttf files already downloaded]

Fonts: Yusei Magic and M PLUS Rounded 1c, SIL Open Font License (public/fonts/OFL-*.txt).
"""
import pathlib
import sys
import tempfile
import urllib.request

from fontTools import subset

ROOT = pathlib.Path(__file__).resolve().parent.parent
SOURCE = "https://raw.githubusercontent.com/google/fonts/main/ofl/"
files = [f for d in ("app", "components", "lib", "data") for f in (ROOT / d).rglob("*") if f.suffix in {".ts", ".tsx", ".js"}]
used = {c for f in files for c in f.read_text("utf-8") if "\u3000" <= c <= "\u9fff" or "\uff00" <= c <= "\uffef"}
latin = "".join(map(chr, range(0x20, 0x7F))) + "\u00a0·–—‘’“”…"
kana = "".join(map(chr, [*range(0x3041, 0x3097), *range(0x30A1, 0x30FD)]))
text = latin + kana + "".join(sorted(used))
cache = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path(tempfile.mkdtemp())
for path, local, name in [("yuseimagic/YuseiMagic-Regular.ttf", "yusei.ttf", "yusei"), ("mplusrounded1c/MPLUSRounded1c-Medium.ttf", "r500.ttf", "rounded-500"), ("mplusrounded1c/MPLUSRounded1c-ExtraBold.ttf", "r800.ttf", "rounded-800")]:
    ttf = cache / local
    if not ttf.exists():
        urllib.request.urlretrieve(SOURCE + path, ttf)
    options = subset.Options(flavor="woff2", layout_features=["kern", "liga", "palt", "ccmp", "locl", "mark"])
    font = subset.load_font(str(ttf), options)
    cutter = subset.Subsetter(options)
    cutter.populate(text=text)
    cutter.subset(font)
    out = ROOT / "public/fonts" / f"{name}.woff2"
    subset.save_font(font, str(out), options)
    print(out.name, out.stat().st_size // 1024, "KB")

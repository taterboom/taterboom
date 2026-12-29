"""Cut the web fonts down to the characters the site uses. Run again after changing any Japanese or Chinese on the site.

    python3 -m venv /tmp/fonts && /tmp/fonts/bin/pip install fonttools brotli
    /tmp/fonts/bin/python scripts/fonts.py [folder with the originals already downloaded]

Writes public/fonts/*.woff2 and styles/fonts.css, in three sets:

  yusei, rounded-*         Latin, kana, the songs and the street: every page
  *-ja                     what only the Japanese pages add; a browser fetches them only there
  marker-zh, round-*-zh    Chinese characters and punctuation, no Latin and no kana

All SIL Open Font License (public/fonts/OFL-*.txt): Yusei Magic, M PLUS Rounded 1c, LXGW Marker Gothic, Resource Han Rounded.
"""
import pathlib
import subprocess
import sys
import tempfile
import urllib.request

from fontTools import subset

ROOT = pathlib.Path(__file__).resolve().parent.parent
GOOGLE = "https://raw.githubusercontent.com/google/fonts/main/ofl/"
ROUND_CN = "https://github.com/CyanoHao/Resource-Han-Rounded/releases/download/v0.990/RHR-CN-0.990.7z"
LATIN = "".join(map(chr, range(0x20, 0x7F))) + "\u00a0·–—‘’“”…"
KANA = "".join(map(chr, [*range(0x3001, 0x3004), *range(0x300C, 0x3010), *range(0x3041, 0x3097), *range(0x30A1, 0x30FD)])) + "（）！？：／"
MARKS = "，。、：；！？（）「」《》“”‘’…—·"      # Chinese punctuation comes from the Chinese fonts


def used(*files):
    return {c for f in files for c in f.read_text("utf-8") if "\u3000" <= c <= "\u9fff" or "\uff00" <= c <= "\uffef"}


words = ROOT / "data/words"
base = used(ROOT / "lib/songs.ts", ROOT / "lib/street.js", ROOT / "lib/window.ts", ROOT / "components/pages/Langs.tsx") | set(KANA)
ja = used(words / "ja.ts") - base
zh = {c for c in used(words / "zh.ts") if "\u4e00" <= c <= "\u9fff"} | set(MARKS) | set("中文")
base, ja, zh = ("".join(sorted(s)) for s in (base, ja, zh))

YUSEI, MPLUS = "yuseimagic/YuseiMagic-Regular.ttf", "mplusrounded1c/MPLUSRounded1c-"
MARKER, ROUND = "lxgwmarkergothic/LXGWMarkerGothic-Regular.ttf", "ResourceHanRoundedCN-"
FONTS = [  # original, file, characters, family, weight
    (YUSEI, "yusei", LATIN + base, "Yusei Magic", 400),
    (MPLUS + "Medium.ttf", "rounded-500", LATIN + base, "Rounded", 500),
    (MPLUS + "ExtraBold.ttf", "rounded-800", LATIN + base, "Rounded", 800),
    (MPLUS + "Medium.ttf", "rounded-500-ja", ja, "Rounded", 500),
    (MPLUS + "ExtraBold.ttf", "rounded-800-ja", ja, "Rounded", 800),
    (MARKER, "marker-zh", zh, "Marker zh", 400),
    (ROUND + "Medium.ttf", "round-500-zh", zh, "Round zh", 500),
    (ROUND + "Heavy.ttf", "round-800-zh", zh, "Round zh", 800),
]


def original(path, folder):
    ttf = folder / pathlib.Path(path).name
    if not ttf.exists():
        if path.startswith(ROUND):
            urllib.request.urlretrieve(ROUND_CN, folder / "round.7z")
            subprocess.run(["bsdtar", "-xf", "round.7z", ttf.name], cwd=folder, check=True)
        else:
            urllib.request.urlretrieve(GOOGLE + path, ttf)
    return ttf


faces = []
with tempfile.TemporaryDirectory() as tmp:
    folder = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else tmp)
    for path, name, text, family, weight in FONTS:
        options = subset.Options(flavor="woff2", layout_features=["kern", "liga", "palt", "ccmp", "locl", "mark", "halt", "chws"])
        font = subset.load_font(str(original(path, folder)), options)
        lost = [c for c in text if ord(c) not in font.getBestCmap() and c > "\u2e80"]
        cutter = subset.Subsetter(options)
        cutter.populate(text=text)
        cutter.subset(font)
        out = ROOT / "public/fonts" / f"{name}.woff2"
        subset.save_font(font, str(out), options)
        print(out.name, out.stat().st_size // 1024, "KB", len(text), "characters", f"NOT IN THE ORIGINAL: {''.join(lost)}" if lost else "")
        ranges = f" unicode-range: {', '.join(f'U+{ord(c):X}' for c in text)};" if name.endswith("-ja") else " unicode-range: U+B7, U+2014-2026, U+3000-303F, U+4E00-9FFF, U+FF00-FFEF;" if name.endswith("-zh") else ""
        faces.append(f'@font-face {{ font-family: "{family}"; src: url(/fonts/{name}.woff2) format("woff2"); font-weight: {weight}; font-display: swap;{ranges} }}')
(ROOT / "styles/fonts.css").write_text("/* written by scripts/fonts.py */\n" + "\n".join(faces) + "\n", "utf-8")

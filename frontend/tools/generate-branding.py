#!/usr/bin/env python3
"""Generate the native and raster Dice Roller assets from branding/dice-roller.svg."""
import argparse
import io
import math
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

from PIL import Image, ImageDraw

FRONTEND = Path(__file__).resolve().parents[1]
MASTER = FRONTEND / "branding/dice-roller.svg"
RES = FRONTEND / "projects/dice-android/android/app/src/main/res"
SVG_NS = "{http://www.w3.org/2000/svg}"
ANDROID_NS = "http://schemas.android.com/apk/res/android"
SPLASH_BG = "#16231E"

# This deliberately supports only the geometric primitives of the master, not
# arbitrary SVG. Fail instead of silently generating a different symbol.
root = ET.parse(MASTER).getroot()
rect, shape, *circles = list(root)
assert root.attrib["viewBox"] == "0 0 180 180"
assert rect.tag == SVG_NS + "rect" and shape.tag == SVG_NS + "path"
assert len(circles) == 5 and all(c.tag == SVG_NS + "circle" for c in circles)
bg, fg = rect.attrib["fill"], shape.attrib["fill"]
assert all(c.attrib["fill"] == bg for c in circles)
pips = [tuple(float(c.attrib[key]) for key in ("cx", "cy", "r")) for c in circles]
path = shape.attrib["d"]
number = r"(-?\d+(?:\.\d+)?)"
pattern = f"M{number} {number} H{number} C{number} {number} {number} {number} {number} {number} H{number} Z"
match = re.fullmatch(pattern, path)
if not match:
    raise ValueError("Unsupported D path in master SVG")
x, y, start, x1, y1, x2, y2, end, bottom, left = map(float, match.groups())
assert x == left and start == end
points = [(x, y), (start, y)]
for i in range(1, 257):
    t = i / 256
    u = 1 - t
    points.append((
        u**3 * start + 3*u*u*t*x1 + 3*u*t*t*x2 + t**3*end,
        u**3 * y + 3*u*u*t*y1 + 3*u*t*t*y2 + t**3*bottom,
    ))
points.append((left, bottom))

# Android's recommended common safe circle is 66dp in a 108dp layer.
ADAPTIVE_SCALE = 0.43
assert max(math.hypot(px - 90, py - 90) for px, py in points) * ADAPTIVE_SCALE < 33

def raster(size, mode):
    """Supersampled raster equivalent of the SVG or its Android layer."""
    ss = 4
    n = size * ss
    image = Image.new("RGBA", (n, n))
    draw = ImageDraw.Draw(image)
    scale = size / 180 if mode != "foreground" else size / 108 * ADAPTIVE_SCALE

    def point(px, py):
        return ((px - 90) * scale * ss + n / 2, (py - 90) * scale * ss + n / 2)

    if mode == "round":
        draw.ellipse([point(5, 5), point(175, 175)], fill=bg)
    elif mode == "square":
        rx, ry, w, h, radius = (float(rect.attrib[k]) for k in ("x", "y", "width", "height", "rx"))
        draw.rounded_rectangle([point(rx, ry), point(rx+w, ry+h)], radius=radius*scale*ss, fill=bg)
    draw.polygon([point(px, py) for px, py in points], fill=fg)
    for cx, cy, r in pips:
        draw.ellipse([point(cx-r, cy-r), point(cx+r, cy+r)],
                     fill=(0, 0, 0, 0) if mode == "foreground" else bg)
    return image.resize((size, size), Image.Resampling.LANCZOS)


def svg_path_with_holes():
    return path + "".join(
        f" M{cx-r:g},{cy:g} a{r:g},{r:g} 0,1 0,{2*r:g},0 a{r:g},{r:g} 0,1 0,{-2*r:g},0 Z"
        for cx, cy, r in pips
    )


def vector(color, size=108, scale=ADAPTIVE_SCALE, tile=False):
    offset = size / 2 - 90 * scale
    paths = ""
    if tile:
        a, b, w, h, r = (float(rect.attrib[k]) for k in ("x", "y", "width", "height", "rx"))
        right, down = a+w, b+h
        tile_path = (f"M{a+r:g},{b:g} H{right-r:g} A{r:g},{r:g} 0,0 1,{right:g},{b+r:g} "
                     f"V{down-r:g} A{r:g},{r:g} 0,0 1,{right-r:g},{down:g} H{a+r:g} "
                     f"A{r:g},{r:g} 0,0 1,{a:g},{down-r:g} V{b+r:g} A{r:g},{r:g} 0,0 1,{a+r:g},{b:g} Z")
        paths = f'        <path android:fillColor="{bg}" android:pathData="{tile_path}" />\n'
    return (
        '<?xml version="1.0" encoding="utf-8"?>\n'
        f'<vector xmlns:android="{ANDROID_NS}"\n'
        f'    android:width="{size}dp" android:height="{size}dp"\n'
        f'    android:viewportWidth="{size}" android:viewportHeight="{size}">\n'
        f'    <group android:scaleX="{scale:g}" android:scaleY="{scale:g}"\n'
        f'        android:translateX="{offset:g}" android:translateY="{offset:g}">\n'
        + paths +
        f'        <path android:fillColor="{color}" android:fillType="evenOdd"\n'
        f'            android:pathData="{svg_path_with_holes()}" />\n'
        '    </group>\n</vector>\n'
    )


def png(image):
    buffer = io.BytesIO()
    image.save(buffer, format="PNG")
    return buffer.getvalue()


def outputs():
    for density, multiplier in (("mdpi", 1), ("hdpi", 1.5), ("xhdpi", 2),
                                ("xxhdpi", 3), ("xxxhdpi", 4)):
        directory = RES / f"mipmap-{density}"
        for name, mode, dp in (("ic_launcher", "square", 48),
                               ("ic_launcher_round", "round", 48),
                               ("ic_launcher_foreground", "foreground", 108)):
            yield directory / f"{name}.png", png(raster(int(dp*multiplier), mode))
    yield RES / "drawable-nodpi/dice_launcher_art.png", png(raster(432, "square"))
    ico = io.BytesIO()
    raster(256, "square").save(ico, format="ICO", sizes=[(i, i) for i in (16, 24, 32, 48, 64, 128, 256)])
    for app in ("dice-app", "dice-android"):
        yield FRONTEND / f"projects/{app}/public/favicon.ico", ico.getvalue()
    for name, color in (("ic_launcher_foreground", fg), ("ic_launcher_monochrome", "#FFFFFFFF")):
        yield RES / f"drawable/{name}.xml", vector(color).encode()
    # Android 12+ uses a 288dp canvas with a 192dp safe circle. The rounded
    # square is scaled to 136dp (even its unrounded corners fit the circle).
    yield RES / "drawable/dice_splash_icon.xml", vector(fg, 288, 0.79, True).encode()
    yield RES / "values/ic_launcher_background.xml", (
        '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n'
        f'    <color name="ic_launcher_background">{bg}</color>\n'
        f'    <color name="dice_splash_background">{SPLASH_BG}</color>\n'
        '</resources>\n'
    ).encode()
    adaptive = (
        f'<adaptive-icon xmlns:android="{ANDROID_NS}">\n'
        '    <background android:drawable="@color/ic_launcher_background" />\n'
        '    <foreground android:drawable="@drawable/ic_launcher_foreground" />\n'
        '    <monochrome android:drawable="@drawable/ic_launcher_monochrome" />\n'
        '</adaptive-icon>\n'
    ).encode()
    for name in ("ic_launcher", "ic_launcher_round"):
        yield RES / f"mipmap-anydpi-v26/{name}.xml", adaptive
    for density, landscape in (("mdpi", (480, 320)), ("hdpi", (800, 480)),
                               ("xhdpi", (1280, 720)), ("xxhdpi", (1600, 960)),
                               ("xxxhdpi", (1920, 1280))):
        for orientation, size in (("land", landscape), ("port", landscape[::-1])):
            image = Image.new("RGB", size, SPLASH_BG)
            icon = raster(round(min(size)*0.34), "square")
            image.paste(icon, ((size[0]-icon.width)//2, (size[1]-icon.height)//2), icon)
            data = png(image)
            yield RES / f"drawable-{orientation}-{density}/splash.png", data
            if density == "mdpi" and orientation == "land":
                yield RES / "drawable/splash.png", data


def matches(path, data):
    if not path.is_file():
        return False
    if path.suffix not in (".png", ".ico"):
        return path.read_bytes() == data
    # Compare decoded pixels rather than compression implementation details.
    try:
        with Image.open(path) as actual, Image.open(io.BytesIO(data)) as expected:
            if path.suffix == ".ico":
                return actual.ico.sizes() == expected.ico.sizes() and all(
                    actual.ico.getimage(size).tobytes() == expected.ico.getimage(size).tobytes()
                    for size in expected.ico.sizes()
                )
            return actual.size == expected.size and actual.mode == expected.mode and actual.tobytes() == expected.tobytes()
    except (OSError, ValueError):
        return False


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="verify assets without changing them")
    args = parser.parse_args()
    drift = []
    for destination, data in outputs():
        if args.check:
            if not matches(destination, data):
                drift.append(destination.relative_to(FRONTEND))
        elif not matches(destination, data):
            destination.parent.mkdir(parents=True, exist_ok=True)
            destination.write_bytes(data)
    if drift:
        print("Regenerate branding assets:\n" + "\n".join(map(str, drift)), file=sys.stderr)
        return 1
    print("Branding assets " + ("verified" if args.check else "generated"))
    return 0


if __name__ == "__main__":
    sys.exit(main())

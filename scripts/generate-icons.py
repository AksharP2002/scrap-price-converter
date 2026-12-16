#!/usr/bin/env python3
"""Draw the Scrap Price Converter icons. Requires Pillow."""

from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "icons"

BG = (36, 28, 24, 255)
COPPER = (216, 106, 58, 255)
MARK = (255, 248, 242, 255)


def draw_scale(size: int) -> Image.Image:
    image = Image.new("RGBA", (size, size), BG)
    draw = ImageDraw.Draw(image)
    cx = size / 2
    cy = size / 2

    radius = size * 0.34
    draw.ellipse((cx - radius, cy - radius, cx + radius, cy + radius), fill=COPPER)

    beam_w = size * 0.46
    beam_h = max(size * 0.045, 2)
    beam_y = cy - size * 0.09
    draw.rounded_rectangle(
        (cx - beam_w / 2, beam_y - beam_h / 2, cx + beam_w / 2, beam_y + beam_h / 2),
        radius=beam_h / 2,
        fill=MARK,
    )

    foot = size * 0.05
    tri_h = size * 0.09
    top = beam_y + beam_h / 2
    draw.polygon(
        [(cx, top), (cx - foot, top + tri_h), (cx + foot, top + tri_h)],
        fill=MARK,
    )
    base_w = size * 0.16
    base_h = max(size * 0.028, 2)
    base_y = top + tri_h - size * 0.004
    draw.rounded_rectangle(
        (cx - base_w / 2, base_y, cx + base_w / 2, base_y + base_h),
        radius=base_h / 2,
        fill=MARK,
    )

    pan_w = size * 0.15
    pan_h = size * 0.05
    drop = size * 0.13
    string_w = max(int(round(size * 0.014)), 1)
    for side in (-1, 1):
        px = cx + side * (beam_w / 2 - size * 0.012)
        y2 = beam_y + drop
        draw.line((px, beam_y, px, y2), fill=MARK, width=string_w)
        draw.chord(
            (px - pan_w / 2, y2 - pan_h * 0.15, px + pan_w / 2, y2 + pan_h),
            start=0,
            end=180,
            fill=MARK,
        )

    return image.convert("RGB")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, size in {
        "icon-192.png": 192,
        "icon-512.png": 512,
        "icon-maskable-192.png": 192,
        "icon-maskable-512.png": 512,
        "apple-touch-icon.png": 180,
        "favicon-32.png": 32,
    }.items():
        draw_scale(size).save(OUT / name, "PNG")


if __name__ == "__main__":
    main()




































































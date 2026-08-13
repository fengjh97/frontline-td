#!/usr/bin/env python3
"""Render layout-guide PNGs from src/data/maps.json for nano-banana structural reference,
and validate that every spawn can reach the HQ over road cells."""
import json
import os
import sys
from collections import deque
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CELL = 80
COLORS = {
    ".": (168, 181, 138),   # buildable open ground
    "#": (58, 74, 53),      # impassable obstacle
    "r": (138, 107, 69),    # dirt road
    "S": (178, 60, 40),     # spawn (road)
    "H": (208, 170, 60),    # HQ (road)
    "B": (120, 110, 100),   # bridge (road over water)
    "w": (74, 122, 154),    # water
}
ROAD = set("rSHB")


def validate(rows):
    h, w = len(rows), len(rows[0])
    spawns = [(x, y) for y in range(h) for x in range(w) if rows[y][x] == "S"]
    hqs = [(x, y) for y in range(h) for x in range(w) if rows[y][x] == "H"]
    assert hqs, "no HQ"
    ok = True
    for sx, sy in spawns:
        seen = {(sx, sy)}
        q = deque([(sx, sy)])
        found = False
        while q:
            x, y = q.popleft()
            if rows[y][x] == "H":
                found = True
                break
            for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in seen and rows[ny][nx] in ROAD:
                    seen.add((nx, ny))
                    q.append((nx, ny))
        if not found:
            print(f"  !! spawn ({sx},{sy}) cannot reach HQ")
            ok = False
    return ok, len(spawns)


def main():
    with open(os.path.join(ROOT, "src/data/maps.json")) as f:
        maps = json.load(f)
    outdir = os.path.join(ROOT, "assets_raw", "guides")
    os.makedirs(outdir, exist_ok=True)
    all_ok = True
    for key, data in maps.items():
        rows = data["rows"]
        ok, ns = validate(rows)
        all_ok &= ok
        print(f"{key}: {ns} spawn(s), path {'OK' if ok else 'BROKEN'}")
        img = Image.new("RGB", (len(rows[0]) * CELL, len(rows) * CELL))
        d = ImageDraw.Draw(img)
        for y, row in enumerate(rows):
            for x, c in enumerate(row):
                col = COLORS[c]
                d.rectangle([x * CELL, y * CELL, (x + 1) * CELL - 1, (y + 1) * CELL - 1], fill=col)
                if c in "SH":
                    d.text((x * CELL + 30, y * CELL + 28), c, fill=(255, 255, 255))
        for x in range(len(rows[0]) + 1):
            d.line([(x * CELL, 0), (x * CELL, img.height)], fill=(0, 0, 0), width=1)
        for y in range(len(rows) + 1):
            d.line([(0, y * CELL), (img.width, y * CELL)], fill=(0, 0, 0), width=1)
        img.save(os.path.join(outdir, f"guide_{key}.png"))
    if not all_ok:
        sys.exit(1)
    print("all maps valid")


if __name__ == "__main__":
    main()

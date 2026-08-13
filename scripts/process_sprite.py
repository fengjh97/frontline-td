#!/usr/bin/env python3
"""Chroma-key magenta background out of a generated sprite, trim, and resize.

Usage: process_sprite.py input.png output.png [--max 512] [--tol 90]
"""
import sys
from collections import deque
from PIL import Image, ImageFilter


def key_out(img: Image.Image, tol: int) -> Image.Image:
    img = img.convert("RGBA")
    w, h = img.size
    px = img.load()
    # background key color: average of the four corners
    corners = [px[0, 0], px[w - 1, 0], px[0, h - 1], px[w - 1, h - 1]]
    kr = sum(c[0] for c in corners) // 4
    kg = sum(c[1] for c in corners) // 4
    kb = sum(c[2] for c in corners) // 4

    def near(c):
        return (c[0] - kr) ** 2 + (c[1] - kg) ** 2 + (c[2] - kb) ** 2 <= tol * tol

    # flood fill from all edge pixels so magenta-ish details inside the unit survive
    seen = bytearray(w * h)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if near(px[x, y]):
                q.append((x, y)); seen[y * w + x] = 1
    for y in range(h):
        for x in (0, w - 1):
            if near(px[x, y]) and not seen[y * w + x]:
                q.append((x, y)); seen[y * w + x] = 1
    while q:
        x, y = q.popleft()
        px[x, y] = (0, 0, 0, 0)
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx] and near(px[nx, ny]):
                seen[ny * w + nx] = 1
                q.append((nx, ny))

    # kill leftover magenta fringe on edge pixels
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a and r > 130 and b > 130 and g < 110 and abs(r - kr) < 120 and abs(b - kb) < 120:
                px[x, y] = (r, g, b, 0)

    # soften alpha edge
    alpha = img.getchannel("A").filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    img.putalpha(alpha)
    return img


def main():
    inp, outp = sys.argv[1], sys.argv[2]
    max_size = 512
    tol = 90
    args = sys.argv[3:]
    for i, a in enumerate(args):
        if a == "--max":
            max_size = int(args[i + 1])
        if a == "--tol":
            tol = int(args[i + 1])
    img = key_out(Image.open(inp), tol)
    bbox = img.getbbox()
    if bbox:
        pad = 4
        bbox = (max(0, bbox[0] - pad), max(0, bbox[1] - pad),
                min(img.width, bbox[2] + pad), min(img.height, bbox[3] + pad))
        img = img.crop(bbox)
    if max(img.size) > max_size:
        img.thumbnail((max_size, max_size), Image.LANCZOS)
    img.save(outp)
    print(f"saved {outp} {img.size}")


if __name__ == "__main__":
    main()

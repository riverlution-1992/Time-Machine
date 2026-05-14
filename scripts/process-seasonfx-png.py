#!/usr/bin/env python3
"""从 _gemini-season-sheet.png 裁切四季素材：四角泛洪去掉连通白底，导出带 Alpha 的 PNG。"""
from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SEASON_DIR = ROOT / "assets" / "seasonfx"
SHEET = SEASON_DIR / "_gemini-season-sheet.png"

FILES = {
    "spring-leaf.png": (0, 0),
    "autumn-leaf.png": (1, 0),
    "summer-bubble.png": (0, 1),
    "winter-snowflake.png": (1, 1),
}


def crop_cell(im: Image.Image, ix: int, iy: int) -> Image.Image:
    w, h = im.size
    hw, hh = w // 2, h // 2
    boxes = {
        (0, 0): (0, 0, hw, hh),
        (1, 0): (hw, 0, w, hh),
        (0, 1): (0, hh, hw, h),
        (1, 1): (hw, hh, w, h),
    }
    return im.crop(boxes[(ix, iy)])


def flood_bg_mask(rgb: np.ndarray, tol: float) -> np.ndarray:
    h, w = rgb.shape[:2]
    corners = np.array(
        [rgb[0, 0], rgb[0, w - 1], rgb[h - 1, 0], rgb[h - 1, w - 1]],
        dtype=np.float32,
    )
    ref = corners.mean(axis=0)
    visited = np.zeros((h, w), dtype=bool)
    bg = np.zeros((h, w), dtype=bool)
    stack = [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]

    def ok(px: np.ndarray) -> bool:
        return float(np.linalg.norm(px.astype(np.float32) - ref)) <= tol

    while stack:
        x, y = stack.pop()
        if x < 0 or x >= w or y < 0 or y >= h or visited[y, x]:
            continue
        visited[y, x] = True
        if not ok(rgb[y, x]):
            continue
        bg[y, x] = True
        stack.extend([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)])

    return bg


def main() -> None:
    sheet = Image.open(SHEET).convert("RGBA")
    for name, (ix, iy) in FILES.items():
        cell = crop_cell(sheet, ix, iy)
        arr = np.asarray(cell).copy()
        rgb = arr[:, :, :3]
        tol = 46.0 if "bubble" in name or "snow" in name else 34.0
        bg = flood_bg_mask(rgb, tol)
        arr[:, :, 3] = np.where(bg, 0, arr[:, :, 3])
        im = Image.fromarray(arr, "RGBA")
        blur = 0.55 if "leaf" in name else 0.45
        r, g, b, a = im.split()
        a = a.filter(ImageFilter.GaussianBlur(radius=blur))
        out = Image.merge("RGBA", (r, g, b, a))
        out.save(SEASON_DIR / name, "PNG", optimize=True)
        print(name)


if __name__ == "__main__":
    main()

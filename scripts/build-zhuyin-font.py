#!/usr/bin/env python3
"""Build BpmfIansui .woff2 subset preserving cmap format 14 IVS polyphone tables.

Usage:
  python3 scripts/build-zhuyin-font.py

Inputs (auto-downloaded into .cache-fonts/ if missing):
  - BpmfIansui-Regular.ttf (ButTaiwan/bpmfvs v1.500, SIL OFL 1.1)
  - phonic_table_Z.txt (ButTaiwan/bpmfvs official Taiwan MOE reading table)

Outputs:
  - public/fonts/BpmfIansui-Subset.woff2
  - public/fonts/NOTICE.txt
  - public/fonts/LICENSE-Iansui.txt
"""

from __future__ import annotations

import os
import shutil
import subprocess
import sys
import urllib.request
import zipfile
from pathlib import Path

from fontTools.subset import Options, Subsetter, load_font, save_font
from fontTools.ttLib import TTFont

REPO_ROOT = Path(__file__).resolve().parent.parent
CACHE_DIR = REPO_ROOT / ".cache-fonts"
FONT_ZIP_URL = "https://github.com/ButTaiwan/bpmfvs/releases/download/v1.500/BpmfIansui.zip"
PHONIC_TABLE_URL = "https://raw.githubusercontent.com/ButTaiwan/bpmfvs/master/phonetic/phonic_table_Z.txt"

TTF_PATH = CACHE_DIR / "BpmfIansui" / "BpmfIansui-Regular.ttf"
PHONIC_PATH = CACHE_DIR / "phonic_table_Z.txt"
OUT_DIR = REPO_ROOT / "public" / "fonts"
OUT_WOFF2 = OUT_DIR / "BpmfIansui-Subset.woff2"


def ensure_sources() -> None:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    if not TTF_PATH.exists():
        zip_path = CACHE_DIR / "BpmfIansui.zip"
        print(f"Downloading {FONT_ZIP_URL} ...")
        urllib.request.urlretrieve(FONT_ZIP_URL, zip_path)
        with zipfile.ZipFile(zip_path, "r") as zf:
            zf.extractall(CACHE_DIR / "BpmfIansui")
    if not PHONIC_PATH.exists():
        print(f"Downloading {PHONIC_TABLE_URL} ...")
        urllib.request.urlretrieve(PHONIC_TABLE_URL, PHONIC_PATH)


def collect_codepoints() -> set[int]:
    codepoints: set[int] = set()

    # Basic ASCII printable + Latin supplement punctuation
    for cp in range(0x0020, 0x007F):
        codepoints.add(cp)

    # Common punctuation, symbols, arrows, CJK symbols, fullwidth forms, Bopomofo
    ranges = [
        (0x00A0, 0x00FF),  # Latin-1 symbols (× ÷ ± etc.)
        (0x02C0, 0x02FF),  # Spacing modifier letters (ˇ ˊ ˋ ˙)
        (0x2010, 0x204F),  # General punctuation (— … ‘ ’ “ ” • ‧)
        (0x2190, 0x21FF),  # Arrows (← → ↑ ↓)
        (0x2200, 0x22FF),  # Mathematical operators (∕ ≠ ≤ ≥)
        (0x25A0, 0x25FF),  # Geometric shapes (▶ ◀ ○ ● ★)
        (0x2600, 0x26FF),  # Misc symbols
        (0x2700, 0x27BF),  # Dingbats (➔ ✔)
        (0x3000, 0x303F),  # CJK symbols and punctuation (、 。 「 」 『 』 《 》 【 】)
        (0x3100, 0x312F),  # Bopomofo
        (0xFF00, 0xFF60),  # Fullwidth ASCII & punctuation (！ ＋ ： ？ （ ）)
        (0xE01E0, 0xE01E6),  # Bopomofo IVS variation selectors
    ]
    for start, end in ranges:
        for cp in range(start, end + 1):
            codepoints.add(cp)

    # Taiwan MOE Common Traditional Chinese characters (Group A in phonic_table_Z.txt)
    moe_count = 0
    with PHONIC_PATH.open("r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            parts = line.split("\t")
            if len(parts) < 4:
                continue
            ch, _uni, grp = parts[0], parts[1], parts[2]
            if "A" in grp:
                codepoints.add(ord(ch))
                moe_count += 1

    # Always include every character currently used in src/ and specs
    extra_files = [
        REPO_ROOT / "design_principles.md",
        REPO_ROOT / "unit09_clock.md",
    ]
    src_dir = REPO_ROOT / "src"
    if src_dir.exists():
        extra_files.extend(src_dir.rglob("*.ts"))
        extra_files.extend(src_dir.rglob("*.tsx"))

    for path in extra_files:
        if path.is_file():
            text = path.read_text(encoding="utf-8", errors="ignore")
            for ch in text:
                if ord(ch) >= 0x20:
                    codepoints.add(ord(ch))

    print(f"Collected {len(codepoints)} target codepoints ({moe_count} MOE Group-A Hanzi).")
    return codepoints


def subset_font(codepoints: set[int]) -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    options = Options()
    options.flavor = "woff2"
    options.layout_features = ["*"]
    options.glyph_names = False
    options.hinting = False
    options.desubroutinize = False
    options.notdef_outline = True
    # Keep all Unicode Variation Sequences (cmap format 14) for retained base codepoints
    options.retain_gids = False
    options.drop_tables = ["DSIG"]

    font = load_font(str(TTF_PATH), options)
    subsetter = Subsetter(options=options)
    subsetter.populate(unicodes=codepoints)
    subsetter.subset(font)
    save_font(font, str(OUT_WOFF2), options)

    # Copy license & notice files required by SIL OFL 1.1 / Apache 2.0
    for license_file in ("NOTICE.txt", "LICENSE-Iansui.txt"):
        src = CACHE_DIR / "BpmfIansui" / license_file
        if src.exists():
            shutil.copy2(src, OUT_DIR / license_file)


def verify_subset() -> None:
    size_bytes = OUT_WOFF2.stat().st_size
    size_mb = size_bytes / (1024 * 1024)
    print(f"Generated {OUT_WOFF2.relative_to(REPO_ROOT)}: {size_mb:.2f} MB ({size_bytes:,} bytes)")

    font = TTFont(str(OUT_WOFF2))
    cmap_std = font.getBestCmap()
    cmap14 = next((t for t in font["cmap"].tables if t.format == 14), None)
    assert cmap14 is not None, "FATAL: cmap format 14 (IVS/UVS) table was lost during subsetting!"

    # Verify critical polyphones have distinct base and IVS variant glyphs
    critical_ivs = [
        ("長", 0xE01E1, "ㄓㄤˇ"),
        ("數", 0xE01E1, "ㄕㄨˇ"),
        ("還", 0xE01E1, "ㄏㄨㄢˊ"),
        ("著", 0xE01E1, "ㄓㄨˋ"),
        ("了", 0xE01E1, "ㄌㄧㄠˇ"),
        ("的", 0xE01E1, "ㄉㄧˊ"),
        ("地", 0xE01E1, "˙ㄉㄜ"),
        ("得", 0xE01E1, "˙ㄉㄜ"),
        ("重", 0xE01E1, "ㄔㄨㄥˊ"),
        ("覺", 0xE01E1, "ㄐㄧㄠˋ"),
        ("為", 0xE01E1, "ㄨㄟˋ"),
        ("行", 0xE01E1, "ㄏㄤˊ"),
        ("好", 0xE01E1, "ㄏㄠˋ"),
        ("分", 0xE01E1, "ㄈㄣˋ"),
        ("看", 0xE01E1, "ㄎㄢ"),
        ("教", 0xE01E1, "ㄐㄧㄠ"),
        ("倒", 0xE01E1, "ㄉㄠˇ"),
        ("轉", 0xE01E1, "ㄓㄨㄢˋ"),
        ("差", 0xE01E1, "ㄔㄞ"),
        ("調", 0xE01E1, "ㄉㄧㄠˋ"),
        ("樂", 0xE01E1, "ㄩㄝˋ"),
    ]

    uvs_lookup: dict[tuple[int, int], str] = {}
    for vs, pairs in cmap14.uvsDict.items():
        for base_cp, glyph_name in pairs:
            uvs_lookup[(base_cp, vs)] = glyph_name

    for ch, vs, label in critical_ivs:
        cp = ord(ch)
        base_g = cmap_std.get(cp)
        var_g = uvs_lookup.get((cp, vs))
        assert base_g is not None, f"Missing base glyph for {ch}"
        assert var_g is not None, f"Missing IVS glyph for {ch} + U+{vs:X} ({label})"
        assert var_g != base_g, f"IVS glyph collapsed to base for {ch} + U+{vs:X}"

    uvs_total = sum(len(pairs) for pairs in cmap14.uvsDict.values())
    print(f"Verified cmap format 14 intact: {uvs_total:,} UVS entries across {len(cmap14.uvsDict)} selectors.")
    print(f"Verified all {len(critical_ivs)} critical polyphone IVS pairs have distinct glyphs.")

    if not (1.0 <= size_mb <= 3.0):
        print(f"WARNING: Subset size {size_mb:.2f} MB is outside target 1.5-3.0 MB window!", file=sys.stderr)


def main() -> None:
    ensure_sources()
    codepoints = collect_codepoints()
    subset_font(codepoints)
    verify_subset()


if __name__ == "__main__":
    main()

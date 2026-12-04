#!/usr/bin/env python3
"""Generate public/voices/<id>.mp3 from docs/VOIX.md using edge-tts + ffmpeg."""
from __future__ import annotations

import argparse
import asyncio
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VOIX = ROOT / "docs" / "VOIX.md"
OUT = ROOT / "public" / "voices"
VOICE = "fr-FR-HenriNeural"

DEMO = [
    "nar-1", "nar-2", "nar-3", "nar-4",
    "cur-1", "cur-2", "ticket",
    "r4-past", "r4-door", "r4-done",
    "r3-past", "r3-door", "r3-done",
    "letter-ask", "letter-sealed", "office-read",
]

LINE_RE = re.compile(r"^\d+\.\s+`([^`]+)`\s+\(([^)]*)\)\s*:\s*(.+)$")

SLOW = ("slow", "quiet", "close", "gentle", "no joke")
URGENT = ("urgent", "worried", "breaking off")
LIGHT = ("amused", "light", "dry humour", "ironic")

# Default: 0.96 + no aecho (less metallic than 0.94 + room echo).
FFMPEG_AF = (
    "asetrate=24000*0.96,aresample=44100,atempo=1.042,"
    "bass=g=4:f=110,equalizer=f=3500:t=q:w=1:g=-2,"
    "acompressor=threshold=-18dB:ratio=3:attack=10:release=200,"
    "loudnorm=I=-16:TP=-1.5:LRA=7,apad=pad_dur=0.25"
)
# Optional deeper chain with a small room (can sound metallic on some speakers).
FFMPEG_AF_DEEP = (
    "asetrate=24000*0.94,aresample=44100,atempo=1.064,"
    "bass=g=4:f=110,equalizer=f=3500:t=q:w=1:g=-2,"
    "aecho=0.8:0.55:40|70:0.12|0.07,"
    "acompressor=threshold=-18dB:ratio=3:attack=10:release=200,"
    "loudnorm=I=-16:TP=-1.5:LRA=7,apad=pad_dur=0.25"
)


def find_ffmpeg() -> str:
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    local = Path(os.environ.get("LOCALAPPDATA", ""))
    packages = local / "Microsoft" / "WinGet" / "Packages"
    if packages.is_dir():
        for bin_dir in packages.glob("Gyan.FFmpeg*"):
            hits = list(bin_dir.rglob("ffmpeg.exe"))
            if hits:
                return str(hits[0])
    for c in (
        Path.home() / "scoop" / "shims" / "ffmpeg.exe",
        Path(r"C:\ffmpeg\bin\ffmpeg.exe"),
    ):
        if c.exists():
            return str(c)
    raise SystemExit("ffmpeg not found on PATH. Install it (e.g. winget install Gyan.FFmpeg).")


def parse_voix() -> list[dict]:
    lines = []
    for raw in VOIX.read_text(encoding="utf-8").splitlines():
        m = LINE_RE.match(raw.strip())
        if not m:
            continue
        lines.append({"id": m.group(1), "tone": m.group(2).lower(), "text": m.group(3).strip()})
    return lines


def prosody(tone: str) -> tuple[str, str]:
    t = tone.lower()
    if any(w in t for w in SLOW):
        return "-22%", "-9Hz"
    if any(w in t for w in URGENT):
        return "-4%", "-4Hz"
    if any(w in t for w in LIGHT):
        return "-10%", "-3Hz"
    return "-14%", "-6Hz"


def breathe(text: str, line_id: str) -> str:
    if not line_id.startswith("nar-"):
        return text
    out = text.replace(". ", ". … ")
    out = out.replace(" : ", " … ")
    return out


async def synthesize(text: str, rate: str, pitch: str, dest: Path, voice: str) -> None:
    import edge_tts

    communicate = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
    await communicate.save(str(dest))


def postprocess(ffmpeg: str, raw: Path, dest: Path, deep: bool = False) -> None:
    af = FFMPEG_AF_DEEP if deep else FFMPEG_AF
    cmd = [
        ffmpeg, "-y", "-i", str(raw),
        "-af", af,
        "-ac", "1", "-ar", "44100", "-b:a", "96k",
        str(dest),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def duration_sec(ffmpeg: str, path: Path) -> float:
    r = subprocess.run([ffmpeg, "-i", str(path)], capture_output=True, text=True)
    m = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", r.stderr or "")
    if not m:
        return 0.0
    h, mi, s = int(m.group(1)), int(m.group(2)), float(m.group(3))
    return h * 3600 + mi * 60 + s


async def main() -> None:
    parser = argparse.ArgumentParser(description="TTS for docs/VOIX.md → public/voices/")
    parser.add_argument("--only", nargs="+", metavar="ID", help="generate only these ids")
    parser.add_argument("--force", action="store_true", help="overwrite existing mp3 files")
    parser.add_argument("--deep", action="store_true", help="deeper pitch + aecho (can sound metallic)")
    parser.add_argument("--voice", default=VOICE, help="edge-tts voice name")
    args = parser.parse_args()

    ffmpeg = find_ffmpeg()
    OUT.mkdir(parents=True, exist_ok=True)
    all_lines = parse_voix()
    by_id = {L["id"]: L for L in all_lines}

    if args.only:
        order = args.only
        missing = [i for i in order if i not in by_id]
        if missing:
            raise SystemExit(f"unknown id(s): {', '.join(missing)}")
    else:
        rest = [L["id"] for L in all_lines if L["id"] not in DEMO]
        order = [i for i in DEMO if i in by_id] + rest

    rows: list[tuple[str, float, float, str]] = []
    with tempfile.TemporaryDirectory(prefix="tts-voix-") as tmp:
        tmp_path = Path(tmp)
        for line_id in order:
            dest = OUT / f"{line_id}.mp3"
            if dest.exists() and not args.force:
                sec = duration_sec(ffmpeg, dest)
                kb = dest.stat().st_size / 1024
                rows.append((line_id, sec, kb, "skip"))
                continue
            L = by_id[line_id]
            rate, pitch = prosody(L["tone"])
            text = breathe(L["text"], line_id)
            raw = tmp_path / f"{line_id}.raw.mp3"
            print(f"… {line_id}  rate={rate} pitch={pitch}", flush=True)
            await synthesize(text, rate, pitch, raw, args.voice)
            postprocess(ffmpeg, raw, dest, deep=args.deep)
            sec = duration_sec(ffmpeg, dest)
            kb = dest.stat().st_size / 1024
            if kb >= 400:
                print(f"WARN {line_id} is {kb:.0f} KB (>= 400)", flush=True)
            rows.append((line_id, sec, kb, "ok"))

    print()
    print(f"{'id':<18} {'sec':>6} {'KB':>7}  status")
    print("-" * 40)
    for line_id, sec, kb, st in rows:
        print(f"{line_id:<18} {sec:6.1f} {kb:7.1f}  {st}")
    print("-" * 40)
    print(f"{len(rows)} files  →  {OUT}")


if __name__ == "__main__":
    asyncio.run(main())

#!/usr/bin/env python3
"""Generate public/voices/<id>.mp3 from docs/VOIX.md using edge-tts + ffmpeg."""
from __future__ import annotations

import argparse
import asyncio
import os
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VOIX = ROOT / "docs" / "VOIX.md"
OUT = ROOT / "public" / "voices"
TESTS = ROOT / "scripts" / "voice-tests"

# voice, rate, pitch, ffmpeg profile (guide keeps the soft Henri chain)
CAST = {
    "guide": {
        "voice": "fr-FR-HenriNeural",
        "rate": None,  # from tone
        "pitch": None,
        "profile": "guide",
    },
    "narrateur": {
        "voice": "fr-FR-HenriNeural",
        "rate": None,
        "pitch": None,
        "profile": "guide",
    },
    "inspecteur": {
        "voice": "fr-CH-FabriceNeural",  # alt: fr-BE-GerardNeural
        "rate": "-6%",
        "pitch": "-2Hz",
        "profile": "cast",
    },
    "croupier": {
        "voice": "fr-FR-VivienneMultilingualNeural",  # alt: fr-FR-DeniseNeural
        "rate": "-10%",
        "pitch": "-10Hz",
        "profile": "cast",
    },
}

# Optional spoken form for TTS only (game text stays unchanged).
SAY: dict[str, str] = {
    "s2-in": "Inspecteur Tu-ring quarante-six. Asseyez-vous. Vous m’avez l’air humain. Trop.",
}

# Silence before / after in seconds (from the casting sheet).
PADS: dict[str, tuple[float, float]] = {
    "s2-in": (0.3, 0.5),
    "s2-ask": (0.2, 0.4),
    "s2-end": (0.5, 0.8),
    "s2-q1": (0.3, 0.5),
    "s2-q2": (0.2, 0.4),
    "s2-q3": (0.3, 0.6),
    "s2-q4": (0.3, 0.5),
    "s2-q5-cafe": (0.4, 0.6),
    "s2-q5-the": (0.4, 0.6),
    "s2-q5-rien": (0.4, 0.6),
    "s2-q6": (0.3, 0.5),
    "s2-q7": (0.3, 0.6),
    "s2-q8": (0.6, 0.8),
    "s2-re-trap": (0.5, 0.5),
    "s2-re-beau": (0.4, 0.4),
    "s2-re-revise": (0.3, 0.4),
    "s2-re-depliant": (0.3, 0.4),
    "s2-re-note": (0.4, 0.3),
    "s2-re-tient": (0.3, 0.4),
    "s2-re-hesite": (0.4, 0.5),
    "s2-re-mouais": (0.4, 0.4),
    "s2-pen": (0.5, 0.5),
    "s2-v-ai": (0.7, 0.8),
    "s2-v-human": (0.7, 0.8),
    "s2-v-unsure": (0.7, 0.8),
    "s1-first-1": (0.3, 0.5),
    "s1-first-2": (0.3, 0.5),
    "s1-lost-1": (0.3, 0.4),
    "s1-lost-2": (0.3, 0.4),
    "s1-lost-3": (0.3, 0.4),
    "s1-lost-4": (0.3, 0.4),
    "s1-clue-1": (0.4, 0.5),
    "s1-clue-2": (0.4, 0.5),
    "s1-clue-3": (0.4, 0.6),
    "s1-done-1": (0.2, 0.5),
    "s1-done-2": (0.3, 0.5),
    "s1-won": (0.6, 1.0),
}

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

# Guide / narrator: soft chain (0.96, no aecho).
FFMPEG_GUIDE = (
    "asetrate=24000*0.96,aresample=44100,atempo=1.042,"
    "bass=g=4:f=110,equalizer=f=3500:t=q:w=1:g=-2,"
    "acompressor=threshold=-18dB:ratio=3:attack=10:release=200,"
    "loudnorm=I=-16:TP=-1.5:LRA=7"
)
FFMPEG_GUIDE_DEEP = (
    "asetrate=24000*0.94,aresample=44100,atempo=1.064,"
    "bass=g=4:f=110,equalizer=f=3500:t=q:w=1:g=-2,"
    "aecho=0.8:0.55:40|70:0.12|0.07,"
    "acompressor=threshold=-18dB:ratio=3:attack=10:release=200,"
    "loudnorm=I=-16:TP=-1.5:LRA=7"
)
# Inspector / croupier: 0.97, no aecho (room is live in the app).
FFMPEG_CAST = (
    "asetrate=24000*0.97,aresample=44100,atempo=1.031,"
    "bass=g=3:f=110,equalizer=f=3500:t=q:w=1:g=-2,"
    "acompressor=threshold=-18dB:ratio=3:attack=10:release=200,"
    "loudnorm=I=-16:TP=-1.5:LRA=7"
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


def character_of(tone: str, line_id: str) -> str:
    t = tone.lower()
    if "inspecteur" in t or line_id.startswith("s2-"):
        return "inspecteur"
    if "croupière" in t or "croupiere" in t or (
        line_id.startswith("s1-") and line_id not in ("s1-in", "s1-win")
    ):
        return "croupier"
    if line_id.startswith("nar-") or "narrateur" in t:
        return "narrateur"
    return "guide"


def parse_voix() -> list[dict]:
    lines = []
    for raw in VOIX.read_text(encoding="utf-8").splitlines():
        m = LINE_RE.match(raw.strip())
        if not m:
            continue
        line_id, tone, text = m.group(1), m.group(2), m.group(3).strip()
        lines.append({
            "id": line_id,
            "tone": tone.lower(),
            "text": text,
            "character": character_of(tone, line_id),
        })
    return lines


def prosody_guide(tone: str) -> tuple[str, str]:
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


def postprocess(
    ffmpeg: str,
    raw: Path,
    dest: Path,
    *,
    profile: str,
    deep: bool,
    pad_before: float,
    pad_after: float,
) -> None:
    if profile == "cast":
        base = FFMPEG_CAST
    elif deep:
        base = FFMPEG_GUIDE_DEEP
    else:
        base = FFMPEG_GUIDE
    parts = [base]
    if pad_before > 0:
        ms = int(round(pad_before * 1000))
        parts.append(f"adelay={ms}|{ms}")
    pad = max(0.05, pad_after) if pad_after > 0 else 0.25
    parts.append(f"apad=pad_dur={pad:.3f}")
    af = ",".join(parts)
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


async def make_one(
    ffmpeg: str,
    L: dict,
    dest: Path,
    *,
    force: bool,
    deep: bool,
    voice_override: str | None,
) -> tuple[str, float, float, str]:
    line_id = L["id"]
    if dest.exists() and not force:
        sec = duration_sec(ffmpeg, dest)
        kb = dest.stat().st_size / 1024
        return line_id, sec, kb, "skip"

    cast = CAST[L["character"]]
    voice = voice_override or cast["voice"]
    if cast["rate"] is None:
        rate, pitch = prosody_guide(L["tone"])
    else:
        rate, pitch = cast["rate"], cast["pitch"]
        t = L["tone"]
        if "quick" in t:
            rate = "-2%"
        elif "slow" in t or "quiet" in t:
            rate = "-10%" if L["character"] == "inspecteur" else "-14%"

    text = SAY.get(line_id, breathe(L["text"], line_id))
    pad_before, pad_after = PADS.get(line_id, (0.0, 0.25))

    last_err: Exception | None = None
    with tempfile.TemporaryDirectory(prefix=f"tts-{line_id}-") as tmp:
        raw = Path(tmp) / "raw.mp3"
        for attempt in range(1, 4):
            try:
                print(
                    f"… {line_id}  [{L['character']}] voice={voice} rate={rate} pitch={pitch}"
                    + (f"  try={attempt}" if attempt > 1 else ""),
                    flush=True,
                )
                await synthesize(text, rate, pitch, raw, voice)
                postprocess(
                    ffmpeg, raw, dest,
                    profile=cast["profile"],
                    deep=deep,
                    pad_before=pad_before,
                    pad_after=pad_after,
                )
                last_err = None
                break
            except Exception as e:  # noqa: BLE001 — retry network / edge-tts flakes
                last_err = e
                await asyncio.sleep(0.8 * attempt)
    if last_err is not None:
        raise last_err

    sec = duration_sec(ffmpeg, dest)
    kb = dest.stat().st_size / 1024
    if kb >= 400:
        print(f"WARN {line_id} is {kb:.0f} KB (>= 400)", flush=True)
    return line_id, sec, kb, "ok"


async def main() -> None:
    parser = argparse.ArgumentParser(description="TTS for docs/VOIX.md → public/voices/")
    parser.add_argument("--only", nargs="+", metavar="ID", help="generate only these ids")
    parser.add_argument("--force", action="store_true", help="overwrite existing mp3 files")
    parser.add_argument("--deep", action="store_true", help="deeper pitch + aecho for guide only")
    parser.add_argument("--voice", default=None, help="override edge-tts voice for this run")
    parser.add_argument(
        "--character",
        choices=("inspecteur", "croupier", "guide", "narrateur"),
        help="generate only lines for this character",
    )
    parser.add_argument(
        "--out",
        type=Path,
        default=None,
        help="output directory (default: public/voices)",
    )
    parser.add_argument(
        "--test",
        action="store_true",
        help="write the 4 casting samples into scripts/voice-tests/",
    )
    args = parser.parse_args()

    ffmpeg = find_ffmpeg()
    all_lines = parse_voix()
    by_id = {L["id"]: L for L in all_lines}

    if args.test:
        order = ["s2-in", "s2-v-unsure", "s1-first-1", "s1-won"]
        out_dir = TESTS
        force = True
    elif args.only:
        order = args.only
        out_dir = args.out or OUT
        force = args.force
        missing = [i for i in order if i not in by_id]
        if missing:
            raise SystemExit(f"unknown id(s): {', '.join(missing)}")
    else:
        rest = [L["id"] for L in all_lines if L["id"] not in DEMO]
        order = [i for i in DEMO if i in by_id] + rest
        out_dir = args.out or OUT
        force = args.force

    if args.character:
        order = [i for i in order if by_id[i]["character"] == args.character]
        if not order:
            raise SystemExit(f"no lines for character {args.character}")

    out_dir.mkdir(parents=True, exist_ok=True)
    rows: list[tuple[str, float, float, str]] = []
    for line_id in order:
        if line_id not in by_id:
            raise SystemExit(f"unknown id: {line_id}")
        dest = out_dir / f"{line_id}.mp3"
        rows.append(
            await make_one(
                ffmpeg, by_id[line_id], dest,
                force=force,
                deep=args.deep,
                voice_override=args.voice,
            )
        )

    print()
    print(f"{'id':<18} {'sec':>6} {'KB':>7}  status")
    print("-" * 40)
    for line_id, sec, kb, st in rows:
        print(f"{line_id:<18} {sec:6.1f} {kb:7.1f}  {st}")
    print("-" * 40)
    print(f"{len(rows)} files  →  {out_dir}")


if __name__ == "__main__":
    asyncio.run(main())

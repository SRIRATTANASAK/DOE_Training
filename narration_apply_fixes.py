# -*- coding: utf-8 -*-
"""Turn the generated DOE narration into its spoken form.

Run from the repo root, right after the builder:

    python narration_build.py

`narration_build.py` calls this at the end of a rebuild, so a plain rebuild
cannot bring the English terms back.

What it does: the builder copies the page text into `ttsCleanTh`, which keeps
English technical terms, Latin letters used as codes (A, B, t, p), figure names
(S04, D1, AB, ABCD) and the odd digit. A Thai voice engine reads those as
English, mid-sentence. This pass rewrites only the spoken string; the caption
(`displayScriptTh`) keeps the English form the reader sees on screen.

Durations are left alone on purpose: `web/tests/narration.test.ts` requires
`seconds` to follow the caption length at about twelve characters per second.
"""
from __future__ import annotations

import json
from pathlib import Path

from narration_thai_speech import leftovers, spoken

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "web" / "src" / "data" / "narration"
INDEX = ROOT / "narration" / "DOE_narration_index.csv"


def rewrite_index() -> None:
    """Regenerate the index CSV from the JSON the audio step actually reads."""
    lines = ["lesson,code,screen,audioId,seconds,title,displayScriptTh,ttsCleanTh"]
    for path in sorted(OUT.glob("*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        for e in data["screens"]:
            row = [
                data["lesson"],
                data["code"],
                str(e["index"] + 1),
                e["audioId"],
                str(e["seconds"]),
                e["title"],
                e["displayScriptTh"],
                e["ttsCleanTh"],
            ]
            lines.append(",".join('"' + cell.replace('"', '""') + '"' for cell in row))
    INDEX.parent.mkdir(parents=True, exist_ok=True)
    INDEX.write_text("\ufeff" + "\n".join(lines) + "\n", encoding="utf-8")


# A few slashes mean division rather than "or"; the reading must match the maths.
POST = [
    (")/สอง", ") หาร สอง"),
    (") / ห้า", ") หรือ ห้า"),
    ("สอง กำลังสี่ กำลังลบ หนึ่ง", "สอง กำลัง สี่ ลบ หนึ่ง"),
]


def main() -> None:
    patched = dirty = 0
    for path in sorted(OUT.glob("*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        for screen in data["screens"]:
            spoken_text = spoken(screen["ttsCleanTh"])
            for src, dst in POST:
                spoken_text = spoken_text.replace(src, dst)
            if spoken_text != screen["ttsCleanTh"]:
                patched += 1
            screen["ttsCleanTh"] = spoken_text
            if leftovers(spoken_text):
                dirty += 1
                print(f"  ! {path.stem} screen {screen['index'] + 1}: {leftovers(spoken_text)[:6]}")
        path.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    rewrite_index()
    print(f"spoken form applied to {patched} screens; wrote {INDEX.name}; dirty screens: {dirty}")


if __name__ == "__main__":
    main()

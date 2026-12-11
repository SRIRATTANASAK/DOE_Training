#!/usr/bin/env python3
"""Build the Thai narration script and caption data for the DOE course.

Reads the built pages in web/dist, groups each lesson page into the same screens
the lesson player uses, then writes one JSON file per lesson under
web/src/data/narration/. Each entry carries the spoken script, a TTS-cleaned
copy (numbers spelled out), the estimated length and the expected audio path.

Run after `npm run build` in web/:  python narration_build.py doe
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent
DIST = ROOT / "web" / "dist"
OUT = ROOT / "web" / "src" / "data" / "narration"

SKIP_TAGS = {"script", "style", "template", "link"}

TH_DIGITS = ["ศูนย์", "หนึ่ง", "สอง", "สาม", "สี่", "ห้า", "หก", "เจ็ด", "แปด", "เก้า"]


def clean(text: str) -> str:
    text = re.sub(r"\s+", " ", text or "").strip()
    return text


def sentences(text: str) -> list[str]:
    parts = re.split(r"(?<=[.!?])\s+|(?<=ฯ)\s+|\s{2,}", text)
    return [clean(p) for p in parts if clean(p)]


TH_UNITS = ["", "สิบ", "ร้อย", "พัน", "หมื่น", "แสน"]


def thai_int(n: int) -> str:
    if n == 0:
        return "ศูนย์"
    if n >= 1_000_000:
        return " ".join(thai_int(int(ch)) if d else "" for d, ch in enumerate(str(n))) if False else " ".join(
            thai_int(int(ch)) for ch in str(n)
        )
    text = ""
    digits = str(n)
    for i, ch in enumerate(digits):
        d = int(ch)
        if d == 0:
            continue
        pos = len(digits) - i - 1
        if pos == 0:
            word = "เอ็ด" if d == 1 and len(digits) > 1 else TH_DIGITS[d]
        elif pos == 1:
            if d == 1:
                word = ""
            elif d == 2:
                word = "ยี่"
            else:
                word = TH_DIGITS[d]
            word += TH_UNITS[pos]
        else:
            word = TH_DIGITS[d] + TH_UNITS[pos]
        text += word
    return text


def thai_number(token: str) -> str:
    """Spell a number for the TTS copy only (the display copy keeps digits)."""
    if "." in token:
        whole, frac = token.split(".", 1)
        head = thai_int(int(whole)) if whole.isdigit() else whole
        tail = " ".join(TH_DIGITS[int(d)] if d.isdigit() else d for d in frac)
        return f"{head} จุด {tail}"
    if token.isdigit():
        return thai_int(int(token))
    return token


def tts_clean(text: str) -> str:
    out = text
    for src, dst in [
        ("≥", " มากกว่าหรือเท่ากับ "),
        ("≤", " น้อยกว่าหรือเท่ากับ "),
        ("×", " คูณ "),
        ("÷", " หาร "),
        ("%", " เปอร์เซ็นต์ "),
        ("²", " กำลังสอง "),
        ("³", " กำลังสาม "),
        ("⁴", " กำลังสี่ "),
        ("⁵", " กำลังห้า "),
        ("⁻", " กำลังลบ "),
        ("√", " รากที่สอง "),
        ("Σ", " ซิกมา "),
        ("±", " บวกลบ "),
        ("+", " บวก "),
        ("−", " ลบ "),
        ("=", " เท่ากับ "),
        ("–", " ถึง "),
        ("—", " "),
        ("⇒", " แปลว่า "),
        ("→", " ไปยัง "),
        ("≥", " มากกว่าหรือเท่ากับ "),
    ]:
        out = out.replace(src, dst)
    out = re.sub(r"(?<=\d)-(?=\d)", " ถึง ", out)
    out = re.sub(r"(?<=\d)\s*,\s*(?=\d{3}\b)", "", out)
    out = re.sub(r"\b\d+(?:\.\d+)?\b", lambda m: thai_number(m.group(0)), out)
    out = re.sub(r"\s+", " ", out)
    return clean(out)


def text_of(el) -> str:
    return clean(el.get_text(" ", strip=True))


def build_screens(html: str) -> list[dict]:
    soup = BeautifulSoup(html, "lxml")
    deck = soup.select_one("[data-deck]")
    if deck is None:
        return []
    article = deck.select_one("article.prose-doe")
    children = [c for c in deck.children if getattr(c, "name", None) and c.name not in SKIP_TAGS]

    groups: list[list] = []
    idx_article = children.index(article) if article in children else len(children)

    intro = [c for c in children[:idx_article]]
    if intro:
        groups.append(intro)

    def add(elements):
        if elements:
            groups.append(elements)

    if article is not None:
        current: list = []
        for block in [c for c in article.children if getattr(c, "name", None)]:
            if block.name in SKIP_TAGS:
                continue
            if block.name == "astro-island":
                add(current)
                current = []
                add([block])
            elif block.name == "h2":
                add(current)
                current = [block]
            else:
                current.append(block)
        add(current)
        closing = [c for c in children[idx_article + 1:]]
        summary, quiz = [], []
        for el in closing:
            if el.name == "section" and (el.get("aria-labelledby") == "quiz" or el.select_one('[aria-labelledby="quiz"]')):
                quiz.append(el)
            elif quiz:
                quiz.append(el)
            else:
                summary.append(el)
        if summary:
            groups.append(summary)
        if quiz:
            groups.append(quiz)

    screens = []
    for group in groups:
        title_el = None
        for el in group:
            if el.name in {"h1", "h2", "h3", "h4"}:
                title_el = el
                break
            found = el.find(["h2", "h3", "h4"]) if getattr(el, "name", None) else None
            if found is not None:
                title_el = found
                break
        title = text_of(title_el) if title_el is not None else ""
        if not title:
            for el in group:
                if getattr(el, "name", None) is None:
                    continue
                bold = el.find(["h3", "h4", "strong"])
                if bold is not None:
                    title = text_of(bold)
                    break
        body = clean(" ".join(text_of(el) for el in group))
        prose_parts = []
        for el in group:
            if getattr(el, "name", None) is None or el.name in {"nav", "header"}:
                continue
            pieces = []
            if el.name in {"p", "li", "h2", "h3", "h4", "blockquote"}:
                pieces.append(el)
            pieces.extend(el.find_all(["p", "li"], recursive=True))
            for piece in pieces:
                if piece.find_parent(["table", "pre", "td", "th"]) is not None:
                    continue
                text = text_of(piece)
                if text:
                    prose_parts.append(text)
        prose = clean(" ".join(prose_parts))
        cells = []
        if True:
            pass
        if not prose:
            cells = []
            for el in group:
                if getattr(el, "name", None) is None:
                    continue
                for cell in el.find_all(["td"]):
                    text = text_of(cell)
                    if text and re.search(r"[\u0E00-\u0E7F]", text) and not re.search(r"\d", text):
                        cells.append(text)
            seen = []
            for cell in cells:
                if cell not in seen:
                    seen.append(cell)
            prose = clean(" ".join(seen[:8]))
        table_rows = []
        for el in group:
            for row in el.find_all("tr"):
                cells = [text_of(c) for c in row.find_all(["td", "th"])]
                cells = [c for c in cells if c]
                if len(cells) >= 2:
                    table_rows.append(cells)
        table_cells = []
        for el in group:
            if getattr(el, "name", None) is None:
                continue
            for cell in el.find_all(["td"]):
                text = text_of(cell)
                if text and re.search(r"[\u0E00-\u0E7F]", text) and not re.search(r"\d", text) and text not in table_cells:
                    table_cells.append(text)
        screens.append(
            {
                "title": title,
                "body": body,
                "prose": prose,
                "table_prose": clean(" ".join(table_cells[:8])),
                "table_cells": table_cells[:8],
                "table_rows": table_rows[:8],
                "island": any(getattr(el, "name", "") == "astro-island" for el in group),
                "has_table": bool("".join(str(el) for el in group).count("<table")),
            }
        )
    return screens


def excerpt(text: str, limit: int) -> str:
    """Cut prose to about `limit` characters on a word or clause boundary."""
    text = clean(text)
    if len(text) <= limit:
        return text
    window = text[:limit]
    cut = max(window.rfind(" "), window.rfind("."), window.rfind("?"), window.rfind("!"), window.rfind("ฯ"))
    return (window[:cut] if cut > 80 else window).strip() + " …"


from narration_style import compose


LESSON_HOOKS = {
    "0-1": "ยินดีต้อนรับเข้าสู่หลักสูตร DOE for Manufacturing หลักสูตรนี้ไม่มีสูตรให้ท่อง แต่จะฝึกให้คุณอ่านผลการทดลองออกด้วยตาตัวเอง ด่านแรกคืออ่าน p-value ค่า t และค่า F ให้เป็น ว่าตัวเลขที่โปรแกรมคำนวณออกมาแปลว่าอะไร และแปลว่าอะไรไม่ได้",
    "1-1": "ยินดีต้อนรับเข้าสู่บทที่ 1.1 บทนี้เทียบให้เห็นด้วยการแข่งปีนเขา ว่าทำไมการลองสุ่มไปเรื่อย ๆ กินทั้งเวลาและเงินมากกว่าการวางแผนทดลองอย่างเป็นระบบ มาดูกันว่า DOE ต่างจากการลองผิดลองถูกตรงไหน",
    "1-2": "ยินดีต้อนรับเข้าสู่บทที่ 1.2 บทนี้ตอบคำถามว่าทำไม DOE ถึงคุ้ม และพาคุณไปดูกับดักของ OFAT จากการทดลองจริง 9 ครั้ง เพื่อให้เห็นว่าการแก้ทีละปัจจัยพลาดตรงไหน",
    "2-1": "ยินดีต้อนรับเข้าสู่บทที่ 2.1 โครงการ DOE ที่สำเร็จแบ่งงานเป็นสามระยะ คือ Screening, Optimization และ Confirmation บทนี้จะทำให้คุณรู้ว่าตอนนี้อยู่ระยะไหน และต้องส่งอะไรต่อให้ระยะถัดไป",
    "2-2": "ยินดีต้อนรับเข้าสู่บทที่ 2.2 สามเครื่องมือที่ต้องใช้ทุกครั้งที่วางแผนทดลอง คือ Randomize, Block และ Center point บทนี้จะอธิบายว่าทำไมขาดข้อใดข้อหนึ่งแล้วผลทดลองเชื่อถือไม่ได้",
    "3-1": "ยินดีต้อนรับเข้าสู่บทที่ 3.1 บทนี้พาคุณสร้างกล่องทดลองสองยกกำลัง k และอ่านมันออกมาเป็นลูกบาศก์ DOE ให้เห็นว่าการทดลองแต่ละรันอยู่มุมไหนของพื้นที่",
    "3-2": "ยินดีต้อนรับเข้าสู่บทที่ 3.2 ถึงเวลาเอาตัวเลขจากการทดลองมาคำนวณจริง บทนี้ใช้สูตร contrast เพียงสูตรเดียว แล้วใช้มันหา effect ของทุกปัจจัยและ interaction",
    "3-3": "ยินดีต้อนรับเข้าสู่บทที่ 3.3 บทนี้สอนอ่าน interaction plot กราฟที่ต้องเปิดดูทุกครั้งที่การทดลองมีปัจจัยตั้งแต่สองตัวขึ้นไป เพราะถ้าเส้นตัดกัน การอ่าน main effect เดี่ยว ๆ จะหลอกตา",
    "4-1": "ยินดีต้อนรับเข้าสู่บทที่ 4.1 เมื่อปัจจัยเยอะจนทดลองครบไม่ได้ เราต้องยอมแลกความละเอียดเพื่อแลกจำนวนรัน บทนี้พาคุณดูว่าจาก 128 รัน เหลือ 16 รัน ได้มาอย่างไร และเสียอะไรไปบ้าง",
    "4-2": "ยินดีต้อนรับเข้าสู่บทที่ 4.2 บทนี้อธิบายคำว่า Alias และ confounding ด้วยภาษาคนทำงาน พร้อมบอกว่า resolution III, IV และ V ให้อะไรได้ และห้ามสรุปอะไร",
    "4-3": "ยินดีต้อนรับเข้าสู่บทที่ 4.3 ถึงเวลาลงสนามจริง ไลน์ชุบผิวมีปัญหา Ra สูง คุณมี 10 ปัจจัยแต่มีเวลาแค่ 16 รัน บทนี้คือเกมคัดปัจจัยที่ต้องเล่นให้จบ",
    "5-1": "ยินดีต้อนรับเข้าสู่บทที่ 5.1 เมื่อรู้แล้วว่าปัจจัยไหนสำคัญ คำถามต่อไปคือตั้งค่าเท่าไร บทนี้พาคุณอ่าน dashboard ของ main effect และ interaction เพื่อตอบคำถามนั้น",
    "5-2": "ยินดีต้อนรับเข้าสู่บทที่ 5.2 บทนี้พาคุณอ่าน contour plot และ response surface เพื่อหาว่าคำตอบที่ดีที่สุดอยู่ตรงไหนของพื้นที่ทดลอง",
    "5-3": "ยินดีต้อนรับเข้าสู่บทที่ 5.3 บทนี้พาคุณตั้งเป้าหมายหลายข้อพร้อมกัน ใช้ desirability รวมเป็นคะแนนเดียว แล้วปิดด้วยการทดลองยืนยัน (confirm run) ก่อนเชื่อผล",
    "6-1": "ยินดีต้อนรับเข้าสู่บทที่ 6.1 บทนี้เริ่มโครงงานจริงตั้งแต่ต้น ตั้งปัญหาจากระยะห่างของชิ้นงานที่ Ppk เพียง 0.85 แล้วตกลงเกณฑ์ผ่านให้ชัดก่อนลงมือ",
    "6-2": "ยินดีต้อนรับเข้าสู่บทที่ 6.2 เฟส 1 ถึง 2 ของโครงงาน คัด 10 ปัจจัยด้วย 16 รัน แล้วต่อด้วย full factorial เก็บข้อมูลให้พร้อมวิเคราะห์",
    "6-3": "ยินดีต้อนรับเข้าสู่บทที่ 6.3 เฟส 3 ถึง 4 ของโครงงาน เลือกจุดตั้งที่ทำให้ Ppk ผ่านเกณฑ์ ยืนยันด้วยการทดลองจริง แล้วเขียนรายงานให้คนอื่นทำซ้ำได้",
}


def classify(screen: dict, index: int) -> str:
    title = screen["title"]
    if index == 0:
        return "open"
    if screen.get("island"):
        return "sim"
    if screen.get("has_table") and len(screen.get("table_cells") or []) >= 3 and len(screen.get("prose") or "") < 120:
        return "table"
    if "เช็กความเข้าใจ" in title or "แบบทดสอบ" in title or "Quiz" in title:
        return "quiz"
    if "แบบฝึกหัด" in title or "Workshop" in title:
        return "workout"
    if "สรุป" in title or "ทบทวน" in title:
        return "summary"
    return "concept"


def narrate(screens: list[dict], lesson_code: str, lesson_title: str, page_id: str = "") -> list[dict]:
    out = []
    hook = LESSON_HOOKS.get(page_id) or LESSON_HOOKS.get(lesson_code.replace(".", "-")) or ""
    if not hook:
        hook = f"ยินดีต้อนรับเข้าสู่บทที่ {lesson_code} เรื่อง {lesson_title} บทนี้มี {len(screens)} หน้า"
    for i, screen in enumerate(screens):
        title = screen["title"] or f"หน้า {i + 1}"
        if i == 0:
            title = "เริ่มบทเรียน"
        kind = classify(screen, i)
        body = screen.get("prose") or ""
        if screen.get("title") and body.startswith(screen["title"]):
            body = body[len(screen["title"]):].strip()
        if not body:
            body = screen.get("table_prose") or screen["body"]
        next_title = screens[i + 1]["title"] if i + 1 < len(screens) else ""
        script = compose(
            kind=kind,
            title=screen["title"] or title,
            body=body,
            table_cells=screen.get("table_cells") or [],
            table_rows=screen.get("table_rows") or [],
            next_title=next_title,
            hook=hook,
            topic=screen["title"] if screen["title"] and "ท้ายบท" not in screen["title"] else lesson_title,
        )
        script = clean(script)
        seconds = max(6, min(150, round(len(script) / 12)))
        out.append(
            {
                "index": i,
                "title": title,
                "displayScriptTh": script,
                "ttsCleanTh": tts_clean(script),
                "seconds": seconds,
            }
        )
    return out


def main() -> None:
    kind = sys.argv[1] if len(sys.argv) > 1 else "doe"
    if kind != "doe":
        raise SystemExit("this builder handles the DOE course")
    pages = sorted((DIST / "module").glob("*/*/index.html"))
    manifest = []
    total = 0
    for page in pages:
        module = page.parent.parent.name
        lesson = page.parent.name
        code = lesson.replace("-", ".")
        html = page.read_text(encoding="utf-8")
        screens = build_screens(html)
        if not screens:
            print(f"skip {lesson}: no screens")
            continue
        h1 = BeautifulSoup(html, "lxml").select_one("h1")
        lesson_title = clean(h1.get_text(" ", strip=True)).replace("·", "").strip() if h1 else lesson
        lesson_title = re.sub(r"\s*DOE for Manufacturing.*$", "", lesson_title).strip()
        lesson_title = re.sub(r"^[\d.]+\s*", "", lesson_title).strip()
        entries = narrate(screens, code, lesson_title, lesson)
        # The English reference script is written by hand, not generated here: keep
        # whatever the file already holds, matched by screen index.
        previous = OUT / f"{lesson}.json"
        if previous.exists():
            kept = json.loads(previous.read_text(encoding="utf-8")).get("screens", [])
            by_index = {s.get("index"): s.get("enReference", "") for s in kept}
            for entry in entries:
                if by_index.get(entry["index"]):
                    entry["enReference"] = by_index[entry["index"]]
        for entry in entries:
            entry["audioId"] = f"AUD-{code.replace('.', '')}-{entry['index'] + 1:02d}"
            entry["audioFile"] = f"/audio/{lesson}/AUD-{code.replace('.', '')}-{entry['index'] + 1:02d}.mp3"
        OUT.mkdir(parents=True, exist_ok=True)
        (OUT / f"{lesson}.json").write_text(
            json.dumps({"lesson": lesson, "code": code, "title": lesson_title, "screens": entries}, ensure_ascii=False, indent=1) + "\n",
            encoding="utf-8",
        )
        total += len(entries)
        manifest.append((lesson, code, lesson_title, len(entries), sum(e["seconds"] for e in entries)))
        print(f"{lesson}: {len(entries)} screens, {sum(e['seconds'] for e in entries)} s")

    csv_lines = ["lesson,code,screen,audioId,seconds,title,displayScriptTh,ttsCleanTh"]
    for lesson, code, title, count, _ in manifest:
        data = json.loads((OUT / f"{lesson}.json").read_text(encoding="utf-8"))
        for e in data["screens"]:
            row = [
                lesson,
                code,
                str(e["index"] + 1),
                e["audioId"],
                str(e["seconds"]),
                e["title"],
                e["displayScriptTh"],
                e["ttsCleanTh"],
            ]
            csv_lines.append(",".join('"' + cell.replace('"', '""') + '"' for cell in row))
    (ROOT / "narration").mkdir(exist_ok=True)
    (ROOT / "narration" / "DOE_narration_index.csv").write_text("\ufeff" + "\n".join(csv_lines) + "\n", encoding="utf-8")
    print(f"total screens: {total} · files: {len(manifest)}")

    # The spoken string must be Thai-only: a plain rebuild would otherwise
    # bring the English terms, Latin codes and digits straight back.
    import narration_apply_fixes

    narration_apply_fixes.main()


if __name__ == "__main__":
    main()

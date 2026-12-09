"""Rewrite a page into the spoken voice used by the SPC course.

The SPC course reads like a lecturer next to the learner: it opens with the
substance instead of reciting the screen title, explains in spoken Thai, warns
where people go wrong, and closes by pointing at the next action. This module
turns the page text of the DOE and Hypothesis courses into that voice.

Rules taken from the 267 written SPC scripts:
  * no title recital and no "this screen shows" filler
  * 150-340 characters, sentences short enough to read aloud
  * a lead that matches the screen type (concept / simulator / workshop / quiz
    / summary) and a cue that points to the next step
  * English terms stay in English, numbers stay as digits in the display copy
"""
from __future__ import annotations

import re

FILLER = [
    r"ดูภาพและตารางบนหน้าจอประกอบคำอธิบาย",
    r"ตัวเลขทั้งหมดอยู่ในตารางบนหน้าจอ",
    r"ตัวอย่างตัวเลขทั้งหมดอยู่ในตารางบนหน้าจอ",
    r"หน้านี้เป็นตัวจำลอง",
    r"หน้านี้เป็น",
    r"ในหน้านี้จะ",
    r"หน้านี้",
]


def speakify(text: str) -> str:
    """Clean page prose so it can be read aloud without sounding like a manual."""
    out = (text or "").replace("\u00a0", " ")
    out = re.sub(r"\s+", " ", out).strip()
    out = re.sub(r"^[\d.]+\s*[—–-]\s*", "", out)
    out = re.sub(r"^[\d.]+\s+", "", out)
    for pattern in FILLER:
        out = re.sub(pattern, " ", out)
    out = out.replace(" · ", " , ").replace("•", " ")
    out = out.replace("—", " ").replace(" – ", " ถึง ")
    out = re.sub(r"\s*\.\.\.\s*", " ", out)
    out = re.sub(r"\s*…\s*", " ", out)
    out = re.sub(r"\s*([,;:!?])\s*", r"\1 ", out)
    out = re.sub(r"\(\s*\)", " ", out)
    out = re.sub(r"\s+", " ", out).strip(" ,")
    return out


def first_sentence(text: str, limit: int = 160) -> str:
    text = speakify(text)
    if len(text) <= limit:
        return text
    for mark in [". ", "? ", "! ", " ", " "]:
        cut = text.rfind(mark, 60, limit)
        if cut > 0:
            return text[:cut].strip(" ,")
    return text[:limit].strip(" ,")


def trim(text: str, limit: int = 340) -> str:
    """Cut at a sentence end so the last word of a screen is never chopped."""
    if len(text) <= limit:
        return text
    window = text[:limit]
    for mark in [". ", "? ", "! ", " "]:
        cut = window.rfind(mark, int(limit * 0.55))
        if cut > 0:
            return window[:cut].strip(" ,")
    return window.strip(" ,")


def sentence(text: str, fallback: str) -> str:
    text = first_sentence(text, 200)
    if not text:
        return fallback
    return text if text[-1] in ".!?" else text + ""


def simulator_lead(name: str, body: str) -> str:
    """`มาลองเล่น <name> กัน ลอง…แล้วสังเกตดูว่า…` like the SPC simulators."""
    action = ""
    for piece in re.split(r"(?<=[.!?])\s+", speakify(body)):
        if re.search(r"(ลอง|ปรับ|เลื่อน|เลือก|กด)", piece) and len(piece) > 18:
            action = piece
            break
    if not action:
        action = "ลองปรับค่าตามที่หน้าจอแนะนำ"
    action = first_sentence(action, 190).rstrip(".")
    if "สังเกต" not in action:
        action += " แล้วสังเกตดูว่าผลลัพธ์เปลี่ยนไปอย่างไร"
    if len(re.sub(r"\s+", "", name)) < 8:
        return f"มาลองเล่นกัน {action}"
    if "\u0e00" <= name[0] <= "\u0e7f":
        tail = " " if re.match(r"[A-Za-z0-9]", name[-1]) else ""
        return f"มาลองเล่น{name}{tail}กัน {action}"
    return f"มาลองเล่น {name} กัน {action}"


def table_lead(cells: list[str], body: str, rows: list[list[str]] | None = None) -> str:
    if rows:
        picked = []
        for row in rows:
            if all(len(speakify(cell)) < 12 for cell in row):
                continue
            head = speakify(row[0])
            tail = speakify(row[-1])
            if len(head) < 3 or len(head) > 40:
                continue
            if tail.replace(" ", "") in {"", "ตัวเลข", "-"} or re.fullmatch(r"[\d.,+\-−%]+", tail):
                continue
            text = f"{head} {tail}" if tail and tail != head else head
            text = text.replace(" = ", " แล้ว ")
            if len(text) > 8 and text not in picked:
                picked.append(text)
        if len(picked) >= 2:
            listing = " , ".join(picked[:5])
            return f"ตารางนี้เทียบให้เห็นทีละแถว {listing} ลองไล่จากแถวบนลงมาแล้วดูว่าตัวไหนเปลี่ยนผลมากที่สุด"
    items = []
    for cell in cells:
        text = speakify(cell)
        if len(text) < 5 or text in {"พจน์", "อ่านว่า", "ค่า", "ผล", "ตัวเลข"}:
            continue
        if text in items:
            continue
        items.append(text.replace(" = ", " แล้ว "))
    items = items[:6]
    if items:
        if len(items) == 1:
            listing = items[0]
        else:
            listing = " , ".join(items[:-1]) + " และ " + items[-1]
        return f"ดูตารางนี้ให้ดี ๆ {listing} ลองไล่ทีละแถวแล้วเทียบกับกราฟข้าง ๆ จะเห็นภาพชัดขึ้น"
    return speakify(body)


def quiz_lead(topic: str, body: str) -> str:
    text = speakify(body)
    clean_topic = re.sub(r"\s*\d+\s*ข้อ", "", re.sub(r"\s+", " ", (topic or "")).strip()).strip(" ,")
    clean_topic = re.sub(r"^(เช็กความเข้าใจ|แบบทดสอบ|Quiz)\s*", "", clean_topic).strip()
    count = re.search(r"(\d+)\s*ข้อ", f"{topic} {text[:120]}")
    amount = f" จำนวน {count.group(1)} ข้อ" if count else " สั้น ๆ"
    if clean_topic and clean_topic != "ท้ายบท":
        clean_topic = re.sub(r"^\d+\.\s+", "", clean_topic)
        subject = f"เรื่อง {clean_topic}" if re.search(r"[A-Za-z]", clean_topic) else f"เรื่อง{clean_topic}"
    else:
        subject = "ชุดนี้"
    return (
        f"ทดสอบความเข้าใจ{subject}{amount} อ่านโจทย์ให้ดีว่าถามนิยาม การคำนวณ "
        "หรือการตีความ แล้วค่อยเลือกคำตอบ"
    )


def workout_lead(title: str, body: str) -> str:
    text = speakify(body)
    name = speakify(re.sub(r"\(.*?\)", "", title)).strip()
    if not name or len(name) < 4:
        name = "แบบฝึกหัดชุดนี้"
    return f"ถึงเวลาลงมือทำ{name}กัน {first_sentence(text, 220)}"


def summary_lead(body: str, topic: str = "") -> str:
    text = speakify(body)
    subject = re.sub(r"\(.*?\)", "", (topic or ""))
    subject = re.sub(r"(สรุป|ทบทวน|หนึ่งหน้า|ท้ายบท)", "", subject)
    subject = re.sub(r"^[\d.]+\s*", "", subject).strip(" ,")
    if len(subject) < 4:
        subject = ""
    head = f"สรุปสั้น ๆ {subject}" if subject else "สรุปสั้น ๆ ก่อนไปต่อ"
    return f"{head} {first_sentence(text, 240)}"


def cue_for(kind: str, next_title: str) -> str:
    nxt = speakify(next_title).replace("“", "").replace("”", "").replace('"', "")
    if kind == "quiz":
        return "ตอบให้ครบก่อนไปต่อ ผิดไม่เป็นไร ย้อนกลับไปอ่านหน้าที่เกี่ยวข้องได้"
    if kind == "summary":
        return f"ถ้าพร้อมแล้วไปต่อที่หน้า “{nxt}” กัน" if nxt else ""
    if kind == "sim":
        return f"เล่นจนเข้าใจแล้วไปต่อที่หน้า “{nxt}” กัน" if nxt else ""
    if nxt:
        return f"จากนั้นไปต่อที่หน้า “{nxt}” กัน"
    return ""


def compose(
    *,
    kind: str,
    title: str,
    body: str,
    table_cells: list[str],
    table_rows: list[list[str]] | None = None,
    next_title: str = "",
    hook: str = "",
    topic: str = "",
) -> str:
    """Build one screen script in the SPC voice."""
    if kind == "open":
        text = speakify(hook)
        return trim(text, 360)

    if kind == "sim":
        name = re.sub(r"^S\d+\s*[·:]\s*", "", title).strip()
        name = re.sub(r"\s*\(.*?\)\s*", " ", name).strip()
        if len(re.sub(r"\s+", "", name)) < 8:
            name = "ตัวจำลองในหน้านี้"
        text = simulator_lead(name, body)
    elif kind == "table":
        text = table_lead(table_cells, body, table_rows)
    elif kind == "quiz":
        text = quiz_lead(topic or title, body)
        return trim(text, 340)
    elif kind == "workout":
        name = re.sub(r"^(แบบฝึกหัด|Workshop)\s*", "", title).strip()
        text = workout_lead(name or "แบบฝึกหัดชุดนี้", body)
    elif kind == "summary":
        text = summary_lead(body, title)
    else:
        text = speakify(body)
        starts_thai = bool(text) and "\u0e00" <= text[0] <= "\u0e7f"
        early_equals = text.find("=")
        formula_first = 0 <= early_equals < 30
        if len(text) < 90 or not starts_thai or formula_first:
            lead = re.sub(r"\(.*?\)", "", speakify(title)).strip()
            if lead and text == lead:
                text = f"{lead} ลองทำตามขั้นตอนบนหน้าจอทีละขั้น แล้วตรวจคำตอบของตัวเองก่อนไปต่อ"
            elif lead and not text.startswith(lead):
                text = f"{lead} {text}".strip()

    text = trim(text, 300)
    cue = cue_for(kind, next_title)
    if cue and kind in {"concept", "summary", "sim"}:
        text = f"{text} {cue}".strip()
    return trim(text, 360)

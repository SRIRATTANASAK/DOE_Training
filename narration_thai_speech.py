# -*- coding: utf-8 -*-
"""Spoken-Thai form for narration scripts (DOE course).

The narration builder copies the page text into `ttsCleanTh`, which still
contains English technical terms, Latin letters used as codes (A, B, t, p),
figure names (S04, D1, AB) and the odd number. A voice engine reads those in
English, mid-Thai-sentence, which is what listeners complained about.

`spoken(text)` rewrites only the spoken string. The caption (`displayScriptTh`)
keeps the English form, because that is what the reader sees on screen.

    from narration_thai_speech import spoken
    screen["ttsCleanTh"] = spoken(screen["ttsCleanTh"])
"""
from __future__ import annotations

import re

# ---------------------------------------------------------------- vocabulary
# Multi-word terms, longest first: identical text in both courses.
PHRASES = [
    ("Virtual Production Line", "เวอร์ชวล โปรดักชัน ไลน์"),
    ("Cost of Poor Quality", "คอสต์ ออฟ พัวร์ ควอลิตี"),
    ("Central Limit Theorem", "เซ็นทรัล ลิมิต ธีออเรม"),
    ("Deterministic illustrative points", "ดีเทอร์มินิสติก อิลลัสเทรทีฟ พอยต์ส"),
    ("Significant is not the same as important", "ซิกนิฟิแคนต์ ไม่เหมือน อิมพอร์แทนต์"),
    ("Statistical significance", "สแตทิสติคอล ซิกนิฟิแคนซ์"),
    ("Practical significance", "แพรคติคอล ซิกนิฟิแคนซ์"),
    ("Practice advice", "แพรคทิส แอดไวซ์"),
    ("First Pass Yield", "เฟิร์สต์ พาส ยิลด์"),
    ("Hypothesis Testing", "ไฮโพเทซิส เทสติง"),
    ("design matrix", "ดีไซน์ แมทริกซ์"),
    ("response surface", "รีสปอนส์ เซอร์เฟซ"),
    ("common cause", "คอมมอนคอส"),
    ("special cause", "สเปเชียลคอส"),
    ("Completely Randomized Design", "คอมพลีตลี แรนดอมไมซ์ ดีไซน์"),
    ("Randomized Complete Block Design", "แรนดอมไมซ์ คอมพลีต บล็อก ดีไซน์"),
    ("Factorial Design", "แฟกทอเรียล ดีไซน์"),
    ("One-Way ANOVA", "วันเวย์ อะโนวา"),
    ("Paired t-test", "แพร์ ทีเทสต์"),
    ("mold temp", "โมห์ เทมป์"),
]

# Tokens longer than one letter, matched case-sensitively on a word boundary.
WORDS = {
    # units
    "mm": "มิลลิเมตร",
    "min": "นาที",
    "bar": "บาร์",
    "kg": "กิโลกรัม",
    "cm": "เซนติเมตร",
    # statistics
    "Ra": "อาร์เอ",
    "Ha": "เอชเอ",
    "H0": "เอชศูนย์",
    "pH": "พีเอช",
    "nA": "เอ็นเอ",
    "nB": "เอ็นบี",
    "COPQ": "ซีโอพีคิว",
    "CLT": "ซีแอลที",
    "AS": "เอเอส",
    "AIAG": "เอไอเอจี",
    "JEDEC": "เจเดก",
    "IV": "ไอวี",
    "HV": "เอชวี",
    "CCD": "ซีซีดี",
    "BCD": "บีซีดี",
    "lo": "โล",
    "hi": "ไฮ",
    # method names spelled out letter by letter
    "AB": "เอ บี",
    "AC": "เอ ซี",
    "BD": "บี ดี",
    "CD": "ซี ดี",
    "CE": "ซี อี",
    "ABC": "เอ บี ซี",
    "ABD": "เอ บี ดี",
    "ACE": "เอ ซี อี",
    "ABCD": "เอ บี ซี ดี",
    "ABCDE": "เอ บี ซี ดี อี",
    "BCDE": "บี ซี ดี อี",
    # keep these readable as words
    "Pareto": "พาเรโต",
    "Miner": "ไมเนอร์",
    "Baking": "เบกกิง",
    "Cube": "คิวบ์",
    "Optimization": "ออปติไมเซชัน",
    "optimization": "ออปติไมเซชัน",
    "Confirmation": "คอนเฟิร์มเมชัน",
    "confirmation": "คอนเฟิร์มเมชัน",
    "Manufacturing": "แมนูแฟกเจอริง",
    "Testing": "เทสติง",
    "Hypothesis": "ไฮโพเทซิส",
    "Why": "วาย",
    "capstone": "แคปสโตน",
    "checklist": "เช็กลิสต์",
    "coefficient": "โคเอฟฟิเชียนต์",
    "confounding": "คอนฟาวนดิง",
    "dashboard": "แดชบอร์ด",
    "data": "เดตา",
    "design": "ดีไซน์",
    "follow-up": "ฟอลโลอัป",
    "identity": "ไอเดนทิที",
    "isoline": "ไอโซไลน์",
    "level": "เลเวล",
    "matrix": "แมทริกซ์",
    "mold": "โมห์",
    "temp": "เทมป์",
    "optimal": "ออปทิมอล",
    "optimize": "ออปติไมซ์",
    "pressure": "เพรสเชอร์",
    "randomize": "แรนดอมไมซ์",
    "repo": "รีโพ",
    "score": "สกอร์",
    "search": "เสิร์ช",
    "set": "เซต",
    "size": "ไซซ์",
    "window": "วินโดว์",
    "baths": "บาธส์",
    "for": "ฟอร์",
    # recap modules h1 to h3 quote the standard lessons
    "Virtual": "เวอร์ชวล",
    "Production": "โปรดักชัน",
    "Line": "ไลน์",
    "tampering": "แทมเปอริง",
    "Common": "คอมมอน",
    "Special": "สเปเชียล",
    "cause": "คอส",
    "Cost": "คอสต์",
    "of": "ออฟ",
    "Poor": "พัวร์",
    "Quality": "ควอลิตี",
    "First": "เฟิร์สต์",
    "Pass": "พาส",
    "Yield": "ยิลด์",
    "population": "ป็อปปูเลชัน",
    "sample": "แซมเปิล",
    "samples": "แซมเปิลส",
    "sampling": "แซมปลิง",
    "Probability": "โพรบาบิลิตี",
    "distribution": "ดิสทริบิวชัน",
    "Central": "เซ็นทรัล",
    "Limit": "ลิมิต",
    "Theorem": "ธีออเรม",
    "power": "พาวเวอร์",
    "Power": "พาวเวอร์",
    "Alpha": "แอลฟา",
    "Beta": "บีตา",
    "Statistical": "สแตทิสติคอล",
    "Practical": "แพรคติคอล",
    "significance": "ซิกนิฟิแคนซ์",
    "Independent": "อินดิเพนเดนต์",
    "normality": "นอร์มาลิตี",
    "Significant": "ซิกนิฟิแคนต์",
    "is": "อิส",
    "not": "น็อต",
    "the": "เดอะ",
    "same": "เซม",
    "important": "อิมพอร์แทนต์",
    "Deterministic": "ดีเทอร์มินิสติก",
    "illustrative": "อิลลัสเทรทีฟ",
    "points": "พอยต์ส",
    "Montgomery": "มอนต์โกเมอรี",
    "Practice": "แพรคทิส",
    "advice": "แอดไวซ์",
    "between-part": "บีทวีนพาร์ต",
}

# One Thai syllable per Latin letter.
LETTERS = {
    "A": "เอ", "B": "บี", "C": "ซี", "D": "ดี", "E": "อี", "F": "เอฟ",
    "G": "จี", "H": "เอช", "I": "ไอ", "J": "เจ", "K": "เค", "L": "แอล",
    "M": "เอ็ม", "N": "เอ็น", "O": "โอ", "P": "พี", "Q": "คิว", "R": "อาร์",
    "S": "เอส", "T": "ที", "U": "ยู", "V": "วี", "W": "ดับเบิลยู", "X": "เอ็กซ์",
    "Y": "วาย", "Z": "แซด",
    "d": "ดี", "k": "เค", "m": "เอ็ม", "n": "เอ็น", "p": "พี", "t": "ที",
    "w": "ดับเบิลยู", "x": "เอ็กซ์", "y": "วาย",
}

# Words that the DOE pages quote in English, spelled the way a Thai reader says them.
WORDS.update({
    "effect": "เอฟเฟกต์", "effects": "เอฟเฟกต์ส", "Effect": "เอฟเฟกต์",
    "interaction": "อินเทอร์แอกชัน", "interactions": "อินเทอร์แอกชัน",
    "Interaction": "อินเทอร์แอกชัน",
    "DOE": "ดีโออี", "doe": "ดีโออี",
    "factorial": "แฟกทอเรียล", "Factorial": "แฟกทอเรียล",
    "center": "เซนเตอร์", "Center": "เซนเตอร์",
    "full": "ฟูล", "main": "เมน", "Main": "เมน",
    "alias": "อะเลียส", "aliases": "อะเลียส", "Alias": "อะเลียส",
    "resolution": "เรโซลูชัน", "Resolution": "เรโซลูชัน",
    "res": "เรส", "Res": "เรส",
    "screening": "สกรีนนิง", "Screening": "สกรีนนิง", "Screen": "สกรีน",
    "point": "พอยต์", "step": "สเต็ป", "Step": "สเต็ป", "Step-by-step": "สเต็ปบายสเต็ป",
    "fi": "เอฟไอ",
    "relation": "รีเลชัน", "fractional": "เฟรกชันนัล",
    "coded": "โค้ด", "defining": "ดีไฟน์นิง",
    "run": "รัน", "runs": "รัน", "running": "รันนิง", "trial": "ไทรอัล",
    "contrast": "คอนทราสต์", "contour": "คอนทัวร์", "Contour": "คอนทัวร์",
    "desirability": "ดีไซเรอบิลิตี", "baseline": "เบสไลน์",
    "block": "บล็อก", "Block": "บล็อก",
    "plot": "พลอต", "Explorer": "เอ็กซ์พลอเรอร์",
    "grid": "กริด", "confirm": "คอนเฟิร์ม",
    "variation": "เวริเอชัน", "Randomize": "แรนดอมไมซ์",
    "foldover": "โฟลโดเวอร์", "fit": "ฟิต", "axial": "แอกเซียล",
    "seed": "ซีด", "curvature": "เคอร์เวเจอร์", "error": "เออร์เรอร์",
    "plan": "แพลน", "Plan": "แพลน", "Planner": "แพลนเนอร์",
    "before": "บีฟอร์", "on": "ออน", "only": "โอนลี", "with": "วิท",
    "what": "วอต", "your": "ยัวร์", "Yourself": "ยัวร์เซลฟ์",
    "workflow": "เวิร์กโฟลว์", "template": "เทมเพลต",
    "two-factor": "ทูแฟกเตอร์", "t-test": "ทีเทสต์", "p-value": "พีแวลู",
    "quiz": "ควิซ", "showing": "โชว์อิง", "surface": "เซอร์เฟซ",
    "response": "รีสปอนส์", "score": "สกอร์", "search": "เสิร์ช",
    "optimizer": "ออปติไมเซอร์", "Optimizer": "ออปติไมเซอร์",
    "optimize": "ออปติไมซ์", "optimization": "ออปติไมเซชัน",
    "noise": "นอยซ์", "moving": "มูฟวิง", "level": "เลเวล",
    "isoline": "ไอโซไลน์", "identity": "ไอเดนทิที",
    "high": "ไฮ", "low": "โลว์", "generator": "เจเนอเรเตอร์",
    "factor": "แฟกเตอร์", "experiments": "เอ็กซ์เพอริเมนต์ส",
    "cell": "เซลล์", "clear": "เคลียร์", "comparison": "คอมพาริซัน",
    "cost": "คอสต์", "count": "เคานต์", "csv": "ซีเอสวี", "drift": "ดริฟต์",
    "and": "แอนด์", "answers": "แอนเซอส์", "bias": "ไบแอส", "both": "โบธ",
    "calculation": "แคลคูลเลชัน", "Budget": "บัดเจต", "Calculate": "แคลคูเลต",
    "Challenge": "แชลเลนจ์", "Check": "เช็ก", "Each": "อีช", "More": "มอร์",
    "Simulator": "ซิมูเลเตอร์", "ANOVA": "อะโนวา",
    "LSL": "แอลเอสแอล", "USL": "ยูเอสแอล", "SD": "เอสดี", "Ppk": "พีพีเค",
    "RSM": "อาร์เอสเอ็ม", "OFAT": "โอแฟต",
    "III": "สาม", "IV": "สี่", "II": "สอง", "V": "ห้า",
})

DIGITS = ["ศูนย์", "หนึ่ง", "สอง", "สาม", "สี่", "ห้า", "หก", "เจ็ด", "แปด", "เก้า"]

# The page text mixes upper and lower case; match the vocabulary either way.
WORDS_CI = {english.lower(): thai for english, thai in WORDS.items()}

GREEK = {"α": "แอลฟา", "β": "บีตา", "γ": "แกมมา", "δ": "เดลตา", "Δ": "เดลตา", "σ": "ซิกมา", "Σ": "ซิกมา", "μ": "มิว", "χ": "ไค", "ρ": "โร"}

# Symbols and units a voice engine reads badly, or not at all.
SYMBOLS = [
    ("x̄A", "เอ็กซ์บาร์เอ"),
    ("x̄B", "เอ็กซ์บาร์บี"),
    ("x̄", "เอ็กซ์บาร์"),
    ("≈", "ประมาณ"),
    ("±", "บวกลบ"),
    ("−", "ลบ"),
    ("×", "คูณ"),
    ("÷", "หาร"),
    ("≤", "น้อยกว่าหรือเท่ากับ"),
    ("≥", "มากกว่าหรือเท่ากับ"),
    ("°C", "องศาเซลเซียส"),
    ("°", "องศา"),
    ("&", "และ"),
    ("µ", "ไมโคร"),
    ("·", "คูณ"),
    ("¹", "หนึ่ง"),
    ("d̄", "ดีบาร์"),
    ("x̄", "เอ็กซ์บาร์"),
    ("₁", "หนึ่ง"),
    ("₂", "สอง"),
    ("₀", "ศูนย์"),
    ("^", "กำลัง"),
    ("_", " ช่องว่าง "),
    ("↗", ""),
    ("̄", "บาร์"),
]


def thai_int(value: int) -> str:
    """Thai reading of a non-negative integer, in the everyday spoken form."""
    if value == 0:
        return "ศูนย์"
    if value >= 1_000_000:
        return " ".join(thai_int(int(part)) for part in f"{value:,}".replace(",", " "))
    names = ["", "หนึ่ง", "สอง", "สาม", "สี่", "ห้า", "หก", "เจ็ด", "แปด", "เก้า"]
    places = ["", "สิบ", "ร้อย", "พัน", "หมื่น", "แสน"]
    digits = [int(c) for c in str(value)]
    out = []
    length = len(digits)
    for pos, digit in enumerate(digits):
        power = length - pos - 1
        if digit == 0:
            continue
        if power == 0 and digit == 1 and length > 1:
            out.append("เอ็ด")
        elif power == 1 and digit == 1:
            out.append("สิบ")
        elif power == 1 and digit == 2:
            out.append("ยี่สิบ")
        else:
            out.append(names[digit] + places[power])
    return "".join(out)


def thai_number(token: str) -> str:
    """Spoken form of a number as written: 12, 0.5, 1.234, 45%."""
    percent = token.endswith("%")
    token = token.rstrip("%").replace(",", "")
    if "." in token:
        whole, frac = token.split(".", 1)
        head = thai_int(int(whole)) if whole else "ศูนย์"
        tail = "".join(DIGITS[int(c)] for c in frac if c.isdigit())
        spoken = f"{head}จุด{tail}"
    else:
        spoken = thai_int(int(token))
    return spoken + ("เปอร์เซ็นต์" if percent else "")


def _codes(text: str) -> str:
    """Figure and screen names: S09, D1, A4, M3L3-S01, H6."""
    def one(m: re.Match[str]) -> str:
        letter, num = m.group(1), m.group(2)
        name = LETTERS.get(letter, letter)
        reading = "".join(DIGITS[int(c)] for c in num) if len(num) > 1 else thai_int(int(num))
        return f"{name}{reading}"

    text = re.sub(r"\bM(\d)L(\d)-S(\d{1,2})\b",
                  lambda m: "เอ็ม" + thai_int(int(m.group(1))) + "แอล"
                  + thai_int(int(m.group(2))) + "เอส"
                  + "".join(DIGITS[int(c)] for c in m.group(3)), text)
    text = re.sub(r"\b([A-Z])(\d{1,2})\b", one, text)
    return text


def _words(text: str) -> str:
    def one(m: re.Match[str]) -> str:
        token = m.group(0)
        if token in WORDS:
            return WORDS[token]
        if token.lower() in WORDS_CI:
            return WORDS_CI[token.lower()]
        return " ".join(LETTERS.get(c) or LETTERS.get(c.upper(), c) for c in token)

    return re.sub(r"[A-Za-z][A-Za-z\-]*", one, text)


def spoken(text: str) -> str:
    out = text or ""
    for english, thai in sorted(PHRASES, key=lambda p: -len(p[0])):
        out = re.sub(re.escape(english), thai, out, flags=re.IGNORECASE)
    # an ASCII hyphen used as a minus sign (not a range, code or compound word)
    out = re.sub(r"(?<![A-Za-z0-9)\]%])-(?=\d)", "−", out)
    out = _codes(out)
    for symbol, thai in SYMBOLS:
        out = out.replace(symbol, " " + thai + " ")
    out = _words(out)
    for symbol, thai in GREEK.items():
        out = out.replace(symbol, " " + thai + " ")
    out = re.sub(r"\d[\d.,]*%?", lambda m: thai_number(m.group(0)), out)
    # a slash between two Thai words is an alternative, not a symbol
    out = re.sub(r"(?<=[\u0e00-\u0e7f0-9])\s*/\s*(?=[\u0e00-\u0e7f0-9])", " หรือ ", out)
    # a hyphen between two Thai words is read as a pause, not a word
    out = out.replace("-", " ")
    out = re.sub(r"\s+", " ", out).strip()
    return out


def leftovers(text: str) -> list[str]:
    """Latin letters or digits still in the spoken text, for the audit gate."""
    return re.findall(r"[A-Za-z0-9]", text)

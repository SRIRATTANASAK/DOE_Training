"""
Generate the sample datasets used by the DOE course web app.

Single source of truth for the numbers: this file, with a fixed seed.
Running it rewrites:
  data/doe_ofat.csv            S02  OFAT trap (2 factors, 5 OFAT runs + 4 factorial corners)
  data/doe_plan_template.csv   D2.2 A4 planning sheet template (headers + example row)
  data/doe_pull_strength.csv   S05  2^3 full factorial, pull strength (values from design/06)
  web/src/lib/datasets.ts      typed copy the site imports at build time

Run:  python data/make_data.py
Deps: numpy

Rule: if a number in design/06_verification_targets.md disagrees with the output
of this script, stop and report — do not edit the reference table to match code.
"""
from __future__ import annotations

import csv
import io
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
WEB_LIB = ROOT / "web" / "src" / "lib"
SEED = 20261208

# ---------------------------------------------------------------- S02 (D1.2)
# Model (coded levels -1/+1):  hardness = 50 + 1*A + 8*B - 8*A*B
# A = curing temperature (170/180/190 C),  B = dip time (30/45/60 s)
# The strong negative AB makes OFAT pick the wrong corner:
#   OFAT predicts 190 C + 60 s = 58.5, the real value there is ~51, and the real
#   best corner is 170 C + 60 s = ~65.
S02_COEFF = {"b0": 50.0, "A": 1.0, "B": 8.0, "AB": -8.0}
S02_NOISE_SD = 0.35
S02_LEVELS = {
    "A": {"name": "curing_temp_C", "low": 170, "center": 180, "high": 190},
    "B": {"name": "dip_time_s", "low": 30, "center": 45, "high": 60},
}


def s02_value(a: int, b: int) -> float:
    return (
        S02_COEFF["b0"]
        + S02_COEFF["A"] * a
        + S02_COEFF["B"] * b
        + S02_COEFF["AB"] * a * b
    )


def build_ofat_rows(rng: np.random.Generator) -> list[dict]:
    """5 OFAT runs (baseline + one factor at a time) then 4 factorial corners."""
    ofat_plan = [
        ("baseline", 0, 0),
        ("A low", -1, 0),
        ("A high", 1, 0),
        ("B low", 0, -1),
        ("B high", 0, 1),
    ]
    factorial_plan = [
        ("2^2 corner", -1, -1),
        ("2^2 corner", 1, -1),
        ("2^2 corner", -1, 1),
        ("2^2 corner", 1, 1),
    ]
    rows: list[dict] = []
    for design, plan in (("ofat", ofat_plan), ("factorial", factorial_plan)):
        for label, a, b in plan:
            y = s02_value(a, b) + float(rng.normal(0, S02_NOISE_SD))
            rows.append(
                {
                    "design": design,
                    "label": label,
                    "run_order": len(rows) + 1,
                    "A_coded": a,
                    "B_coded": b,
                    "curing_temp_C": S02_LEVELS["A"]["center"] + 10 * a,
                    "dip_time_s": S02_LEVELS["B"]["center"] + 15 * b,
                    "hardness_HV": round(y, 1),
                }
            )
    return rows


# ---------------------------------------------------------------- S05 (D3.2)
# 2^3 full factorial pull strength. Values copied from design/06 (SciPy run) —
# they are the reference, so they are NOT regenerated here.
S05_RUNS = [
    (-1, -1, -1),
    (-1, -1, 1),
    (-1, 1, -1),
    (-1, 1, 1),
    (1, -1, -1),
    (1, -1, 1),
    (1, 1, -1),
    (1, 1, 1),
]
S05_Y = [42.1, 41.5, 45.2, 44.9, 50.3, 49.6, 58.4, 57.9]
S05_LEVELS = {
    "A": {"name": "temp_C", "low": 170, "high": 190},
    "B": {"name": "pressure_bar", "low": 4, "high": 6},
    "C": {"name": "speed_mm_s", "low": 10, "high": 15},
}


def build_pull_rows() -> list[dict]:
    rows = []
    for i, ((a, b, c), y) in enumerate(zip(S05_RUNS, S05_Y), start=1):
        rows.append(
            {
                "run_order": i,
                "A_coded": a,
                "B_coded": b,
                "C_coded": c,
                "temp_C": 180 + 10 * a,
                "pressure_bar": 5 + b,
                "speed_mm_s": 12.5 + 2.5 * c,
                "pull_strength_N": y,
            }
        )
    return rows


# ---------------------------------------------------------------- D2.2 sheet
PLAN_TEMPLATE = [
    {
        "row": 1,
        "section": "objective",
        "item": "คำถามที่ต้องตอบ / ปัญหาที่ต้องแก้",
        "value": "เช่น แรงดึงรอยเชื่อมต่ำกว่าสเปก 8% ในไลน์ประกอบ",
        "owner": "ทีมคุณภาพ",
    },
    {
        "row": 2,
        "section": "response",
        "item": "ตัวชี้วัด (response) + หน่วย + เกณฑ์ผ่าน",
        "value": "แรงดึง (N) · เป้า ≥ 55 N · ยิ่งมากยิ่งดี",
        "owner": "ทีมคุณภาพ",
    },
    {
        "row": 3,
        "section": "factor",
        "item": "ปัจจัย A · ระดับต่ำ / กลาง / สูง",
        "value": "อุณหภูมิเชื่อม · 170 / 180 / 190 °C",
        "owner": "ฝ่ายผลิต",
    },
    {
        "row": 4,
        "section": "factor",
        "item": "ปัจจัย B · ระดับต่ำ / กลาง / สูง",
        "value": "แรงกด · 4 / 5 / 6 bar",
        "owner": "ฝ่ายผลิต",
    },
    {
        "row": 5,
        "section": "factor",
        "item": "ปัจจัย C · ระดับต่ำ / กลาง / สูง",
        "value": "ความเร็วหัวเชื่อม · 10 / 12.5 / 15 mm/s",
        "owner": "ฝ่ายผลิต",
    },
    {
        "row": 6,
        "section": "design",
        "item": "ดีไซน์ที่เลือก + จำนวนรัน",
        "value": "2³ full factorial, 1 ซ้ำ, 3 center point = 11 รัน",
        "owner": "วิศวกร DOE",
    },
    {
        "row": 7,
        "section": "randomize",
        "item": "ลำดับการรัน (สุ่ม) + วิธีสุ่ม",
        "value": "สุ่มด้วยการจับสลาก · ห้ามเรียงตามระดับปัจจัย",
        "owner": "หัวหน้ากะ",
    },
    {
        "row": 8,
        "section": "block",
        "item": "ตัวแปรกวนที่ต้อง block (ล็อต/กะ/เครื่อง)",
        "value": "ล็อตวัตถุดิบ 2 ล็อต → block ละ 1 ชุดการทดลอง",
        "owner": "ฝ่ายผลิต",
    },
    {
        "row": 9,
        "section": "cost",
        "item": "ต้นทุน/รัน · เวลา/รัน · งบรวม",
        "value": "1,200 บาท/รัน · 40 นาที/รัน · รวม 13,200 บาท / 7.3 ชม.",
        "owner": "หัวหน้าโรงงาน",
    },
    {
        "row": 10,
        "section": "accept",
        "item": "เกณฑ์ตัดสินล่วงหน้า (ก่อนเห็นข้อมูล)",
        "value": "ผ่านเมื่อ Ppk ≥ 1.67 และแรงดึงเฉลี่ย ≥ 55 N",
        "owner": "ทีมคุณภาพ",
    },
]


# ---------------------------------------------------------------- writers
def write_csv(path: Path, rows: list[dict]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8", newline="") as fh:
        writer = csv.DictWriter(fh, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)


def ts_array(rows: list[dict], name: str, comment: str) -> str:
    body = ",\n  ".join(
        "{" + ", ".join(f'{k}: {ts_literal(v)}' for k, v in row.items()) + "}" for row in rows
    )
    return f"/** {comment} */\nexport const {name} = [\n  {body},\n] as const;\n"


def ts_literal(value: object) -> str:
    if isinstance(value, str):
        return "'" + value.replace("'", "\\'") + "'"
    return repr(value) if not isinstance(value, float) else f"{value}"


def write_ts(ofat_rows, pull_rows, plan_rows) -> None:
    header = (
        "// AUTO-GENERATED by data/make_data.py — do not edit by hand.\n"
        "// Regenerate with:  python data/make_data.py\n"
        "// Numbers must agree with design/06_verification_targets.md.\n\n"
        "export interface OfatRow {\n"
        '  design: "ofat" | "factorial";\n  label: string;\n  run_order: number;\n'
        "  A_coded: number;\n  B_coded: number;\n  curing_temp_C: number;\n"
        "  dip_time_s: number;\n  hardness_HV: number;\n}\n\n"
        "export interface PullStrengthRow {\n  run_order: number;\n"
        "  A_coded: number;\n  B_coded: number;\n  C_coded: number;\n"
        "  temp_C: number;\n  pressure_bar: number;\n  speed_mm_s: number;\n"
        "  pull_strength_N: number;\n}\n\n"
        "export interface PlanTemplateRow {\n  row: number;\n  section: string;\n"
        "  item: string;\n  value: string;\n  owner: string;\n}\n\n"
    )
    ofat_ts = ts_array(ofat_rows, "DOE_OFAT_ROWS", "S02 — OFAT trap (doe_ofat.csv)")
    pull_ts = ts_array(pull_rows, "DOE_PULL_ROWS", "S05 — 2^3 pull strength (doe_pull_strength.csv)")
    plan_ts = ts_array(plan_rows, "DOE_PLAN_TEMPLATE_ROWS", "D2.2 — A4 planning sheet template")
    (WEB_LIB / "datasets.ts").write_text(header + ofat_ts + "\n" + pull_ts + "\n" + plan_ts,
                                        encoding="utf-8", newline="\n")


def main() -> None:
    rng = np.random.default_rng(SEED)
    ofat_rows = build_ofat_rows(rng)
    pull_rows = build_pull_rows()

    write_csv(DATA / "doe_ofat.csv", ofat_rows)
    write_csv(DATA / "doe_pull_strength.csv", pull_rows)
    write_csv(DATA / "doe_plan_template.csv", PLAN_TEMPLATE)
    write_ts(ofat_rows, pull_rows, PLAN_TEMPLATE)

    # ---- console report: these numbers go into design/06 as S02 targets
    out = io.StringIO()
    def say(line: str = "") -> None:
        print(line)
        out.write(line + "\n")

    say("== S02 OFAT trap (doe_ofat.csv) ==========================")
    for r in ofat_rows:
        say("%-9s %-10s A=%+d B=%+d  temp=%d C  dip=%d s  hardness=%.1f HV"
            % (r["design"], r["label"], r["A_coded"], r["B_coded"],
               r["curing_temp_C"], r["dip_time_s"], r["hardness_HV"]))
    ofat = [r for r in ofat_rows if r["design"] == "ofat"]
    fac = [r for r in ofat_rows if r["design"] == "factorial"]

    def hv(rows, a, b):
        return next(r["hardness_HV"] for r in rows if r["A_coded"] == a and r["B_coded"] == b)

    base = next(r["hardness_HV"] for r in ofat if r["label"] == "baseline")
    a_hi = next(r["hardness_HV"] for r in ofat if r["label"] == "A high")
    b_hi = next(r["hardness_HV"] for r in ofat if r["label"] == "B high")
    a_lo = next(r["hardness_HV"] for r in ofat if r["label"] == "A low")
    b_lo = next(r["hardness_HV"] for r in ofat if r["label"] == "B low")
    ofat_pred = a_hi + (b_hi - base)
    say("")
    say("OFAT seen effects: A = %+.1f  B = %+.1f  (interaction invisible)"
        % (a_hi - base, b_hi - base))
    say("OFAT predicted (A high + B high) = %.1f HV" % ofat_pred)
    say("real value at A high + B high     = %.1f HV  -> OFAT overshoots by %.1f"
        % (hv(fac, 1, 1), ofat_pred - hv(fac, 1, 1)))
    best_row = max(fac, key=lambda r: r["hardness_HV"])
    say("best factorial corner             = %.1f HV at A=%+d B=%+d"
        % (best_row["hardness_HV"], best_row["A_coded"], best_row["B_coded"]))

    mean = lambda xs: sum(xs) / len(xs)
    eff_a = mean([hv(fac, 1, b) for b in (-1, 1)]) - mean([hv(fac, -1, b) for b in (-1, 1)])
    eff_b = mean([hv(fac, a, 1) for a in (-1, 1)]) - mean([hv(fac, a, -1) for a in (-1, 1)])
    eff_ab = mean([hv(fac, -1, -1), hv(fac, 1, 1)]) - mean([hv(fac, -1, 1), hv(fac, 1, -1)])
    say("2^2 effects from the 4 corners:  A = %+.2f  B = %+.2f  AB = %+.2f"
        % (eff_a, eff_b, eff_ab))
    say("")
    say("== S05 pull strength (doe_pull_strength.csv) =============")
    say("8 runs written, values copied from design/06 (A +10.625, AB +2.475 ...)")
    say("")
    say("== D2.2 planning sheet ===================================")
    say("%d rows written to data/doe_plan_template.csv" % len(PLAN_TEMPLATE))
    (ROOT / "design" / "tools" / "doe_data_output.txt").write_text(
        out.getvalue(), encoding="utf-8", newline="\n"
    )


if __name__ == "__main__":
    main()

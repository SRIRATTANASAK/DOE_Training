"""
Generate the sample datasets used by the DOE course web app.

Single source of truth for the numbers: this file, with a fixed seed.
Running it rewrites:
  data/doe_ofat.csv            S02  OFAT trap (2 factors, 5 OFAT runs + 4 factorial corners)
  data/doe_plan_template.csv   D2.2 A4 planning sheet template (headers + example row)
  data/doe_pull_strength.csv   S05  2^3 full factorial, pull strength (values from design/06)
  data/doe_pull_center.csv     S04  3 center points of the same 2^3 (shows curvature)
  data/doe_screening.csv       S09  2^(10-6) resolution III, 16 runs, 10 factors
  data/doe_rsm.csv             S10-S12  CCD 13 runs, 2 factors, warpage (mm)
  data/doe_gap_dimension.csv   S13  baseline 20 parts, gap 10.10 mm, Ppk 0.857
  data/doe_confirm.csv         S13  after tuning, 20 parts, gap 10.00 mm, Ppk 1.669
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


# ---------------------------------------------------------------- S04 (D3.1)
# The 8 corners above lie exactly on a first-order model (residual 0), so any
# curvature can only be seen at the center. The process has a mild quadratic
# term +2.1 um inside the region and 0 at the corners:
#   Ra = first_order + 2.1 * (1 - (A^2 + B^2 + C^2) / 3)
# At a corner A^2+B^2+C^2 = 3 -> 0, so the 8 documented effects stay unchanged.
# Curvature = center mean - corner mean ~ +2.1 N.
S04_CURVATURE = 2.1
S04_CENTER_NOISE_SD = 0.25


def build_pull_center_rows(rng: np.random.Generator) -> list[dict]:
    corner_mean = sum(S05_Y) / len(S05_Y)
    rows = []
    for i in range(1, 4):
        y = corner_mean + S04_CURVATURE + rng.normal(0, S04_CENTER_NOISE_SD)
        rows.append(
            {
                "run_order": len(S05_Y) + i,
                "A_coded": 0,
                "B_coded": 0,
                "C_coded": 0,
                "temp_C": 180,
                "pressure_bar": 5,
                "speed_mm_s": 12.5,
                "pull_strength_N": round(float(y), 2),
            }
        )
    return rows


# ---------------------------------------------------------------- S09 (D4.3)
# 2^(10-6) screening design: 4 base factors A-D (16 runs) + 6 generators.
# Generators (coded columns): E=ABC, F=BCD, G=ACD, H=ABD, I=ABCD, J=AB
# Shortest word in the defining relation has 3 letters -> resolution III, so
# every main effect is aliased with at least one 2-factor interaction.
SCREENING_GENERATORS = {
    "E": ("A", "B", "C"),
    "F": ("B", "C", "D"),
    "G": ("A", "C", "D"),
    "H": ("A", "B", "D"),
    "I": ("A", "B", "C", "D"),
    "J": ("A", "B"),
}
# True model in coded units, effects (not coefficients) in um Ra:
#   A -0.64, F -0.52, G +0.38  are the 3 real factors
#   C*E +0.44 is a real 2fi between two INACTIVE factors; it aliases J,
#   so J looks active (effect ~ +0.44) even though J itself does nothing.
S09_BASE = 1.80
S09_EFFECTS = {"A": -0.64, "F": -0.52, "G": 0.38, "CE": 0.44}
S09_NOISE_SD = 0.035
S09_FACTORS = "ABCDEFGHIJ"


def build_screening_rows(rng: np.random.Generator) -> list[dict]:
    import itertools

    rows = []
    order = 0
    for combo in itertools.product((-1, 1), repeat=4):
        level = dict(zip("ABCD", combo))
        for new, parts in SCREENING_GENERATORS.items():
            level[new] = int(np.prod([level[p] for p in parts]))
        y = (
            S09_BASE
            + S09_EFFECTS["A"] / 2 * level["A"]
            + S09_EFFECTS["F"] / 2 * level["F"]
            + S09_EFFECTS["G"] / 2 * level["G"]
            + S09_EFFECTS["CE"] / 2 * level["C"] * level["E"]
            + rng.normal(0, S09_NOISE_SD)
        )
        order += 1
        row = {"run_order": order}
        for f in S09_FACTORS:
            row[f + "_coded"] = level[f]
        row["Ra_um"] = round(float(y), 3)
        rows.append(row)
    return rows


# ---------------------------------------------------------------- S11 (D5)
# Quadratic model from design/03 (coded -1..+1):
#   warpage = 12.40 - 1.35*x1 - 0.85*x2 + 0.62*x1*x2 + 0.95*x1^2 + 0.55*x2^2
# Rotatable central composite: 4 factorial + 4 axial (1.4142) + 5 center = 13.
RSM_B0 = 12.40
RSM_COEFF = {"x1": -1.35, "x2": -0.85, "x1x2": 0.62, "x1sq": 0.95, "x2sq": 0.55}
RSM_AXIAL = 1.4142
RSM_NOISE_SD = 0.05
RSM_LEVELS = {
    "x1": {"name": "mold_temp_C", "center": 200.0, "half": 20.0},
    "x2": {"name": "injection_pressure_MPa", "center": 80.0, "half": 15.0},
}


def rsm_value(x1: float, x2: float) -> float:
    return (
        RSM_B0
        + RSM_COEFF["x1"] * x1
        + RSM_COEFF["x2"] * x2
        + RSM_COEFF["x1x2"] * x1 * x2
        + RSM_COEFF["x1sq"] * x1 * x1
        + RSM_COEFF["x2sq"] * x2 * x2
    )


def build_rsm_rows(rng: np.random.Generator) -> list[dict]:
    plan = [("factorial", a, b) for a, b in ((-1, -1), (1, -1), (-1, 1), (1, 1))]
    plan += [
        ("axial", RSM_AXIAL, 0.0),
        ("axial", -RSM_AXIAL, 0.0),
        ("axial", 0.0, RSM_AXIAL),
        ("axial", 0.0, -RSM_AXIAL),
    ]
    plan += [("center", 0.0, 0.0)] * 5
    rows = []
    for i, (kind, x1, x2) in enumerate(plan, start=1):
        y = rsm_value(x1, x2) + rng.normal(0, RSM_NOISE_SD)
        rows.append(
            {
                "run_order": i,
                "run_type": kind,
                "x1_coded": round(x1, 4),
                "x2_coded": round(x2, 4),
                "mold_temp_C": round(RSM_LEVELS["x1"]["center"] + RSM_LEVELS["x1"]["half"] * x1, 1),
                "injection_pressure_MPa": round(
                    RSM_LEVELS["x2"]["center"] + RSM_LEVELS["x2"]["half"] * x2, 1
                ),
                "warpage_mm": round(float(y), 3),
            }
        )
    return rows


# ---------------------------------------------------------------- S13 (D6)
# Two samples of 20 parts with EXACT sample mean/sd from design/06, so the
# Ppk shown on the site matches the reference table bit for bit.
GAP_TARGET = {"lsl": 9.80, "usl": 10.20}
GAP_SAMPLES = {
    "doe_gap_dimension": {"mean": 10.1000, "sd": 0.0389, "shift": -1},  # baseline 10.10
    "doe_confirm": {"mean": 10.0000, "sd": 0.03995, "shift": -2},       # after tuning, Ppk 1.669
}


def build_gap_rows(rng: np.random.Generator, mean: float, sd: float, size: int = 20) -> list[dict]:
    z = rng.normal(size=size)
    z = (z - z.mean()) / z.std(ddof=1)  # sample mean 0, sample sd 1 exactly
    values = mean + sd * z
    return [
        {"part": i, "gap_mm": round(float(v), 4)} for i, v in enumerate(values, start=1)
    ]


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


def write_ts(ofat_rows, pull_rows, center_rows, screen_rows, rsm_rows,
             gap_rows, confirm_rows, plan_rows) -> None:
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
        "export interface ScreeningRow {\n  run_order: number;\n"
        + "".join(f"  {f}_coded: number;\n" for f in S09_FACTORS)
        + "  Ra_um: number;\n}\n\n"
        "export interface RsmRow {\n  run_order: number;\n"
        '  run_type: "factorial" | "axial" | "center";\n'
        "  x1_coded: number;\n  x2_coded: number;\n  mold_temp_C: number;\n"
        "  injection_pressure_MPa: number;\n  warpage_mm: number;\n}\n\n"
        "export interface GapRow {\n  part: number;\n  gap_mm: number;\n}\n\n"
        "export interface PlanTemplateRow {\n  row: number;\n  section: string;\n"
        "  item: string;\n  value: string;\n  owner: string;\n}\n\n"
    )
    ofat_ts = ts_array(ofat_rows, "DOE_OFAT_ROWS", "S02 — OFAT trap (doe_ofat.csv)")
    pull_ts = ts_array(pull_rows, "DOE_PULL_ROWS", "S05 — 2^3 pull strength (doe_pull_strength.csv)")
    center_ts = ts_array(center_rows, "DOE_PULL_CENTER_ROWS", "S04 — 3 center points (doe_pull_center.csv)")
    screen_ts = ts_array(screen_rows, "DOE_SCREENING_ROWS", "S09 — 2^(10-6) screening (doe_screening.csv)")
    rsm_ts = ts_array(rsm_rows, "DOE_RSM_ROWS", "S10-S12 — CCD 13 runs (doe_rsm.csv)")
    gap_ts = ts_array(gap_rows, "DOE_GAP_BASELINE_ROWS", "S13 — baseline 20 parts (doe_gap_dimension.csv)")
    confirm_ts = ts_array(confirm_rows, "DOE_GAP_CONFIRM_ROWS", "S13 — after tuning (doe_confirm.csv)")
    plan_ts = ts_array(plan_rows, "DOE_PLAN_TEMPLATE_ROWS", "D2.2 — A4 planning sheet template")
    (WEB_LIB / "datasets.ts").write_text(
        header + ofat_ts + "\n" + pull_ts + "\n" + center_ts + "\n" + screen_ts + "\n"
        + rsm_ts + "\n" + gap_ts + "\n" + confirm_ts + "\n" + plan_ts,
                                        encoding="utf-8", newline="\n")


def main() -> None:
    rng = np.random.default_rng(SEED)
    ofat_rows = build_ofat_rows(rng)
    pull_rows = build_pull_rows()
    center_rows = build_pull_center_rows(rng)
    screen_rows = build_screening_rows(rng)
    rsm_rows = build_rsm_rows(rng)
    gap_cfg = GAP_SAMPLES["doe_gap_dimension"]
    gap_rows = build_gap_rows(rng, gap_cfg["mean"], gap_cfg["sd"])
    conf_cfg = GAP_SAMPLES["doe_confirm"]
    confirm_rows = build_gap_rows(rng, conf_cfg["mean"], conf_cfg["sd"])

    write_csv(DATA / "doe_ofat.csv", ofat_rows)
    write_csv(DATA / "doe_pull_strength.csv", pull_rows)
    write_csv(DATA / "doe_pull_center.csv", center_rows)
    write_csv(DATA / "doe_screening.csv", screen_rows)
    write_csv(DATA / "doe_rsm.csv", rsm_rows)
    write_csv(DATA / "doe_gap_dimension.csv", gap_rows)
    write_csv(DATA / "doe_confirm.csv", confirm_rows)
    write_csv(DATA / "doe_plan_template.csv", PLAN_TEMPLATE)
    write_ts(ofat_rows, pull_rows, center_rows, screen_rows, rsm_rows,
             gap_rows, confirm_rows, PLAN_TEMPLATE)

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
    corner_mean = sum(S05_Y) / len(S05_Y)
    center_mean = sum(r["pull_strength_N"] for r in center_rows) / len(center_rows)
    say("")
    say("== S04 center points (doe_pull_center.csv) ===============")
    say("center runs: " + "  ".join("%.2f" % r["pull_strength_N"] for r in center_rows))
    say("corner mean = %.3f  center mean = %.3f  curvature = %+.3f"
        % (corner_mean, center_mean, center_mean - corner_mean))

    say("")
    say("== S09 screening 2^(10-6) res III (doe_screening.csv) ====")
    say("16 runs written for factors A-J (E=ABC F=BCD G=ACD H=ABD I=ABCD J=AB)")
    for f in S09_FACTORS:
        hi = [r["Ra_um"] for r in screen_rows if r[f + "_coded"] == 1]
        lo = [r["Ra_um"] for r in screen_rows if r[f + "_coded"] == -1]
        say("effect %s = %+.3f" % (f, mean(hi) - mean(lo)))
    say("active: A (negative), F (negative), G (positive)")
    say("trap: J looks active (+0.46) but is 100% aliased with C*E")

    say("")
    say("== S11 CCD (doe_rsm.csv) =================================")
    say("%d runs written (2^2 + 4 axial + 5 center)" % len(rsm_rows))
    grid = [(round(i / 40 * 2 - 1, 4), round(j / 40 * 2 - 1, 4))
            for i in range(41) for j in range(41)]
    best = min(grid, key=lambda p: rsm_value(*p))
    say("grid 41x41 min = %.4f at x1=%.3f x2=%.3f" % (rsm_value(*best), best[0], best[1]))

    say("")
    say("== S13 gap dimension (doe_gap_dimension.csv / doe_confirm.csv) ==")
    for label, rows in (("baseline", gap_rows), ("after", confirm_rows)):
        vals = np.array([r["gap_mm"] for r in rows], dtype=float)
        m, sd = float(vals.mean()), float(vals.std(ddof=1))
        ppk = min(GAP_TARGET["usl"] - m, m - GAP_TARGET["lsl"]) / (3 * sd)
        say("%-9s n=%d mean=%.4f sd=%.5f Ppk=%.4f" % (label, len(vals), m, sd, ppk))

    say("")
    say("== D2.2 planning sheet ===================================")
    say("%d rows written to data/doe_plan_template.csv" % len(PLAN_TEMPLATE))
    (ROOT / "design" / "tools" / "doe_data_output.txt").write_text(
        out.getvalue(), encoding="utf-8", newline="\n"
    )


if __name__ == "__main__":
    main()

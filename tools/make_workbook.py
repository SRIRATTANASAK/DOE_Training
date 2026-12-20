"""Generate DOE_workbook.xlsx from data/doe_pull_strength.csv and data/doe_pull_center.csv."""

from __future__ import annotations

import csv
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter


ROOT = Path(__file__).resolve().parent.parent
DATA_STRENGTH = ROOT / "data" / "doe_pull_strength.csv"
DATA_CENTER = ROOT / "data" / "doe_pull_center.csv"
OUT_XLSX = ROOT / "web" / "public" / "downloads" / "DOE_workbook.xlsx"

FONT_INPUT = Font(name="Calibri", size=11, color="0000FF")
FONT_FORMULA = Font(name="Calibri", size=11, color="000000")
FONT_HEADER = Font(name="Calibri", size=11, bold=True, color="0F172A")
FONT_TITLE = Font(name="Calibri", size=13, bold=True, color="0F172A")

FILL_HEADER = PatternFill(start_color="E2E8F0", end_color="E2E8F0", fill_type="solid")
THIN_BORDER = Border(
    left=Side(style="thin", color="CBD5E1"),
    right=Side(style="thin", color="CBD5E1"),
    top=Side(style="thin", color="CBD5E1"),
    bottom=Side(style="thin", color="CBD5E1"),
)


def read_csv_rows(path: Path) -> list[dict[str, str]]:
    with path.open("r", encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def style_header(ws, row_idx: int, col_start: int, col_end: int) -> None:
    for c in range(col_start, col_end + 1):
        cell = ws.cell(row=row_idx, column=c)
        cell.font = FONT_HEADER
        cell.fill = FILL_HEADER
        cell.border = THIN_BORDER
        cell.alignment = Alignment(horizontal="center", vertical="center")


def build_readme_sheet(wb: Workbook) -> None:
    ws = wb.active
    ws.title = "อ่านก่อน"
    rows = [
        ("สมุดงาน Excel ตัวอย่าง DOE (2³ Full Factorial + Center Points)", FONT_TITLE),
        ("", FONT_FORMULA),
        ("คำอธิบายชีต:", FONT_HEADER),
        ("1. Effect_2x3: คำนวณ effect ของ A, B, C และ interaction (AB, AC, BC, ABC) พร้อมตาราง Pareto", FONT_FORMULA),
        ("2. Cells_AB: คำนวณค่าเฉลี่ยรายช่อง A × B ด้วย AVERAGEIFS และตรวจ interaction AB", FONT_FORMULA),
        ("3. Center: คำนวณค่าเฉลี่ยและ SD ของ center points เทียบกับเฉลี่ยมุม 8 รัน เพื่อดูความโค้ง", FONT_FORMULA),
        ("", FONT_FORMULA),
        ("ความหมายสีเซลล์:", FONT_HEADER),
        ("สีน้ำเงิน = ข้อมูลนำเข้า (แก้เป็นข้อมูลของคุณเองได้)", FONT_INPUT),
        ("สีดำ = สูตรคำนวณอัตโนมัติ (ห้ามแก้ทับ)", FONT_FORMULA),
        ("", FONT_FORMULA),
        ("วิธีใช้กับข้อมูลของตัวเอง:", FONT_HEADER),
        ("- แทนที่ค่า y (และโค้ด -1/+1 หากลำดับรันต่างกัน) ในเซลล์สีน้ำเงินของชีต Effect_2x3 และ Center", FONT_FORMULA),
        ("- สูตรทั้งหมดใช้ฟังก์ชันมาตรฐาน Excel (AVERAGE, STDEV.S, SUMPRODUCT, AVERAGEIFS, COUNT, ABS) ไม่ต้องเปิด ToolPak", FONT_FORMULA),
    ]
    for r_idx, (text, font) in enumerate(rows, start=1):
        cell = ws.cell(row=r_idx, column=1, value=text)
        cell.font = font
    ws.column_dimensions["A"].width = 88


def build_effect_sheet(wb: Workbook, strength_rows: list[dict[str, str]]) -> None:
    ws = wb.create_sheet("Effect_2x3")
    ws["A1"] = "การคำนวณ Effect สำหรับ 2³ Full Factorial (แรงดึงรอยเชื่อม, N)"
    ws["A1"].font = FONT_TITLE

    headers = ["run", "A", "B", "C", "y", "AB", "AC", "BC", "ABC"]
    for c_idx, h in enumerate(headers, start=1):
        ws.cell(row=3, column=c_idx, value=h)
    style_header(ws, 3, 1, len(headers))

    start_row = 4
    n_runs = len(strength_rows)
    end_row = start_row + n_runs - 1

    for idx, row in enumerate(strength_rows):
        r = start_row + idx
        c_run = ws.cell(row=r, column=1, value=int(row["run_order"]))
        c_a = ws.cell(row=r, column=2, value=int(row["A_coded"]))
        c_b = ws.cell(row=r, column=3, value=int(row["B_coded"]))
        c_c = ws.cell(row=r, column=4, value=int(row["C_coded"]))
        c_y = ws.cell(row=r, column=5, value=float(row["pull_strength_N"]))
        for c in (c_run, c_a, c_b, c_c, c_y):
            c.font = FONT_INPUT
            c.border = THIN_BORDER
        c_y.number_format = "0.00"

        formulas = {
            6: f"=B{r}*C{r}",
            7: f"=B{r}*D{r}",
            8: f"=C{r}*D{r}",
            9: f"=B{r}*C{r}*D{r}",
        }
        for col_idx, formula in formulas.items():
            cell = ws.cell(row=r, column=col_idx, value=formula)
            cell.font = FONT_FORMULA
            cell.border = THIN_BORDER

    # Summary effect row
    eff_row = end_row + 1
    ws.cell(row=eff_row, column=1, value="Effect").font = FONT_HEADER
    ws.cell(row=eff_row, column=1).border = THIN_BORDER
    for col_idx, col_letter in [(2, "B"), (3, "C"), (4, "D"), (6, "F"), (7, "G"), (8, "H"), (9, "I")]:
        cell = ws.cell(
            row=eff_row,
            column=col_idx,
            value=f"=SUMPRODUCT({col_letter}{start_row}:{col_letter}{end_row},$E${start_row}:$E${end_row})/(COUNT($E${start_row}:$E${end_row})/2)",
        )
        cell.font = FONT_FORMULA
        cell.border = THIN_BORDER
        cell.number_format = "0.000"

    # Reference row
    ref_row = eff_row + 1
    ws.cell(row=ref_row, column=1, value="ค่าอ้างอิง").font = FONT_HEADER
    ws.cell(row=ref_row, column=1).border = THIN_BORDER
    refs = {2: 10.625, 3: 5.725, 4: -0.525, 6: 2.475, 7: -0.075, 8: 0.125, 9: -0.025}
    for col_idx, val in refs.items():
        cell = ws.cell(row=ref_row, column=col_idx, value=val)
        cell.font = FONT_INPUT
        cell.border = THIN_BORDER
        cell.number_format = "0.000"

    # Pareto table (sorted by |Effect| descending, fixed order referencing effect cells)
    p_start = ref_row + 2
    ws.cell(row=p_start, column=1, value="ตาราง Pareto (เรียงตาม |Effect|)").font = FONT_HEADER
    p_hdr = p_start + 1
    for c_idx, h in enumerate(["ลำดับ", "ปัจจัย/เทอม", "Effect", "|Effect|"], start=1):
        ws.cell(row=p_hdr, column=c_idx, value=h)
    style_header(ws, p_hdr, 1, 4)

    pareto_terms = [
        ("A", "B"),
        ("B", "C"),
        ("AB", "F"),
        ("C", "D"),
        ("BC", "H"),
        ("AC", "G"),
        ("ABC", "I"),
    ]
    for idx, (label, col_letter) in enumerate(pareto_terms, start=1):
        r = p_hdr + idx
        c1 = ws.cell(row=r, column=1, value=idx)
        c2 = ws.cell(row=r, column=2, value=label)
        c3 = ws.cell(row=r, column=3, value=f"={col_letter}{eff_row}")
        c4 = ws.cell(row=r, column=4, value=f"=ABS(C{r})")
        for c in (c1, c2, c3, c4):
            c.font = FONT_FORMULA
            c.border = THIN_BORDER
        c3.number_format = "0.000"
        c4.number_format = "0.000"

    for c_idx in range(1, 10):
        ws.column_dimensions[get_column_letter(c_idx)].width = 12


def build_cells_ab_sheet(wb: Workbook) -> None:
    ws = wb.create_sheet("Cells_AB")
    ws["A1"] = "ค่าเฉลี่ยรายช่อง A × B และ Interaction AB"
    ws["A1"].font = FONT_TITLE

    headers = ["A", "B", "ค่าเฉลี่ย y", "ค่าอ้างอิง"]
    for c_idx, h in enumerate(headers, start=1):
        ws.cell(row=3, column=c_idx, value=h)
    style_header(ws, 3, 1, 4)

    combos = [
        (-1, -1, 41.80),
        (-1, 1, 45.05),
        (1, -1, 49.95),
        (1, 1, 58.15),
    ]
    for idx, (a_val, b_val, ref_val) in enumerate(combos):
        r = 4 + idx
        c1 = ws.cell(row=r, column=1, value=a_val)
        c2 = ws.cell(row=r, column=2, value=b_val)
        c3 = ws.cell(
            row=r,
            column=3,
            value=f"=AVERAGEIFS(Effect_2x3!$E$4:$E$11,Effect_2x3!$B$4:$B$11,A{r},Effect_2x3!$C$4:$C$11,B{r})",
        )
        c4 = ws.cell(row=r, column=4, value=ref_val)
        c1.font = FONT_INPUT
        c2.font = FONT_INPUT
        c3.font = FONT_FORMULA
        c4.font = FONT_INPUT
        for c in (c1, c2, c3, c4):
            c.border = THIN_BORDER
        c3.number_format = "0.00"
        c4.number_format = "0.00"

    ws.cell(row=9, column=1, value="Interaction AB").font = FONT_HEADER
    c_int = ws.cell(row=9, column=3, value="=((C7+C4)-(C6+C5))/2")
    c_int.font = FONT_FORMULA
    c_int.border = THIN_BORDER
    c_int.number_format = "0.000"

    c_ref = ws.cell(row=9, column=4, value=2.475)
    c_ref.font = FONT_INPUT
    c_ref.border = THIN_BORDER
    c_ref.number_format = "0.000"

    for c_idx, width in [(1, 16), (2, 10), (3, 16), (4, 14)]:
        ws.column_dimensions[get_column_letter(c_idx)].width = width


def build_center_sheet(wb: Workbook, center_rows: list[dict[str, str]]) -> None:
    ws = wb.create_sheet("Center")
    ws["A1"] = "Center Points และการประเมินความโค้ง (Curvature)"
    ws["A1"].font = FONT_TITLE

    headers = ["run", "y_center (N)"]
    for c_idx, h in enumerate(headers, start=1):
        ws.cell(row=3, column=c_idx, value=h)
    style_header(ws, 3, 1, 2)

    start_row = 4
    for idx, row in enumerate(center_rows):
        r = start_row + idx
        c1 = ws.cell(row=r, column=1, value=int(row["run_order"]))
        c2 = ws.cell(row=r, column=2, value=float(row["pull_strength_N"]))
        for c in (c1, c2):
            c.font = FONT_INPUT
            c.border = THIN_BORDER
        c2.number_format = "0.00"

    end_row = start_row + len(center_rows) - 1
    summary_start = end_row + 2
    ws.cell(row=summary_start, column=1, value="รายการ").font = FONT_HEADER
    ws.cell(row=summary_start, column=2, value="ค่าคำนวณ").font = FONT_HEADER
    ws.cell(row=summary_start, column=3, value="ค่าอ้างอิง").font = FONT_HEADER
    style_header(ws, summary_start, 1, 3)

    summary_rows = [
        ("เฉลี่ย Center", f"=AVERAGE(B{start_row}:B{end_row})", 50.74),
        ("SD ของ Center", f"=STDEV.S(B{start_row}:B{end_row})", 0.21),
        ("เฉลี่ยมุม (8 รัน)", "=AVERAGE(Effect_2x3!E4:E11)", 48.74),
        ("ความโค้ง (Center − มุม)", f"=B{summary_start+1}-B{summary_start+3}", 2.00),
    ]
    for idx, (label, formula, ref_val) in enumerate(summary_rows, start=1):
        r = summary_start + idx
        c1 = ws.cell(row=r, column=1, value=label)
        c2 = ws.cell(row=r, column=2, value=formula)
        c3 = ws.cell(row=r, column=3, value=ref_val)
        c1.font = FONT_FORMULA
        c2.font = FONT_FORMULA
        c3.font = FONT_INPUT
        for c in (c1, c2, c3):
            c.border = THIN_BORDER
        c2.number_format = "0.00"
        c3.number_format = "0.00"

    for c_idx, width in [(1, 24), (2, 16), (3, 14)]:
        ws.column_dimensions[get_column_letter(c_idx)].width = width


def main() -> None:
    strength_rows = read_csv_rows(DATA_STRENGTH)
    center_rows = read_csv_rows(DATA_CENTER)

    wb = Workbook()
    build_readme_sheet(wb)
    build_effect_sheet(wb, strength_rows)
    build_cells_ab_sheet(wb)
    build_center_sheet(wb, center_rows)

    OUT_XLSX.parent.mkdir(parents=True, exist_ok=True)
    wb.save(OUT_XLSX)


if __name__ == "__main__":
    main()

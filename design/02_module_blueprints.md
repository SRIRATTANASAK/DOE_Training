# 02 — พิมพ์เขียวรายโมดูล (DOE)

รวม **17 บท / 7 โมดูล / ≈11 ชม.** · ตัวจำลอง 13 ตัว · quiz ≈95 ข้อ
ทุกบทใช้โครง 8 บล็อกตาม [01_course_design.md](01_course_design.md) ข้อ 4

| โมดูล | บท | เวลา | ตัวจำลอง | ข้อมูล | quiz |
|---|---|---|---|---|---|
| **D0 Prerequisite check** | 0.1 อ่าน p-value / t / F ออกไหม (ไม่มีเนื้อหาสอน แค่ตรวจ) | 30 | — | — | 8 |
| **D1 Why DOE** | 1.1 Trial & Error vs DOE | 20 | S01 Mountain Climbing Race | — | 5 |
| | 1.2 DOE ให้ 5 อย่าง + กับดัก OFAT | 20 | S02 OFAT Trap | `doe_ofat.csv` | 5 |
| **D2 Design Strategy** | 2.1 Screening → Optimization → Confirmation | 25 | S03 Design Budget Planner | — | 5 |
| | 2.2 Randomize / Block / Center point + ใบวางแผน A4 | 25 | S03 (ต่อ) | `doe_plan_template.csv` | 5 |
| **D3 Full Factorial** | 3.1 2^k design space และ DOE cube | 30 | S04 DOE Cube | `doe_pull_strength.csv` | 6 |
| | 3.2 คำนวณ effect จาก contrast | 30 | S05 Effect Calculator | `doe_pull_strength.csv` | 6 |
| | 3.3 Interaction plot | 30 | S06 Interaction Builder | `doe_pull_strength.csv` | 5 |
| **D4 Fractional Factorial** | 4.1 ทำไมต้องยอมแลก (128 → 16 รัน) | 30 | S07 Run Counter | — | 5 |
| | 4.2 Alias, confounding, resolution III/IV/V | 30 | S08 Alias Explorer | — | 6 |
| | 4.3 Screening game 10 ปัจจัย | 30 | S09 Screening Miner | `doe_screening.csv` | 6 |
| **D5 Optimization & RSM** | 5.1 Main effect / interaction dashboard | 30 | S10 Effect Dashboard | `doe_rsm.csv` | 5 |
| | 5.2 Contour plot และ response surface | 30 | S11 Contour Explorer | `doe_rsm.csv` | 6 |
| | 5.3 Optimizer, desirability, confirm run | 30 | S12 Optimizer Challenge | `doe_rsm.csv` | 6 |
| **D6 Capstone** | 6.1 ตั้งปัญหา + baseline Ppk 0.85 | 50 | S13 Ppk from DOE Results | `doe_gap_dimension.csv` | 6 |
| | 6.2 เฟส 1–2: screen 10 ปัจจัย → full factorial | 50 | S08–S09, S04–S06 | `doe_gap_dimension.csv` | 6 |
| | 6.3 เฟส 3–4: optimize → confirm → เขียนรายงาน | 50 | S12 + S13 | `doe_confirm.csv` | 6 |

## หมายเหตุรายโมดูล

### D0
- บทสั้น 30 นาที เป็น **ด่านตรวจ** ไม่ใช่การสอน: ถ้าตอบถูก < 6/8 ให้ลิงก์ไปเรียน H3–H6 ที่ https://github.com/SRIRATTANASAK/Hypothesis_Testing
- มี cheat-sheet 1 หน้า: p-value คืออะไร, t/F มาจากไหน, ภาวะที่ต้องระวัง

### D1
- S01 ตั้งคำถามว่า "ลองทีละตัว (OFAT) 7 รัน กับ DOE 8 รัน ใครรู้มากกว่า" แล้วให้เห็นว่า OFAT มองไม่เห็น interaction ส่วน 3³=27 รันคือราคาที่ต้องจ่ายถ้าอยากเห็นความโค้งด้วย OFAT
- S02 ต้องเห็นชัดว่า OFAT ให้จุดที่ดีที่สุด "ผิด" เมื่อมี interaction (มีข้อมูล `doe_ofat.csv` เป็นพยาน)

### D2
- S03 คิดทั้งจำนวนรัน ต้นทุน/รัน เวลา/รัน และเตือนเมื่อดีไซน์ที่เลือกตรวจ interaction ไม่ได้
- ใบวางแผน A4 (พิมพ์ใช้ในโรงงานได้): ปัจจัย/ระดับ/response/ลำดับรัน/ผู้รับผิดชอบ/เกณฑ์ตัดสิน

### D3
- S04 คลิกมุมลูกบาศก์แล้วเห็นสภาพการทดลองจริง และมี center point ให้เห็นความโค้ง
- S05 ต้องใช้สูตร contrast (effect = 2×coef) และโชว์ Pareto

### D4
- S08 เป็นหัวใจของโมดูล: ผู้เรียนเลือก generator (เช่น D=ABC, E=AB) แล้วเห็น alias ทันที
- S09 ผู้เรียนต้องหาปัจจัยจริง 3 ตัวจาก 10 ตัว ภายใน 16 รัน

### D5
- S11 ใช้ grid 41×41 (จอเล็ก 21×21) จากสมการ quadratic
- S12 มี 2 เป้าหมาย: warpage ต่ำ + cycle time ไม่เกิน → เห็น trade-off และ desirability

### D6
- ข้อมูล gap dimension เริ่ม Ppk ≈ 0.85 → หลังปรับ ≥ 1.67 (เกณฑ์เดียวกับหลักสูตร SPC: AIAG ≥ 1.67 / JEDEC ≥ 1.50)
- รายงานให้คะแนน 5 หัวข้อ: problem · design · analysis · verification · next action

# 02 — พิมพ์เขียวรายโมดูล (Module Blueprints)

รวม **35 บท** ใน 12 โมดูล · เวลาอ่าน+เล่นตัวจำลอง ≈ 15.8 ชม. + แบบฝึกหัด/quiz/capstone อีก ≈ 5 ชม. = **≈ 21 ชม.**

ทุกบทใช้โครง 8 บล็อกเหมือนกัน (ดู [01_course_design.md](01_course_design.md) ข้อ 4) ตารางนี้ระบุเฉพาะของที่ต่างกัน

| โมดูล | บท | เวลา | ตัวจำลอง | ข้อมูลที่ใช้ | quiz |
|---|---|---|---|---|---|
| **M1 Why Statistics** | 1.1 Voice of Process vs Voice of Opinion | 20 | — | `m1_dice_runs.csv` | 5 |
| | 1.2 Common vs Special cause | 20 | S1 Run Chart Splitter | `m1_dice_runs.csv` | 5 |
| | 1.3 Cost of Poor Quality | 20 | S2 Cost of Variation Calculator | `m1_copq.csv` | 5 |
| **M2 Probability** | 2.1 Probability พื้นฐาน | 20 | S3 Event Space Builder | — | 5 |
| | 2.2 Normal / Binomial / Poisson | 20 | S4 Distribution Explorer | `m2_defect_counts.csv` | 6 |
| | 2.3 Red Bead (sampling) | 20 | S5 Red Bead Plant | — | 5 |
| | 2.4 Law of Large Numbers | 20 | S6 Coin Toss Factory | — | 5 |
| **M3 Hypothesis & p-value** | 3.1 H0/H1 และ Type I–II | 25 | S7 Alpha–Beta Balance | — | 6 |
| | 3.2 p-value ที่ถูกและที่ถูกพูดผิด | 25 | S8 p-value Curve Crawler | — | 8 |
| | 3.3 Statistical vs Practical + Power | 25 | S9 Power & Sample Size | `m3_fill_volume.csv` | 6 |
| **M4 2-Sample t** | 4.1 แนวคิด ข้อสมมติ และ CI | 25 | — | `m4_machine_ab.csv` | 5 |
| | 4.2 Virtual Production Line (A vs B) | 25 | S10 Two-Sample Line | `m4_machine_ab.csv` | 6 |
| | 4.3 Welch vs pooled + อ่านผลให้เป็น | 25 | S11 Welch Toggle | `m4_machine_ab.csv` | 5 |
| **M5 Paired t** | 5.1 ทำไมต้องจับคู่ | 25 | S12 Before–After Connector | `m5_before_after.csv` | 5 |
| | 5.2 เคสจริง 3 แบบ + โทษของการไม่จับคู่ | 25 | S12 (ต่อ) toggle ignore pairing | `m5_before_after.csv` | 5 |
| **M6 ANOVA** | 6.1 One-Way ANOVA และการแตก variance | 25 | S13 Variance Decomposer | `m6_three_machines.csv` | 6 |
| | 6.2 CRD และ noise ที่ซ่อนอยู่ | 25 | S14 Hidden Noise Reveal | `m6_crd_shift.csv` | 5 |
| | 6.3 RCBD และการลด experimental error | 25 | S15 Blocking Game | `m6_rcbd.csv` | 5 |
| | 6.4 เลือกวิธีไหนดี (decision guide) | 25 | S16 Method Selector | — | 6 |
| **M7 Why DOE** | 7.1 Trial & Error vs DOE | 20 | S17 Mountain Climbing Race | — | 5 |
| | 7.2 DOE ให้ 5 อย่าง + กับดัก OFAT | 20 | S18 OFAT Trap | `m7_ofat.csv` | 5 |
| **M8 Design Strategy** | 8.1 Screening → Optimization → Confirmation | 25 | S19 Design Budget Planner | — | 5 |
| | 8.2 Randomize / Block / Center point | 25 | S19 (ต่อ) | `m8_plan_template.csv` | 5 |
| **M9 Full Factorial** | 9.1 2³ และ design space | 30 | S20 DOE Cube | `m9_pull_strength.csv` | 6 |
| | 9.2 คำนวณ effect จาก contrast | 30 | S21 Effect Calculator | `m9_pull_strength.csv` | 6 |
| | 9.3 Interaction plot | 30 | S22 Interaction Builder | `m9_pull_strength.csv` | 5 |
| **M10 Fractional** | 10.1 ทำไมต้องยอมแลก | 30 | S23 Run Counter | — | 5 |
| | 10.2 Alias, resolution III/IV/V | 30 | S24 Alias Explorer | — | 6 |
| | 10.3 Screening game 10 ปัจจัย | 30 | S25 Screening Miner | `m10_screening.csv` | 6 |
| **M11 Optimization** | 11.1 Main effect & interaction dashboard | 30 | S26 Effect Dashboard | `m11_rsm.csv` | 5 |
| | 11.2 Contour & response surface | 30 | S27 Contour Explorer | `m11_rsm.csv` | 6 |
| | 11.3 Optimizer, desirability, confirm run | 30 | S28 Optimizer Challenge | `m11_rsm.csv` | 6 |
| **M12 Capstone** | 12.1 ตั้งปัญหา + baseline Ppk | 50 | S29 Ppk from DOE Results | `m12_gap_dimension.csv` | 6 |
| | 12.2 เฟส 1–2: screen แล้วขยายผล | 50 | ใช้ S24–S25, S20–S22 | `m12_gap_dimension.csv` | 6 |
| | 12.3 เฟส 3–4: optimize, confirm, เขียนรายงาน | 50 | S28 + S29 | `m12_confirm.csv` | 6 |

รวม quiz 186 ข้อ · ตัวจำลอง 29 ตัว (สเปกใน [03_interaction_specs.md](03_interaction_specs.md))

---

## หมายเหตุรายโมดูล (ของที่ต้องทำเพิ่มจากตาราง)

### M1
- ใช้ข้อมูลทอยลูกเต๋า 6 ทีม × 20 รอบ เป็นฐานของ run chart — ตัวเลขคงที่ ไม่สุ่มใหม่ทุกครั้ง เพื่อให้ทุกคนเห็นภาพเดียวกัน
- S2 คิด COPQ จาก scrap rate × ราคาต่อชิ้น × จำนวนผลิต (ผู้เรียนแก้ตัวเลขเองได้)

### M2
- S4 ต้องมี preset 3 แบบ: มิติ (normal), ผ่าน/ไม่ผ่าน (binomial), จำนวนตำหนิ (Poisson) พร้อมพารามิเตอร์จริงของโรงงานตัวอย่าง
- S5 Red Bead: ห้ามพูดว่า "ปรับคนงานแล้วดีขึ้น" — บทนี้จบที่ "ระบบเป็นตัวกำหนดผล" ตามที่ Deming สอน

### M3
- S8 ต้องลากเส้น p-value ตามพื้นที่หางได้ และมีโหมด "สองหาง/หางเดียว" ให้เห็นว่าเปลี่ยนคำถามแล้วคำตอบเปลี่ยน
- ข้อสอบ 8 ข้อของ 3.2 คือชุดจับ "คำพูดผิดที่ได้ยินบ่อยในโรงงาน" แต่ละข้อมีคำอธิบายว่าผิดเพราะอะไร

### M4–M5
- ข้อมูล `m4_machine_ab.csv` และ `m5_before_after.csv` ต้องเป็นชุดเดียวกับค่าอ้างอิงใน 06 (ห้ามแก้ตัวเลขคนละที่)
- S11 ต้องโชว์ทั้ง t, df, p และ CI ของสองวิธีเทียบกัน เพื่อให้เห็นว่า Welch ปลอดภัยกว่าเมื่อ n ไม่เท่ากัน

### M6
- S13 วาดแท่ง SSB/SSW และให้ผู้เรียนเดาก่อนว่า F จะมากหรือน้อย
- S15 ต้องมีปุ่ม "สลับลำดับรัน" ให้เห็นว่า block ช่วยลด error ได้จริงเมื่อ noise มีทิศทาง

### M7–M8
- S19 คิดจำนวนรันและต้นทุนต่อรัน (ค่าวัตถุดิบ + เวลาเครื่อง) แล้วเทียบ full vs fractional
- M8 ต้องมี "ใบวางแผนทดลอง" ที่พิมพ์ออกไปใช้ในโรงงานได้จริง (1 หน้า A4)

### M9–M10
- S21 ใช้ contrast formula ตรง ๆ (effect = 2×coef) และโชว์ผลเทียบค่าอ้างอิง
- S24 ต้องเลือก generator ได้ (เช่น D=ABC, E=AB) แล้วแสดง alias structure ให้เห็นทันที — หัวใจของ M10

### M11
- S27 ใช้ interpolate บน grid 41×41 จากสมการ quadratic เพื่อวาด contour แบบเร็ว
- S28 มีเป้าหมาย 2 อย่าง (warpage ต่ำ + cycle time ไม่เกิน) ให้เห็น trade-off และ desirability

### M12
- ข้อมูล gap dimension ตั้งต้น Ppk ≈ 0.85 ตามโจทย์ roadmap → หลัง adjust ต้องได้ ≥ 1.67 (ตรวจด้วย S29)
- เกณฑ์ให้คะแนนรายงาน 5 หัวข้อ: problem, design, analysis, verification, next action

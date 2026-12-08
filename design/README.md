# DOE_Training — ชุดออกแบบบทเรียนออนไลน์ (DOE หลักสูตรเดียว)

repo นี้เก็บ **หลักสูตร DOE เพียงหลักสูตรเดียว**: Design of Experiments for Manufacturing Engineers
(จาก Screening ถึง Response Surface) · เนื้อหาสถิติพื้นฐาน (Probability, Hypothesis Testing, t-test, ANOVA)
ย้ายไปเป็นอีกโปรเจกต์แล้ว: [**`Hypothesis_Testing`**](https://github.com/SRIRATTANASAK/Hypothesis_Testing)

> สถานะ: **อนุมัติให้ DOE เป็นหลักสูตรเดียวของ repo นี้แล้ว (8 ธ.ค. 2026)**
> ยังไม่เริ่มสร้างเว็บ — เอกสารชุดนี้เป็นพิมพ์เขียว + แผนงาน (เฟส 0 เริ่มเมื่อปะป๊าสั่ง)

## ลำดับการอ่าน

| # | ไฟล์ | เนื้อหา |
|---|------|---------|
| 1 | [01_course_design.md](01_course_design.md) | หลักสูตร DOE: 7 โมดูล (D0–D6) 17 บท ≈11 ชม. · ผลลัพธ์ 4 ข้อ · การวัดผล |
| 2 | [02_module_blueprints.md](02_module_blueprints.md) | พิมพ์เขียวรายโมดูล: บท เวลา ตัวจำลอง ข้อมูล quiz |
| 3 | [03_interaction_specs.md](03_interaction_specs.md) | สเปกตัวจำลอง 13 ตัว (ปุ่มที่ปรับ ค่าที่แสดง สูตร เกณฑ์ตรวจ) |
| 4 | [04_technical_architecture.md](04_technical_architecture.md) | Astro 5 + React 19 + TS, โครงโฟลเดอร์, URL, มือถือ, deploy Pages |
| 5 | [05_implementation_plan.md](05_implementation_plan.md) | แผน 8 เฟส ≈17.5 วันทำการ (~4 สัปดาห์) + เกณฑ์เสร็จ + ความเสี่ยง |
| 6 | [06_verification_targets.md](06_verification_targets.md) | ค่าอ้างอิงจริงจาก SciPy สำหรับตรวจทุกตัวเลข |
| — | [tools/](tools/) | `doe_reference_values.py` + ผลรันที่บันทึกไว้ |

## หลักคิด 5 ข้อ

1. **DOE ล้วน** — บทเรียนไม่สอนสถิติซ้ำ; D0 ตรวจพื้นฐาน 30 นาที แล้วชี้ไปหลักสูตร Hypothesis Testing ถ้าต้องทบทวน
2. **ทุกบทจบด้วยการตัดสินใจในโรงงาน** เช่น "ควรเดิน 8 หรือ 16 รัน ด้วยงบ 40,000 บาท"
3. **ตัวเลขทุกตัวมีที่มา** — ผูกกับ `data/doe_*.csv` และมีค่าอ้างอิงใน 06 ให้เทียบก่อน publish
4. **ตัวจำลองคำนวณจริง** — สูตรเดียวกับที่สอบใน `web/src/lib/stats.ts` + unit test เทียบค่าอ้างอิง
5. **ไม่ต้องติดตั้งอะไรก็เรียนได้** — เว็บ static เปิดบนมือถือได้; notebook เป็นของเสริม

## เนื้อหาที่มา

`Manufacturing_Statistics_Training_Roadmap_Probability_to_DOE.md` Module **7–12**
(Why DOE · Design Strategy · Full Factorial · Fractional Factorial · Optimization/RSM · Capstone)
— Module 1–6 ของ roadmap อยู่ในโปรเจกต์ `Hypothesis_Testing`

## ยังไม่ทำในรอบนี้

- สร้างโค้ดเว็บจริงตามพิมพ์เขียว (เฟส 0–5)
- ขึ้นเว็บจริงบน GitHub Pages (ต้องอนุมัติให้ deploy ก่อน)
- เสียงบรรยาย: ยังไม่ตัดสิน (TTS ในเครื่องฟรี / Gemini TTS มีค่าใช้จ่าย)

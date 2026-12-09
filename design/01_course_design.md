# 01 — ออกแบบหลักสูตร DOE (Design of Experiments for Manufacturing)

**repo นี้เป็น DOE หลักสูตรเดียว** — Probability / Hypothesis Testing / ANOVA ย้ายไปเป็นอีกโปรเจกต์ (`Hypothesis_Testing`)
ที่นี่เหลือเฉพาะสิ่งที่ต้องใช้ "ออกแบบการทดลอง" จริงในโรงงาน

## 1. ภาพรวม

| หัวข้อ | ค่า |
|---|---|
| ชื่อหลักสูตร | **DOE for Manufacturing Engineers** — จาก Screening ถึง Response Surface |
| รูปแบบ | เว็บเรียนออนไลน์ (static) + ตัวจำลองในเบราว์เซอร์ + notebook เสริม |
| โมดูล | **7** (D0 prerequisite check + D1–D6 เนื้อหา DOE) |
| บทเรียน | **17 บท** |
| เวลาเรียน | **≈11 ชั่วโมง** (อ่าน+เล่นตัวจำลอง 9 ชม. · แบบฝึกหัด+capstone ≈2 ชม.) |
| เวลาเดิม (หลักสูตรรวม 12 โมดูล) | 21 ชม. → **ลดลง ≈48%** |
| ต้องรู้อะไรมาก่อน | อ่าน p-value / t-test / ANOVA เป็น (มี D0 ตรวจให้ก่อนเริ่ม) |
| หลักสูตรคู่กัน | Hypothesis Testing → https://github.com/SRIRATTANASAK/Hypothesis_Testing |
| อุปกรณ์ | คอมพิวเตอร์ (เดสก์ท็อป/แล็ปท็อป) เปิดในเบราว์เซอร์ ไม่ต้องติดตั้งโปรแกรม |

## 2. ผลลัพธ์การเรียนรู้ (4 ข้อ วัดได้)

| # | ผลลัพธ์ | วัดที่ |
|---|---|---|
| L1 | บอกได้ว่าเมื่อไรควรทำ DOE และทำไม OFAT/trial-and-error ทำให้พลาด interaction | D1 quiz + ตัวจำลอง OFAT Trap |
| L2 | วางแผนการทดลองได้: เลือกดีไซน์ จำนวนรัน การสุ่ม และ blocking ภายในงบประมาณจริง | D2 ใบวางแผน A4 + quiz |
| L3 | ออกแบบ 2-level full factorial และ fractional factorial พร้อมอ่าน alias/resolution | D3–D4 effect/alias จาก generator จริง |
| L4 | หา optimal window ด้วย RSM แล้วยืนยันผลและแปลงเป็น Ppk | D5 optimizer + D6 capstone |

## 3. โครงสร้าง

```mermaid
flowchart LR
  D0["D0 Prereq check<br/>p-value/t/F อ่านออกไหม"] --> D1["D1 Why DOE<br/>40 นาที"]
  D1 --> D2["D2 Design Strategy<br/>50 นาที"]
  D2 --> D3["D3 Full Factorial<br/>90 นาที"]
  D3 --> D4["D4 Fractional Factorial<br/>90 นาที"]
  D4 --> D5["D5 Optimization & RSM<br/>90 นาที"]
  D5 --> D6["D6 Capstone<br/>150 นาที + ใบประกาศ"]
```

## 4. องค์ประกอบหน้าบทเรียน (8 บล็อก เหมือนกันทุกบท)

1. Hook โรงงาน 2–3 บรรทัด + คำถามที่ยังตอบไม่ได้
2. วัตถุประสงค์ 3 ข้อ
3. แนวคิดหลัก + สูตร (KaTeX)
4. ตัวอย่างโรงงานที่มีเลขจริงจาก `data/doe_*.csv`
5. ตัวจำลอง 1 ตัว (บางบท 2)
6. แบบฝึกหัด 2 ระดับ (คำนวณมือในหน้าเว็บ + notebook)
7. เช็กความเข้าใจ 5–8 ข้อ พร้อมเฉลย
8. สรุปหนึ่งหน้า + คำสำคัญ + บทถัดไป

## 5. หลักการสอนที่ต่างจากหลักสูตรเดิม

- **ไม่สอนสถิติซ้ำ** — ถ้าต้องใช้ p-value ให้ลิงก์ cheat-sheet 1 หน้า และชี้ไปหลักสูตร Hypothesis Testing (repo แยก: `SRIRATTANASAK/Hypothesis_Testing`)
- **ทุกบทจบด้วยการตัดสินใจในโรงงาน** ไม่จบที่สูตร เช่น "ควรเดิน 8 รัน หรือ 16 รัน ด้วยงบ 40,000 บาท"
- **ข้อมูลชุดเดียวต่อเนื่อง** ตั้งแต่ D3 ถึง D6 (งานเชื่อม: pull strength → gap dimension) เพื่อให้เห็นว่า DOE ต่อกันเป็นโครงการเดียว
- **สอนเรื่องต้นทุนควบคู่** ทุกดีไซน์มีตัวเลข "รัน × ต้นทุน" ให้เห็น ไม่ใช่เลือกเพราะสวย
- **ไม่พูดเกินจริงว่า DOE ใช้รันน้อยกว่าเสมอ** — ที่ 3 ปัจจัย 2³ (8 รัน) ใกล้เคียง OFAT 7 รัน แต่ได้ interaction ครบ; ที่ 7 ปัจจัยขึ้นไปจึงชนะเรื่องจำนวนรันชัด (128 → 16)

## 6. การวัดผล

| ระดับ | เกณฑ์ |
|---|---|
| ผ่านโมดูล | quiz ≥ 70% (ทำซ้ำได้ เฉลยแสดงหลังส่ง) |
| ผ่านหลักสูตร | ผ่าน quiz ครบ + ส่งงาน capstone 4 เฟส (screening → full → optimize → confirm) |
| ใบประกาศ | หน้า `/certificate` สร้างจากชื่อ+วันที่+คะแนนในเครื่องผู้เรียน พิมพ์เป็น PDF เองได้ |

## 7. ขอบเขตที่ไม่ทำในหลักสูตรนี้

- Probability distribution, t-test, ANOVA, CRD/RCBD → ย้ายไปโปรเจกต์ Hypothesis Testing
- SPC/Cpk หลักสูตรเต็ม → มีเฉพาะการแปลงผล DOE เป็น Ppk ใน D6 และลิงก์ไปหลักสูตร SPC เดิม
- ระบบ login/เซิร์ฟเวอร์ → ไม่มี (คะแนนเก็บใน localStorage และแจ้งผู้เรียนชัดเจน)

## 8. โมดูลจาก roadmap เดิมที่ถูกย้ายออก

| roadmap เดิม | ไปที่ |
|---|---|
| Module 1 Why Statistics (variation, COPQ) | Hypothesis Testing H1 |
| Module 2 Probability | Hypothesis Testing H2 |
| Module 3 Hypothesis & p-value | Hypothesis Testing H3 |
| Module 4–5 t-test / paired t | Hypothesis Testing H4–H5 |
| Module 6 ANOVA / CRD / RCBD | Hypothesis Testing H6 |
| Module 7–12 (DOE) | **หลักสูตรนี้ D1–D6** |

> โปรเจกต์ `Hypothesis_Testing` เก็บดีไซน์ของ H1–H6 แยกไปแล้ว: https://github.com/SRIRATTANASAK/Hypothesis_Testing

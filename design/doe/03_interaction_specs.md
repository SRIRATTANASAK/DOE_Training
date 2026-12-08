# DOE Course — 03 สเปกตัวจำลอง (S01–S13)

หลักการร่วม:

- คำนวณจริงในเบราว์เซอร์ด้วย `src/lib/stats.ts` ไม่เรียกเซิร์ฟเวอร์/API
- ตัวเลขตั้งต้นคงที่ (seed คงที่) + ปุ่ม "สุ่มใหม่" แยกชัดเจน
- ทุกตัวมีปุ่ม "ค่าตั้งต้น" และย่อหน้า "กำลังดูอะไรอยู่"
- ค่าที่แสดงต้องตรงกับ [06_verification_targets.md](06_verification_targets.md) — ไม่ตรง = ไม่ผ่าน QA
- มือถือ: ปุ่ม/สไลเดอร์ ≥44×44 px กราฟไม่ล้นจอ, 3D ใช้ SVG ไม่ใช้ WebGL

---

## D1

**S01 Mountain Climbing Race**
- ปรับ: งบจำนวนรัน (8/16/27), กลยุทธ์ (สุ่ม / OFAT / DOE)
- แสดง: ระยะถึงยอด, รันที่ใช้จริง, เส้นทางการทดลองบนภูเขา 2 มิติ
- จบด้วยตัวเลขจริง: OFAT 3 ระดับ/3 ปัจจัย = 7 รัน แต่ไม่เห็น interaction · 2³ = 8 รัน เห็นครบ · 2⁷ = 128 vs fractional 16 รัน (ห้าม hardcode ให้คำนวณจากข้อมูล)

**S02 OFAT Trap**
- ปรับ: ระดับ interaction (0 = ไม่มี, 1 = แรง)
- แสดง: ผล OFAT (จุดที่ดีที่สุดผิด) เทียบ full factorial ที่เจอจุดจริงจาก `doe_ofat.csv`

## D2

**S03 Design Budget Planner**
- ปรับ: จำนวนปัจจัย (2–8), ระดับ (2/3), replicate, center point, ต้นทุน/รัน, เวลา/รัน
- แสดง: จำนวนรัน `levels^factors × replicate + centerPoints`, ต้นทุนรวม, เวลารวม, คำเตือนถ้าดีไซน์ตรวจ interaction ไม่ได้
- ผลพลอยได้: ปุ่ม "พิมพ์ใบวางแผน A4" (template ในหน้าเดียวกัน)

## D3

**S04 DOE Cube**
- ปรับ: จำนวนปัจจัย 2–4, เลือกจุดเพื่อดูค่า response, หมุนมุมมอง, เปิด/ปิด center point
- แสดง: ลูกบาศก์ SVG จุดทุกมุม สีตาม response, tooltip สภาพการทดลอง (Temp/Pressure/Speed)

**S05 Effect Calculator**
- ปรับ: `doe_pull_strength.csv` หรือแก้ค่า y เอง
- แสดง: effect ของ A, B, C, AB, AC, BC, ABC + Pareto + ค่าจากสูตร contrast
- ตรวจ: ต้องตรง effect A = +10.625, B = +5.725, AB = +2.475 (±0.001)

**S06 Interaction Builder**
- ปรับ: เลือกคู่ปัจจัย, กำหนด main effect และ interaction term
- แสดง: interaction plot (ขนาน = ไม่มี interaction, ตัดกัน = มี) + ขนาด effect
- preset "Baking" ตาม roadmap เดิม

## D4

**S07 Run Counter**
- ปรับ: จำนวนปัจจัย 5–10, resolution III/IV/V
- แสดง: full vs fractional (เช่น 2⁷=128 vs 2⁷⁻³=16), รัน/เงิน/เวลาที่ประหยัด, คำเตือนเรื่อง resolution
- ใช้ตารางขั้นต่ำจาก 06 (ห้ามคำนวณสดแบบเดาสูตร)

**S08 Alias Explorer**
- ปรับ: จำนวนปัจจัย, generator (D=ABC, E=AB, …)
- แสดง: design matrix, alias structure เต็ม, resolution
- ตรวจ: สร้าง matrix จาก generator จริงแล้วเทียบ pattern คอลัมน์ — **ห้าม hardcode alias**

**S09 Screening Miner**
- ปรับ: `doe_screening.csv` (10 ปัจจัย), เลือกจำนวนรันที่ใช้ (16/32)
- แสดง: effect ที่เจอ, ปัจจัยที่พลาด, คะแนน "เจอครบ 3 ตัวหรือไม่"

## D5

**S10 Effect Dashboard**
- ปรับ: เลือกปัจจัย, ช่วง level
- แสดง: main effect plot, interaction plot, ค่าทำนาย + แถบความไม่แน่นอน

**S11 Contour Explorer**
- ปรับ: mold temperature, injection pressure บน grid 41×41 (จอเล็ก 21×21)
- แสดง: contour + heat map + จุด optimal
- โมเดล: `y = 12.40 − 1.35x₁ − 0.85x₂ + 0.62x₁x₂ + 0.95x₁² + 0.55x₂²` (coded −1…+1)
- ตรวจ: จุดต่ำสุดบน grid = y 11.8272 ที่ x₁ 0.550, x₂ 0.450

**S12 Optimizer Challenge**
- ปรับ: น้ำหนักเป้าหมาย (warpage ต่ำ / cycle time ไม่เกิน)
- แสดง: desirability รวม, จุดที่แนะนำ, ช่วงทำนาย, checklist ก่อน confirm run
- ผ่านเมื่อผู้เรียนเลือกจุดที่ warpage ต่ำกว่าเป้าและ cycle time อยู่ในกรอบ

## D6

**S13 Ppk from DOE Results**
- ปรับ: mean/SD หลังปรับ, LSL/USL (10.00 ± 0.20), จำนวนชิ้นวัด
- แสดง: Ppk, Cp/Cpk, %out-of-spec, กราฟก่อน/หลัง
- สูตร: `Ppk = min(USL−x̄, x̄−LSL) / (3·s)` โดย s = sample SD ของทั้งชุด
- ตรวจ: ก่อนปรับ mean 10.1000 sd 0.0389 → **Ppk 0.857** · หลังปรับ mean 10.0000 sd 0.0400 → **Ppk 1.669**

> หมายเหตุการสอนที่ต้องอยู่ในหน้า: Ppk 0.857 ยังมีของเสียสะสมอยู่ แต่ตัวอย่าง 20 ชิ้นอาจยังไม่เจอ —
> ห้ามสรุปว่า "ไม่เจอของเสีย = กระบวนการดี"

# 04 — สถาปัตยกรรมเทคนิค (DOE site)

## 1. เทคโนโลยี

| ชั้น | เลือกใช้ | เหตุผล |
|---|---|---|
| Framework | **Astro 5** (static) | หน้าเนื้อหาเป็น HTML ล้วน เร็ว เปิดได้แม้เน็ตช้า |
| Component | **React 19** islands | เฉพาะตัวจำลอง/กราฟที่มี state |
| ภาษา | **TypeScript** strict | ตัวเลขสถิติต้องปลอดภัยเรื่อง type |
| สูตร | **KaTeX** (ตอน build) | สูตรคม ไม่โหลด JS ฝั่งผู้เรียน |
| กราฟ | SVG เอง + `d3-scale` / `d3-shape` | คุมขนาด JS ไม่แบก chart library ทั้งก้อน |
| ฟอนต์ | ไทย: IBM Plex Sans Thai · อังกฤษ: IBM Plex Sans | อ่านง่ายทั้งจอเล็กจอใหญ่ |
| ทดสอบ | **Vitest** | เทียบค่าอ้างอิง SciPy ใน `06_verification_targets.md` |
| Deploy | **GitHub Actions → GitHub Pages** | static ไม่มีเซิร์ฟเวอร์ ไม่มีค่าใช้จ่าย |

> ห้ามใช้: ฐานข้อมูล, API ภายนอก, plugin บราวเซอร์, สคริปต์ที่ยิง service เสียเงิน ในหน้าบทเรียน

## 2. โครงสร้างโฟลเดอร์

```text
DOE_Training/                   # repo นี้ = หลักสูตร DOE หลักสูตรเดียว
├── design/                     # ชุดเอกสารออกแบบ + tools/doe_reference_values.py
├── data/                       # doe_*.csv (7 ไฟล์) + make_data.py (seed คงที่)
├── notebooks/                  # notebook เสริมรายโมดูล
├── web/                        # ← เว็บจริงในเฟส 0
│   ├── astro.config.mjs
│   ├── src/
│   │   ├── components/         # Sim*.tsx, Chart*.tsx, Quiz.tsx, Layout
│   │   ├── content/lessons/d0/ ... d6/
│   │   ├── lib/stats.ts        # factorial contrast, RSM, Ppk (pure functions)
│   │   ├── lib/data.ts         # CSV → typed JSON ตอน build
│   │   └── pages/{index,path,module/[slug],glossary,certificate}.astro
│   └── tests/stats.test.ts
├── .github/workflows/pages.yml
└── README.md
```

> หลักสูตร Hypothesis Testing อยู่คนละโปรเจกต์: https://github.com/SRIRATTANASAK/Hypothesis_Testing — repo นี้ไม่เก็บเนื้อหาสถิติพื้นฐาน
> ใช้ได้เพียงลิงก์ข้ามเว็บในหน้า D0

## 3. เส้นทาง URL

| URL | หน้า |
|---|---|
| `/` | หน้าแรก: เหมาะกับใคร, 4 ผลลัพธ์, ปุ่มเริ่มเรียน, ความคืบหน้า |
| `/path` | แผนที่การเรียน 7 โมดูล (D0–D6) |
| `/module/d0` … `/module/d6` | หน้าบทเรียน 8 บล็อก |
| `/module/d3#sim-cube` | ลิงก์ตรงไปยังตัวจำลอง (ใช้สอนในห้องได้) |
| `/module/d0#prereq` | cheat-sheet สถิติ 1 หน้า + ลิงก์ไปหลักสูตร Hypothesis Testing |
| `/glossary` | คำศัพท์ไทย–อังกฤษ |
| `/certificate` | ใบประกาศจากคะแนนในเครื่อง (พิมพ์ PDF เอง) |

## 4. การไหลของข้อมูล

```mermaid
flowchart TD
  A["data/doe_*.csv"] -->|build| B["typed JSON ใน web/src/lib/data.ts"]
  B --> C["บทเรียน MDX"]
  B --> D["React islands (Sim*.tsx)"]
  E["web/src/lib/stats.ts"] --> D
  E --> F["Vitest vs ค่าอ้างอิง SciPy"]
  D --> G["localStorage: คะแนน + ความคืบหน้า"]
```

ไม่มี backend ทุกอย่างคำนวณในเครื่องผู้เรียน · ข้อมูลโหลดตอน build ทำให้หน้าเว็บเบาและตัวเลขคงที่ทุกคน

## 5. เกณฑ์คุณภาพ

| ด้าน | เกณฑ์ |
|---|---|
| JS ต่อหน้า | ≤ 150 KB (gzip) |
| First load (3G) | อ่านเนื้อหาหลักได้ ≤ 3 วินาที |
| Lighthouse | Performance ≥ 90 · Accessibility ≥ 95 · Best practices = 100 |
| มือถือ | ใช้งานครบที่ 360 px ไม่เลื่อนแนวนอน |
| คีย์บอร์ด | ปุ่ม/สไลเดอร์ใช้ Tab + ลูกศรได้ มี focus ring ชัด |
| ผู้อ่านหน้าจอ | กราฟทุกตัวมี `<desc>` หรือตารางข้อมูลสำรอง |
| ภาษา | `<html lang="th">` · ศัพท์อังกฤษครอบด้วย `<span lang="en">` |

## 6. Deploy

1. workflow `pages.yml` build `web/` แล้วขึ้น Pages เมื่อ push เข้า `main`
2. **แยก "push โค้ด" ออกจาก "ขึ้นเว็บจริง"** — push เอกสาร/บทเรียนไม่ทำให้เว็บเปลี่ยนจนกว่า workflow จะรัน
3. ก่อนเปิดใช้ Pages ครั้งแรก ตั้ง repo Pages source = GitHub Actions (ทำครั้งเดียว)
4. ไม่มี `.env` ไม่มีคีย์ใด ๆ ใน repo

## 7. สิ่งที่กันไว้เป็นเฟสถัดไป

- เสียงบรรยาย (ต้องเลือก engine ก่อน)
- โหมดภาษาอังกฤษ
- ระบบคะแนนบนคลาวด์ / SCORM export

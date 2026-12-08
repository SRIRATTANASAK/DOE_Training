# 04 — สถาปัตยกรรมเทคนิค (Technical Architecture)

## 1. เทคโนโลยี

| ชั้น | เลือกใช้ | เหตุผล |
|---|---|---|
| Framework | **Astro 5** (static output) | หน้าเนื้อหาเรนเดอร์เป็น HTML ล้วน เร็ว เปิดได้แม้เน็ตช้า |
| Component | **React 19** islands | เฉพาะตัวจำลอง/กราฟที่ต้องมี state ใช้ React นอกนั้นไม่โหลด JS |
| ภาษา | **TypeScript** strict | ตัวเลขสถิติต้องปลอดภัยเรื่อง type |
| สูตร | **KaTeX** (ตอน build) | สูตรคม ไม่โหลด JS ฝั่งผู้เรียน |
| กราฟ | SVG ที่เขียนเอง + `d3-scale` / `d3-shape` | คุมขนาด JS ได้ ไม่แบก chart library ทั้งก้อน |
| ฟอนต์ | ไทย: IBM Plex Sans Thai / อังกฤษ: IBM Plex Sans | อ่านง่ายทั้งจอเล็กจอใหญ่ |
| ทดสอบ | **Vitest** | ทดสอบ `stats.ts` เทียบค่าอ้างอิง scipy |
| Deploy | **GitHub Actions → GitHub Pages** (static) | ไม่มีเซิร์ฟเวอร์ ไม่มีค่าใช้จ่าย |

> ห้ามใช้: ฐานข้อมูล, API ภายนอก, plugin บราวเซอร์, หรือสคริปต์ที่ยิง service เสียเงิน ในหน้าบทเรียน

## 2. โครงสร้างโฟลเดอร์

```text
DOE_Training/
├── design/                 # ชุดเอกสารออกแบบ (ชุดนี้) + tools/reference_values.py
├── data/                   # CSV ตัวอย่างทุกบท (ห้ามแก้โดยไม่มีหลักฐาน)
├── notebooks/              # M01_...ipynb ถึง M12_...ipynb (เสริม)
├── web/                    # ← เว็บจริงในเฟส 0
│   ├── astro.config.mjs
│   ├── package.json
│   ├── src/
│   │   ├── components/     # Sim*.tsx, Chart*.tsx, Quiz.tsx, Layout
│   │   ├── content/        # lessons/m01/01-voice-of-process.mdx ...
│   │   ├── lib/stats.ts    # สูตรสถิติทั้งหมด (pure functions)
│   │   ├── lib/data.ts     # โหลด CSV ตอน build → typed JSON
│   │   └── pages/
│   │       ├── index.astro
│   │       ├── module/[slug].astro
│   │       ├── path.astro          # เส้นทางเรียน 12 โมดูล
│   │       └── certificate.astro
│   └── tests/stats.test.ts
├── .github/workflows/pages.yml
└── README.md
```

## 3. เส้นทาง URL

| URL | หน้า |
|---|---|
| `/` | หน้าแรก: หลักสูตรนี้เหมาะกับใคร, 6 ผลลัพธ์, ปุ่มเริ่มเรียน, ความคืบหน้า |
| `/path` | แผนที่การเรียน 12 โมดูล แบบกดได้ |
| `/module/m01` … `/module/m12` | หน้าบทเรียน (8 บล็อก) เรียงบทเป็นแถวบนลงล่าง |
| `/module/m09#sim-cube` | ลิงก์ตรงไปยังตัวจำลองใด ๆ (ใช้สอนในห้องได้) |
| `/glossary` | คำศัพท์ไทย–อังกฤษ ทุกคำที่ใช้ในหลักสูตร |
| `/certificate` | สร้างใบประกาศจากคะแนนในเครื่อง |

## 4. การไหลของข้อมูล

```mermaid
flowchart TD
  A["data/*.csv"] -->|build| B["typed JSON ใน web/src/lib/data.ts"]
  B --> C["บทเรียน MDX (ตาราง/กราฟตัวอย่าง)"]
  B --> D["React islands (Sim*.tsx)"]
  E["src/lib/stats.ts"] --> D
  E --> F["Vitest vs ค่าอ้างอิง scipy"]
  D --> G["localStorage: คะแนน + ความคืบหน้า"]
```

- **ไม่มี backend** → ทุกอย่างคำนวณในเครื่องผู้เรียน
- ข้อมูล CSV โหลดตอน build ทำให้หน้าเว็บเบาและตัวเลขคงที่ทุกคน

## 5. คุณภาพและประสิทธิภาพ (เกณฑ์ผ่าน)

| ด้าน | เกณฑ์ |
|---|---|
| ขนาด JS ต่อหน้า | ≤ 150 KB (gzip) |
| First load (3G) | เนื้อหาหลักอ่านได้ ≤ 3 วินาที |
| Lighthouse | Performance ≥ 90, Accessibility ≥ 95, Best practices = 100 |
| มือถือ | ใช้งานครบที่ความกว้าง 360 px ไม่มีการเลื่อนแนวนอน |
| คีย์บอร์ด | ทุกปุ่ม/สไลเดอร์ใช้ Tab + ลูกศรได้ มี focus ring ชัด |
| ผู้อ่านหน้าจอ | กราฟทุกตัวมี `<desc>` หรือตารางข้อมูลสำรอง |
| คอนทราสต์ | ตัวอักษร ≥ 4.5:1 |
| ภาษา | `<html lang="th">` และประกาศศัพท์อังกฤษด้วย `<span lang="en">` |

## 6. การ deploy (และข้อควรระวัง)

1. workflow `pages.yml` build โฟลเดอร์ `web/` แล้วอัปขึ้น Pages เมื่อ push เข้า `main` เฉพาะไฟล์ใต้ `web/`
2. **แยก "push โค้ด" ออกจาก "ขึ้นเว็บจริง"**: การ push เอกสาร/บทเรียนไม่ทำให้เว็บเปลี่ยน จนกว่า workflow จะรัน
3. ก่อนเปิดใช้ Pages ครั้งแรก ต้องตั้งค่า repo เป็น Pages source = GitHub Actions (ทำครั้งเดียว)
4. ไม่มี `.env`, ไม่มีคีย์ใด ๆ ใน repo นี้

## 7. สิ่งที่กันไว้เป็นเฟสถัดไป

- เสียงบรรยาย (ต้องเลือก engine ก่อน: local TTS ฟรี หรือ Gemini TTS แบบมีค่าใช้จ่าย)
- โหมดหลายภาษา (EN) — โครงสร้าง content พร้อม แต่ยังไม่เขียน
- ระบบเก็บคะแนนบนคลาวด์ / ห้องเรียน / SCORM export

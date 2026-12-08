# 04 — สถาปัตยกรรมเทคนิค (Technical Architecture · ใช้ร่วมทั้ง 2 หลักสูตร)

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

## 2. โครงสร้างโฟลเดอร์ (สองหลักสูตรใน repo เดียว หนึ่ง build ต่อหนึ่งเว็บ)

```text
DOE_Training/
├── design/                     # ชุดออกแบบ: doe/ · hypothesis-testing/ · shared/ · tools/
├── data/                       # CSV ตัวอย่าง (doe_*.csv ใช้ใน DOE, ht_*.csv ใช้ใน HT)
├── notebooks/                  # notebook เสริมรายโมดูล
├── packages/course-core/       # แกนกลางใช้ร่วมทั้ง 2 หลักสูตร
│   ├── lib/stats.ts            # t, paired t, ANOVA, distribution, factorial contrast, RSM
│   ├── components/             # Quiz.tsx, SimShell.tsx, Chart*.tsx, Progress.tsx
│   ├── theme/                  # ฟอนต์ไทย, สี, tokens
│   └── tests/stats.test.ts     # เทียบค่าอ้างอิงใน 06 ของทั้งสองหลักสูตร
├── web-doe/                    # ← เว็บหลักสูตร DOE (เริ่มก่อน)
│   ├── astro.config.mjs
│   ├── src/content/lessons/d0 ... d6/
│   └── src/pages/{index,path,module/[slug],glossary,certificate}.astro
├── web-ht/                     # ← เว็บหลักสูตร Hypothesis Testing (ทำทีหลัง)
│   ├── astro.config.mjs
│   └── src/content/lessons/h1 ... h6/
├── .github/workflows/pages-doe.yml
├── .github/workflows/pages-ht.yml
└── README.md
```

> ทำไมไม่แยกเป็น repo ที่สองทันที: ใช้ `packages/course-core` ร่วมกันได้ก่อน ทำให้สร้างหลักสูตรที่สองเร็วขึ้น
> ถ้าปะป๊าต้องการแยก repo จริง ๆ ทีหลัง ใช้ `git subtree split` ย้าย `web-ht/` ออกไปได้โดยประวัติไม่หาย

## 3. เส้นทาง URL

| URL | หน้า |
|---|---|
| `/` | หน้าแรกของหลักสูตรนั้น: เหมาะกับใคร, ผลลัพธ์, ปุ่มเริ่มเรียน, ความคืบหน้า |
| `/path` | แผนที่การเรียนของหลักสูตรนั้น |
| `/module/d1` … `/module/d6` (DOE) · `/module/h1` … `/module/h6` (HT) | หน้าบทเรียน 8 บล็อก |
| `/module/d3#sim-cube` | ลิงก์ตรงไปยังตัวจำลอง (ใช้สอนในห้องได้) |
| `/ht` ↔ `/doe` | ปุ่มข้ามหลักสูตร (DOE → HT เพื่อทบทวนสถิติ · HT → DOE เพื่อต่อยอด) |
| `/glossary` | คำศัพท์ไทย–อังกฤษ ทุกคำที่ใช้ในหลักสูตร |
| `/certificate` | สร้างใบประกาศจากคะแนนในเครื่อง |

## 4. การไหลของข้อมูล

```mermaid
flowchart TD
  A["data/doe_*.csv · data/ht_*.csv"] -->|build| B["typed JSON ใน packages/course-core/lib/data.ts"]
  B --> C["บทเรียน MDX (ตาราง/กราฟตัวอย่าง)"]
  B --> D["React islands (Sim*.tsx)"]
  E["packages/course-core/lib/stats.ts"] --> D
  E --> F["Vitest vs ค่าอ้างอิง scipy"]
  D --> G["localStorage: คะแนน + ความคืบหน้า"]
```

- **ไม่มี backend** → ทุกอย่างคำนวณในเครื่องผู้เรียน
- ข้อมูล CSV โหลดตอน build ทำให้หน้าเว็บเบาและตัวเลขคงที่ทุกคน
- `packages/course-core` เป็นที่เดียวที่เก็บสูตร → แก้สูตรครั้งเดียวมีผลทั้งสองหลักสูตร และ test ชุดเดียวคุมทั้งคู่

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

1. workflow `pages-doe.yml` และ `pages-ht.yml` build แยกกัน แล้วขึ้น Pages คนละ path (`/doe/`, `/ht/`) หรือคนละ repo ตามที่ปะป๊าเลือก
2. **แยก "push โค้ด" ออกจาก "ขึ้นเว็บจริง"**: push เอกสาร/บทเรียนไม่ทำให้เว็บเปลี่ยน จนกว่า workflow จะรัน
3. ก่อนเปิดใช้ Pages ครั้งแรก ต้องตั้งค่า repo เป็น Pages source = GitHub Actions (ทำครั้งเดียว)
4. ไม่มี `.env`, ไม่มีคีย์ใด ๆ ใน repo นี้

## 7. สิ่งที่กันไว้เป็นเฟสถัดไป

- เสียงบรรยาย (ต้องเลือก engine ก่อน: local TTS ฟรี หรือ Gemini TTS แบบมีค่าใช้จ่าย)
- โหมดหลายภาษา (EN) — โครงสร้าง content พร้อม แต่ยังไม่เขียน
- ระบบเก็บคะแนนบนคลาวด์ / ห้องเรียน / SCORM export

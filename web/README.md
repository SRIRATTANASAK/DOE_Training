# web — เว็บหลักสูตร DOE (Astro 5 + React 19 + TypeScript)

เว็บ static เรียน DOE 7 โมดูล (D0–D6) · ไม่มี backend · ไม่มีคีย์/ค่าบริการในนี้

## คำสั่งที่ใช้

```bash
cd web
npm install        # ครั้งแรก
npm test           # ตรวจแกนกลางสูตรกับค่าอ้างอิง SciPy (23 เคส)
npm run build      # build static ลง dist/
npm run preview    # เปิดเว็บที่ build แล้ว (http://localhost:4321/DOE_Training/)
npm run check      # astro check: type error ใน .astro / .ts / .tsx
```

Node ≥ 22 · `base` ของเว็บคือ `/DOE_Training` (GitHub Pages project site)

## สถานะเฟส

| เฟส | ขอบเขต | สถานะ |
|---|---|---|
| P0 | โครง `web/`, Astro + TS + Tailwind, ฟอนต์ไทย, layout, workflow CI | เสร็จ |
| P1 | `lib/stats.ts` + test, `Quiz`, `SimFrame`, ความคืบหน้า localStorage, หน้าแรก + `/path` | เสร็จ |
| P2 | D0–D2 (5 บท, S01–S03) + ใบวางแผน A4 + CSV 3 ไฟล์ | เสร็จ |
| P3 | D3–D4 (6 บท, S04–S09) + CSV 2 ไฟล์ | เสร็จ |
| P4 | D5 (3 บท, S10–S12) + `doe_rsm.csv` | เสร็จ |
| P5 | D6 capstone (3 บท, S13) + `/certificate` + `/glossary` + CSV 2 ไฟล์ | เสร็จ |
| P6 | QA: มือถือ 360 px, a11y, ลิงก์ภายใน, ตัวเลขทั้งชุด | เสร็จ |
| P7 | ขึ้น GitHub Pages | เปิดแล้ว 9 ธ.ค. 2026 |
| P7b | โหมดอ่านบทเรียนทีละหน้า (142 หน้า) + แถบนำทางลอยล่าง | เสร็จ 9 ธ.ค. 2026 |
| P8a | แถบเล่นบทเรียนแบบ SPC: เล่น/หยุด, แถบเวลา, -10/+10, ระดับเสียง, Auto, ความเร็ว, CC (mock จนมีไฟล์เสียง) | เสร็จ 9 ธ.ค. 2026 |
| P3 | D3–D4 (6 บท, 6 ตัวจำลอง) | ยังไม่เริ่ม |
| P4 | D5 (3 บท, 3 ตัวจำลอง) | ยังไม่เริ่ม |
| P5 | D6 capstone + ใบประกาศ + glossary | ยังไม่เริ่ม |
| P6 | QA มือถือ/a11y/Lighthouse/ตรวจตัวเลข | ยังไม่เริ่ม |
| P7 | เปิด GitHub Pages จริง | ยังไม่อนุมัติ |

## โครงไฟล์

```text
web/
├── astro.config.mjs          # site + base + tailwind plugin
├── src/
│   ├── lib/stats.ts          # แกนกลางสูตร DOE (pure functions, ไม่มี dependency)
│   ├── lib/reference.ts      # ชุดข้อมูลอ้างอิงชั่วคราว (เฟส 2 ย้ายไปอ่าน data/*.csv)
│   ├── lib/course.ts         # แคตตาล็อก D0–D6 (17 บท) ที่เดียว
│   ├── lib/progress.ts       # คะแนน/ความคืบหน้าใน localStorage
│   ├── lib/urls.ts           # ลิงก์ภายใต้ base path
│   ├── content/lessons/      # บทเรียน .mdx (d0-1 … d6-3) — เนื้อหา + quiz อยู่ในไฟล์เดียว
│   ├── content.config.ts     # schema ของบทเรียน (moduleSlug, quiz 5+ ข้อ, objectives 3+)
│   ├── components/           # Quiz, SimFrame, ProgressPanel, LibPreview, LessonDone
│   │                          # S01 RaceSim · S02 OfatTrapSim · S03 BudgetPlannerSim
│   │                          # S04 DoeCube · S05 EffectCalculator · S06 InteractionBuilder
│   │                          # S07 RunCounter · S08 AliasExplorer · S09 ScreeningMiner
│   │                          # S10 EffectDashboard · S11 ContourExplorer · S12 OptimizerChallenge · S13 PpkCalculator
│   ├── layouts/Layout.astro  # ฟอนต์ IBM Plex Sans Thai, nav, skip link
│   └── pages/                # index, path, plan-sheet (A4), module/[slug], module/[slug]/[lesson]
└── tests/                   # stats 23 + datasets 8 + race 8 + p3 16 + p4 16 = 71 เคส
```

## ชุดข้อมูล (P2)

`python data/make_data.py` (ที่ราก repo, seed `20261208`) เขียนพร้อมกัน 4 ที่:

| ไฟล์ | ใช้ใน |
|---|---|
| `data/doe_ofat.csv` | D1.2 · S02 (5 รัน OFAT + 4 มุม factorial) |
| `data/doe_pull_strength.csv` | D3 (2³ pull strength) |
| `data/doe_plan_template.csv` | D2.2 + หน้า `/plan-sheet` |
| `data/doe_pull_center.csv` | S04 center points (ความโค้ง +2.00 N) |
| `data/doe_screening.csv` | S09 screening 10 ปัจจัย 16 รัน (res III) |
| `data/doe_rsm.csv` | S10–S12 CCD 13 รัน (warpage) |
| `data/doe_gap_dimension.csv` | S13 baseline 20 ชิ้น (Ppk 0.857) |
| `data/doe_confirm.csv` | S13 หลังปรับ 20 ชิ้น (Ppk 1.669) |
| `web/src/lib/datasets.ts` | ไฟล์ที่เว็บ import (typed, auto-generated) |

ห้ามแก้ CSV หรือ `datasets.ts` ด้วยมือ — แก้ที่ `make_data.py` แล้วรันใหม่
จากนั้น `npm test` ต้องยังเขียว (มี test ยืนยันตัวเลขที่บทเรียนอ้าง)

## แกนกลางสูตรที่มีแล้ว (`src/lib/stats.ts`)

- `fullFactorial`, `factorialTerms`, `designMatrix`, `solveLeastSquares` — ดีไซน์ 2^k และ least squares
- `factorialEffects` — effect = 2 × สัมประสิทธิ์ (S05: A +10.625, B +5.725, AB +2.475)
- `runCount`, `ofatRuns` — จำนวนรัน/ต้นทุน (S03)
- `minimalStandardDesign` — ขนาดดีไซน์มาตรฐานขั้นต่ำ k=5..10 (S07)
- `definingRelation`, `resolution`, `aliasesOf`, `mainEffectAliases` — alias จาก generator จริง (S08)
- `quadraticValue`, `rsmGridSearch` — RSM + grid search (S11: 11.8272 ที่ 0.55, 0.45)
- `ppk`, `expectedOutOfSpecFraction`, `observedOutOfSpecFraction` — Ppk และสัดส่วนของเสีย (S13)
- `PPK_TARGET` — เกณฑ์โรงงาน AIAG ≥ 1.67 / JEDEC ≥ 1.50 (ตรงกับหลักสูตร SPC)

## กติกาที่ห้ามฝ่าฝืน

- ห้ามแก้ตัวเลขใน `tests/stats.test.ts` หรือ `design/06_verification_targets.md` ให้ตรงกับโค้ด — ถ้าไม่ตรงให้แก้โค้ด
- ตัวเลขในหน้าบทเรียนต้องมาจาก `data/*.csv` หรือค่าคงที่ที่อ้างใน `design/` เท่านั้น
- ไม่มี `.env` ไม่มีคีย์ ไม่เรียก API ภายนอกในหน้าบทเรียน
- ตัวจำลองใหม่ทุกตัวต้องมี test อย่างน้อย 1 เคส (Definition of Done ใน `design/05` ข้อ 4)

## Deploy

`.github/workflows/pages.yml` ทำ 2 อย่างแยกกัน:
- `verify` — รันทุก push/PR: `npm ci` → `npm test` → `npm run build` (กันเว็บพัง)
- `deploy` — รันเฉพาะ push เข้า `main` **และ** เมื่อมีตัวแปร repo `PAGES_ENABLED=true` เท่านั้น
  (ต้องตั้ง Settings → Pages → Source = **GitHub Actions** ด้วย) — จนกว่าปะป๊าอนุมัติ P7 ตัว deploy จะถูก skip และ workflow เป็นเขียว
- ตอนนี้ `verify` เขียบบน Ubuntu แล้ว (npm ci → vitest 23 เคส → astro build)

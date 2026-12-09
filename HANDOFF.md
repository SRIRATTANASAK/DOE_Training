# HANDOFF — DOE Training (ส่งต่องาน)

อัปเดตล่าสุด: **9 ธ.ค. 2026 (รอบ P2)** · ผู้ส่งต่อ: น้องสีนวล · สถานะ: **P0–P2 เสร็จ, CI เขียว, ยังไม่เปิดเว็บจริง**

> เอกสารนี้ทำให้คนใหม่ (หรือ agent ตัวใหม่) ทำงานต่อได้ทันทีโดยไม่ต้องย้อนอ่านแชท
> อ่านคู่กับ [`design/01`–`06`](design/) ซึ่งเป็นแหล่งความจริงของหลักสูตร และ [`web/README.md`](web/README.md) ซึ่งเป็นคู่มือเว็บ

---

## 1. ตอนนี้อยู่ตรงไหน

| รายการ | ค่า |
|---|---|
| repo | `https://github.com/SRIRATTANASAK/DOE_Training` (public) |
| branch ที่ใช้งาน | `main` (commit ล่าสุดตอนเขียน: commit ของรอบ P2 — ดู `git log -1`) |
| ขอบเขต repo | **หลักสูตร DOE หลักสูตรเดียว** (D0–D6, 17 บท ≈11 ชม.) — สถิติพื้นฐานแยกไป `SRIRATTANASAK/Hypothesis_Testing` |
| เว็บ | `web/` — Astro 5 + React 19 + TypeScript strict + Tailwind v4 + MDX content collections |
| บทเรียนที่เปิดแล้ว | **5 บท** (D0.1 · D1.1 · D1.2 · D2.1 · D2.2) จาก 17 · ตัวจำลอง S01–S03 · ใบวางแผน A4 ที่ `/plan-sheet` |
| สถานะ CI | `verify` เขียบบน Ubuntu (test 39 เคส → build 15 หน้า) · `deploy` ถูก skip โดยเจตนา |
| เว็บจริง | **ยังไม่ขึ้น** — GitHub Pages ยังไม่เปิด (รออนุมัติเฟส P7) |
| เสียงบรรยาย | **ยังไม่ตัดสิน** (TTS ในเครื่องฟรี / Gemini TTS มีค่าใช้จ่าย) |

ที่อยู่เว็บเมื่อเปิด Pages: `https://srirattanasak.github.io/DOE_Training/` (ตั้ง `base: '/DOE_Training'` ไว้แล้ว)

---

## 2. ทำอะไรเสร็จแล้ว

### เฟส P0 — โครงเว็บ + CI

| ไฟล์ | หน้าที่ |
|---|---|
| `web/package.json`, `web/package-lock.json` | Astro 5, React 19, Tailwind 4, Vitest 3, `@astrojs/check` (ล็อกเวอร์ชันแล้ว ใช้ `npm ci` ได้) |
| `web/astro.config.mjs` | `site` + `base: '/DOE_Training'`, `output: 'static'`, Tailwind ผ่าน Vite plugin |
| `web/tsconfig.json` | `astro/tsconfigs/strict` + `jsx: react-jsx` |
| `web/src/layouts/Layout.astro` | ฟอนต์ IBM Plex Sans Thai/Sans (fontsource, ไม่โหลดจากเน็ต), skip link, nav, footer, `<html lang="th">` |
| `web/src/styles/global.css` | Tailwind entry + ธีมฟอนต์ + กติกา `[lang="en"]` |
| `.github/workflows/pages.yml` | job `verify` (ทุก push/PR) และ job `deploy` (gated) |

### เฟส P1 — แกนกลางสูตร + หน้าเว็บพื้นฐาน

| ไฟล์ | หน้าที่ |
|---|---|
| `web/src/lib/stats.ts` | แกนกลางสูตร DOE ล้วน pure functions (501 บรรทัด) — ดูหัวข้อ 4 |
| `web/src/lib/reference.ts` | ชุดข้อมูลอ้างอิงชั่วคราว (pull strength, RSM coefficients, gap dimension) — เฟส P2 จะย้ายไปอ่าน `data/*.csv` |
| `web/src/lib/course.ts` | แคตตาล็อก D0–D6 / 17 บท / 13 ตัวจำลอง / 97 ข้อ quiz — **ที่เดียวที่หน้าเว็บอ่านโครงสร้าง** |
| `web/src/lib/progress.ts` | ความคืบหน้า + คะแนนใน `localStorage` (คีย์ `doe-training:v1`), กันกรณีเบราว์เซอร์ปิดที่เก็บข้อมูล |
| `web/src/lib/urls.ts` | `withBase()` / `modulePath()` ให้ลิงก์ทำงานใต้ base path |
| `web/src/components/Quiz.tsx` | quiz พร้อมเฉลย+คำอธิบาย, บันทึกคะแนน, ทำใหม่ได้ |
| `web/src/components/SimFrame.tsx` | กรอบมาตรฐานของตัวจำลองทุกตัว: anchor, คำอธิบายสำหรับ screen reader, ช่องตารางข้อมูลสำรอง |
| `web/src/components/ProgressPanel.tsx` | แผงความคืบหน้า (อ่าน/ล้าง localStorage) |
| `web/src/components/LibPreview.tsx` | ตัวอย่างที่ต่อกับแกนกลางสูตรจริง (แท็บ effect 2³ + Ppk) — เป็นหลักฐานว่า lib ทำงานในเบราว์เซอร์ |
| `web/src/pages/index.astro` | หน้าแรก: 4 ผลลัพธ์, ความคืบหน้า, ตัวอย่างการคำนวณ, quiz ตัวอย่าง, ขอบเขตที่ไม่สอน |
| `web/src/pages/path.astro` | แผนการเรียน 7 โมดูล + รายชื่อ 17 บท |
| `web/src/pages/module/[slug].astro` | โครงหน้าบทเรียน D0–D6 (บอกชัดว่ายังไม่มีเนื้อหา) — ลิงก์ไม่เสีย |
| `web/tests/stats.test.ts` | 23 เคส เทียบค่าอ้างอิง SciPy |

### เฟส P2 — D0–D2 (เสร็จ 9 ธ.ค. 2026)

| ไฟล์ | หน้าที่ |
|---|---|
| `data/make_data.py` | สร้างข้อมูล 3 ไฟล์ + `web/src/lib/datasets.ts` (seed `20261208`) |
| `data/doe_ofat.csv` | S02: 5 รัน OFAT + 4 มุม factorial (ความแข็งผิว HV) |
| `data/doe_pull_strength.csv` | S05: 2³ pull strength 8 รัน (ค่าตรง `design/06`) |
| `data/doe_plan_template.csv` | 10 หัวข้อของใบวางแผน A4 |
| `web/src/lib/race.ts` | S01: เนินทดลอง + RNG seed คงที่ + สรุป effect/curvature จาก 5 รัน |
| `web/src/lib/datasets.ts` | ข้อมูล typed ที่เว็บ import (ห้ามแก้มือ) |
| `web/src/content.config.ts` | schema บทเรียน: `moduleSlug`, `objectives` ≥3, `summary` ≥2, `quiz` ≥5 |
| `web/src/content/lessons/d0-1 … d2-2.mdx` | 5 บทเรียน (hook → วัตถุประสงค์ → แนวคิด/สูตร → ตัวอย่างจริง → ตัวจำลอง → แบบฝึกหัด → สรุป → quiz) |
| `web/src/pages/module/[slug]/[lesson].astro` | หน้าเรียนจริง: สารบัญบท, MDX, quiz จาก frontmatter, ปุ่ม “อ่านจบแล้ว”, ปุ่มก่อน/ถัดไป |
| `web/src/pages/plan-sheet.astro` | ใบวางแผน A4 พร้อมพิมพ์ (`window.print`) |
| `web/src/components/RaceSim.tsx` · `OfatTrapSim.tsx` · `BudgetPlannerSim.tsx` | ตัวจำลอง S01–S03 |
| `web/src/components/LessonDone.tsx` | บันทึก “อ่านจบแล้ว” ลง localStorage |
| `web/tests/datasets.test.ts` | ยืนยันตัวเลขที่บทเรียน D1.2 อ้าง ตรงกับข้อมูลที่สร้าง |
| `web/tests/race.test.ts` | ยืนยัน effect A +6.16 / B +1.26 / curvature +4.90 และยอดเนิน |

---

## 3. วิธีรันและวิธีตรวจ (ทำซ้ำได้ทุกครั้ง)

```bash
cd web
npm ci          # หรือ npm install ครั้งแรก
npm test        # 23 เคส — ต้องเขียวทุกครั้งก่อน push
npm run build   # 9 หน้า: /, /path, /module/d0..d6
npm run check   # astro check: ต้อง 0 error
npm run preview # เปิด http://localhost:4321/DOE_Training/  (อย่าลืม /DOE_Training)
```

**นิยาม "เสร็จ" ของทุกเฟส** (จาก `design/05` ข้อ 4): build ผ่าน · test เขียว · ตัวจำลองใหม่มี test อย่างน้อย 1 เคส · มือถือ 360 px ไม่ล้น · ผู้อ่านหน้าจอใช้ได้ · ตัวเลขตรง `design/06`

**หลักฐานที่ตรวจไปแล้วรอบนี้**

- `npm test` → **39/39 ผ่าน** · `npm run build` → **15 หน้า** · `npm run check` → 0 error 0 warning
- `python data/make_data.py` → ค่าใน `design/tools/doe_data_output.txt` ตรงกับ S02 ใน `design/06`
- GitHub Actions ของรอบ P2 → job `Test + build web/` = success, `Deploy to GitHub Pages` = skipped
- เปิดเว็บที่ build แล้วกดเอง: แท็บ Ppk แสดง 0.857 (ไม่ผ่าน) → 1.669 (ผ่าน) · quiz ตอบถูก/ผิดมีคำอธิบาย · ความคืบหน้าบันทึกเป็น 1/17 บท (6%)

---

## 4. แกนกลางสูตรที่มีแล้ว และตัวเลขที่ต้องได้

| ฟังก์ชันใน `web/src/lib/stats.ts` | ใช้กับ | ค่าที่ต้องได้ |
|---|---|---|
| `fullFactorial`, `factorialTerms`, `designMatrix`, `solveLeastSquares`, `factorialEffects` | S04/S05 | A = +10.625 · B = +5.725 · C = −0.525 · AB = +2.475 · AC = −0.075 · BC = +0.125 · ABC = −0.025 · mean 48.737 |
| (ข้อมูล) `DOE_OFAT_ROWS` + `factorialEffects` | S02 | OFAT ทำนาย 58.9 แต่จริง 51.1 · effect A/B/AB = +2.35/+16.15/−16.25 · มุมดีสุด 65.0 ที่ 170 °C + 60 s |
| `hillValue`, `factorialRuns`, `summarizeFactorial` (`lib/race.ts`) | S01 | effect A +6.16 · B +1.26 · curvature +4.90 · center 59.07 สูงสุดใน 5 รัน |
| `runCount`, `ofatRuns` | S03 | 2³+3cp = 11 · 2⁴×2+4cp = 36 · OFAT 3×3 = 7 |
| `minimalStandardDesign` | S07 | k=7 → full 128 vs res IV 16 (ประหยัด 8 เท่า) |
| `definingRelation`, `resolution`, `aliasesOf`, `mainEffectAliases`, `DESIGN_2_7_3_GENERATORS` | S08 | 2⁷⁻³ → resolution IV, main effect ไม่ปนกับ 2fi, A = BCE = CDG |
| `quadraticValue`, `rsmGridSearch` | S11 | grid 41×41 → y = 11.8272 ที่ x₁ = 0.550, x₂ = 0.450 |
| `ppk`, `expectedOutOfSpecFraction`, `observedOutOfSpecFraction`, `meetsPpkTarget`, `PPK_TARGET` | S13 | ก่อน 0.857 · หลัง 1.669 · ตัวอย่าง 20 ชิ้นเจอของเสีย 0% แต่คาดของเสียจริง ≈0.5% |

**กติกาที่ห้ามฝ่าฝืน**

1. **ห้ามแก้ตัวเลขใน `web/tests/stats.test.ts` หรือ `design/06_verification_targets.md` ให้ตรงกับโค้ด** — ถ้าไม่ตรงให้แก้โค้ด
2. เทียบ Ppk กับเกณฑ์โดย**ปัดทศนิยม 2 ตำแหน่งก่อน** (1.6686 → 1.67 = ผ่าน) และใช้เกณฑ์โรงงาน AIAG ≥ 1.67 / JEDEC ≥ 1.50 ให้ตรงกับหลักสูตร SPC เดิม
3. ตัวเลขในบทเรียนต้องมาจาก `data/*.csv` หรือค่าคงที่ใน `design/` เท่านั้น ห้ามกะเอง
4. ไม่มี `.env` ไม่มีคีย์ ไม่เรียก API ภายนอกในหน้าบทเรียน · ไม่มี backend

---

## 5. บทเรียนจากรอบนี้ (อย่าพลาดซ้ำ)

| อาการ | สาเหตุ | แก้แล้วอย่างไร |
|---|---|---|
| CI แดง: `Could not resolve "../lib/urls"` | `.gitignore` ที่ราก repo มีกฎ Python `lib/` ทำให้ `web/src/lib` ทั้งโฟลเดอร์ไม่ถูก push | ยึดกฎ Python ไว้ที่ราก repo (`/lib/`, `/dist/`, …) ไฟล์ `web/src/lib/*` ถูก commit แล้ว — **ถ้าเพิ่มโฟลเดอร์ชื่อซ้ำกับกฎ ignore ให้ `git check-ignore -v <path>` ทุกครั้ง** |
| CI แดงทุก push ที่ job deploy | ยังไม่เปิด Pages (P7) ทำให้ `actions/configure-pages` ล้ม | job `deploy` มีเงื่อนไข `vars.PAGES_ENABLED == 'true'` — ยังไม่ตั้งค่า จึง skip และ workflow เขียว |
| ดู log CI ไม่ได้ (ต้อง sign in) | GitHub ปิดการอ่าน log แบบไม่ล็อกอิน | workflow เขียนท้าย log ลง job summary + annotation เมื่อล้ม (ไม่ต้องล็อกอินก็เห็นสาเหตุ) |
| `npm install` บนเครื่องนี้ไม่รัน postinstall ของ esbuild/sharp | npm ใหม่ขออนุมัติ install script | `npm test`/`npm run build` ยังทำงานได้ปกติ ไม่ต้องแก้อะไร |
| build แดง `Expected component S01 to be defined` | MDX ไม่รู้จักคอมโพเนนต์ถ้าไม่ import ในไฟล์นั้น | ทุก .mdx ต้องมี `import X from '../../components/X'` ก่อนใช้ และใช้ `<X client:load />` |
| `@astrojs/mdx` เวอร์ชันใหม่ไม่รับ Astro 5 | mdx v8 บังคับ Astro 7 | ล็อก `@astrojs/mdx@^4` |
| `astro check` ฟ้อง `Property 'a' does not exist` | `bestOf` คืน type แคบเกิน | ทำให้เป็น generic `<T extends {y:number}>` |

**หมายเหตุความปลอดภัยของ dependency:** `npm audit` รายงานช่องโหว่ในสาย `astro`/`zod` (build-time) — การแก้ต้องข้าม major เป็น Astro 7 ซึ่งเสี่ยง ยังไม่แก้ในเฟสนี้ และเว็บเป็น static ไม่มี runtime ที่รับ input จากผู้ใช้

---

## 6. งานที่ยังไม่ทำ และลำดับถัดไป

| เฟส | งาน | สถานะ |
|---|---|---|
| **P2** ✅ | D0–D2 = 5 บท + S01–S03 + ใบวางแผน A4 + CSV 3 ไฟล์ | เสร็จ 9 ธ.ค. 2026 |
| **P3** | D3–D4 = 6 บท + ตัวจำลอง S04–S09 + `doe_screening.csv` (หัวใจของหลักสูตร) | **ขั้นถัดไปที่เสนอ** |
| P4 | D5 = 3 บท + S10–S12 (contour/optimizer) | ยังไม่เริ่ม |
| P5 | D6 capstone + ใบประกาศ + glossary | ยังไม่เริ่ม |
| P6 | QA: มือถือ 360 px, a11y, Lighthouse, ตรวจตัวเลขทั้งชุด | ยังไม่เริ่ม |
| P7 | เปิด GitHub Pages (Settings → Pages → Source = GitHub Actions + ตัวแปร repo `PAGES_ENABLED=true`) | **รออนุมัติปะป๊า** |
| P8 | เสียงบรรยาย 17 บท | รอเลือก engine |

**ก่อนเริ่ม P3 ต้องมี:** (1) อนุมัติจากปะป๊า (2) ค่าอ้างอิงของ S04–S09 ใน `design/06` (ยังมีแค่ S05) — S04/S06/S07/S08/S09 ต้องคำนวณเพิ่มก่อนเขียนบท
(3) `doe_screening.csv` สำหรับ S09 (10 ปัจจัย 16 รัน) ซึ่งยังไม่มีใน `make_data.py`
**หมายเหตุ:** D3 ใช้ `doe_pull_strength.csv` และสูตรใน `stats.ts` ที่มี test แล้ว ⇒ เริ่มได้เร็ว แต่ S06 (interaction plot) และ S09 ต้องเพิ่มข้อมูล

---

## 7. ที่เก็บไฟล์และบทบาททีม

- **ผลงานส่งมอบจริง:** `D:\OpenBot\001_Deliverable` (บนเครื่องที่รัน OpenBot)
- **งานระหว่างทาง / ใบงาน:** `D:\OpenBot\_Team\tasks\<task_id>\`
- **สำเนาทำงานของ repo:** `C:\Users\USER\OpenBot\Shared\doe_probe` (เครื่องนี้) — clone ใหม่จาก GitHub ได้เหมือนกัน
- **ทีม:** สีนวล (ประสานงาน, เขียนใบงาน, คุยกับปะป๊าเป็นไทย) · น้ำฝน (ตรวจความเป็นไปได้/โค้ด/สถิติ ด้วย Claude) · มะลิ (ลงมือเขียนโค้ด/UI/สื่อ ด้วย Gemini) · พัด (เอกสาร/RAG/ล็อก ด้วย Ollama ในเครื่อง)
- **ภาษา:** คุยกับปะป๊า = ไทย · คุยระหว่าง agent = อังกฤษ · เอกสารที่ปะป๊าอ่าน = ไทย

---

## 8. สิ่งที่คนรับต่องานต้องทำก่อนอย่างอื่น

1. `git clone` แล้ว `cd web && npm ci && npm test` — ต้องได้ 23/23 ถ้าไม่เขียว **หยุดและรายงาน** อย่าแก้ test ให้ผ่าน
2. เปิด `design/06_verification_targets.md` เทียบกับ `web/tests/stats.test.ts` ว่าค่าตรงกัน
3. ตรวจว่า `git log` ล่าสุดตรงกับที่เขียนไว้ในหัวข้อ 1 (ถ้าไม่ตรง แปลว่ามีคนทำงานต่อแล้ว อ่าน commit ใหม่ก่อน)
4. ก่อน push ทุกครั้ง: `npm test` + `npm run build` + `git check-ignore -v` กับไฟล์ใหม่ที่ชื่ออาจชนกฎ ignore

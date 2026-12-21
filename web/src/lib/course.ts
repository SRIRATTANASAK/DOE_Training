/** แคตตาล็อกหลักสูตร DOE (D0–D6, 18 บท) — ที่เดียวที่หน้าเว็บอ่านโครงสร้าง */

export interface Lesson {
  id: string;
  number: string;
  title: string;
  minutes: number;
  /** ตัวจำลองที่ใช้ในบท (id ใน design/03_interaction_specs.md) */
  sims: string[];
  data: string | null;
  quizCount: number;
}

export interface Module {
  id: string;
  slug: string;
  code: string;
  title: string;
  goal: string;
  goalEn?: string;
  minutes: number;
  lessons: Lesson[];
}

export const MODULES: Module[] = [
  {
    id: 'd0',
    slug: 'd0',
    code: 'D0',
    title: 'Prerequisite check — อ่าน p-value / t / F ออกไหม',
    goal: 'ตรวจพื้นฐานสถิติ 30 นาที: ถ้ายังไม่แน่ใจ ให้ไปเรียนหลักสูตร Hypothesis Testing ก่อน',
    goalEn: 'Statistic fundamentals check in 30 min: if you are not sure, take the Hypothesis Testing course first',
    minutes: 30,
    lessons: [
      {
        id: 'd0-1',
        number: '0.1',
        title: 'อ่าน p-value / t / F ออกไหม (ด่านตรวจ ไม่มีเนื้อหาสอน)',
        minutes: 30,
        sims: [],
        data: null,
        quizCount: 8,
      },
    ],
  },
  {
    id: 'd1',
    slug: 'd1',
    code: 'D1',
    title: 'Why DOE — ทำไมลองทีละตัวถึงพลาด',
    goal: 'เห็นว่าการลองทีละตัว (OFAT) มองไม่เห็น interaction และ DOE ให้ข้อมูลมากกว่าด้วยจำนวนรันใกล้กัน',
    goalEn: 'See why one-factor-at-a-time (OFAT) trials miss interactions, and why DOE gives more information with a similar number of runs',
    minutes: 40,
    lessons: [
      {
        id: 'd1-1',
        number: '1.1',
        title: 'Trial & Error vs DOE — การแข่งปีนเขา',
        minutes: 20,
        sims: ['S01'],
        data: null,
        quizCount: 5,
      },
      {
        id: 'd1-2',
        number: '1.2',
        title: 'DOE ให้ 5 อย่าง + กับดัก OFAT',
        minutes: 20,
        sims: ['S02'],
        data: 'doe_ofat.csv',
        quizCount: 6,
      },
    ],
  },
  {
    id: 'd2',
    slug: 'd2',
    code: 'D2',
    title: 'Design Strategy — วางแผนก่อนเสียเงิน',
    goal: 'เลือกดีไซน์ จำนวนรัน การสุ่ม และ blocking ภายในงบประมาณจริง พร้อมใบวางแผน A4',
    goalEn: 'Choose the design, the number of runs, randomization and blocking within the real budget, with an A4 planning sheet',
    minutes: 75,
    lessons: [
      {
        id: 'd2-1',
        number: '2.1',
        title: 'Screening → Optimization → Confirmation',
        minutes: 25,
        sims: ['S03'],
        data: null,
        quizCount: 5,
      },
      {
        id: 'd2-2',
        number: '2.2',
        title: 'Randomize / Block / Center point + ใบวางแผน A4',
        minutes: 25,
        sims: ['S03'],
        data: 'doe_plan_template.csv',
        quizCount: 5,
      },
      {
        id: 'd2-3',
        number: '2.3',
        title: 'ลงมือจริงบนไลน์ผลิต',
        minutes: 25,
        sims: [],
        data: null,
        quizCount: 6,
      },
    ],
  },
  {
    id: 'd3',
    slug: 'd3',
    code: 'D3',
    title: 'Full Factorial — 2^k และการคำนวณ effect',
    goal: 'ออกแบบ 2^k full factorial คำนวณ effect จาก contrast และอ่าน interaction plot ได้',
    goalEn: 'Design a 2^k full factorial, compute effects from contrasts, and read an interaction plot',
    minutes: 90,
    lessons: [
      {
        id: 'd3-1',
        number: '3.1',
        title: '2^k design space และ DOE cube',
        minutes: 30,
        sims: ['S04'],
        data: 'doe_pull_strength.csv',
        quizCount: 6,
      },
      {
        id: 'd3-2',
        number: '3.2',
        title: 'คำนวณ effect จาก contrast',
        minutes: 30,
        sims: ['S05'],
        data: 'doe_pull_strength.csv',
        quizCount: 6,
      },
      {
        id: 'd3-3',
        number: '3.3',
        title: 'Interaction plot',
        minutes: 30,
        sims: ['S06'],
        data: 'doe_pull_strength.csv',
        quizCount: 5,
      },
    ],
  },
  {
    id: 'd4',
    slug: 'd4',
    code: 'D4',
    title: 'Fractional Factorial — ยอมแลกเพื่อลดรัน',
    goal: 'เลือก fraction พร้อมอ่าน alias/resolution จาก generator จริง และเข้าใจราคาที่ต้องแลก',
    goalEn: 'Choose a fraction, read alias/resolution from a real generator, and understand the price you pay',
    minutes: 90,
    lessons: [
      {
        id: 'd4-1',
        number: '4.1',
        title: 'ทำไมต้องยอมแลก (128 → 16 รัน)',
        minutes: 30,
        sims: ['S07'],
        data: null,
        quizCount: 5,
      },
      {
        id: 'd4-2',
        number: '4.2',
        title: 'Alias, confounding, resolution III/IV/V',
        minutes: 30,
        sims: ['S08'],
        data: null,
        quizCount: 6,
      },
      {
        id: 'd4-3',
        number: '4.3',
        title: 'Screening game 10 ปัจจัย',
        minutes: 30,
        sims: ['S09'],
        data: 'doe_screening.csv',
        quizCount: 6,
      },
    ],
  },
  {
    id: 'd5',
    slug: 'd5',
    code: 'D5',
    title: 'Optimization & RSM — หาช่วงที่เหมาะที่สุด',
    goal: 'อ่าน dashboard, contour และใช้ optimizer หา optimal window แล้ววางแผน confirm run',
    goalEn: 'Read a dashboard and contours, use the optimizer to find the optimal window, then plan the confirm run',
    minutes: 90,
    lessons: [
      {
        id: 'd5-1',
        number: '5.1',
        title: 'Main effect / interaction dashboard',
        minutes: 30,
        sims: ['S10'],
        data: 'doe_rsm.csv',
        quizCount: 5,
      },
      {
        id: 'd5-2',
        number: '5.2',
        title: 'Contour plot และ response surface',
        minutes: 30,
        sims: ['S11'],
        data: 'doe_rsm.csv',
        quizCount: 6,
      },
      {
        id: 'd5-3',
        number: '5.3',
        title: 'Optimizer, desirability, confirm run',
        minutes: 30,
        sims: ['S12'],
        data: 'doe_rsm.csv',
        quizCount: 6,
      },
    ],
  },
  {
    id: 'd6',
    slug: 'd6',
    code: 'D6',
    title: 'Capstone — ทำโครงการ DOE จบวงจร',
    goal: 'ทำโครงการเดียวจบ: screen 10 ปัจจัย → full factorial → optimize → confirm → Cpk(JEDEC) ≥ 1.50',
    goalEn: 'One project end to end: screen 10 factors → full factorial → optimize → confirm → Cpk(JEDEC) ≥ 1.50',
    minutes: 150,
    lessons: [
      {
        id: 'd6-1',
        number: '6.1',
        title: 'ตั้งปัญหา + baseline Cpk(JEDEC) 0.86',
        minutes: 50,
        sims: ['S13'],
        data: 'doe_gap_dimension.csv',
        quizCount: 6,
      },
      {
        id: 'd6-2',
        number: '6.2',
        title: 'เฟส 1–2: screen 10 ปัจจัย → full factorial',
        minutes: 50,
        sims: ['S08', 'S09', 'S04', 'S06'],
        data: 'doe_gap_dimension.csv',
        quizCount: 6,
      },
      {
        id: 'd6-3',
        number: '6.3',
        title: 'เฟส 3–4: optimize → confirm → เขียนรายงาน',
        minutes: 50,
        sims: ['S12', 'S13'],
        data: 'doe_confirm.csv',
        quizCount: 6,
      },
    ],
  },
];

export const ALL_LESSONS: Lesson[] = MODULES.flatMap((m) => m.lessons);
export const TOTAL_LESSONS = ALL_LESSONS.length;
export const TOTAL_MINUTES = MODULES.reduce((sum, m) => sum + m.minutes, 0);
export const TOTAL_SIMS = 13; // ตาม design/03_interaction_specs.md
/** เวลาแบบฝึกหัด + capstone ที่ไม่นับในเวลาแต่ละบท (ตาม design/01_course_design.md) */
export const PRACTICE_MINUTES = 120;
/** เวลาเรียนรวมทั้งหลักสูตร ≈ 11 ชม. */
export const TOTAL_HOURS = Math.round(((TOTAL_MINUTES + PRACTICE_MINUTES) / 60) * 10) / 10;
/** เวลาเฉพาะบทเรียน (ไม่รวมแบบฝึกหัด) ≈ 9 ชม. */
export const LESSON_HOURS = Math.round((TOTAL_MINUTES / 60) * 10) / 10;
export const QUIZ_TOTAL = ALL_LESSONS.reduce((sum, l) => sum + l.quizCount, 0);

export const OUTCOMES = [
  {
    code: 'L1',
    text: 'บอกได้ว่าเมื่อไรควรทำ DOE และทำไม OFAT/trial-and-error ทำให้พลาด interaction',
    where: 'D1 quiz + ตัวจำลอง OFAT Trap',
  },
  {
    code: 'L2',
    text: 'วางแผนการทดลองได้: เลือกดีไซน์ จำนวนรัน การสุ่ม และ blocking ภายในงบประมาณจริง',
    where: 'D2 ใบวางแผน A4 + quiz',
  },
  {
    code: 'L3',
    text: 'ออกแบบ 2-level full factorial และ fractional factorial พร้อมอ่าน alias/resolution',
    where: 'D3–D4 effect/alias จาก generator จริง',
  },
  {
    code: 'L4',
    text: 'หา optimal window ด้วย RSM แล้วยืนยันผลและแปลงเป็น Cpk(JEDEC)',
    where: 'D5 optimizer + D6 capstone',
  },
] as const;

export function moduleById(id: string): Module | undefined {
  return MODULES.find((m) => m.id === id);
}

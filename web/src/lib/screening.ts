/**
 * S08 / S09 — ดีไซน์ screening 10 ปัจจัย 16 รัน (resolution III)
 * generator ต้องตรงกับ data/make_data.py (SCREENING_GENERATORS)
 */
import type { Generator } from './stats';
import { DOE_SCREENING_ROWS } from './datasets';
import type { CodedRun } from './effects';

/** E=ABC, F=BCD, G=ACD, H=ABD, I=ABCD, J=AB — ตัวอักษร index 0-based */
export const SCREENING_GENERATORS: Generator[] = [
  { factor: 4, from: [0, 1, 2] },
  { factor: 5, from: [1, 2, 3] },
  { factor: 6, from: [0, 2, 3] },
  { factor: 7, from: [0, 1, 3] },
  { factor: 8, from: [0, 1, 2, 3] },
  { factor: 9, from: [0, 1] },
];

export const SCREENING_FACTORS = 'ABCDEFGHIJ'.split('');

/** ข้อมูล 16 รันในรูป coded runs สำหรับคำนวณ effect */
export const SCREENING_RUNS: CodedRun[] = DOE_SCREENING_ROWS.map((row) => ({
  coded: [
    row.A_coded,
    row.B_coded,
    row.C_coded,
    row.D_coded,
    row.E_coded,
    row.F_coded,
    row.G_coded,
    row.H_coded,
    row.I_coded,
    row.J_coded,
  ],
  y: row.Ra_um,
}));

/** ปัจจัยจริง 3 ตัว (เฉลยของเกม) */
export const SCREENING_TRUTH = ['A', 'F', 'G'] as const;

/**
 * ตัวลวง: J ไม่มีผลจริง แต่ column ของ J = AB จึง alias กับ C*E
 * และมี interaction C×E จริงอยู่ → J ดูเหมือนมีผล
 */
export const SCREENING_TRAP = {
  fake: 'J',
  realAlias: 'C×E',
  why: 'ดีไซน์ resolution III ทำให้ main effect ทุกตัวปนกับ interaction 2 ปัจจัย',
} as const;

/** ค่าเฉลี่ย Ra ที่ระดับ − ของปัจจัย index ที่กำหนด (ใช้แสดงตัวอย่างในบท) */
export function levelMeans(runs: CodedRun[], index: number): { low: number; high: number } {
  const low: number[] = [];
  const high: number[] = [];
  for (const run of runs) (run.coded[index]! > 0 ? high : low).push(run.y);
  const avg = (xs: number[]) => (xs.length ? xs.reduce((s, v) => s + v, 0) / xs.length : Number.NaN);
  return { low: avg(low), high: avg(high) };
}

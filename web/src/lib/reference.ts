/**
 * ชุดข้อมูลอ้างอิงชั่วคราวสำหรับเฟส 1
 * ค่าทั้งหมดคัดลอกมาจาก design/tools/doe_reference_values.py (แหล่งความจริงเดียว)
 * เฟส 2 จะย้ายไปอ่านจาก data/doe_*.csv ตอน build แล้วไฟล์นี้จะเหลือแค่ type
 */
import type { CodedRun, QuadraticRSM } from './stats';

/** S05 — 2³ full factorial, pull strength (N) */
export const PULL_STRENGTH: { runs: CodedRun[]; y: number[]; labels: [string, string, string] } = {
  labels: ['temp', 'pressure', 'speed'],
  runs: [
    [-1, -1, -1],
    [-1, -1, 1],
    [-1, 1, -1],
    [-1, 1, 1],
    [1, -1, -1],
    [1, -1, 1],
    [1, 1, -1],
    [1, 1, 1],
  ],
  y: [42.1, 41.5, 45.2, 44.9, 50.3, 49.6, 58.4, 57.9],
};

/** S11 — โมเดล quadratic RSM (coded −1…+1) */
export const RSM_QUADRATIC: QuadraticRSM = {
  b0: 12.4,
  b1: -1.35,
  b2: -0.85,
  b12: 0.62,
  b11: 0.95,
  b22: 0.55,
};

/** S13 — capstone gap dimension (เป้า 10.00 ± 0.20) */
export const GAP_LIMITS = { lsl: 9.8, usl: 10.2 } as const;

export const GAP_BEFORE: number[] = [
  10.03, 10.05, 10.066, 10.078, 10.089, 10.099, 10.109, 10.117, 10.127, 10.138, 10.146, 10.155,
  10.042, 10.104, 10.059, 10.122, 10.165, 10.072, 10.096, 10.136,
];

export const GAP_AFTER: number[] = [
  9.928, 9.949, 9.965, 9.978, 9.989, 9.999, 10.009, 10.017, 10.028, 10.039, 10.047, 10.057, 9.94,
  10.004, 9.958, 10.022, 10.067, 9.971, 9.996, 10.037,
];

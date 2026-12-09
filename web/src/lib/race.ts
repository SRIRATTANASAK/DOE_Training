/**
 * S01 — "การแข่งปีนเขา": trial & error vs DOE บนเนินเดียวกับ
 * ใช้แสดงว่า 8 รันเท่ากัน ให้ข้อมูลไม่เท่ากัน
 * ฟังก์ชันบริสุทธิ์ทั้งหมด เพื่อให้เทสต์ได้
 */

/** เนินที่ใช้สอน: ยอดอยู่ที่ (0.70, 0.55) สูง 60 */
export function hillValue(x: number, z: number): number {
  return 60 - 22 * (x - 0.7) ** 2 - 18 * (z - 0.55) ** 2;
}

/** จุดยอดจริง (ใช้เฉลยหลังผู้เรียนทดลอง) */
export const HILL_PEAK = { x: 0.7, z: 0.55, y: 60 } as const;

/** RNG แบบมี seed — ผลซ้ำได้ทุกครั้ง (ไม่ใช้ Math.random) */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface HillRun {
  x: number;
  z: number;
  y: number;
  label: string;
}

/** กลยุทธ์ "ลองเดาสุ่ม" 8 รัน ภายในพื้นที่ทดลอง 0.0–1.0 */
export function trialAndErrorRuns(seed: number, runs = 8): HillRun[] {
  const rand = mulberry32(seed);
  const out: HillRun[] = [];
  for (let i = 0; i < runs; i++) {
    const x = Number(rand().toFixed(2));
    const z = Number(rand().toFixed(2));
    out.push({ x, z, y: hillValue(x, z), label: `สุ่ม ${i + 1}` });
  }
  return out;
}

/**
 * กลยุทธ์ DOE: 2² full factorial (4 มุม) + center point 1 จุด = 5 รัน
 * รอบจุดกลาง (0.50, 0.50) ระยะ ±0.35 ทั้งสองแกน
 */
export const DOE_CENTER = { x: 0.5, z: 0.5 } as const;
export const DOE_HALF = { x: 0.35, z: 0.35 } as const;

export function factorialRuns(): CodedHillRun[] {
  const plan: [number, number][] = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
    [0, 0],
  ];
  return plan.map(([a, b], i) => {
    const x = Number((DOE_CENTER.x + a * DOE_HALF.x).toFixed(2));
    const z = Number((DOE_CENTER.z + b * DOE_HALF.z).toFixed(2));
    return {
      a,
      b,
      x,
      z,
      y: hillValue(x, z),
      label: a === 0 && b === 0 ? 'center' : `2² (${a > 0 ? '+' : '−'}, ${b > 0 ? '+' : '−'})`,
      order: i + 1,
    };
  });
}

export interface CodedHillRun extends HillRun {
  a: number;
  b: number;
  order: number;
}

/**
 * ผลสรุปจาก 5 รันของ DOE: effect ของ A, B และ curvature จาก center point
 * คำนวณแบบเดียวกับที่สอนใน D3 (effect = ผลต่างเฉลี่ยสองระดับ)
 */
export function summarizeFactorial(runs: CodedHillRun[]): {
  effectA: number;
  effectB: number;
  curvature: number;
  predictedBest: { x: number; z: number; y: number };
} {
  const at = (a: number, b: number) =>
    runs.find((r) => r.a === a && r.b === b)?.y ?? Number.NaN;
  const corners = runs.filter((r) => r.a !== 0 && r.b !== 0);
  const center = runs.find((r) => r.a === 0 && r.b === 0);
  const meanAt = (a: number) =>
    corners.filter((r) => r.a === a).reduce((s, r) => s + r.y, 0) / 2;
  const meanBt = (b: number) =>
    corners.filter((r) => r.b === b).reduce((s, r) => s + r.y, 0) / 2;

  const effectA = meanAt(1) - meanAt(-1);
  const effectB = meanBt(1) - meanBt(-1);
  const cornerMean = corners.reduce((s, r) => s + r.y, 0) / 4;
  const curvature = (center?.y ?? Number.NaN) - cornerMean;

  // ทิศทางที่ดีขึ้น = ระดับที่ให้ค่าเฉลี่ยสูงกว่า
  const bestA = meanAt(1) >= meanAt(-1) ? 1 : -1;
  const bestB = meanBt(1) >= meanBt(-1) ? 1 : -1;
  const predictedBest = {
    x: Number((DOE_CENTER.x + bestA * DOE_HALF.x).toFixed(2)),
    z: Number((DOE_CENTER.z + bestB * DOE_HALF.z).toFixed(2)),
    y: at(bestA, bestB),
  };
  return { effectA, effectB, curvature, predictedBest };
}

/** ค่าดีที่สุดที่กลยุทธ์หนึ่งหาเจอ (คืน element เดิมพร้อมฟิลด์ครบ) */
export function bestOf<T extends { y: number }>(runs: T[]): T {
  if (runs.length === 0) throw new Error('bestOf: empty run list');
  return runs.reduce((best, run) => (run.y > best.y ? run : best), runs[0] as T);
}

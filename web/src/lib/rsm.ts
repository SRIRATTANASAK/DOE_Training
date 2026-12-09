/**
 * S10–S12 — พื้นผิวผลตอบ (RSM) จากแบบจำลองกำลังสองที่ระบุไว้ใน design/03
 *   warpage = 12.40 − 1.35x₁ − 0.85x₂ + 0.62x₁x₂ + 0.95x₁² + 0.55x₂²
 * ค่าที่ต้องตรง: จุดต่ำสุดบน grid 41×41 = 11.8272 ที่ x₁ = 0.550, x₂ = 0.450
 */

export interface Coeffs {
  b0: number;
  x1: number;
  x2: number;
  x1x2: number;
  x1sq: number;
  x2sq: number;
}

export const RSM_MODEL: Coeffs = { b0: 12.4, x1: -1.35, x2: -0.85, x1x2: 0.62, x1sq: 0.95, x2sq: 0.55 };

/**
 * เวลารอบ (วินาที) — เป้าหมายที่สองใน S12
 * อุณหภูมิแม่พิมพ์สูงขึ้น = ต้องรอเย็นนานขึ้น จึงเป็นเวลารอบที่ยาวขึ้น (ขัดกับ warpage)
 */
export function cycleTime(x1: number, x2: number): number {
  return 30 + 3 * x1 + 2 * x2;
}

export const RSM_LIMITS = {
  lsl: 9.8,
  usl: 10.2,
  /** สเปก warpage ที่ต้องผ่านใน capstone (mm) */
  warpageTarget: 12.0,
  /** เพดานเวลารอบ (วินาที) */
  cycleLimit: 33,
} as const;

export function rsmValue(x1: number, x2: number, m: Coeffs = RSM_MODEL): number {
  return (
    m.b0 + m.x1 * x1 + m.x2 * x2 + m.x1x2 * x1 * x2 + m.x1sq * x1 * x1 + m.x2sq * x2 * x2
  );
}

export interface GridPoint {
  x1: number;
  x2: number;
  y: number;
  /** index ใน grid */
  i: number;
  j: number;
}

export interface GridResult {
  size: number;
  cells: GridPoint[][];
  min: GridPoint;
  max: GridPoint;
}

/** grid บน [-1, 1] × [-1, 1] แบบ n×n (ใช้ 41 สำหรับหาค่าต่ำสุด, 21 สำหรับวาด) */
export function rsmGrid(n = 41): GridResult {
  const cells: GridPoint[][] = [];
  let min: GridPoint | null = null;
  let max: GridPoint | null = null;
  for (let i = 0; i < n; i++) {
    const x1 = -1 + (2 * i) / (n - 1);
    const row: GridPoint[] = [];
    for (let j = 0; j < n; j++) {
      const x2 = -1 + (2 * j) / (n - 1);
      const y = rsmValue(x1, x2);
      const point: GridPoint = { x1, x2, y, i, j };
      row.push(point);
      if (!min || y < min.y) min = point;
      if (!max || y > max.y) max = point;
    }
    cells.push(row);
  }
  return { size: n, cells, min: min!, max: max! };
}

/** สีของ heat map: ค่าต่ำ (ดี) = เขียวมรกต, ค่าสูง = แดง */
export function heatColor(value: number, min: number, max: number): string {
  const t = Math.min(1, Math.max(0, (value - min) / (max - min || 1)));
  const hue = 160 - 160 * t; // 160 (เขียว) → 0 (แดง)
  return `hsl(${hue.toFixed(0)} 70% 55%)`;
}

export interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/**
 * เส้นชั้นความสูงแบบง่าย (marching squares ต่อเซลล์)
 * คืนพิกัดในระบบ coded (−1..1) เพื่อให้ SVG แปลงต่อได้
 */
export function contourSegments(grid: GridResult, level: number): Segment[] {
  const out: Segment[] = [];
  const n = grid.size;
  const step = 2 / (n - 1);
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - 1; j++) {
      const p00 = grid.cells[i]![j]!.y;
      const p10 = grid.cells[i + 1]![j]!.y;
      const p11 = grid.cells[i + 1]![j + 1]!.y;
      const p01 = grid.cells[i]![j + 1]!.y;
      const edges: { a: [number, number]; b: [number, number]; va: number; vb: number }[] = [
        { a: [i, j], b: [i + 1, j], va: p00, vb: p10 },
        { a: [i + 1, j], b: [i + 1, j + 1], va: p10, vb: p11 },
        { a: [i + 1, j + 1], b: [i, j + 1], va: p11, vb: p01 },
        { a: [i, j + 1], b: [i, j], va: p01, vb: p00 },
      ];
      const crossings: [number, number][] = [];
      for (const e of edges) {
        if ((e.va < level && e.vb >= level) || (e.va >= level && e.vb < level)) {
          const t = (level - e.va) / (e.vb - e.va || 1);
          const gi = e.a[0] + (e.b[0] - e.a[0]) * t;
          const gj = e.a[1] + (e.b[1] - e.a[1]) * t;
          crossings.push([-1 + gi * step, -1 + gj * step]);
        }
      }
      if (crossings.length === 2) {
        out.push({ x1: crossings[0]![0], y1: crossings[0]![1], x2: crossings[1]![0], y2: crossings[1]![1] });
      }
    }
  }
  return out;
}

export interface Desirability {
  warpage: number;
  cycle: number;
  /** 0..1 — ยิ่งใกล้ 1 ยิ่งดี */
  score: number;
  feasible: boolean;
  predicted: number;
  lower: number;
  upper: number;
}

/**
 * ค่าความพึงพอใจรวม: warpage ยิ่งต่ำยิ่งดี (เป้า ≤ warpageTarget)
 * และ cycleTime ต้องไม่เกิน cycleLimit
 */
/** ค่าแย่ที่สุดในช่วงทดลอง — ใช้เป็นปลายล่างของสเกลคะแนน (ไม่ให้คะแนนอิ่มตัวที่ 1) */
const WARPAGE_WORST = 16.65;
/** ค่าที่ดีที่สุดในช่วงทดลอง (จุดต่ำสุดบน grid) — ปลายบนของสเกลคะแนน */
const WARPAGE_BEST = 11.827;
const CYCLE_WORST = 35;
const CYCLE_BEST = 25;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function desirabilityAt(
  x1: number,
  x2: number,
  weightWarpage = 0.7,
  noiseSd = 0.05,
): Desirability {
  const predicted = rsmValue(x1, x2);
  const cycle = cycleTime(x1, x2);
  const warpageScore = clamp01((WARPAGE_WORST - predicted) / (WARPAGE_WORST - WARPAGE_BEST));
  const cycleScore = clamp01((CYCLE_WORST - cycle) / (CYCLE_WORST - CYCLE_BEST));
  const w = Math.min(1, Math.max(0, weightWarpage));
  return {
    warpage: predicted,
    cycle,
    score: w * warpageScore + (1 - w) * cycleScore,
    feasible: predicted <= RSM_LIMITS.warpageTarget && cycle <= RSM_LIMITS.cycleLimit,
    predicted,
    lower: predicted - 2 * noiseSd,
    upper: predicted + 2 * noiseSd,
  };
}

/** หาจุดที่ดีที่สุดบน grid ภายใต้เงื่อนไข (ใช้ใน S12) */
export function bestFeasiblePoint(
  weightWarpage = 0.7,
): GridPoint & { cycle: number; score: number; feasible: boolean } {
  const grid = rsmGrid(81);
  let best: (GridPoint & { cycle: number; score: number; feasible: boolean }) | null = null;
  for (const row of grid.cells) {
    for (const p of row) {
      const d = desirabilityAt(p.x1, p.x2, weightWarpage);
      // จุดที่ผ่านเป้าทั้งสองข้อมาก่อนเสมอ แล้วจึงเทียบคะแนน
      const better =
        !best ||
        (d.feasible && !best.feasible) ||
        (d.feasible === best.feasible && d.score > best.score);
      if (better) {
        best = { ...p, cycle: d.cycle, score: d.score, feasible: d.feasible };
      }
    }
  }
  return best!;
}

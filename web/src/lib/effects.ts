/**
 * S05 / S06 / S09 — เครื่องมือคำนวณที่ใช้ซ้ำในหลายบท
 *  - mainEffectsOf: effect ของปัจจัยเดี่ยว (เฉลี่ยฝั่ง + ลบ เฉลี่ยฝั่ง −)
 *  - twoWayCells: ค่าเฉลี่ยรายช่องของปัจจัยคู่ (ใช้วาด interaction plot)
 *  - interactionFromCells: ขนาด interaction + ความชันสองเส้น
 * ทั้งหมดคำนวณจากข้อมูล coded จริง ไม่มีค่าคงที่ฝังในโค้ด
 */

export interface CodedRun {
  coded: number[];
  y: number;
}

export interface MainEffect {
  index: number;
  name: string;
  effect: number;
  /** จำนวนรันฝั่ง − และ + (ต้องเท่ากันในดีไซน์ orthogonal) */
  nLow: number;
  nHigh: number;
}

export const FACTOR_NAMES = 'ABCDEFGHIJKLMNOP'.split('');

export function mainEffectsOf(runs: CodedRun[]): MainEffect[] {
  if (runs.length === 0) return [];
  const k = runs[0]!.coded.length;
  const out: MainEffect[] = [];
  for (let i = 0; i < k; i++) {
    const low: number[] = [];
    const high: number[] = [];
    for (const run of runs) {
      (run.coded[i]! > 0 ? high : low).push(run.y);
    }
    const avg = (xs: number[]) => (xs.length ? xs.reduce((s, v) => s + v, 0) / xs.length : Number.NaN);
    out.push({
      index: i,
      name: FACTOR_NAMES[i]!,
      effect: avg(high) - avg(low),
      nLow: low.length,
      nHigh: high.length,
    });
  }
  return out;
}

/** ผลรวม contrast ของปัจจัยหนึ่ง: (ผลรวมฝั่ง +) − (ผลรวมฝั่ง −) */
export function contrastSum(runs: CodedRun[], index: number): number {
  let sum = 0;
  for (const run of runs) sum += (run.coded[index]! > 0 ? 1 : -1) * run.y;
  return sum;
}

/** effect = contrast / (ครึ่งหนึ่งของจำนวนรัน) — เท่ากับ 2× สัมประสิทธิ์ */
export function effectFromContrast(runs: CodedRun[], index: number): number {
  if (runs.length === 0) throw new RangeError('effectFromContrast: ไม่มีข้อมูล');
  return contrastSum(runs, index) / (runs.length / 2);
}

export interface TwoWayCells {
  /** [ระดับ i ต่ำ/สูง][ระดับ j ต่ำ/สูง] */
  cell: [[number, number], [number, number]];
  /** ค่าเฉลี่ยรวมของแต่ละระดับ (main effect) */
  meanI: [number, number];
  meanJ: [number, number];
  /** ขนาด interaction = (++ + −−)/2 − (+− + −+)/2 */
  interaction: number;
}

/** ค่าเฉลี่ยรายช่องของปัจจัย i กับ j (ปัจจัยอื่นถูกยุบรวม) */
export function twoWayCells(runs: CodedRun[], i: number, j: number): TwoWayCells {
  const sums = [
    [0, 0],
    [0, 0],
  ];
  const counts = [
    [0, 0],
    [0, 0],
  ];
  for (const run of runs) {
    const ri = run.coded[i]! > 0 ? 1 : 0;
    const rj = run.coded[j]! > 0 ? 1 : 0;
    sums[ri]![rj]! += run.y;
    counts[ri]![rj]! += 1;
  }
  const cell: [[number, number], [number, number]] = [
    [sums[0]![0]! / (counts[0]![0] || 1), sums[0]![1]! / (counts[0]![1] || 1)],
    [sums[1]![0]! / (counts[1]![0] || 1), sums[1]![1]! / (counts[1]![1] || 1)],
  ];
  return {
    cell,
    meanI: [(cell[0][0] + cell[0][1]) / 2, (cell[1][0] + cell[1][1]) / 2],
    meanJ: [(cell[0][0] + cell[1][0]) / 2, (cell[0][1] + cell[1][1]) / 2],
    interaction: (cell[1][1] + cell[0][0]) / 2 - (cell[0][1] + cell[1][0]) / 2,
  };
}

/** ความชันของเส้นแต่ละเส้นใน interaction plot (แกน x = ปัจจัย j) */
export function slopesFromCells(cells: TwoWayCells): { atLowI: number; atHighI: number; gap: number } {
  const atLowI = cells.cell[0][1] - cells.cell[0][0];
  const atHighI = cells.cell[1][1] - cells.cell[1][0];
  return { atLowI, atHighI, gap: Math.abs(atHighI - atLowI) };
}

/**
 * ตัดสินว่ามี interaction จริงไหมจากขนาดที่วัดได้ เทียบกับสัญญาณรบกวน
 * ใช้กฎง่าย ๆ ที่สอนในบท: |interaction| > 2 × noise SD ถือว่ามี
 */
export function interactionVerdict(gap: number, noiseSd: number): 'none' | 'weak' | 'strong' {
  const ratio = gap / (noiseSd || 1);
  if (ratio < 1) return 'none';
  if (ratio < 2) return 'weak';
  return 'strong';
}

/** แบบจำลอง 2 ปัจจัยสำหรับ preset "Baking" ใน S06 */
export function twoFactorModel(
  a: number,
  b: number,
  params: { base: number; mainA: number; mainB: number; ab: number },
): number {
  return params.base + params.mainA * a + params.mainB * b + params.ab * a * b;
}

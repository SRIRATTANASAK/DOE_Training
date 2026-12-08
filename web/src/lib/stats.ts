/**
 * แกนกลางสูตร DOE (pure functions, ไม่มี dependency)
 * ทุกฟังก์ชันในไฟล์นี้ต้องให้ผลตรงกับ design/06_verification_targets.md
 * ซึ่งคำนวณด้วย SciPy — ถ้าไม่ตรงให้แก้โค้ด ไม่ใช่แก้ตารางอ้างอิง
 */

/* ------------------------------------------------------------------ */
/* ชนิดข้อมูลพื้นฐาน                                                   */
/* ------------------------------------------------------------------ */

/** รันหนึ่งแถว: ค่า coded ของแต่ละปัจจัย (-1 = low, +1 = high) */
export type CodedRun = number[];

/** พจน์ในโมเดล: ชื่อ + ลำดับปัจจัย (0-based) ที่คูณกัน */
export interface Term {
  name: string;
  factors: number[];
}

/**
 * จำนวนปัจจัยสูงสุดที่รองรับด้วย bitmask 32 บิต
 * (7–10 ปัจจัยคือช่วงที่หลักสูตรใช้จริง)
 */
export const MAX_FACTORS = 12;

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function factorName(index: number): string {
  if (index < 0 || index >= LETTERS.length) {
    throw new RangeError(`factor index out of range: ${index}`);
  }
  return LETTERS[index] as string;
}

/** ชื่อพจน์จากชุดปัจจัย เช่น [0,1] -> "AB" */
export function termName(factors: number[]): string {
  if (factors.length === 0) return 'Mean';
  return [...factors].sort((a, b) => a - b).map(factorName).join('');
}

/* ------------------------------------------------------------------ */
/* ดีไซน์ 2 ระดับ (full factorial)                                     */
/* ------------------------------------------------------------------ */

/**
 * สร้าง full factorial 2^k แบบ coded
 * ลำดับแถวเหมือนตำรา: แถวแรกทุกปัจจัย -1 แล้วไล่ขึ้นทีละปัจจัยสุดท้าย
 */
export function fullFactorial(k: number): CodedRun[] {
  if (!Number.isInteger(k) || k < 1 || k > MAX_FACTORS) {
    throw new RangeError(`fullFactorial: k must be 1..${MAX_FACTORS}, got ${k}`);
  }
  const rows: CodedRun[] = [];
  const total = 2 ** k;
  for (let row = 0; row < total; row++) {
    const run: number[] = [];
    for (let f = 0; f < k; f++) {
      // bit f: 0 -> -1, 1 -> +1
      run.push((row >> f) & 1 ? 1 : -1);
    }
    rows.push(run);
  }
  return rows;
}

/** พจน์ทั้งหมดของโมเดล 2 ระดับ เรียงตามดีกรีแล้วตามตัวอักษร (Mean ไม่นับ) */
export function factorialTerms(k: number): Term[] {
  const terms: Term[] = [];
  const combos: number[][] = [];
  for (let mask = 1; mask < 2 ** k; mask++) {
    const factors: number[] = [];
    for (let f = 0; f < k; f++) if ((mask >> f) & 1) factors.push(f);
    combos.push(factors);
  }
  combos.sort((a, b) => a.length - b.length || cmpFactors(a, b));
  for (const factors of combos) terms.push({ name: termName(factors), factors });
  return terms;
}

function cmpFactors(a: number[], b: number[]): number {
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] !== b[i]) return (a[i] as number) - (b[i] as number);
  }
  return a.length - b.length;
}

/** ตัวคูณของพจน์ในแถวหนึ่ง: ผลคูณค่า coded ของปัจจัยในพจน์ */
export function termValue(run: CodedRun, factors: number[]): number {
  let v = 1;
  for (const f of factors) v *= run[f] as number;
  return v;
}

/** เมทริกซ์ออกแบบ X: คอลัมน์แรก = intercept (1) ตามด้วยพจน์ทั้งหมด */
export function designMatrix(runs: CodedRun[], k: number): number[][] {
  const terms = factorialTerms(k);
  return runs.map((run) => [1, ...terms.map((t) => termValue(run, t.factors))]);
}

/* ------------------------------------------------------------------ */
/* ตัวแก้สมการ least squares (normal equations + Gaussian elimination)  */
/* ------------------------------------------------------------------ */

/**
 * แก้ระบบ X b = y แบบ least squares ด้วย normal equations
 * ใช้ได้กับเมทริกซ์เล็ก (≤ 4096 พจน์) ซึ่งเป็นขนาดของดีไซน์ 2 ระดับในหลักสูตร
 */
export function solveLeastSquares(X: number[][], y: number[]): number[] {
  const n = X.length;
  if (n === 0) throw new Error('solveLeastSquares: empty design');
  const p = X[0]?.length ?? 0;
  if (y.length !== n) throw new Error('solveLeastSquares: X and y length mismatch');

  // A = XᵀX, b = Xᵀy
  const A: number[][] = Array.from({ length: p }, () => new Array<number>(p).fill(0));
  const b = new Array<number>(p).fill(0);
  for (let i = 0; i < n; i++) {
    const row = X[i] as number[];
    for (let j = 0; j < p; j++) {
      b[j] += (row[j] as number) * (y[i] as number);
      for (let l = 0; l < p; l++) {
        (A[j] as number[])[l] += (row[j] as number) * (row[l] as number);
      }
    }
  }

  // Gauss-Jordan พร้อม partial pivoting
  const M: number[][] = A.map((row, j) => [...row, b[j] as number]);
  for (let col = 0; col < p; col++) {
    let pivot = col;
    for (let r = col + 1; r < p; r++) {
      if (Math.abs((M[r] as number[])[col] as number) > Math.abs((M[pivot] as number[])[col] as number)) {
        pivot = r;
      }
    }
    const pivotRow = M[pivot] as number[];
    if (Math.abs(pivotRow[col] as number) < 1e-12) {
      throw new Error(`solveLeastSquares: singular design at column ${col}`);
    }
    if (pivot !== col) [M[pivot], M[col]] = [M[col] as number[], M[pivot] as number[]];
    const current = M[col] as number[];
    const scale = current[col] as number;
    for (let c = col; c <= p; c++) current[c] = (current[c] as number) / scale;
    for (let r = 0; r < p; r++) {
      if (r === col) continue;
      const target = M[r] as number[];
      const factor = target[col] as number;
      if (factor === 0) continue;
      for (let c = col; c <= p; c++) {
        target[c] = (target[c] as number) - factor * (current[c] as number);
      }
    }
  }
  return M.map((row) => row[p] as number);
}

/* ------------------------------------------------------------------ */
/* S05 — effects ของ 2^k full factorial                                */
/* ------------------------------------------------------------------ */

export interface TermEffect {
  name: string;
  /** effect = 2 × สัมประสิทธิ์ (หน่วยเดียวกับ y) */
  effect: number;
}

export interface FactorialEffects {
  mean: number;
  terms: TermEffect[];
  coefficients: number[];
}

/**
 * คำนวณ effect ทุกพจน์ของดีไซน์ 2 ระดับ
 * effect ของพจน์ = ผลต่างค่าเฉลี่ย y ที่ระดับ +1 กับ -1 ของพจน์นั้น
 */
export function factorialEffects(runs: CodedRun[], y: number[]): FactorialEffects {
  const k = runs[0]?.length ?? 0;
  if (runs.some((run) => run.length !== k)) {
    throw new Error('factorialEffects: every run must have the same number of factors');
  }
  const terms = factorialTerms(k);
  const X = designMatrix(runs, k);
  const coefficients = solveLeastSquares(X, y);
  const mean = coefficients[0] as number;
  const termEffects = terms.map((t, i) => ({
    name: t.name,
    effect: 2 * (coefficients[i + 1] as number),
  }));
  return { mean, terms: termEffects, coefficients };
}

/**
 * effects ของดีไซน์ null (ค่ากลางของแต่ละพจน์) — ใช้เทียบกับยอดรวม
 * yHat = mean + Σ (effect/2) × term
 */
export function termContribution(effect: number, termValueInRun: number): number {
  return (effect / 2) * termValueInRun;
}

/* ------------------------------------------------------------------ */
/* S01/S03 — จำนวนรันและต้นทุน                                          */
/* ------------------------------------------------------------------ */

/** จำนวนรันของ full factorial: levels^k × replicates + center points */
export function runCount(levels: number, factors: number, replicates = 1, centerPoints = 0): number {
  if (levels < 2 || factors < 1) throw new RangeError('runCount: levels ≥ 2 and factors ≥ 1');
  return levels ** factors * replicates + centerPoints;
}

/** จำนวนรันของ OFAT (one-factor-at-a-time) แบบ baseline + steps */
export function ofatRuns(factors: number, levelsPerFactor: number): number {
  return 1 + factors * (levelsPerFactor - 1);
}

/* ------------------------------------------------------------------ */
/* S07 — ขนาดดีไซน์มาตรฐานขั้นต่ำ                                       */
/* ------------------------------------------------------------------ */

export interface MinimalDesign {
  k: number;
  /** full factorial 2^k */
  full: number;
  /** screening ที่เป็น resolution III */
  screening: number;
  /** resolution IV */
  resIV: number;
  /** resolution V */
  resV: number;
}

/**
 * จำนวนรันขั้นต่ำของ "ดีไซน์มาตรฐาน" 2 ระดับ (Montgomery, Design and Analysis
 * of Experiments — ตาราง standard 2-level fractional designs)
 * k < 5 ให้ใช้ full factorial ตามคำแนะนำในบทเรียน
 * ค่าตารางนี้ถูก assert ใน tests/stats.test.ts กับ design/06_verification_targets.md
 */
const STANDARD_MINIMAL: Record<number, Omit<MinimalDesign, 'k' | 'full'>> = {
  5: { screening: 8, resIV: 16, resV: 16 },
  6: { screening: 8, resIV: 16, resV: 32 },
  7: { screening: 8, resIV: 16, resV: 32 },
  8: { screening: 16, resIV: 16, resV: 32 },
  9: { screening: 16, resIV: 32, resV: 32 },
  10: { screening: 16, resIV: 32, resV: 32 },
};

export function minimalStandardDesign(k: number): MinimalDesign {
  const row = STANDARD_MINIMAL[k];
  if (!row) {
    throw new RangeError(
      `minimalStandardDesign: k must be 5..10 (หลักสูตรนี้), got ${k} — k<5 ใช้ full factorial`,
    );
  }
  return { k, full: 2 ** k, ...row };
}

export function minimalStandardDesigns(from = 5, to = 10): MinimalDesign[] {
  const out: MinimalDesign[] = [];
  for (let k = from; k <= to; k++) out.push(minimalStandardDesign(k));
  return out;
}

/* ------------------------------------------------------------------ */
/* S08 — fractional factorial จาก generator จริง                        */
/* ------------------------------------------------------------------ */

/** ปัจจัยใหม่ = ผลคูณของปัจจัยฐาน (index 0-based) */
export interface Generator {
  factor: number;
  from: number[];
}

/** คูณสองชุดปัจจัยแบบ XOR (AB × BC = AC) */
export function multiplySets(a: number[], b: number[]): number[] {
  const set = new Set(a);
  for (const f of b) {
    if (set.has(f)) set.delete(f);
    else set.add(f);
  }
  return [...set].sort((x, y) => x - y);
}

/**
 * defining relation ของดีไซน์ fraction: ทุกคำ I = word
 * (ผลคูณของ generator ทุกชุดรวมกัน) — ชุดว่าง [] คือ identity
 */
export function definingRelation(generators: Generator[]): number[][] {
  // I เริ่มด้วยตัวมันเอง แล้วคูณด้วย generator ทีละตัว
  // คำใหม่ = generator เอง + ผลคูณของ generator กับคำทุกคำที่มีอยู่ก่อน
  // (ต้องครบทั้ง 2^p - 1 คำ ไม่ใช่แค่ผลคูณทีละคู่)
  let words: number[][] = [[]];
  for (const gen of generators) {
    const word = multiplySets([gen.factor], gen.from);
    const candidates = [word, ...words.map((existing) => multiplySets(existing, word))];
    const merged = [...words];
    for (const candidate of candidates) {
      if (!merged.some((existing) => sameSet(existing, candidate))) merged.push(candidate);
    }
    words = merged;
  }
  return words;
}

function sameSet(a: number[], b: number[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

/** resolution ของดีไซน์ = ความยาวคำที่สั้นที่สุดใน defining relation (ไม่นับ I) */
export function resolution(generators: Generator[]): number {
  const words = definingRelation(generators).filter((w) => w.length > 0);
  if (words.length === 0) return Infinity; // full factorial
  return Math.min(...words.map((w) => w.length));
}

/** คำทั้งหมดที่พจน์หนึ่งสมมูลด้วย (ไม่รวมตัวมันเอง) */
export function aliasesOf(word: number[], relation: number[][]): number[][] {
  const out: number[][] = [];
  for (const w of relation) {
    const alias = multiplySets(word, w);
    if (alias.length === 0) continue;
    if (!out.some((existing) => sameSet(existing, alias))) out.push(alias);
  }
  return out.sort((a, b) => a.length - b.length || cmpFactors(a, b));
}

export interface MainEffectAlias {
  factor: string;
  aliases: string[];
  /** true เมื่อไม่มี 2-factor interaction มาปนกับ main effect */
  clearOfTwoFactor: boolean;
}

/** alias ของ main effect ทุกตัว พร้อมธงว่า "clear of 2fi" หรือไม่ */
export function mainEffectAliases(k: number, generators: Generator[]): MainEffectAlias[] {
  const relation = definingRelation(generators);
  const out: MainEffectAlias[] = [];
  for (let f = 0; f < k; f++) {
    const aliases = aliasesOf([f], relation);
    out.push({
      factor: factorName(f),
      aliases: aliases.map(termName),
      clearOfTwoFactor: aliases.every((a) => a.length !== 2),
    });
  }
  return out;
}

/** จำนวนรันของดีไซน์ fraction: 2^(k-p) */
export function fractionalRuns(k: number, p: number): number {
  if (p < 0 || p >= k) throw new RangeError(`fractionalRuns: need 0 ≤ p < k, got k=${k} p=${p}`);
  return 2 ** (k - p);
}

/**
 * generator มาตรฐานของ 2^(7-3) resolution IV: E=ABC, F=BCD, G=ACD
 * (คำที่สั้นที่สุดใน defining relation ยาว 4 ⇒ main effect ไม่ปนกับ 2fi)
 */
export const DESIGN_2_7_3_GENERATORS: Generator[] = [
  { factor: 4, from: [0, 1, 2] },
  { factor: 5, from: [1, 2, 3] },
  { factor: 6, from: [0, 2, 3] },
];

/* ------------------------------------------------------------------ */
/* S11 — quadratic RSM + grid search                                   */
/* ------------------------------------------------------------------ */

export interface QuadraticRSM {
  b0: number;
  b1: number;
  b2: number;
  b12: number;
  b11: number;
  b22: number;
}

/** ประเมินโมเดล quadratic 2 ปัจจัยที่ค่า coded (x1, x2) */
export function quadraticValue(m: QuadraticRSM, x1: number, x2: number): number {
  return (
    m.b0 +
    m.b1 * x1 +
    m.b2 * x2 +
    m.b12 * x1 * x2 +
    m.b11 * x1 * x1 +
    m.b22 * x2 * x2
  );
}

export interface RsmGridResult {
  /** ค่าต่ำสุดบน grid */
  min: { y: number; x1: number; x2: number };
  /** ค่าสูงสุดบน grid */
  max: { y: number; x1: number; x2: number };
  gridSize: number;
}

/**
 * หา optimum แบบกริด (ไม่ใช่ analytic) — หน้าเว็บต้องบอกผู้เรียนว่าใช้ grid search
 * grid: linspace(-1, 1, gridSize) ทั้งสองแกน
 */
export function rsmGridSearch(m: QuadraticRSM, gridSize = 41): RsmGridResult {
  if (!Number.isInteger(gridSize) || gridSize < 3) {
    throw new RangeError('rsmGridSearch: gridSize must be an integer ≥ 3');
  }
  const axis: number[] = [];
  for (let i = 0; i < gridSize; i++) axis.push(-1 + (2 * i) / (gridSize - 1));

  let min = { y: Infinity, x1: 0, x2: 0 };
  let max = { y: -Infinity, x1: 0, x2: 0 };
  for (const x1 of axis) {
    for (const x2 of axis) {
      const y = quadraticValue(m, x1, x2);
      if (y < min.y) min = { y, x1, x2 };
      if (y > max.y) max = { y, x1, x2 };
    }
  }
  return { min, max, gridSize };
}

/* ------------------------------------------------------------------ */
/* S13 — Ppk และสัดส่วนของเสีย                                          */
/* ------------------------------------------------------------------ */

export function mean(values: number[]): number {
  if (values.length === 0) throw new Error('mean: empty sample');
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

/** ส่วนเบี่ยงเบนมาตรฐานตัวอย่าง (n-1) — ตัวเดียวกับที่ใช้คิด Ppk */
export function sampleSd(values: number[]): number {
  if (values.length < 2) throw new Error('sampleSd: need at least 2 values');
  const m = mean(values);
  const ss = values.reduce((sum, v) => sum + (v - m) ** 2, 0);
  return Math.sqrt(ss / (values.length - 1));
}

/** Ppk = min(USL − mean, mean − LSL) / (3 × SD ตัวอย่าง) */
export function ppk(values: number[], lsl: number, usl: number): number {
  const m = mean(values);
  const sd = sampleSd(values);
  return Math.min(usl - m, m - lsl) / (3 * sd);
}

/** erf แบบ Abramowitz–Stegun 7.1.26 (คลาดเคลื่อน < 1.5e−7) */
export function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const poly =
    t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  return sign * (1 - poly * Math.exp(-ax * ax));
}

/** ฟังก์ชันแจกแจงสะสมแบบปกติมาตรฐาน */
export function normalCdf(z: number): number {
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

/**
 * สัดส่วนของเสียที่คาดจาก Ppk (ไม่ใช่การนับในตัวอย่าง)
 * = P(y < LSL) + P(y > USL) เมื่อ y ~ Normal(mean, sd)
 */
export function expectedOutOfSpecFraction(values: number[], lsl: number, usl: number): number {
  const m = mean(values);
  const sd = sampleSd(values);
  if (sd === 0) return m < lsl || m > usl ? 1 : 0;
  return normalCdf((lsl - m) / sd) + (1 - normalCdf((usl - m) / sd));
}

/** นับของเสียจริงในตัวอย่าง (ไว้สอนว่า "ตัวอย่างไม่เจอ" ไม่เท่ากับ "ไม่มีของเสีย") */
export function observedOutOfSpecFraction(values: number[], lsl: number, usl: number): number {
  const bad = values.filter((v) => v < lsl || v > usl).length;
  return bad / values.length;
}

/* ------------------------------------------------------------------ */
/* ตัวช่วยทั่วไป                                                       */
/* ------------------------------------------------------------------ */

/** ปัดเศษให้แสดงผล (ไม่ใช้ตัดสินผ่าน/ไม่ผ่าน) */
export function round(value: number, digits = 3): number {
  const f = 10 ** digits;
  return Math.round(value * f) / f;
}

/**
 * เกณฑ์ Ppk ของหลักสูตร (ตรงกับหลักสูตร SPC เดิม — ห้ามแก้ให้ขัดกัน)
 * ที่มา: "เกณฑ์โรงงาน" (AIAG/JEDEC guideline) ไม่ใช่ค่าจากตำราเล่มเดียว
 */
export const PPK_TARGET = {
  AIAG: 1.67,
  JEDEC: 1.5,
} as const;

/**
 * เทียบ Ppk กับเกณฑ์แบบปัดทศนิยม 2 ตำแหน่งก่อน (กติกาหลักสูตร)
 * เช่นค่าดิบ 1.6686 → 1.67 ⇒ ผ่านเกณฑ์ AIAG
 */
export function meetsPpkTarget(value: number, target: number): boolean {
  return round(value, 2) >= target;
}

/**
 * ทดสอบแกนกลางสูตร DOE เทียบกับค่าอ้างอิง SciPy
 * แหล่งอ้างอิง: design/06_verification_targets.md + design/tools/doe_reference_values.py
 * ห้ามแก้ตัวเลขในไฟล์นี้ให้ตรงกับโค้ด — ถ้าไม่ตรงให้แก้โค้ด
 */
import { describe, expect, it } from 'vitest';
import {
  PPK_TARGET,
  aliasesOf,
  definingRelation,
  designMatrix,
  erf,
  expectedOutOfSpecFraction,
  factorialEffects,
  factorialTerms,
  fractionalRuns,
  fullFactorial,
  minimalStandardDesign,
  minimalStandardDesigns,
  normalCdf,
  observedOutOfSpecFraction,
  ofatRuns,
  ppk,
  quadraticValue,
  resolution,
  round,
  rsmGridSearch,
  runCount,
  sampleSd,
  solveLeastSquares,
  DESIGN_2_7_3_GENERATORS,
  mainEffectAliases,
  multiplySets,
} from '../src/lib/stats';
import { GAP_AFTER, GAP_BEFORE, GAP_LIMITS, PULL_STRENGTH, RSM_QUADRATIC } from '../src/lib/reference';

const close = (actual: number, expected: number, tolerance = 1e-3) =>
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tolerance);

describe('S05 — 2³ full factorial effects (doe_pull_strength.csv)', () => {
  const result = factorialEffects(PULL_STRENGTH.runs, PULL_STRENGTH.y);

  it('mean = +48.737', () => {
    close(result.mean, 48.737);
  });

  it('effects ตรงตารางอ้างอิงทุกพจน์ (±0.0005)', () => {
    const expected: Record<string, number> = {
      A: 10.625,
      B: 5.725,
      C: -0.525,
      AB: 2.475,
      AC: -0.075,
      BC: 0.125,
      ABC: -0.025,
    };
    expect(result.terms.map((t) => t.name)).toEqual(['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC']);
    for (const term of result.terms) {
      close(term.effect, expected[term.name] as number, 5e-4);
    }
  });

  it('effect = 2 × สัมประสิทธิ์ และผลรวมพอดีกับ y แต่ละแถว', () => {
    const design = designMatrix(PULL_STRENGTH.runs, 3);
    PULL_STRENGTH.runs.forEach((run, i) => {
      const yHat =
        result.mean +
        result.terms.reduce(
          (sum, term, j) => sum + (term.effect / 2) * (design[i]?.[j + 1] as number),
          0,
        );
      close(yHat, PULL_STRENGTH.y[i] as number, 1e-6);
      expect(run.length).toBe(3);
    });
  });

  it('design matrix มี intercept + 7 พจน์', () => {
    const design = designMatrix(fullFactorial(3), 3);
    expect(design).toHaveLength(8);
    expect(design[0]).toHaveLength(8);
    expect(design[0]?.[0]).toBe(1);
  });
});

describe('S07 — minimal standard designs', () => {
  it('ตาราง k=5..10 ตรงกับเอกสารอ้างอิง', () => {
    const expected = [
      { k: 5, full: 32, screening: 8, resIV: 16, resV: 16 },
      { k: 6, full: 64, screening: 8, resIV: 16, resV: 32 },
      { k: 7, full: 128, screening: 8, resIV: 16, resV: 32 },
      { k: 8, full: 256, screening: 16, resIV: 16, resV: 32 },
      { k: 9, full: 512, screening: 16, resIV: 32, resV: 32 },
      { k: 10, full: 1024, screening: 16, resIV: 32, resV: 32 },
    ];
    expect(minimalStandardDesigns(5, 10)).toEqual(expected);
    expect(() => minimalStandardDesign(4)).toThrow();
  });

  it('เคสสอนหลัก: k=7 → full 128 vs res IV 16 (ประหยัด 8 เท่า)', () => {
    const d = minimalStandardDesign(7);
    expect(d.full / d.resIV).toBe(8);
  });
});

describe('S03 — จำนวนรันและต้นทุน', () => {
  it('levels^factors × replicates + center points', () => {
    expect(runCount(2, 3, 1, 3)).toBe(11);
    expect(runCount(2, 4, 2, 4)).toBe(36);
    expect(runCount(2, 7, 1, 0)).toBe(128);
  });

  it('2^(7-3) res IV = 16 รัน', () => {
    expect(fractionalRuns(7, 3)).toBe(16);
  });

  it('OFAT 3 ปัจจัย 3 ระดับ = 7 รัน (แต่ไม่เห็น interaction)', () => {
    expect(ofatRuns(3, 3)).toBe(7);
    expect(runCount(2, 3, 1, 0)).toBe(8);
    expect(runCount(3, 3, 1, 0)).toBe(27);
  });
});

describe('S08 — alias จาก generator จริง (2^(7-3))', () => {
  it('resolution = IV และมี 16 รัน', () => {
    expect(resolution(DESIGN_2_7_3_GENERATORS)).toBe(4);
    expect(fractionalRuns(7, 3)).toBe(16);
  });

  it('main effect ไม่ปนกับ 2-factor interaction (clear of 2fi)', () => {
    const aliases = mainEffectAliases(7, DESIGN_2_7_3_GENERATORS);
    expect(aliases).toHaveLength(7);
    for (const a of aliases) {
      expect(a.clearOfTwoFactor).toBe(true);
      expect(a.aliases.length).toBeGreaterThan(0);
    }
    // A = BCE = CDG ตาม defining relation I = ABCE = BCDF = ACDG
    expect(aliases[0]?.factor).toBe('A');
    expect(aliases[0]?.aliases).toContain('BCE');
  });

  it('defining relation มี I และคำยาว 4 ทุกคำ', () => {
    const words = definingRelation(DESIGN_2_7_3_GENERATORS);
    expect(words[0]).toEqual([]);
    const nonIdentity = words.filter((w) => w.length > 0);
    expect(nonIdentity.length).toBe(7); // 2^3 − 1
    for (const w of nonIdentity) expect(w.length).toBe(4);
  });

  it('alias ทุกตัวคูณกับพจน์หลักแล้วต้องเป็นคำใน defining relation', () => {
    const relation = definingRelation(DESIGN_2_7_3_GENERATORS);
    const aliases = aliasesOf([0], relation); // A
    expect(aliases.length).toBeGreaterThan(0);
    for (const alias of aliases) {
      const product = multiplySets([0], alias);
      const inRelation = relation.some(
        (w) => w.length === product.length && w.every((f, i) => f === product[i]),
      );
      expect(inRelation).toBe(true);
    }
  });
});

describe('S11 — quadratic RSM grid search', () => {
  it('ค่าที่ (0.55, 0.45) = 11.8272 ตามตาราง', () => {
    close(quadraticValue(RSM_QUADRATIC, 0.55, 0.45), 11.8272, 5e-5);
  });

  it('grid 41×41 ได้ค่าต่ำสุด 11.8272 ที่ x1=0.550, x2=0.450', () => {
    const grid = rsmGridSearch(RSM_QUADRATIC, 41);
    close(grid.min.y, 11.8272, 5e-5);
    close(grid.min.x1, 0.55, 1e-9);
    close(grid.min.x2, 0.45, 1e-9);
    expect(grid.gridSize).toBe(41);
  });

  it('grid 21×21 (จอเล็ก) ยังอยู่ใกล้ค่าเดียวกัน (±0.02)', () => {
    const grid = rsmGridSearch(RSM_QUADRATIC, 21);
    close(grid.min.y, 11.8272, 0.02);
  });
});

describe('S13 — capstone Ppk', () => {
  it('ก่อนปรับ mean 10.1000 sd 0.0389 Ppk 0.857', () => {
    const meanBefore = GAP_BEFORE.reduce((s, v) => s + v, 0) / GAP_BEFORE.length;
    close(meanBefore, 10.1, 5e-4);
    close(sampleSd(GAP_BEFORE), 0.0389, 5e-5);
    close(ppk(GAP_BEFORE, GAP_LIMITS.lsl, GAP_LIMITS.usl), 0.857, 5e-4);
  });

  it('หลังปรับ mean 10.0000 sd 0.0400 Ppk 1.669', () => {
    const meanAfter = GAP_AFTER.reduce((s, v) => s + v, 0) / GAP_AFTER.length;
    close(meanAfter, 10.0, 5e-4);
    close(sampleSd(GAP_AFTER), 0.04, 5e-5);
    close(ppk(GAP_AFTER, GAP_LIMITS.lsl, GAP_LIMITS.usl), 1.669, 5e-4);
  });

  it('ตัวอย่าง 20 ชิ้นไม่เจอของเสีย แต่ Ppk 0.857 คาดของเสีย ≈1%', () => {
    expect(observedOutOfSpecFraction(GAP_BEFORE, GAP_LIMITS.lsl, GAP_LIMITS.usl)).toBe(0);
    // Ppk 0.857 คือฝั่ง USL อยู่ห่าง 3×0.857 SD ⇒ ของเสีย ≈ 0.5% (ฝั่ง LSL ไกลมากจนไม่มีผล)
    const expected = expectedOutOfSpecFraction(GAP_BEFORE, GAP_LIMITS.lsl, GAP_LIMITS.usl);
    expect(expected).toBeGreaterThan(0.004);
    expect(expected).toBeLessThan(0.007);
  });

  it('หลังปรับผ่านเกณฑ์ AIAG 1.67 (ปัดทศนิยม 2 ตำแหน่งก่อนเทียบ)', () => {
    // ค่าดิบ 1.6686 → ปัดเป็น 1.67 ⇒ ผ่าน · กติกาการเทียบตรงกับหลักสูตร SPC
    expect(round(ppk(GAP_AFTER, GAP_LIMITS.lsl, GAP_LIMITS.usl), 2)).toBeGreaterThanOrEqual(
      PPK_TARGET.AIAG,
    );
    expect(round(ppk(GAP_BEFORE, GAP_LIMITS.lsl, GAP_LIMITS.usl), 2)).toBeLessThan(PPK_TARGET.JEDEC);
  });
});

describe('เครื่องมือคณิตศาสตร์พื้นฐาน', () => {
  it('normalCdf ตรงค่ามาตรฐาน', () => {
    close(normalCdf(0), 0.5, 1e-9);
    close(normalCdf(1.96), 0.975, 1e-4);
    close(normalCdf(-1.96), 0.025, 1e-4);
    close(erf(0), 0, 1e-8);
  });

  it('solveLeastSquares คืนค่าเดิมเมื่อแทนกลับ', () => {
    const X = [
      [1, 1, 0],
      [1, 0, 1],
      [1, 2, 1],
      [1, 1, 2],
    ];
    const y = [2, 3, 5, 6];
    const b = solveLeastSquares(X, y);
    for (let i = 0; i < X.length; i++) {
      const yHat = X[i]!.reduce((s, v, j) => s + v * b[j]!, 0);
      close(yHat, y[i]!, 1e-9);
    }
  });

  it('factorialTerms เรียงตามดีกรีเหมือนตำรา', () => {
    expect(factorialTerms(3).map((t) => t.name)).toEqual(['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC']);
  });
});

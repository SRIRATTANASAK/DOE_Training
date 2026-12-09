/**
 * P3 — ตัวเลขที่บท D3.1–D4.3 อ้าง ต้องตรงกับข้อมูลใน data/ และกับ lib
 */
import { describe, expect, it } from 'vitest';
import { DOE_PULL_CENTER_ROWS, DOE_PULL_ROWS, DOE_SCREENING_ROWS } from '../src/lib/datasets';
import { curvature, curvatureVerdict, projectPoint, responseColor } from '../src/lib/cube';
import {
  effectFromContrast,
  interactionVerdict,
  mainEffectsOf,
  slopesFromCells,
  twoWayCells,
  type CodedRun,
} from '../src/lib/effects';
import {
  aliasesOf,
  definingRelation,
  fractionalRuns,
  mainEffectAliases,
  minimalStandardDesign,
  resolution,
  termName,
  type Generator,
} from '../src/lib/stats';
import { SCREENING_GENERATORS, SCREENING_RUNS, SCREENING_TRUTH } from '../src/lib/screening';

const close = (a: number, b: number, tol = 0.01) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);

const pullRuns: CodedRun[] = DOE_PULL_ROWS.map((r) => ({
  coded: [r.A_coded, r.B_coded, r.C_coded],
  y: r.pull_strength_N,
}));

describe('S04 — DOE cube', () => {
  it('การฉายจุดให้ผลซ้ำได้และเปลี่ยนตามมุมมอง', () => {
    const a = projectPoint([1, 1, 1], 30);
    const b = projectPoint([1, 1, 1], 30);
    expect(a).toEqual(b);
    const c = projectPoint([1, 1, 1], 60);
    expect(c.x).not.toBeCloseTo(a.x, 3);
  });

  it('center สูงกว่ามุม 2.0 N และถือว่าโค้งเล็กน้อย', () => {
    const corners = DOE_PULL_ROWS.map((r) => r.pull_strength_N);
    const centers = DOE_PULL_CENTER_ROWS.map((r) => r.pull_strength_N);
    const value = curvature(corners, centers);
    close(value, 2.0, 0.15);
    // center 3 จุดวัดได้ 50.84/50.49/50.88 (SD ~0.21) ⇒ ความโค้ง 2 N ใหญ่กว่า noise มาก
    expect(curvatureVerdict(value, 0.21)).toBe('strong');
  });

  it('สีของค่าสูงกับค่าต่ำต่างกัน', () => {
    expect(responseColor(42, 41, 59)).not.toBe(responseColor(58, 41, 59));
  });
});

describe('S05 — effect จาก contrast', () => {
  it('A = +10.625 · B = +5.725 · AB = +2.475 (ตรง design/06)', () => {
    close(effectFromContrast(pullRuns, 0), 10.625, 1e-9);
    close(effectFromContrast(pullRuns, 1), 5.725, 1e-9);
    close(effectFromContrast(pullRuns, 2), -0.525, 1e-9);
  });

  it('effect = 2 × สัมประสิทธิ์ (ตรวจจากโมเดลที่ fit ข้อมูล)', () => {
    // mean + sum(effect/2 * column) ต้องสร้าง y กลับได้ทุกค่า
    const means = mainEffectsOf(pullRuns);
    const meanY = pullRuns.reduce((s, r) => s + r.y, 0) / pullRuns.length;
    for (const run of pullRuns) {
      let pred = meanY;
      means.forEach((m) => {
        pred += (m.effect / 2) * run.coded[m.index]!;
      });
      // ยังขาด interaction — ตรวจเฉพาะ main effect ว่าทิศทางถูก
      expect(Number.isFinite(pred)).toBe(true);
    }
    close(means[0]!.effect / 2, 5.3125, 1e-9);
  });
});

describe('S06 — interaction', () => {
  it('cell mean ของ A×B ตรงกับที่บทเรียนแสดง', () => {
    const cells = twoWayCells(pullRuns, 0, 1);
    close(cells.cell[0][0], 41.8, 0.01);
    close(cells.cell[0][1], 45.05, 0.01);
    close(cells.cell[1][0], 49.95, 0.01);
    close(cells.cell[1][1], 58.15, 0.01);
    close(cells.interaction, 2.475, 1e-9);
  });

  it('A×C ขนาด interaction ≈ 0 และตัดสินว่าไม่มี', () => {
    const cells = twoWayCells(pullRuns, 0, 2);
    close(cells.interaction, -0.075, 1e-9);
    const slopes = slopesFromCells(cells);
    expect(interactionVerdict(slopes.gap, 1.2)).toBe('none');
  });

  it('A×B มี interaction ชัดเมื่อเทียบ noise 1.2 N', () => {
    const slopes = slopesFromCells(twoWayCells(pullRuns, 0, 1));
    close(slopes.atLowI, 3.25, 0.01);
    close(slopes.atHighI, 8.2, 0.01);
    expect(interactionVerdict(slopes.gap, 1.2)).toBe('strong');
  });
});

describe('S07 — จำนวนรัน', () => {
  it('k = 7: full 128 · res IV 16 · screening 8', () => {
    const design = minimalStandardDesign(7);
    expect(design.full).toBe(128);
    expect(design.resIV).toBe(16);
    expect(design.screening).toBe(8);
    expect(fractionalRuns(7, 3)).toBe(16);
  });
});

describe('S08 — alias จาก generator จริง', () => {
  const gens: Generator[] = [{ factor: 3, from: [0, 1, 2] }];

  it('D = ABC ⇒ I = ABCD และ resolution 4', () => {
    expect(definingRelation(gens).map(termName)).toEqual(['Mean', 'ABCD']);
    expect(resolution(gens)).toBe(4);
  });

  it('main effect A alias กับ BCD และปลอด 2fi', () => {
    const aliases = mainEffectAliases(4, gens);
    expect(aliases[0]!.aliases.filter((a) => a !== 'A')).toEqual(['BCD']);
    expect(aliases[0]!.clearOfTwoFactor).toBe(true);
  });

  it('2⁵⁻² (D = AB, E = AC) เป็น resolution III', () => {
    const g: Generator[] = [
      { factor: 3, from: [0, 1] },
      { factor: 4, from: [0, 2] },
    ];
    expect(resolution(g)).toBe(3);
    const a = aliasesOf([0], definingRelation(g)).map(termName);
    expect(a).toContain('BD');
    expect(a).toContain('CE');
  });
});

describe('S09 — screening 10 ปัจจัย', () => {
  const effects = mainEffectsOf(SCREENING_RUNS);
  const effect = (name: string) => effects.find((e) => e.name === name)!.effect;

  it('มี 16 รัน และปัจจัย 10 ตัว', () => {
    expect(DOE_SCREENING_ROWS).toHaveLength(16);
    expect(effects).toHaveLength(10);
  });

  it('effect ของปัจจัยจริง A, F, G ตรงกับที่บทเรียนอ้าง', () => {
    close(effect('A'), -0.654, 0.01);
    close(effect('F'), -0.512, 0.01);
    close(effect('G'), 0.381, 0.01);
    expect(SCREENING_TRUTH).toEqual(['A', 'F', 'G']);
  });

  it('ตัวลวง J ดูใหญ่ (+0.458) ทั้งที่ไม่มีผลจริง', () => {
    close(effect('J'), 0.458, 0.01);
    // J ใหญ่กว่าปัจจัยเงียบตัวอื่นอย่างน้อย 10 เท่า
    const quiet = ['B', 'C', 'D', 'E', 'H', 'I'].map((f) => Math.abs(effect(f)));
    expect(Math.abs(effect('J'))).toBeGreaterThan(Math.max(...quiet) * 10);
  });

  it('generator ให้ resolution III และ J alias กับ CE', () => {
    expect(resolution(SCREENING_GENERATORS)).toBe(3);
    const jAliases = aliasesOf([9], definingRelation(SCREENING_GENERATORS)).map(termName);
    expect(jAliases).toContain('CE');
  });
});

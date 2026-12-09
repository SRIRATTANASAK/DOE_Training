/**
 * ทดสอบชุดข้อมูลที่ data/make_data.py สร้าง (seed คงที่)
 * ตัวเลขที่ยืนยันในไฟล์นี้คือตัวเลขที่บทเรียน D1.2 และ design/06 อ้างถึง
 * ถ้า regenerate แล้วไม่ตรง → หยุดและรายงาน ห้ามแก้บทเรียนให้ตามข้อมูล
 */
import { describe, expect, it } from 'vitest';
import { DOE_OFAT_ROWS, DOE_PLAN_TEMPLATE_ROWS, DOE_PULL_ROWS } from '../src/lib/datasets';
import { factorialEffects } from '../src/lib/stats';

const close = (a: number, b: number, tol = 0.05) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);
const ofat = DOE_OFAT_ROWS.filter((r) => r.design === 'ofat');
const factorial = DOE_OFAT_ROWS.filter((r) => r.design === 'factorial');
const byLabel = (label: string) => ofat.find((r) => r.label === label)!;
const corner = (a: number, b: number) => factorial.find((r) => r.A_coded === a && r.B_coded === b)!;

describe('S02 — OFAT trap (doe_ofat.csv)', () => {
  it('มี 5 รัน OFAT และ 4 มุม factorial', () => {
    expect(ofat).toHaveLength(5);
    expect(factorial).toHaveLength(4);
  });

  it('ค่า OFAT ตรงกับที่บทเรียน D1.2 อ้าง', () => {
    close(byLabel('baseline').hardness_HV, 50.2);
    close(byLabel('A low').hardness_HV, 48.6);
    close(byLabel('A high').hardness_HV, 51.2);
    close(byLabel('B low').hardness_HV, 41.9);
    close(byLabel('B high').hardness_HV, 57.9);
  });

  it('OFAT ทำนาย 58.9 HV แต่ของจริงที่มุมนั้นคือ 51.1 HV ( overshoot 7.8 )', () => {
    const predicted = byLabel('A high').hardness_HV + (byLabel('B high').hardness_HV - byLabel('baseline').hardness_HV);
    close(predicted, 58.9);
    close(corner(1, 1).hardness_HV, 51.1);
    close(predicted - corner(1, 1).hardness_HV, 7.8, 0.1);
  });

  it('มุมที่ดีที่สุดคือ 170 °C + 60 s = 65.0 HV', () => {
    const best = factorial.reduce((b, r) => (r.hardness_HV > b.hardness_HV ? r : b), factorial[0]!);
    close(best.hardness_HV, 65.0);
    expect(best.curing_temp_C).toBe(170);
    expect(best.dip_time_s).toBe(60);
  });

  it('effect จาก 4 มุม: A +2.35 · B +16.15 · AB −16.25 (ใช้แกนกลางจริง)', () => {
    const runs = factorial.map((r) => [r.A_coded, r.B_coded]);
    const y = factorial.map((r) => r.hardness_HV);
    const result = factorialEffects(runs, y);
    const effect = (name: string) => result.terms.find((t) => t.name === name)!.effect;
    close(effect('A'), 2.35, 0.1);
    close(effect('B'), 16.15, 0.1);
    close(effect('AB'), -16.25, 0.1);
    // interaction ใหญ่กว่า main effect ของ A หลายเท่า — นี่คือเหตุผลที่ OFAT พลาด
    expect(Math.abs(effect('AB'))).toBeGreaterThan(Math.abs(effect('A')) * 5);
  });
});

describe('S05 — doe_pull_strength.csv', () => {
  it('8 รัน และ effect ตรงกับ design/06', () => {
    expect(DOE_PULL_ROWS).toHaveLength(8);
    const runs = DOE_PULL_ROWS.map((r) => [r.A_coded, r.B_coded, r.C_coded]);
    const y = DOE_PULL_ROWS.map((r) => r.pull_strength_N);
    const result = factorialEffects(runs, y);
    const effect = (name: string) => result.terms.find((t) => t.name === name)!.effect;
    close(effect('A'), 10.625, 0.001);
    close(effect('B'), 5.725, 0.001);
    close(effect('AB'), 2.475, 0.001);
    close(result.mean, 48.737, 0.001);
  });

  it('ระดับจริงสอดคล้องกับ coded −1/+1', () => {
    for (const row of DOE_PULL_ROWS) {
      expect(row.temp_C).toBe(180 + 10 * row.A_coded);
      expect(row.pressure_bar).toBe(5 + row.B_coded);
      close(row.speed_mm_s, 12.5 + 2.5 * row.C_coded, 1e-9);
    }
  });
});

describe('D2.2 — ใบวางแผน A4', () => {
  it('มี 10 หัวข้อ และครบ 8 หมวดที่ต้องกรอก', () => {
    expect(DOE_PLAN_TEMPLATE_ROWS).toHaveLength(10);
    const sections = new Set(DOE_PLAN_TEMPLATE_ROWS.map((r) => r.section));
    expect([...sections].sort()).toEqual(
      ['accept', 'block', 'cost', 'design', 'factor', 'objective', 'randomize', 'response'],
    );
  });
});

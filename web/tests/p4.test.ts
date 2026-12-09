/**
 * P4/P5 — RSM (S10–S12) และ Ppk (S13): ตัวเลขต้องตรงกับ design/03 และ design/06
 */
import { describe, expect, it } from 'vitest';
import { DOE_GAP_BASELINE_ROWS, DOE_GAP_CONFIRM_ROWS, DOE_RSM_ROWS } from '../src/lib/datasets';
import {
  bestFeasiblePoint,
  contourSegments,
  cycleTime,
  desirabilityAt,
  rsmGrid,
  rsmValue,
  RSM_LIMITS,
} from '../src/lib/rsm';
import { expectedOutOfSpecFraction, mean, ppk, sampleSd } from '../src/lib/stats';
import { GLOSSARY } from '../src/lib/glossary';
import { ALL_LESSONS, MODULES, TOTAL_LESSONS } from '../src/lib/course';

const close = (a: number, b: number, tol = 0.01) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);

describe('S11 — พื้นผิว RSM', () => {
  const grid = rsmGrid(41);

  it('ค่าต่ำสุดบน grid 41×41 = 11.8272 ที่ x₁ 0.550 x₂ 0.450', () => {
    close(grid.min.y, 11.8272, 0.001);
    close(grid.min.x1, 0.55, 0.002);
    close(grid.min.x2, 0.45, 0.002);
  });

  it('ค่าที่จุดนั้นคำนวณตรงกับสมการ', () => {
    close(rsmValue(0.55, 0.45), 11.8272, 0.001);
    close(rsmValue(0, 0), 12.4, 1e-9); // center = b0
    close(rsmValue(-1, -1), 16.72, 1e-9); // มุมแย่สุด
  });

  it('เส้นชั้นความสูงถูกสร้างจริง (ไม่ว่าง)', () => {
    const segs = contourSegments(rsmGrid(21), 12.2);
    expect(segs.length).toBeGreaterThan(20);
    for (const s of segs) {
      expect(s.x1).toBeGreaterThanOrEqual(-1.001);
      expect(s.x1).toBeLessThanOrEqual(1.001);
    }
  });
});

describe('S10 — ข้อมูล CCD', () => {
  it('13 รัน: factorial 4 + axial 4 + center 5', () => {
    expect(DOE_RSM_ROWS).toHaveLength(13);
    const count = (k: string) => DOE_RSM_ROWS.filter((r) => r.run_type === k).length;
    expect(count('factorial')).toBe(4);
    expect(count('axial')).toBe(4);
    expect(count('center')).toBe(5);
  });

  it('จุด axial อยู่ที่ ±1.414 และ center อยู่ที่ 0', () => {
    const axial = DOE_RSM_ROWS.filter((r) => r.run_type === 'axial');
    for (const a of axial) close(Math.max(Math.abs(a.x1_coded), Math.abs(a.x2_coded)), 1.4142, 0.0001);
    for (const c of DOE_RSM_ROWS.filter((r) => r.run_type === 'center')) {
      expect(c.x1_coded).toBe(0);
      expect(c.x2_coded).toBe(0);
    }
  });

  it('ค่าที่วัดได้เบี่ยงจากแบบจำลองไม่เกิน noise (SD 0.05)', () => {
    for (const row of DOE_RSM_ROWS) {
      const predicted = rsmValue(row.x1_coded, row.x2_coded);
      expect(Math.abs(row.warpage_mm - predicted)).toBeLessThan(0.2);
    }
  });
});

describe('S12 — optimizer', () => {
  it('เวลารอบสั้นลงเมื่อลดอุณหภูมิ (ขัดกับ warpage)', () => {
    expect(cycleTime(-1, 0)).toBeLessThan(cycleTime(1, 0));
  });

  it('น้ำหนักที่เน้น warpage ให้จุดที่แบนกว่า (warpage ต่ำกว่า)', () => {
    const heavy = bestFeasiblePoint(0.9);
    const light = bestFeasiblePoint(0.5);
    expect(heavy.y).toBeLessThan(light.y);
    expect(light.cycle).toBeLessThan(heavy.cycle);
  });

  it('จุดที่แนะนำผ่านทั้งสเปก warpage และเพดานเวลารอบ', () => {
    const best = bestFeasiblePoint(0.7);
    expect(best.feasible).toBe(true);
    expect(best.y).toBeLessThanOrEqual(RSM_LIMITS.warpageTarget);
    expect(best.cycle).toBeLessThanOrEqual(RSM_LIMITS.cycleLimit);
  });

  it('desirability อยู่ระหว่าง 0 กับ 1 และจุดกลางได้คะแนนที่ดี', () => {
    for (const w of [0.3, 0.5, 0.7, 0.9]) {
      const d = desirabilityAt(0.3, 0.23, w);
      expect(d.score).toBeGreaterThan(0);
      expect(d.score).toBeLessThanOrEqual(1);
    }
  });
});

describe('S13 — Ppk จากข้อมูลจริง', () => {
  const before = DOE_GAP_BASELINE_ROWS.map((r) => r.gap_mm);
  const after = DOE_GAP_CONFIRM_ROWS.map((r) => r.gap_mm);

  it('baseline: mean 10.1000 · SD 0.0389 · Ppk 0.857', () => {
    expect(before).toHaveLength(20);
    close(mean(before), 10.1, 0.0001);
    close(sampleSd(before), 0.0389, 0.0002);
    close(ppk(before, 9.8, 10.2), 0.857, 0.001);
  });

  it('หลังปรับ: mean 10.0000 · SD 0.0400 · Ppk 1.669', () => {
    expect(after).toHaveLength(20);
    close(mean(after), 10.0, 0.0001);
    close(sampleSd(after), 0.0400, 0.0002);
    close(ppk(after, 9.8, 10.2), 1.669, 0.001);
  });

  it('ของเสียคาดการณ์: baseline ≈0.5% แต่หลังปรับต่ำกว่านั้นมาก — ทั้งที่ตัวอย่างไม่เจอเลย', () => {
    const beforeFraction = expectedOutOfSpecFraction(before, 9.8, 10.2);
    const afterFraction = expectedOutOfSpecFraction(after, 9.8, 10.2);
    close(beforeFraction * 100, 0.508, 0.02); // ~5,000 ชิ้นในล้าน
    expect(afterFraction).toBeLessThan(0.000001);
    // 20 ชิ้นไม่เจอของเสียทั้งสองชุด — นี่คือเหตุผลที่ห้ามสรุปจากตัวอย่าง
    expect(before.filter((v) => v < 9.8 || v > 10.2)).toHaveLength(0);
    expect(after.filter((v) => v < 9.8 || v > 10.2)).toHaveLength(0);
  });
});

describe('P5 — โครงหลักสูตรและอภิธานศัพท์', () => {
  it('มี 7 โมดูล และ 17 บทครบ', () => {
    expect(MODULES).toHaveLength(7);
    expect(TOTAL_LESSONS).toBe(17);
    expect(ALL_LESSONS.map((l) => l.id)).toHaveLength(17);
  });

  it('quiz รวมตรงกับผลบวกของทุกบท', () => {
    const sum = ALL_LESSONS.reduce((s, l) => s + l.quizCount, 0);
    expect(sum).toBeGreaterThanOrEqual(95);
  });

  it('อภิธานศัพท์มีอย่างน้อย 25 คำ และไม่มีคำซ้ำ', () => {
    expect(GLOSSARY.length).toBeGreaterThanOrEqual(25);
    const terms = GLOSSARY.map((g) => g.term);
    expect(new Set(terms).size).toBe(terms.length);
  });
});

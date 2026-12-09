/**
 * S01 — เนินทดลอง (RaceSim) และสรุปผลของ DOE 5 รัน
 * ค่าที่ตรวจคือค่าที่บทเรียน D1.1 ให้ผู้เรียนอ่านจากหน้าจอ
 */
import { describe, expect, it } from 'vitest';
import {
  bestOf,
  DOE_CENTER,
  DOE_HALF,
  factorialRuns,
  hillValue,
  HILL_PEAK,
  mulberry32,
  summarizeFactorial,
  trialAndErrorRuns,
} from '../src/lib/race';

const close = (a: number, b: number, tol = 0.01) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);

describe('เนินทดลอง', () => {
  it('ยอดอยู่ที่ (0.70, 0.55) สูง 60', () => {
    close(hillValue(HILL_PEAK.x, HILL_PEAK.z), HILL_PEAK.y, 1e-9);
    // ขยับออกไปไกลจากยอดต้องต่ำลง
    expect(hillValue(0, 0)).toBeLessThan(HILL_PEAK.y);
    expect(hillValue(1, 1)).toBeLessThan(HILL_PEAK.y);
  });

  it('mulberry32 ให้ลำดับเดิมทุกครั้ง (seed คงที่)', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    const seqA = [a(), a(), a()];
    const seqB = [b(), b(), b()];
    expect(seqA).toEqual(seqB);
    for (const v of seqA) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('trial & error 8 รัน อยู่ภายในพื้นที่ทดลอง 0–1', () => {
    const runs = trialAndErrorRuns(7, 8);
    expect(runs).toHaveLength(8);
    for (const run of runs) {
      expect(run.x).toBeGreaterThanOrEqual(0);
      expect(run.x).toBeLessThanOrEqual(1);
      expect(run.z).toBeGreaterThanOrEqual(0);
      expect(run.z).toBeLessThanOrEqual(1);
      close(run.y, hillValue(run.x, run.z), 1e-9);
    }
  });
});

describe('DOE 5 รัน (2² + center)', () => {
  const runs = factorialRuns();
  const summary = summarizeFactorial(runs);

  it('มี 4 มุม + 1 center และทุกจุดอยู่ในพื้นที่ 0–1', () => {
    expect(runs).toHaveLength(5);
    expect(runs.filter((r) => r.a === 0 && r.b === 0)).toHaveLength(1);
    for (const run of runs) {
      expect(run.x).toBeGreaterThanOrEqual(0);
      expect(run.x).toBeLessThanOrEqual(1);
      expect(run.z).toBeGreaterThanOrEqual(0);
      expect(run.z).toBeLessThanOrEqual(1);
      close(run.x, DOE_CENTER.x + run.a * DOE_HALF.x, 1e-9);
      close(run.z, DOE_CENTER.z + run.b * DOE_HALF.z, 1e-9);
    }
  });

  it('effect A ≈ +6.16 · effect B ≈ +1.26 · curvature ≈ +4.90', () => {
    close(summary.effectA, 6.16, 0.02);
    close(summary.effectB, 1.26, 0.02);
    close(summary.curvature, 4.9, 0.02);
  });

  it('ทิศทางที่แนะนำคือ A สูง B สูง และมุมนั้นคือมุมที่ดีที่สุดของ factorial', () => {
    expect(summary.predictedBest.x).toBeGreaterThan(DOE_CENTER.x);
    expect(summary.predictedBest.z).toBeGreaterThan(DOE_CENTER.z);
    const corners = runs.filter((r) => r.a !== 0 && r.b !== 0);
    close(summary.predictedBest.y, bestOf(corners).y, 1e-9);
    expect(summary.predictedBest.y).toBeLessThan(HILL_PEAK.y); // ยังไม่ถึงยอด: ต้องไปต่อด้วย RSM
  });

  it('จุดที่วัดได้สูงที่สุดในการทดลองคือ center (เพราะพื้นผิวยังโค้งขึ้น)', () => {
    const measuredBest = bestOf(runs);
    expect(measuredBest.a).toBe(0);
    expect(measuredBest.b).toBe(0);
    close(measuredBest.y, 59.07, 0.02);
  });

  it('curvature เป็นบวก ⇒ ยอดอยู่ระหว่างช่วงทดลอง ไม่ได้อยู่ที่มุม', () => {
    expect(summary.curvature).toBeGreaterThan(0);
    const cornerMean = runs.filter((r) => r.a !== 0).reduce((s, r) => s + r.y, 0) / 4;
    expect(hillValue(DOE_CENTER.x, DOE_CENTER.z)).toBeGreaterThan(cornerMean);
  });
});

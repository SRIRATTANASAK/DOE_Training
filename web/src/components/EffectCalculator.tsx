import { useMemo, useState } from 'react';
import { DOE_PULL_ROWS } from '../lib/datasets';
import { contrastSum, effectFromContrast, FACTOR_NAMES } from '../lib/effects';
import type { CodedRun } from '../lib/effects';

const TERMS: number[][] = [[0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]];
const termLabel = (factors: number[]) => factors.map((f) => FACTOR_NAMES[f]).join('');

const initialY = DOE_PULL_ROWS.map((r) => r.pull_strength_N);

/** ค่า y ที่ผู้เรียนแก้ได้ (แก้แล้ว effect เปลี่ยนทันที) */
export default function EffectCalculator() {
  const [y, setY] = useState<number[]>(initialY);

  const runs: CodedRun[] = useMemo(
    () =>
      DOE_PULL_ROWS.map((row, i) => ({
        coded: [row.A_coded, row.B_coded, row.C_coded],
        y: y[i] ?? row.pull_strength_N,
      })),
    [y],
  );

  const results = useMemo(
    () =>
      TERMS.map((factors) => {
        // สร้างคอลัมน์ของพจน์นั้น (ผลคูณ coded ของปัจจัยในพจน์)
        const column = runs.map((run) => factors.reduce((acc, f) => acc * run.coded[f]!, 1));
        let sum = 0;
        runs.forEach((run, i) => {
          sum += column[i]! * run.y;
        });
        return {
          label: termLabel(factors),
          factors,
          contrast: sum,
          effect: sum / (runs.length / 2),
        };
      }),
    [runs],
  );

  const mean = runs.reduce((s, r) => s + r.y, 0) / runs.length;
  const maxAbs = Math.max(...results.map((r) => Math.abs(r.effect)), 0.001);
  const changed = y.some((v, i) => v !== initialY[i]);

  return (
    <section className="my-8 rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-bold text-slate-900">S05 · เครื่องคำนวณ effect จาก contrast</h2>
      <p className="mt-1 text-sm text-slate-600">
        effect = (ผลรวม y ฝั่ง + − ผลรวม y ฝั่ง −) ÷ (ครึ่งหนึ่งของจำนวนรัน) · ลองแก้ค่า y แล้วดูว่า effect ไหนไวที่สุด
      </p>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[34rem] border-collapse text-sm">
          <thead>
            <tr className="bg-slate-100 text-left text-xs text-slate-600">
              <th className="border border-slate-200 px-2 py-1">รัน</th>
              <th className="border border-slate-200 px-2 py-1">A</th>
              <th className="border border-slate-200 px-2 py-1">B</th>
              <th className="border border-slate-200 px-2 py-1">C</th>
              <th className="border border-slate-200 px-2 py-1">แรงดึง y (N)</th>
            </tr>
          </thead>
          <tbody>
            {DOE_PULL_ROWS.map((row, i) => (
              <tr key={row.run_order}>
                <td className="border border-slate-200 px-2 py-1 text-slate-600">{row.run_order}</td>
                <td className="border border-slate-200 px-2 py-1 font-mono">{sign(row.A_coded)}</td>
                <td className="border border-slate-200 px-2 py-1 font-mono">{sign(row.B_coded)}</td>
                <td className="border border-slate-200 px-2 py-1 font-mono">{sign(row.C_coded)}</td>
                <td className="border border-slate-200 px-2 py-1">
                  <input
                    type="number"
                    step={0.1}
                    value={y[i]}
                    onChange={(e) => {
                      const next = [...y];
                      next[i] = Number(e.target.value);
                      setY(next);
                    }}
                    className="w-24 rounded border border-slate-300 px-2 py-1 font-mono tabular-nums"
                    aria-label={`แรงดึงรันที่ ${row.run_order}`}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-slate-50 p-3">
          <p className="text-xs uppercase tracking-wide text-slate-500">
            ค่าเฉลี่ยรวม (mean) = <span className="font-mono text-slate-900">{mean.toFixed(3)}</span> N
          </p>
          <p className="mt-1 text-xs text-slate-500">
            contrast ของ A = {contrastSum(runs, 0).toFixed(3)} → effect = {effectFromContrast(runs, 0).toFixed(3)} N
          </p>
          <ul className="mt-4 space-y-1.5">
            {[...results]
              .filter((r) => r.factors.length > 1)
              .sort((a, b) => Math.abs(b.effect) - Math.abs(a.effect))
              .map((r) => (
                <li key={r.label} className="text-xs">
                  <div className="flex items-center justify-between font-mono">
                    <span>{r.label}</span>
                    <span className={Math.abs(r.effect) < 1 ? 'text-slate-400' : 'text-slate-900'}>
                      {r.effect >= 0 ? '+' : ''}
                      {r.effect.toFixed(3)}
                    </span>
                  </div>
                  <div className="mt-0.5 h-2 w-full rounded bg-slate-200">
                    <div
                      className="h-2 rounded bg-sky-600"
                      style={{ width: `${(Math.abs(r.effect) / maxAbs) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 p-3 text-xs text-slate-700">
          <p className="font-semibold text-slate-900">Pareto: effect ของทุกพจน์</p>
          <ul className="mt-2 space-y-1">
            {[...results]
              .filter((r) => r.factors.length === 1)
              .sort((a, b) => Math.abs(b.effect) - Math.abs(a.effect))
              .map((r) => (
                <li key={r.label} className="flex items-center gap-2">
                  <span className="w-6 font-mono">{r.label}</span>
                  <div className="h-3 flex-1 rounded bg-slate-100">
                    <div
                      className="h-3 rounded bg-rose-500"
                      style={{ width: `${(Math.abs(r.effect) / maxAbs) * 100}%` }}
                    />
                  </div>
                  <span className="w-16 text-right font-mono">
                    {r.effect >= 0 ? '+' : ''}
                    {r.effect.toFixed(3)}
                  </span>
                </li>
              ))}
          </ul>
          <p className="mt-3">
            effect = 2 × สัมประสิทธิ์ในสมการถดถอย — ถ้าค่าไหนใกล้ 0 แปลว่าเปลี่ยนระดับแล้วผลแทบไม่ขยับ
          </p>
          {changed ? (
            <button
              type="button"
              onClick={() => setY(initialY)}
              className="mt-3 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white"
            >
              คืนค่าตามข้อมูลสาธิต
            </button>
          ) : null}
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-500">
        ค่าตั้งต้นมาจาก <code>doe_pull_strength.csv</code> · ตรวจแล้ว: A = +10.625 · B = +5.725 · AB = +2.475 N
      </p>
    </section>
  );
}

function sign(value: number): string {
  return value > 0 ? '+1' : '−1';
}

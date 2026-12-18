import { useMemo, useState } from 'react';
import { DOE_OFAT_ROWS } from '../lib/datasets';
import type { OfatRow } from '../lib/datasets';

type Row = OfatRow;

function mean(values: number[]): number {
  return values.reduce((s, v) => s + v, 0) / values.length;
}

function effectOf(rows: Row[], at: (r: Row) => number | null): number {
  const high = rows.filter((r) => at(r) === 1).map((r) => r.hardness_HV);
  const low = rows.filter((r) => at(r) === -1).map((r) => r.hardness_HV);
  return mean(high) - mean(low);
}

const ofat = DOE_OFAT_ROWS.filter((r) => r.design === 'ofat');
const factorial = DOE_OFAT_ROWS.filter((r) => r.design === 'factorial');

const baseline = ofat.find((r) => r.label === 'baseline')!;
const aHigh = ofat.find((r) => r.label === 'A high')!;
const bHigh = ofat.find((r) => r.label === 'B high')!;

/** สิ่งที่ OFAT สรุปได้ */
const ofatResult = {
  effectA: aHigh.hardness_HV - baseline.hardness_HV,
  effectB: bHigh.hardness_HV - baseline.hardness_HV,
  predicted: aHigh.hardness_HV + (bHigh.hardness_HV - baseline.hardness_HV),
};

/** สิ่งที่ 2² factorial เห็น (ใช้ 4 มุมเท่านั้น) */
const doeResult = {
  effectA: effectOf(factorial, (r) => (r.A_coded === 0 ? null : r.A_coded)),
  effectB: effectOf(factorial, (r) => (r.B_coded === 0 ? null : r.B_coded)),
  effectAB:
    mean(factorial.filter((r) => r.A_coded === r.B_coded).map((r) => r.hardness_HV)) -
    mean(factorial.filter((r) => r.A_coded !== r.B_coded).map((r) => r.hardness_HV)),
  best: factorial.reduce((b, r) => (r.hardness_HV > b.hardness_HV ? r : b), factorial[0]!),
  atBothHigh: factorial.find((r) => r.A_coded === 1 && r.B_coded === 1)!,
};

const cellValue = (a: number, b: number) =>
  DOE_OFAT_ROWS.find((r) => r.A_coded === a && r.B_coded === b);

export default function OfatTrapSim() {
  const [revealed, setRevealed] = useState(false);
  const verdict = useMemo(() => {
    const gap = ofatResult.predicted - doeResult.atBothHigh.hardness_HV;
    return { gap };
  }, []);

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-[520px] text-left text-sm">
          <caption className="sr-only">
            ตารางผลวัดความแข็งผิว 9 ครั้ง: 5 ครั้งแบบ OFAT และ 4 ครั้งแบบ 2² factorial
          </caption>
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-3 py-2 font-medium">แบบ</th>
              <th className="px-3 py-2 font-medium">อุณหภูมิอบ (°C)</th>
              <th className="px-3 py-2 font-medium">เวลาแช่สาร (s)</th>
              <th className="px-3 py-2 font-medium">ความแข็งผิว (HV)</th>
            </tr>
          </thead>
          <tbody>
            {DOE_OFAT_ROWS.map((r) => (
              <tr key={`${r.design}-${r.run_order}`} className="border-t border-slate-100">
                <td className="px-3 py-2">
                  <span
                    className={
                      r.design === 'ofat'
                        ? 'rounded bg-violet-100 px-2 py-0.5 text-xs text-violet-800'
                        : 'rounded bg-sky-100 px-2 py-0.5 text-xs text-sky-800'
                    }
                  >
                    {r.design === 'ofat' ? 'OFAT' : '2² factorial'}
                  </span>
                </td>
                <td className="px-3 py-2 font-mono tabular-nums">{r.curing_temp_C}</td>
                <td className="px-3 py-2 font-mono tabular-nums">{r.dip_time_s}</td>
                <td className="px-3 py-2 font-mono tabular-nums">{r.hardness_HV.toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-violet-50 p-4 text-sm">
          <p className="font-semibold text-violet-900">OFAT เห็นอะไร (5 รัน)</p>
          <ul className="mt-2 space-y-1 text-violet-900">
            <li>
              เปลี่ยนอุณหภูมิอย่างเดียว: {ofatResult.effectA >= 0 ? '+' : '−'}
              {Math.abs(ofatResult.effectA).toFixed(2)} HV
            </li>
            <li>
              เปลี่ยนเวลาแช่สารอย่างเดียว: {ofatResult.effectB >= 0 ? '+' : '−'}
              {Math.abs(ofatResult.effectB).toFixed(2)} HV
            </li>
            <li className="font-medium">
              ทำนายว่าจะได้ {(baseline.hardness_HV + ofatResult.effectA + ofatResult.effectB).toFixed(1)} HV
              ที่ 190 °C + 60 s
            </li>
          </ul>
          <p className="mt-2 text-xs text-violet-700">
            OFAT ไม่มีทางรู้ว่าสองปัจจัยนี้เกื้อหนุนกันหรือหักกัน → บวกผลเดี่ยวเข้าด้วยกัน
          </p>
        </div>

        <div className="rounded-xl bg-sky-50 p-4 text-sm">
          <p className="font-semibold text-sky-900">2² factorial เห็นอะไร (4 รัน)</p>
          <ul className="mt-2 space-y-1 text-sky-900">
            <li>
              effect A = {doeResult.effectA >= 0 ? '+' : '−'}
              {Math.abs(doeResult.effectA).toFixed(2)} HV
            </li>
            <li>
              effect B = {doeResult.effectB >= 0 ? '+' : '−'}
              {Math.abs(doeResult.effectB).toFixed(2)} HV
            </li>
            <li>
              effect AB = {doeResult.effectAB >= 0 ? '+' : '−'}
              {Math.abs(doeResult.effectAB).toFixed(2)} HV (แรงมาก เท่ากับ main effect)
            </li>
            <li className="font-medium">
              มุมที่ดีที่สุด = {doeResult.best.hardness_HV.toFixed(1)} HV ที่{' '}
              {doeResult.best.curing_temp_C} °C + {doeResult.best.dip_time_s} s
            </li>
          </ul>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 p-4">
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
        >
          ลองทำตามที่ OFAT แนะนำ แล้ววัดจริง
        </button>
        {revealed && (
          <div className="mt-3 text-sm">
            <p>
              ตั้งเครื่องที่ 190 °C + 60 s ตามที่ OFAT แนะนำ → วัดได้{' '}
              <strong>{doeResult.atBothHigh.hardness_HV.toFixed(1)} HV</strong> ไม่ใช่{' '}
              {ofatResult.predicted.toFixed(1)} HV ที่ทำนายไว้ (ขาดไป{' '}
              {verdict.gap.toFixed(1)} HV)
            </p>
            <p className="mt-1 text-slate-600">
              และมุมที่ดีจริง ({doeResult.best.curing_temp_C} °C + {doeResult.best.dip_time_s} s ={' '}
              {doeResult.best.hardness_HV.toFixed(1)} HV) อยู่ฝั่งอุณหภูมิตรงข้ามกับที่ OFAT ชี้
              เพราะ AB = {doeResult.effectAB.toFixed(2)} HV
            </p>
          </div>
        )}
      </div>

      <details className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
        <summary className="cursor-pointer font-medium">ตารางมุม 2×2 (ใช้ตรวจด้วยมือ)</summary>
        <div className="mt-2 overflow-x-auto">
          <table className="min-w-[320px] text-left">
            <thead className="text-slate-500">
              <tr>
                <th className="py-1 pr-4 font-medium">เวลาแช่สาร ↓ · อุณหภูมิ →</th>
                <th className="py-1 pr-4 font-medium">170 °C</th>
                <th className="py-1 font-medium">190 °C</th>
              </tr>
            </thead>
            <tbody>
              {[60, 45, 30].map((dip) => (
                <tr key={dip} className="border-t border-slate-200">
                  <td className="py-1 pr-4">{dip} s</td>
                  {[170, 190].map((temp) => {
                    const cell = cellValue(temp === 190 ? 1 : -1, dip === 60 ? 1 : dip === 30 ? -1 : 0);
                    return (
                      <td key={temp} className="py-1 pr-4 font-mono tabular-nums">
                        {cell ? cell.hardness_HV.toFixed(1) : '—'}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

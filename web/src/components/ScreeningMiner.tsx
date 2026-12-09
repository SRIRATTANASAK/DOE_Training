import { useMemo, useState } from 'react';
import { mainEffectsOf } from '../lib/effects';
import { SCREENING_FACTORS, SCREENING_RUNS, SCREENING_TRAP, SCREENING_TRUTH } from '../lib/screening';
import { DOE_SCREENING_ROWS } from '../lib/datasets';

const truth = new Set<string>(SCREENING_TRUTH);

export default function ScreeningMiner() {
  const [picked, setPicked] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const effects = useMemo(() => mainEffectsOf(SCREENING_RUNS), []);
  const maxAbs = Math.max(...effects.map((e) => Math.abs(e.effect)));
  const ranked = [...effects].sort((a, b) => Math.abs(b.effect) - Math.abs(a.effect));

  const toggle = (name: string) => {
    if (submitted) return;
    setPicked((prev) =>
      prev.includes(name) ? prev.filter((p) => p !== name) : prev.length >= 3 ? prev : [...prev, name],
    );
  };

  const correct = picked.filter((p) => truth.has(p));
  const falsePick = picked.filter((p) => !truth.has(p));
  const missed = SCREENING_FACTORS.filter((f) => truth.has(f) && !picked.includes(f));

  return (
    <section className="my-8 rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-bold text-slate-900">S09 · Screening Miner (10 ปัจจัย 16 รัน)</h2>
      <p className="mt-1 text-sm text-slate-600">
        มีปัจจัยจริง 3 ตัวที่ทำให้ผิวขรุขระ (Ra) เปลี่ยน · เลือกให้ครบ 3 แล้วกดตรวจ — ระวังตัวลวงที่เกิดจาก resolution III
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {SCREENING_FACTORS.map((f) => {
          const isPicked = picked.includes(f);
          const isTruth = truth.has(f);
          const state = !submitted
            ? isPicked
              ? 'bg-sky-700 text-white'
              : 'bg-slate-100 text-slate-800'
            : isTruth
              ? 'bg-emerald-600 text-white'
              : isPicked
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 text-slate-500';
          return (
            <button
              key={f}
              type="button"
              onClick={() => toggle(f)}
              disabled={submitted}
              aria-pressed={isPicked}
              className={`min-h-11 min-w-11 rounded-lg px-4 py-2 text-sm font-semibold ${state}`}
            >
              {f}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
        <button
          type="button"
          onClick={() => {
            setSubmitted(true);
            setAttempts((a) => a + 1);
          }}
          disabled={picked.length !== 3 || submitted}
          className="rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white disabled:opacity-40"
        >
          ตรวจคำตอบ
        </button>
        <button
          type="button"
          onClick={() => {
            setPicked([]);
            setSubmitted(false);
          }}
          className="rounded-lg bg-slate-100 px-4 py-2 font-medium text-slate-700"
        >
          เริ่มใหม่
        </button>
        <span className="text-slate-500">
          เลือกแล้ว {picked.length}/3 {attempts > 0 ? `· ตรวจไปแล้ว ${attempts} ครั้ง` : ''}
        </span>
      </div>

      {submitted ? (
        <div
          className={`mt-4 rounded-xl p-3 text-sm ${
            correct.length === 3 && falsePick.length === 0 ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'
          }`}
        >
          <p className="font-semibold">
            {correct.length === 3 && falsePick.length === 0
              ? 'ครบ 3 ตัวพอดี'
              : `ถูก ${correct.length}/3${falsePick.length ? ` · เลือกเกินมา ${falsePick.join(', ')}` : ''}`}
          </p>
          {missed.length > 0 ? <p className="mt-1">ที่ยังพลาด: {missed.join(', ')}</p> : null}
          {falsePick.includes(SCREENING_TRAP.fake) ? (
            <p className="mt-2">
              <strong>{SCREENING_TRAP.fake}</strong> ไม่ได้มีผลจริง — column ของ {SCREENING_TRAP.fake} เท่ากับ AB จึง alias กับ{' '}
              {SCREENING_TRAP.realAlias} ที่มีอยู่จริง · {SCREENING_TRAP.why}
            </p>
          ) : null}
          <p className="mt-2 text-xs">
            ขนาด effect ไม่ได้แปลว่า “ปัจจัยนั้นมีผล” เสมอไป — ใน resolution III มันคือ “ผลรวมของ main effect + interaction ที่ปนอยู่”
            · เฉลยชุดนี้มาจากการทดลองยืนยันที่รันตามมาทีหลัง ไม่ใช่จากการเดาจากขนาด effect
          </p>
        </div>
      ) : null}

      <div className="mt-4 rounded-xl bg-slate-50 p-3">
        <p className="text-xs uppercase tracking-wide text-slate-500">
          {submitted ? 'effect ที่คำนวณได้ (เฉลี่ยฝั่ง + ลบ ฝั่ง −)' : 'ยังไม่เฉลย — กดตรวจก่อนจึงจะเห็นขนาด effect'}
        </p>
        {submitted ? (
          <ul className="mt-2 space-y-1">
            {ranked.map((e) => (
              <li key={e.name} className="flex items-center gap-2 text-xs">
                <span className="w-5 font-mono font-semibold">{e.name}</span>
                <div className="h-3 flex-1 rounded bg-slate-200">
                  <div
                    className={`h-3 rounded ${e.effect < 0 ? 'bg-sky-600' : 'bg-orange-500'}`}
                    style={{ width: `${(Math.abs(e.effect) / maxAbs) * 100}%` }}
                  />
                </div>
                <span className="w-16 text-right font-mono">{e.effect >= 0 ? '+' : ''}{e.effect.toFixed(3)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-xs text-slate-500">
            ข้อมูล 16 รันอยู่ในตารางด้านล่าง — ถ้าอยากลองคำนวณเองด้วยสเปรดชีตก็ได้
          </p>
        )}
      </div>

      <details className="mt-3 text-xs text-slate-600">
        <summary className="cursor-pointer font-medium text-slate-800">ตารางข้อมูล 16 รัน (Ra, µm)</summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[42rem] border-collapse text-[11px]">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-200 px-1 py-0.5">#</th>
                {SCREENING_FACTORS.map((f) => (
                  <th key={f} className="border border-slate-200 px-1 py-0.5 font-mono">
                    {f}
                  </th>
                ))}
                <th className="border border-slate-200 px-1 py-0.5">Ra</th>
              </tr>
            </thead>
            <tbody>
              {DOE_SCREENING_ROWS.map((row) => (
                <tr key={row.run_order}>
                  <td className="border border-slate-200 px-1 py-0.5 text-slate-500">{row.run_order}</td>
                  {SCREENING_FACTORS.map((f) => {
                    const value = row[`${f}_coded` as keyof typeof row] as number;
                    return (
                      <td key={f} className="border border-slate-200 px-1 py-0.5 text-center font-mono">
                        {value > 0 ? '+' : '−'}
                      </td>
                    );
                  })}
                  <td className="border border-slate-200 px-1 py-0.5 text-right font-mono">
                    {row.Ra_um.toFixed(3)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}

import { useMemo, useState } from 'react';
import { bestFeasiblePoint, desirabilityAt, rsmValue, RSM_LIMITS } from '../lib/rsm';

const CHECKS = [
  'ตั้งเครื่องตามจุดที่เลือก และบันทึกค่าจริงที่ตั้งได้ (อาจไม่ตรงทศนิยม)',
  'รันยืนยัน 3–5 ครั้ง ที่จุดนั้น (ไม่ใช่ที่จุดอื่น)',
  'วัด warpage ด้วยเครื่องมือเดิม วิธีเดิม ผู้วัดเดิม',
  'วัดเวลารอบจริง เทียบกับเพดานที่ตกลง',
  'ถ้าค่าจริงหลุดช่วงทำนาย ±2SD ให้หยุดและตรวจสาเหตุ ก่อนปรับไลน์',
];

export default function OptimizerChallenge() {
  const [x1, setX1] = useState(-0.2);
  const [x2, setX2] = useState(0.9);
  const [weight, setWeight] = useState(0.7);
  const [checked, setChecked] = useState<boolean[]>(CHECKS.map(() => false));

  const here = desirabilityAt(x1, x2, weight);
  const best = useMemo(() => bestFeasiblePoint(weight), [weight]);
  const bestDesire = desirabilityAt(best.x1, best.x2, weight);

  return (
    <section className="my-8 rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-bold text-slate-900">S12 · Optimizer Challenge</h2>
      <p className="mt-1 text-sm text-slate-600">
        เป้าหมายคู่: warpage ต่ำ (≤ {RSM_LIMITS.warpageTarget} mm) และเวลารอบ ≤ {RSM_LIMITS.cycleLimit} s — หาจุดที่ “ผ่านทั้งสองข้อ”
      </p>

      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="space-y-3">
          <label className="block text-sm">
            <span className="text-slate-700">x₁ mold temperature: {x1.toFixed(2)}</span>
            <input type="range" min={-1} max={1} step={0.05} value={x1} onChange={(e) => setX1(Number(e.target.value))} className="mt-1 w-full" />
          </label>
          <label className="block text-sm">
            <span className="text-slate-700">x₂ injection pressure: {x2.toFixed(2)}</span>
            <input type="range" min={-1} max={1} step={0.05} value={x2} onChange={(e) => setX2(Number(e.target.value))} className="mt-1 w-full" />
          </label>
          <label className="block text-sm">
            <span className="text-slate-700">
              น้ำหนัก: warpage {Math.round(weight * 100)}% / เวลารอบ {Math.round((1 - weight) * 100)}%
            </span>
            <input type="range" min={0} max={1} step={0.1} value={weight} onChange={(e) => setWeight(Number(e.target.value))} className="mt-1 w-full" />
          </label>

          <div
            className={`rounded-xl p-3 text-sm ${here.feasible ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'}`}
          >
            <p className="font-semibold">
              {here.feasible ? 'จุดนี้ผ่านทั้งสองเป้าหมาย' : 'ยังไม่ผ่านเป้าหมาย'}
            </p>
            <p className="mt-1">
              warpage ทำนาย {here.warpage.toFixed(3)} mm (ช่วง ±2SD {here.lower.toFixed(3)}–{here.upper.toFixed(3)}) · เวลารอบ{' '}
              {here.cycle.toFixed(1)} s
            </p>
            <p className="mt-1 text-xs">
              {here.warpage > RSM_LIMITS.warpageTarget ? '· warpage ยังเกินเป้า ' : ''}
              {here.cycle > RSM_LIMITS.cycleLimit ? '· เวลารอบเกินเพดาน ' : ''}
            </p>
          </div>

          <details className="rounded-xl border border-slate-200 p-3 text-xs text-slate-700">
            <summary className="cursor-pointer font-semibold text-slate-900">Checklist ก่อน confirm run</summary>
            <ul className="mt-2 space-y-1">
              {CHECKS.map((c, i) => (
                <li key={c}>
                  <label className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      checked={checked[i]}
                      onChange={(e) => {
                        const next = [...checked];
                        next[i] = e.target.checked;
                        setChecked(next);
                      }}
                      className="mt-0.5 size-4"
                    />
                    <span>{c}</span>
                  </label>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-slate-500">
              ติ๊กครบ {checked.filter(Boolean).length}/{CHECKS.length} — checklist นี้กันการ “ปรับไลน์จากแบบจำลองโดยไม่ยืนยัน”
            </p>
          </details>
        </div>

        <div className="rounded-xl bg-slate-50 p-4 text-sm">
          <p className="text-xs uppercase tracking-wide text-slate-500">จุดที่ควรลอง</p>
          <p className="mt-1 font-mono text-slate-900">
            x₁ {best.x1.toFixed(2)} · x₂ {best.x2.toFixed(2)}
          </p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{rsmValue(best.x1, best.x2).toFixed(3)} mm</p>
          <p className="mt-1 text-slate-600">
            เวลารอบ {best.cycle.toFixed(1)} s · desirability {bestDesire.score.toFixed(2)}
          </p>
          <button
            type="button"
            onClick={() => {
              setX1(Number(best.x1.toFixed(2)));
              setX2(Number(best.x2.toFixed(2)));
            }}
            className="mt-3 w-full rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white"
          >
            ย้ายไปจุดนี้
          </button>
          <p className="mt-3 text-xs text-slate-500">
            จุดนี้หาได้จากการค้นทั้ง grid ภายใต้น้ำหนักที่ตั้งไว้ — ถ้าเปลี่ยนน้ำหนัก จุดที่แนะนำจะเปลี่ยน
          </p>
        </div>
      </div>
    </section>
  );
}

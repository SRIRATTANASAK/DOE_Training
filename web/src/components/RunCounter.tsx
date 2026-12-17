import { useState } from 'react';
import { fractionalRuns, minimalStandardDesign } from '../lib/stats';

type ResKind = 'screening' | 'resIV' | 'resV';

const RES_LABEL: Record<ResKind, string> = {
  screening: 'resolution III (คัดปัจจัย)',
  resIV: 'resolution IV (main effect ปลอด 2fi)',
  resV: 'resolution V (2fi ปลอดกันเอง)',
};

const RES_WARNING: Record<ResKind, string> = {
  screening: 'main effect ทุกตัวปนกับ interaction 2 ปัจจัย — ใช้คัดปัจจัยเท่านั้น ห้ามสรุปผลจากดีไซน์นี้',
  resIV: 'main effect ไม่ปนกับ 2fi แต่ 2fi ปนกันเอง — หาจุด optimum แบบละเอียดยังไม่ได้',
  resV: 'ปลอดภัยกว่า แต่จำนวนรันเพิ่มขึ้นเร็วกว่า — ใช้เมื่อ interaction สำคัญจริง',
};

export default function RunCounter() {
  const [k, setK] = useState(7);
  const [kind, setKind] = useState<ResKind>('resIV');
  const [reps, setReps] = useState(1);

  const design = minimalStandardDesign(k);
  const catalog: Record<ResKind, number> = {
    screening: design.screening,
    resIV: design.resIV,
    resV: design.resV,
  };
  const full = 2 ** k;
  const fractional = catalog[kind];
  const p = Math.round(Math.log2(full / fractional));
  const runsFull = full * reps;
  const runsFrac = fractional * reps;
  const savingPct = (1 - runsFrac / runsFull) * 100;

  return (
    <section className="my-8 rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-bold text-slate-900">S07 · นับรัน: ยอมแลกอะไรเพื่อลดรัน</h2>
      <p className="mt-1 text-sm text-slate-600">
        ที่ 7 ปัจจัย full factorial = 128 รัน · fractional resolution IV = 16 รัน (1/8) — แลกด้วยการที่ interaction 2 ปัจจัยปนกัน
      </p>

      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0 space-y-4">
          <label className="block text-sm">
            <span className="text-slate-700">จำนวนปัจจัย: {k}</span>
            <input
              type="range"
              min={5}
              max={10}
              step={1}
              value={k}
              onChange={(e) => setK(Number(e.target.value))}
              className="mt-1 w-full"
            />
          </label>

          <div className="flex flex-wrap gap-2 text-sm">
            {(Object.keys(RES_LABEL) as ResKind[]).map((kindKey) => (
              <button
                key={kindKey}
                type="button"
                onClick={() => setKind(kindKey)}
                className={`rounded-lg px-3 py-2 ${kind === kindKey ? 'bg-sky-700 text-white' : 'bg-slate-100 text-slate-700'}`}
              >
                {RES_LABEL[kindKey]}
              </button>
            ))}
          </div>

          <label className="block text-sm">
            <span className="text-slate-700">จำนวนซ้ำ (replicate): {reps}</span>
            <input
              type="range"
              min={1}
              max={3}
              step={1}
              value={reps}
              onChange={(e) => setReps(Number(e.target.value))}
              className="mt-1 w-full"
            />
          </label>

          <div className="min-w-0 overflow-x-auto text-sm">
            <table className="w-full min-w-[30rem] border-collapse">
              <thead>
                <tr className="bg-slate-100 text-left text-xs text-slate-600">
                  <th className="border border-slate-200 px-2 py-1">ดีไซน์</th>
                  <th className="border border-slate-200 px-2 py-1">รัน/ชุด</th>
                  <th className="border border-slate-200 px-2 py-1">รันรวม</th>
                  <th className="border border-slate-200 px-2 py-1">เห็นอะไร</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-slate-200 px-2 py-1">Full 2^{k}</td>
                  <td className="border border-slate-200 px-2 py-1 font-mono">{full}</td>
                  <td className="border border-slate-200 px-2 py-1 font-mono">{runsFull}</td>
                  <td className="border border-slate-200 px-2 py-1 text-xs">ทุก interaction ทุกอันดับ</td>
                </tr>
                {(Object.keys(RES_LABEL) as ResKind[]).map((kindKey) => (
                  <tr key={kindKey} className={kind === kindKey ? 'bg-sky-50' : ''}>
                    <td className="border border-slate-200 px-2 py-1 text-xs">{RES_LABEL[kindKey]}</td>
                    <td className="border border-slate-200 px-2 py-1 font-mono">{catalog[kindKey]}</td>
                    <td className="border border-slate-200 px-2 py-1 font-mono">{catalog[kindKey] * reps}</td>
                    <td className="border border-slate-200 px-2 py-1 text-xs">
                      {kindKey === 'screening' ? 'main effect (ปน 2fi)' : kindKey === 'resIV' ? 'main effect ชัด' : 'main + 2fi แยกกันได้'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="min-w-0 rounded-xl bg-slate-50 p-4 text-sm">
          <p className="text-xs uppercase tracking-wide text-slate-500">ที่เลือกอยู่</p>
          <p className="mt-1 text-3xl font-semibold text-slate-900">{runsFrac} รัน</p>
          <p className="mt-1 text-slate-600">
            2<sup>{k}</sup>⁻<sup>{p}</sup> = 2<sup>{k - p}</sup> = {fractional} × {reps}
          </p>
          <dl className="mt-3 space-y-2">
            <div className="flex justify-between">
              <dt className="text-slate-500">ประหยัด</dt>
              <dd className="font-mono">{savingPct.toFixed(1)}%</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">เทียบ 2^{k - p}</dt>
              <dd className="font-mono">{fractionalRuns(k, p)} รัน</dd>
            </div>
          </dl>
          <p className="mt-3 rounded bg-amber-50 p-2 text-xs text-amber-900">
            {k === 5 && kind === 'resIV'
              ? 'ที่ k = 5 แบบ 16 รัน (2⁵⁻¹) เป็น resolution V อยู่แล้ว — main effect และ 2fi แยกกันได้'
              : RES_WARNING[kind]}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            จำนวนรันขั้นต่ำของแต่ละ resolution มาจากตารางดีไซน์มาตรฐาน (ไม่คิดสด) — ตัวเลขในตารางตรงกับ `minimalStandardDesign` ในโค้ด
          </p>
        </div>
      </div>
    </section>
  );
}

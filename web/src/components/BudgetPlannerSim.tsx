import { useMemo, useState } from 'react';

type DesignKind = 'full' | 'screening' | 'resIV';

const DESIGN_LABEL: Record<DesignKind, string> = {
  full: 'Full factorial',
  screening: 'Fractional · screening (res III)',
  resIV: 'Fractional · res IV',
};

/**
 * ตารางขนาดดีไซน์มาตรฐาน (ตรงกับ minimalStandardDesign ใน lib/stats.ts)
 * เก็บไว้ในไฟล์นี้เพื่อให้ simulator ไม่ต้องพึ่ง build step
 */
const CATALOG: Record<number, Record<DesignKind, number>> = {
  2: { full: 4, screening: 4, resIV: 4 },
  3: { full: 8, screening: 8, resIV: 8 },
  4: { full: 16, screening: 8, resIV: 16 },
  5: { full: 32, screening: 8, resIV: 16 },
  6: { full: 64, screening: 8, resIV: 16 },
  7: { full: 128, screening: 8, resIV: 16 },
};

const MAX_FACTORS = 7;

export default function BudgetPlannerSim() {
  const [factors, setFactors] = useState(3);
  const [design, setDesign] = useState<DesignKind>('full');
  const [replicates, setReplicates] = useState(1);
  const [centerPoints, setCenterPoints] = useState(3);
  const [costPerRun, setCostPerRun] = useState(1200);
  const [minutesPerRun, setMinutesPerRun] = useState(40);

  const result = useMemo(() => {
    const base = CATALOG[factors]?.[design] ?? 2 ** factors;
    const runs = base * replicates + centerPoints;
    const cost = runs * costPerRun;
    const minutes = runs * minutesPerRun;
    const warnings: string[] = [];
    if (replicates < 2 && centerPoints < 2) {
      warnings.push('ยังไม่มีจุดวัดซ้ำเลย (replicate ≥ 2 หรือ center ≥ 2) — จะแยก “อิทธิพลจริง” ออกจาก “สัญญาณรบกวน” ไม่ได้');
    }
    if (replicates === 1) {
      warnings.push('replicate = 1 ทำให้ไม่มี pure error แยกจาก lack-of-fit');
    }
    if (centerPoints === 0) {
      warnings.push('ไม่มี center point → ตรวจความโค้ง (ว่าจุดที่ดีอยู่กลางช่วงหรือที่มุม) ไม่ได้');
    }
    if (design !== 'full' && factors <= 3) {
      warnings.push('ที่ 3 ปัจจัยหรือน้อยกว่า จำนวนรันของตัวเลือกนี้เท่ากับ full factorial อยู่แล้ว — ใช้ full factorial จะได้ข้อมูลครบกว่า');
    }
    if (design !== 'full' && factors === 4) {
      warnings.push('ที่ 4 ปัจจัยหรือน้อยกว่า full factorial ราคาไม่ต่างกันมาก แต่ fractional ทำให้ main effect ปนกับ interaction');
    }
    if (design === 'screening') {
      warnings.push('resolution III: main effect ปนกับ 2-factor interaction — ใช้เพื่อคัดปัจจัยเท่านั้น ไม่ใช่สรุปผล');
    }
    if (design === 'resIV') {
      if (factors === 5) {
        warnings.push('resolution V (2^(5-1)): main effect และ 2fi ไม่ปนกันเอง (2fi ปนกับ 3fi) — ใช้ดู main effect และ 2fi ได้ แต่ยังไม่เห็นความโค้ง');
      } else if (factors >= 6) {
        warnings.push('resolution IV: main effect ไม่ปนกับ 2fi แต่ 2fi ปนกันเอง — ยังใช้หาจุด optimum แบบละเอียดไม่ได้');
      }
    }
    if (minutes / 60 > 8) {
      warnings.push(`ใช้เวลาเครื่องรวม ${(minutes / 60).toFixed(1)} ชม. — ควรแบ่งทำ 2 วันหรือ block ตามกะ`);
    }
    return { base, runs, cost, minutes, warnings };
  }, [factors, design, replicates, centerPoints, costPerRun, minutesPerRun]);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-3 text-sm">
        <label className="block">
          <span className="font-medium text-slate-800">จำนวนปัจจัย (2–7)</span>
          <input
            type="range"
            min={2}
            max={MAX_FACTORS}
            step={1}
            value={factors}
            onChange={(e) => setFactors(Number(e.target.value))}
            className="mt-1 w-full"
            aria-label="จำนวนปัจจัย"
          />
          <span className="text-slate-600">ตอนนี้ {factors} ปัจจัย</span>
        </label>

        <label className="block">
          <span className="font-medium text-slate-800">ชนิดดีไซน์</span>
          <select
            value={design}
            onChange={(e) => setDesign(e.target.value as DesignKind)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            aria-label="ชนิดดีไซน์"
          >
            {(Object.keys(DESIGN_LABEL) as DesignKind[]).map((k) => {
              const label = k === 'resIV' && factors === 5 ? 'Fractional · res V' : DESIGN_LABEL[k];
              return (
                <option key={k} value={k}>
                  {label} · {CATALOG[factors]?.[k] ?? 2 ** factors} รัน
                </option>
              );
            })}
          </select>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="font-medium text-slate-800">ทำซ้ำ (replicates)</span>
            <input
              type="number"
              min={1}
              max={5}
              value={replicates}
              onChange={(e) => setReplicates(Math.max(1, Number(e.target.value) || 1))}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="block">
            <span className="font-medium text-slate-800">Center points</span>
            <input
              type="number"
              min={0}
              max={10}
              value={centerPoints}
              onChange={(e) => setCenterPoints(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="block">
            <span className="font-medium text-slate-800">ต้นทุน/รัน (บาท)</span>
            <input
              type="number"
              min={0}
              step={100}
              value={costPerRun}
              onChange={(e) => setCostPerRun(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="block">
            <span className="font-medium text-slate-800">เวลา/รัน (นาที)</span>
            <input
              type="number"
              min={1}
              step={5}
              value={minutesPerRun}
              onChange={(e) => setMinutesPerRun(Math.max(1, Number(e.target.value) || 1))}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
        </div>
      </div>

      <div className="rounded-xl bg-slate-50 p-4 text-sm">
        <p className="text-xs uppercase tracking-wide text-slate-500">แผนที่ได้</p>
        <p className="mt-1 text-3xl font-semibold text-slate-900">{result.runs} รัน</p>
        <p className="mt-1 text-slate-600">
          = {result.base} × {replicates} + {centerPoints} center point
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-2">
          <div>
            <dt className="text-xs text-slate-500">งบประมาณ</dt>
            <dd className="font-mono tabular-nums text-slate-900">
              {result.cost.toLocaleString('th-TH')} บาท
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">เวลาเครื่อง</dt>
            <dd className="font-mono tabular-nums text-slate-900">
              {(result.minutes / 60).toFixed(1)} ชม.
            </dd>
          </div>
        </dl>
        {result.warnings.length > 0 ? (
          <ul className="mt-3 space-y-1 text-xs text-amber-800">
            {result.warnings.map((w) => (
              <li key={w} className="rounded bg-amber-50 px-2 py-1">
                {w}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-xs text-emerald-700">
            แผนนี้มีจุดวัดซ้ำและ center point ครบ — ตรวจทั้งสัญญาณรบกวนและความโค้งได้
          </p>
        )}
      </div>
    </div>
  );
}

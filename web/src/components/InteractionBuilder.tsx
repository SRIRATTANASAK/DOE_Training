import { useMemo, useState } from 'react';
import { DOE_PULL_ROWS } from '../lib/datasets';
import {
  interactionVerdict,
  slopesFromCells,
  twoFactorModel,
  twoWayCells,
  type CodedRun,
} from '../lib/effects';

const PAIRS: { key: string; i: number; j: number; label: string }[] = [
  { key: 'AB', i: 0, j: 1, label: 'A × B (อุณหภูมิ × แรงกด)' },
  { key: 'AC', i: 0, j: 2, label: 'A × C (อุณหภูมิ × ความเร็ว)' },
  { key: 'BC', i: 1, j: 2, label: 'B × C (แรงกด × ความเร็ว)' },
];

const REAL_RUNS: CodedRun[] = DOE_PULL_ROWS.map((r) => ({
  coded: [r.A_coded, r.B_coded, r.C_coded],
  y: r.pull_strength_N,
}));

const BAKING = { base: 180, mainA: 12, mainB: 6, ab: 0 };

export default function InteractionBuilder() {
  const [mode, setMode] = useState<'data' | 'model'>('data');
  const [pair, setPair] = useState('AB');
  const [ab, setAb] = useState(10);

  const activePair = PAIRS.find((p) => p.key === pair)!;

  const lines = useMemo(() => {
    if (mode === 'data') {
      const cells = twoWayCells(REAL_RUNS, activePair.i, activePair.j);
      const slopes = slopesFromCells(cells);
      return {
        lowI: [cells.cell[0][0], cells.cell[0][1]] as [number, number],
        highI: [cells.cell[1][0], cells.cell[1][1]] as [number, number],
        slopes,
        gap: slopes.gap,
      };
    }
    // preset "Baking": แกน x = อุณหภูมิเตา (−1/+1), สองเส้น = เวลาอบต่ำ/สูง
    const params = { ...BAKING, ab };
    const atLowI = [twoFactorModel(-1, -1, params), twoFactorModel(-1, 1, params)] as [number, number];
    const atHighI = [twoFactorModel(1, -1, params), twoFactorModel(1, 1, params)] as [number, number];
    const slopes = {
      atLowI: atLowI[1] - atLowI[0],
      atHighI: atHighI[1] - atHighI[0],
      gap: Math.abs(atHighI[1] - atHighI[0] - (atLowI[1] - atLowI[0])),
    };
    return { lowI: atLowI, highI: atHighI, slopes, gap: slopes.gap };
  }, [mode, activePair, ab]);

  const verdict = interactionVerdict(lines.gap, mode === 'data' ? 1.2 : 2);
  const allValues = [...lines.lowI, ...lines.highI];
  const min = Math.min(...allValues);
  const max = Math.max(...allValues);
  const pad = (max - min) * 0.15 || 1;
  const yMin = min - pad;
  const yMax = max + pad;

  const X = (level: 0 | 1) => 60 + level * 240;
  const Y = (value: number) => 220 - ((value - yMin) / (yMax - yMin)) * 180;

  return (
    /* data-cue-at: ค่าชั่วคราว รอปรับตามเสียงจริง (AUD-33-03) */
    <section className="my-6 rounded-2xl border border-slate-200 bg-white p-5" data-cue-at="0.12,0.39,0.53,0.62">
      <h2 className="text-lg font-bold text-slate-900">S06 · วาดกราฟ interaction เอง</h2>
      <p className="mt-1 text-sm text-slate-600">
        เส้นสองเส้นขนาน = ปัจจัยสองตัวนี้แยกกันทำงาน · เส้นตัด/เบี้ยวจากกัน = มองข้ามไม่ได้
      </p>

      <div className="mt-4 grid gap-5 md:grid-cols-12 md:items-start">
        <div className="md:col-span-7">
          <div className="flex flex-wrap gap-2 text-sm">
            <button
              type="button"
              onClick={() => setMode('data')}
              className={`rounded-lg px-3 py-2 font-medium ${mode === 'data' ? 'bg-sky-700 text-white' : 'bg-slate-100 text-slate-700'}`}
            >
              ข้อมูลสาธิต (แรงดึง)
            </button>
            <button
              type="button"
              onClick={() => setMode('model')}
              className={`rounded-lg px-3 py-2 font-medium ${mode === 'model' ? 'bg-sky-700 text-white' : 'bg-slate-100 text-slate-700'}`}
            >
              จำลอง “Baking” (ปรับ interaction)
            </button>
          </div>

          {mode === 'data' ? (
            <label className="mt-3 block text-sm">
              <span className="text-slate-700">เลือกคู่ปัจจัย</span>
              <select
                value={pair}
                onChange={(e) => setPair(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              >
                {PAIRS.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <label className="mt-3 block text-sm">
              <span className="text-slate-700">ค่าสัมประสิทธิ์ interaction (ตอนอบนาน ช่วย/ทำลายผลของอุณหภูมิ · effect ด้านล่าง = 2 × ค่านี้): {ab}</span>
              <input
                type="range"
                min={-30}
                max={30}
                step={2}
                value={ab}
                onChange={(e) => setAb(Number(e.target.value))}
                className="mt-1 w-full"
              />
            </label>
          )}

          <div className="mt-3 rounded-xl bg-slate-50 p-3">
            <svg viewBox="0 0 340 260" className="mx-auto block w-full max-w-[440px]" role="img" aria-label="กราฟ interaction สองเส้น">
              <line x1={60} y1={220} x2={300} y2={220} stroke="#94a3b8" strokeWidth={1.5} />
              <line x1={60} y1={40} x2={60} y2={220} stroke="#94a3b8" strokeWidth={1.5} />
              <text x={180} y={250} fontSize={11} textAnchor="middle" fill="#475569">
                {activePair.j === 1 ? 'B: แรงกด' : 'C: ความเร็ว'} (ต่ำ → สูง)
              </text>
              <text x={14} y={130} fontSize={11} fill="#475569" transform="rotate(-90 14 130)" textAnchor="middle">
                ผลตอบ
              </text>

              <line x1={X(0)} y1={Y(lines.lowI[0])} x2={X(1)} y2={Y(lines.lowI[1])} stroke="#0284c7" strokeWidth={2.5} />
              <line x1={X(0)} y1={Y(lines.highI[0])} x2={X(1)} y2={Y(lines.highI[1])} stroke="#e11d48" strokeWidth={2.5} />
              {[0, 1].map((lvl) => (
                <g key={lvl}>
                  <circle cx={X(lvl as 0 | 1)} cy={Y(lines.lowI[lvl]!)} r={5} fill="#0284c7" />
                  <circle cx={X(lvl as 0 | 1)} cy={Y(lines.highI[lvl]!)} r={5} fill="#e11d48" />
                </g>
              ))}

              <text x={70} y={58} fontSize={11} fill="#e11d48">
                {activePair.i === 0 ? 'A สูง' : 'B สูง'} = {lines.highI[1]!.toFixed(1)}
              </text>
              <text x={70} y={76} fontSize={11} fill="#0284c7">
                {activePair.i === 0 ? 'A ต่ำ' : 'B ต่ำ'} = {lines.lowI[1]!.toFixed(1)}
              </text>
            </svg>
          </div>
        </div>

        <div className="space-y-3 text-xs md:col-span-5">
          <div
            data-cue="1"
            className={`rounded-lg p-3 ${
              verdict === 'strong'
                ? 'bg-rose-50 text-rose-900'
                : verdict === 'weak'
                  ? 'bg-amber-50 text-amber-900'
                  : 'bg-emerald-50 text-emerald-900'
            }`}
          >
            {verdict === 'strong' && 'มี interaction ชัดเจน — ต้องเลือกจุดที่ปัจจัยคู่นี้เข้าคู่กัน ไม่ใช่จูนทีละตัว'}
            {verdict === 'weak' && 'มี interaction เล็กน้อย — ยังจูนทีละตัวได้ แต่ควรเก็บคู่นี้ไว้ตรวจซ้ำ'}
            {verdict === 'none' && 'เส้นเกือบขนาน — สองปัจจัยนี้ทำงานแยกกัน จูนทีละตัวได้'}
          </div>

          <div className="space-y-2 rounded-lg bg-slate-50 p-3 text-slate-700">
            <p data-cue="2">
              ความชันเส้นล่าง = <span className="font-mono font-semibold">{lines.slopes.atLowI.toFixed(2)}</span> · เส้นบน ={' '}
              <span className="font-mono font-semibold">{lines.slopes.atHighI.toFixed(2)}</span>
            </p>
            <p data-cue="3">
              ผลต่างของความชัน = <span className="font-mono font-semibold">{lines.gap.toFixed(2)}</span>
            </p>
            <p data-cue="4">
              ขนาด interaction = <span className="font-mono font-semibold">{(lines.gap / 2).toFixed(3)}</span>
            </p>
          </div>

          {mode === 'data' ? (
            <p className="text-xs text-slate-500">
              ค่าที่ใช้คือค่าเฉลี่ยรายช่องจาก 8 รันสาธิต (ปัจจัยที่สามถูกยุบรวม) — ไม่มีการปรับแต่งตัวเลข
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

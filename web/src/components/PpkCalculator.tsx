import { useMemo, useState } from 'react';
import { DOE_GAP_BASELINE_ROWS, DOE_GAP_CONFIRM_ROWS } from '../lib/datasets';
import { expectedOutOfSpecFraction, mean, meetsPpkTarget, normalCdf, ppk, PPK_TARGET, sampleSd } from '../lib/stats';

const LSL = 9.8;
const USL = 10.2;

interface Stats {
  values: number[];
  mean: number;
  sd: number;
  ppk: number;
  outOfSpec: number;
  observedDefects: number;
}

function compute(values: number[]): Stats {
  const m = mean(values);
  const sd = sampleSd(values);
  const outside = expectedOutOfSpecFraction(values, LSL, USL);
  return {
    values,
    mean: m,
    sd,
    ppk: ppk(values, LSL, USL),
    outOfSpec: outside * 100,
    observedDefects: values.filter((v) => v < LSL || v > USL).length,
  };
}

const BEFORE = compute(DOE_GAP_BASELINE_ROWS.map((r) => r.gap_mm));
const AFTER = compute(DOE_GAP_CONFIRM_ROWS.map((r) => r.gap_mm));

function outOfSpecFromStats(m: number, sd: number): number {
  const below = normalCdf((LSL - m) / sd);
  const above = 1 - normalCdf((USL - m) / sd);
  return (below + above) * 100;
}

export default function PpkCalculator() {
  const [stage, setStage] = useState<'before' | 'after'>('before');
  const [n, setN] = useState(20);

  const data = stage === 'before' ? BEFORE : AFTER;
  const expected = useMemo(() => outOfSpecFromStats(data.mean, data.sd), [data]);

  // จำลองว่า "ถ้าวัดแค่ n ชิ้น" มีโอกาสเจอของเสียกี่ %
  const chanceSeeDefect = (1 - Math.pow(1 - expected / 100, n)) * 100;

  return (
    <section className="my-8 rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-bold text-slate-900">S13 · จากผล DOE สู่ Cpk(JEDEC)</h2>
      <p className="mt-1 text-sm text-slate-600">
        เป้า 10.00 ± 0.20 mm · Cpk(JEDEC) = min(USL − x̄, x̄ − LSL) ÷ (3 × SD) — และของเสียที่ “คาดว่าจะเจอ” คำนวณจาก Cpk(JEDEC) ไม่ใช่จากการนับตัวอย่าง
      </p>

      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        {(['before', 'after'] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStage(s)}
            className={`rounded-lg px-3 py-2 font-medium ${stage === s ? 'bg-sky-700 text-white' : 'bg-slate-100 text-slate-700'}`}
          >
            {s === 'before' ? 'ก่อนปรับ (baseline)' : 'หลังปรับ (confirm)'}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="rounded-xl bg-slate-50 p-3">
          <svg viewBox="0 0 340 120" className="mx-auto block w-full max-w-[460px]" role="img" aria-label="จุดวัด 20 ชิ้นเทียบขอบเขตสเปก">
            <line x1={20} y1={92} x2={320} y2={92} stroke="#94a3b8" />
            {[LSL, USL].map((limit) => {
              const x = 20 + ((limit - 9.75) / 0.5) * 300;
              return (
                <g key={limit}>
                  <line x1={x} y1={20} x2={x} y2={92} stroke="#e11d48" strokeDasharray="4 3" />
                  <text x={x} y={16} fontSize={9} textAnchor="middle" fill="#be123c">
                    {limit.toFixed(2)}
                  </text>
                </g>
              );
            })}
            {data.values.map((v, i) => (
              <circle
                key={i}
                cx={20 + ((v - 9.75) / 0.5) * 300}
                cy={84 - (i % 5) * 13}
                r={4}
                fill={v < LSL || v > USL ? '#dc2626' : '#0284c7'}
                opacity={0.85}
              />
            ))}
          </svg>
          <p className="mt-1 text-center text-xs text-slate-500">
            {data.values.length} ชิ้น · ของเสียที่เห็นในตัวอย่าง: {data.observedDefects} ชิ้น
          </p>
        </div>

        <div className="space-y-2 text-sm">
          <div className="rounded-xl border border-slate-200 p-3">
            <p className="text-xs text-slate-500">Cpk(JEDEC)</p>
            <p className={`text-3xl font-semibold ${meetsPpkTarget(data.ppk, PPK_TARGET.JEDEC) ? 'text-emerald-700' : 'text-rose-700'}`}>
              {data.ppk.toFixed(3)}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              x̄ = {data.mean.toFixed(4)} · SD = {data.sd.toFixed(4)}
            </p>
            <p className="mt-1 text-xs">
              เกณฑ์ Cpk(JEDEC) ≥ 1.50 →{' '}
              {meetsPpkTarget(data.ppk, PPK_TARGET.JEDEC) ? 'ผ่านเกณฑ์' : 'ยังไม่ผ่าน'}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
            <p className="font-semibold text-slate-900">ของเสียคาดการณ์</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">{expected.toFixed(4)}%</p>
            <p className="mt-1">≈ {(expected * 10000).toLocaleString('th-TH', { maximumFractionDigits: 0 })} ชิ้นจาก 1,000,000 ชิ้น</p>
          </div>

          <label className="block rounded-xl border border-slate-200 p-3 text-xs text-slate-700">
            ถ้าตรวจแค่ {n} ชิ้น โอกาสเจอของเสียอย่างน้อย 1 ชิ้น = {chanceSeeDefect.toFixed(1)}%
            <input
              type="range"
              min={5}
              max={200}
              step={5}
              value={n}
              onChange={(e) => setN(Number(e.target.value))}
              className="mt-1 w-full"
            />
            <span className="mt-1 block text-slate-500">
              นี่คือเหตุผลที่ห้ามสรุปว่า “ไม่เจอของเสีย = กระบวนการดี”
            </span>
          </label>
        </div>
      </div>
    </section>
  );
}

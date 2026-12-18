import { useState } from 'react';
import { DOE_RSM_ROWS } from '../lib/datasets';
import { cycleTime, RSM_MODEL, RSM_LIMITS, rsmValue } from '../lib/rsm';

const NOISE_SD = 0.05;

/** เส้นทำนายตามปัจจัยหนึ่ง โดยตรึงอีกปัจจัยไว้ที่ค่าที่เลือก */
export default function EffectDashboard() {
  const [x2Fixed, setX2Fixed] = useState(0);
  const [x1, setX1] = useState(0.55);

  const series = Array.from({ length: 41 }, (_, i) => {
    const x1v = -1 + (2 * i) / 40;
    return { x: x1v, y: rsmValue(x1v, x2Fixed) };
  });
  const minY = Math.min(...series.map((p) => p.y)) - 0.2;
  const maxY = Math.max(...series.map((p) => p.y)) + 0.2;
  const current = rsmValue(x1, x2Fixed);
  const band = 2 * NOISE_SD;

  const X = (v: number) => 50 + ((v + 1) / 2) * 260;
  const Y = (v: number) => 210 - ((v - minY) / (maxY - minY)) * 160;

  const curve = series.map((p, i) => `${i === 0 ? 'M' : 'L'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join(' ');

  const corners = DOE_RSM_ROWS.filter((r) => r.run_type === 'factorial');
  const bestCorner = corners.reduce((b, r) => (r.warpage_mm < b.warpage_mm ? r : b), corners[0]!);
  const centerRuns = DOE_RSM_ROWS.filter((r) => r.run_type === 'center');
  const centerMean = centerRuns.reduce((s, r) => s + r.warpage_mm, 0) / centerRuns.length;
  const cornerMean = corners.reduce((s, r) => s + r.warpage_mm, 0) / corners.length;
  const curvature = centerMean - cornerMean;

  return (
    <section className="my-8 rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-bold text-slate-900">S10 · แดชบอร์ด effect ของพื้นผิว</h2>
      <p className="mt-1 text-sm text-slate-600">
        จากข้อมูล CCD 13 รัน: เส้นโค้งบอกว่า “ยิ่งขยับยิ่งดี” หรือ “มีจุดต่ำสุดอยู่ตรงกลาง” — ซึ่ง factorial อย่างเดียวไม่เคยบอกได้
      </p>

      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="min-w-0 rounded-xl bg-slate-50 p-3">
          <svg viewBox="0 0 340 240" className="mx-auto block w-full max-w-[440px]" role="img" aria-label="เส้นทำนาย warpage ตาม mold temperature">
            <line x1={50} y1={210} x2={310} y2={210} stroke="#94a3b8" />
            <line x1={50} y1={50} x2={50} y2={210} stroke="#94a3b8" />
            <path d={curve} fill="none" stroke="#0284c7" strokeWidth={2.5} />
            <circle cx={X(x1)} cy={Y(current)} r={6} fill="#e11d48" />
            <line
              x1={50}
              y1={Y(current)}
              x2={310}
              y2={Y(current)}
              stroke="#e11d48"
              strokeDasharray="4 3"
              opacity={0.5}
            />
            <text x={180} y={232} fontSize={10} textAnchor="middle" fill="#475569">
              x₁ mold temperature (−1 … +1)
            </text>
            <text x={50} y={Y(current) - 8} fontSize={10} fill="#be123c">
              {current.toFixed(3)} mm
            </text>
          </svg>
          <label className="mt-2 block text-xs text-slate-600">
            x₁ (mold temperature): {x1.toFixed(2)}
            <input type="range" min={-1} max={1} step={0.05} value={x1} onChange={(e) => setX1(Number(e.target.value))} className="mt-1 w-full" />
          </label>
          <label className="block text-xs text-slate-600">
            x₂ (injection pressure) ตรึงไว้ที่: {x2Fixed.toFixed(2)}
            <input type="range" min={-1} max={1} step={0.05} value={x2Fixed} onChange={(e) => setX2Fixed(Number(e.target.value))} className="mt-1 w-full" />
          </label>
        </div>

        <div className="min-w-0 space-y-3 text-xs">
          <div className="rounded-xl border border-slate-200 p-3">
            <p className="text-slate-500">ทำนายที่จุดนี้</p>
            <p className="text-2xl font-semibold text-slate-900">{current.toFixed(3)} mm</p>
            <p className="mt-1 text-slate-600">
              ช่วงทำนาย ±2SD = {current - band >= 0 ? (current - band).toFixed(3) : '0.000'} – {(current + band).toFixed(3)} mm
            </p>
            <p className="mt-2 text-slate-600">เวลารอบ ≈ {cycleTime(x1, x2Fixed).toFixed(1)} s</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 text-slate-700">
            <p className="font-semibold text-slate-900">ค่าที่วัดได้ (ข้อมูลสาธิต)</p>
            <p className="mt-1">มุมที่ดีที่สุด: {bestCorner.warpage_mm.toFixed(3)} mm ที่ x₁ {bestCorner.x1_coded}, x₂ {bestCorner.x2_coded}</p>
            <p className="mt-1">center 5 รัน เฉลี่ย: {centerMean.toFixed(3)} mm</p>
            <p className="mt-1">เฉลี่ยมุม: {cornerMean.toFixed(3)} mm · ความโค้ง (center − เฉลี่ยมุม) = {curvature.toFixed(3)} mm</p>
            <p className="mt-2 text-slate-600">
              {Math.abs(curvature) > 2 * NOISE_SD
                ? 'center ต่างจากเฉลี่ยมุมเกิน ±2SD ⇒ พื้นผิวโค้ง ⇒ ต้องใช้แบบจำลองกำลังสอง ไม่ใช่เส้นตรง'
                : 'center ใกล้เฉลี่ยมุม ⇒ ยังใช้แบบจำลองเส้นตรงได้'}
            </p>
          </div>
        </div>
      </div>

      <details className="mt-3 text-xs text-slate-600">
        <summary className="cursor-pointer font-medium text-slate-800">สมการที่ใช้ (จาก design/03)</summary>
        <p className="mt-1 font-mono">
          y = {RSM_MODEL.b0} {RSM_MODEL.x1 < 0 ? '−' : '+'} {Math.abs(RSM_MODEL.x1)}x₁{' '}
          {RSM_MODEL.x2 < 0 ? '−' : '+'} {Math.abs(RSM_MODEL.x2)}x₂ + {RSM_MODEL.x1x2}x₁x₂ +{' '}
          {RSM_MODEL.x1sq}x₁² + {RSM_MODEL.x2sq}x₂²
        </p>
        <p className="mt-1">เป้าหมาย warpage ≤ {RSM_LIMITS.warpageTarget} mm · เวลารอบ ≤ {RSM_LIMITS.cycleLimit} s (ดู S12)</p>
      </details>
    </section>
  );
}

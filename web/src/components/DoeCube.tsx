import { useMemo, useState } from 'react';
import { DOE_PULL_CENTER_ROWS, DOE_PULL_ROWS } from '../lib/datasets';
import { curvature, curvatureVerdict, projectPoint, responseColor } from '../lib/cube';

const LABELS = ['A', 'B', 'C'];
const LEVEL_TEXT: Record<string, string[]> = {
  A: ['170 °C', '190 °C'],
  B: ['4 bar', '6 bar'],
  C: ['10 mm/s', '15 mm/s'],
};

const corners = DOE_PULL_ROWS.map((row) => ({
  code: `(${row.A_coded > 0 ? '+' : '−'}, ${row.B_coded > 0 ? '+' : '−'}, ${row.C_coded > 0 ? '+' : '−'})`,
  coded: [row.A_coded, row.B_coded, row.C_coded],
  y: row.pull_strength_N,
  conditions: `${row.temp_C} °C · ${row.pressure_bar} bar · ${row.speed_mm_s} mm/s`,
}));

const centerValues = DOE_PULL_CENTER_ROWS.map((r) => r.pull_strength_N);
const centerMean = centerValues.reduce((s, v) => s + v, 0) / centerValues.length;
const cornerValues = corners.map((c) => c.y);
const cornerMean = cornerValues.reduce((s, v) => s + v, 0) / cornerValues.length;
const curv = curvature(cornerValues, centerValues);
const minY = Math.min(...cornerValues, ...centerValues);
const maxY = Math.max(...cornerValues, ...centerValues);

/** 12 เส้นขอบของลูกบาศก์ (index ของมุมในอาร์เรย์ corners) */
const EDGES: [number, number][] = [];
for (let i = 0; i < 8; i++) {
  for (let j = i + 1; j < 8; j++) {
    const diff = corners[i]!.coded.filter((v, k) => v !== corners[j]!.coded[k]).length;
    if (diff === 1) EDGES.push([i, j]);
  }
}

export default function DoeCube() {
  const [view, setView] = useState(28);
  const [selected, setSelected] = useState(7);
  const [showCenter, setShowCenter] = useState(true);

  const projected = useMemo(
    () => corners.map((c) => ({ ...projectPoint(c.coded, view), corner: c })),
    [view],
  );
  const centerPoint = useMemo(() => projectPoint([0, 0, 0], view), [view]);
  const active = corners[selected]!;
  const verdict = curvatureVerdict(curv, 0.3);

  return (
    <section className="my-8 rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-bold text-slate-900">S04 · ลูกบาศก์การทดลอง (DOE Cube)</h2>
      <p className="mt-1 text-sm text-slate-600">
        การทดลอง 2³ คือ “มุมทั้ง 8 ของลูกบาศก์” — สีบอกแรงดึง (ส้ม = สูง) · คลิกที่จุดเพื่อดูค่าที่ตั้งและผลของรันสาธิตจุดนั้น
      </p>

      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="rounded-xl bg-slate-50 p-3">
          <svg
            viewBox="-200 -170 400 340"
            className="mx-auto block w-full max-w-[420px]"
            role="img"
            aria-label="ลูกบาศก์การทดลอง 2 ยกกำลัง 3 จำนวน 8 มุม สีบอกแรงดึง"
          >
            {EDGES.map(([i, j]) => {
              const p = projected[i]!;
              const q = projected[j]!;
              return (
                <line
                  key={`${i}-${j}`}
                  x1={p.x}
                  y1={p.y}
                  x2={q.x}
                  y2={q.y}
                  stroke="#cbd5e1"
                  strokeWidth={2}
                />
              );
            })}
            {showCenter ? (
              <>
                <line
                  x1={centerPoint.x}
                  y1={centerPoint.y}
                  x2={centerPoint.x}
                  y2={centerPoint.y + 54}
                  stroke="#059669"
                  strokeWidth={1.5}
                  strokeDasharray="4 3"
                />
                <circle cx={centerPoint.x} cy={centerPoint.y} r={9} fill="#059669" opacity={0.9} />
                <text x={centerPoint.x + 14} y={centerPoint.y + 62} fontSize={12} fill="#047857">
                  center ×{centerValues.length} = {centerMean.toFixed(1)} N
                </text>
              </>
            ) : null}
            {projected.map((p, i) => (
              <g key={i} onClick={() => setSelected(i)} className="cursor-pointer">
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={i === selected ? 15 : 11}
                  fill={responseColor(p.corner.y, minY, maxY)}
                  stroke={i === selected ? '#0f172a' : '#ffffff'}
                  strokeWidth={i === selected ? 3 : 2}
                />
                <text
                  x={p.x}
                  y={p.y + 4}
                  fontSize={9}
                  textAnchor="middle"
                  fill="#fff"
                  className="pointer-events-none select-none"
                >
                  {p.corner.y.toFixed(0)}
                </text>
              </g>
            ))}
          </svg>

          <label className="mt-2 block text-xs text-slate-600">
            หมุนมุมมอง: {view}°
            <input
              type="range"
              min={0}
              max={360}
              step={4}
              value={view}
              onChange={(e) => setView(Number(e.target.value))}
              className="mt-1 w-full"
            />
          </label>
        </div>

        <div className="space-y-3 text-sm">
          <div className="rounded-xl border border-slate-200 p-3">
            <p className="text-xs uppercase tracking-wide text-slate-500">จุดที่เลือก</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {active.y.toFixed(1)} <span className="text-sm font-normal text-slate-500">N</span>
            </p>
            <p className="mt-1 font-mono text-xs text-slate-600">{active.code}</p>
            <p className="mt-1 text-xs text-slate-600">{active.conditions}</p>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={showCenter}
              onChange={(e) => setShowCenter(e.target.checked)}
              className="size-4"
            />
            แสดง center point (จุดกลาง)
          </label>

          <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
            <p>
              เฉลี่ยมุม = <span className="font-mono">{cornerMean.toFixed(2)}</span> N · เฉลี่ย center ={' '}
              <span className="font-mono">{centerMean.toFixed(2)}</span> N
            </p>
            <p className="mt-1">
              ความโค้ง = <span className="font-mono">{curv >= 0 ? '+' : ''}{curv.toFixed(2)}</span> N{' '}
              {verdict === 'negligible' && '→ แทบไม่โค้ง ใช้แบบจำลองเส้นตรงได้'}
              {verdict === 'mild' && '→ โค้งเล็กน้อย ใช้แบบจำลองเส้นตรงได้ แต่ควรใช้ RSM เมื่อต้องละเอียดขึ้น'}
              {verdict === 'strong' && '→ โค้งชัดเมื่อเทียบ noise: ยังใช้เส้นตรงได้ในเบื้องต้น แต่ต้อง RSM (D5) ถ้าต้องการละเอียด'}
            </p>
          </div>

          <details className="text-xs text-slate-600">
            <summary className="cursor-pointer font-medium text-slate-800">ค่าทั้ง 8 มุม (ตารางสำรอง)</summary>
            <table className="mt-2 w-full border-collapse text-[11px]">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-200 px-1 py-0.5">มุม</th>
                  <th className="border border-slate-200 px-1 py-0.5">N</th>
                </tr>
              </thead>
              <tbody>
                {corners.map((c) => (
                  <tr key={c.code}>
                    <td className="border border-slate-200 px-1 py-0.5 font-mono">{c.code}</td>
                    <td className="border border-slate-200 px-1 py-0.5 font-mono">{c.y.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-500">
        ปัจจัย: {LABELS.join(' = ')} … A อุณหภูมิ ({LEVEL_TEXT.A!.join('/')}) · B แรงกด ({LEVEL_TEXT.B!.join('/')}) ·
        C ความเร็ว ({LEVEL_TEXT.C!.join('/')})
      </p>
    </section>
  );
}

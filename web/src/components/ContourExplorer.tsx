import { useMemo, useState } from 'react';
import { contourSegments, heatColor, rsmGrid, rsmValue } from '../lib/rsm';

/** grid ที่วาด: 21×21 (จอเล็กก็ยังเบา) · ค่าต่ำสุดหา from 41×41 ตามสเปก */
const DRAW = rsmGrid(21);
const SEARCH = rsmGrid(41);
const LEVELS = [11.9, 12.2, 12.6, 13.0, 13.6];

export default function ContourExplorer() {
  const [showContours, setShowContours] = useState(true);
  const [selected, setSelected] = useState({ x1: 0.55, x2: 0.45 });

  const min = SEARCH.min;
  const max = SEARCH.max;
  const segments = useMemo(() => LEVELS.map((lv) => ({ level: lv, segs: contourSegments(DRAW, lv) })), []);

  const cell = 300 / DRAW.size;
  const px = (x1: number) => ((x1 + 1) / 2) * 300;
  const py = (x2: number) => 300 - ((x2 + 1) / 2) * 300; // x2 ขึ้นบน
  const value = rsmValue(selected.x1, selected.x2);

  return (
    <section className="my-8 rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-bold text-slate-900">S11 · Contour Explorer (พื้นผิว warpage)</h2>
      <p className="mt-1 text-sm text-slate-600">
        คลิกบนแผนที่เพื่อเลือกจุด · เขียว = warpage ต่ำ (ดี) · ค่าต่ำสุดบน grid 41×41 คือ 11.827 mm ที่ x₁ 0.550, x₂ 0.450
      </p>

      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="rounded-xl bg-slate-50 p-3">
          <svg viewBox="-14 -8 340 330" className="mx-auto block w-full max-w-[420px]" role="img" aria-label="แผนที่สีและเส้นชั้นความสูงของ warpage">
            {DRAW.cells.map((row, i) =>
              row.map((p, j) => (
                <rect
                  key={`${i}-${j}`}
                  x={px(p.x1) - cell / 2}
                  y={py(p.x2) - cell / 2}
                  width={cell + 0.5}
                  height={cell + 0.5}
                  fill={heatColor(p.y, min.y, max.y)}
                  onClick={() => setSelected({ x1: Number(p.x1.toFixed(3)), x2: Number(p.x2.toFixed(3)) })}
                />
              )),
            )}
            {showContours
              ? segments.map(({ level, segs }) =>
                  segs.map((s, k) => (
                    <line
                      key={`${level}-${k}`}
                      x1={px(s.x1)}
                      y1={py(s.y1)}
                      x2={px(s.x2)}
                      y2={py(s.y2)}
                      stroke="#0f172a"
                      strokeWidth={level === 11.9 ? 1.6 : 0.7}
                      opacity={level === 11.9 ? 0.85 : 0.45}
                    />
                  )),
                )
              : null}
            <circle cx={px(min.x1)} cy={py(min.x2)} r={5} fill="#fff" stroke="#0f172a" strokeWidth={2} />
            <text x={px(min.x1) + 8} y={py(min.x2) - 6} fontSize={9} fill="#0f172a">
              ต่ำสุด {min.y.toFixed(3)}
            </text>
            <circle cx={px(selected.x1)} cy={py(selected.x2)} r={6} fill="none" stroke="#0f172a" strokeWidth={2.5} />
            <text x={4} y={318} fontSize={9} fill="#334155">x₁ →</text>
            <text x={-10} y={8} fontSize={9} fill="#334155">x₂ ↑</text>
          </svg>
        </div>

        <div className="space-y-3 text-xs">
          <div className="rounded-xl border border-slate-200 p-3">
            <p className="text-slate-500">จุดที่เลือก</p>
            <p className="font-mono text-slate-900">x₁ {selected.x1.toFixed(3)} · x₂ {selected.x2.toFixed(3)}</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{value.toFixed(3)} mm</p>
            <p className="mt-1 text-slate-600">
              mold temp ≈ {(200 + 20 * selected.x1).toFixed(0)} °C · pressure ≈ {(80 + 15 * selected.x2).toFixed(0)} MPa
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-3 text-slate-700">
            <p className="font-semibold text-slate-900">ค่าต่ำสุดบน grid</p>
            <p className="mt-1 font-mono">
              {min.y.toFixed(4)} mm ที่ x₁ {min.x1.toFixed(3)} · x₂ {min.x2.toFixed(3)}
            </p>
            <p className="mt-2 text-slate-600">ช่วงค่าบนพื้นผิว: {min.y.toFixed(2)} – {max.y.toFixed(2)} mm</p>
          </div>

          <label className="flex items-center gap-2 text-slate-700">
            <input type="checkbox" checked={showContours} onChange={(e) => setShowContours(e.target.checked)} className="size-4" />
            แสดงเส้นชั้นความสูง
          </label>

          <div className="rounded-xl bg-amber-50 p-3 text-amber-900">
            ตัวเลขนี้มาจาก grid search ไม่ใช่สูตร analytic — จุดอาจขยับเล็กน้อยถ้า grid ละเอียดขึ้น
          </div>
        </div>
      </div>
    </section>
  );
}

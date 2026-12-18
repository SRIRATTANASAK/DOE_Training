import { useMemo, useState } from 'react';
import {
  bestOf,
  DOE_HALF,
  DOE_CENTER,
  factorialRuns,
  hillValue,
  HILL_PEAK,
  summarizeFactorial,
  trialAndErrorRuns,
} from '../lib/race';

interface Props {
  /** seed คงที่ ทำให้ผลซ้ำได้ทุกครั้ง */
  seed?: number;
}

const SIZE = 260;
const toPx = (v: number) => 10 + v * (SIZE - 20);

/** เนินเดียวกับที่ใช้ในบทเรียน — ยอดอยู่ที่ (0.70, 0.55) */
function heatColor(y: number): string {
  const t = Math.max(0, Math.min(1, (y - 5) / 55));
  const r = Math.round(255 - 165 * t);
  const g = Math.round(255 - 90 * t);
  const b = Math.round(255 - 190 * t);
  return `rgb(${r},${g},${b})`;
}

export default function RaceSim({ seed = 7 }: Props) {
  const [mode, setMode] = useState<'idle' | 'random' | 'doe'>('idle');
  const noiseRuns = useMemo(() => trialAndErrorRuns(seed, 8), [seed]);
  const doeRuns = useMemo(() => factorialRuns(), []);
  const doeSummary = useMemo(() => summarizeFactorial(doeRuns), [doeRuns]);

  const bestRandom = bestOf(noiseRuns);
  const bestDoe = bestOf(doeRuns);
  const cells = [];
  for (let i = 0; i < 13; i++) {
    for (let j = 0; j < 13; j++) {
      const x = i / 12;
      const z = j / 12;
      cells.push({ x, z, y: hillValue(x, z) });
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode('random')}
          className={`rounded-lg px-3 py-2 text-sm font-medium ${
            mode === 'random' ? 'bg-slate-900 text-white' : 'border border-slate-300 text-slate-700'
          }`}
        >
          แบบเดิม: ลองเดาสุ่ม 8 รัน
        </button>
        <button
          type="button"
          onClick={() => setMode('doe')}
          className={`rounded-lg px-3 py-2 text-sm font-medium ${
            mode === 'doe' ? 'bg-sky-700 text-white' : 'border border-slate-300 text-slate-700'
          }`}
        >
          แบบ DOE: 2² + center 5 รัน
        </button>
        {mode !== 'idle' && (
          <button
            type="button"
            onClick={() => setMode('idle')}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600"
          >
            ล้าง
          </button>
        )}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-[280px_1fr]">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          width={SIZE}
          height={SIZE}
          role="img"
          aria-label="แผนที่เนินที่ใช้ทดลอง ยอดสูงสุดอยู่กลางค่อนไปทางขวา"
          className="rounded-xl bg-slate-100"
        >
          {cells.map((c) => (
            <rect
              key={`${c.x}-${c.z}`}
              x={toPx(c.x) - 10}
              y={SIZE - toPx(c.z) - 10}
              width={(SIZE - 20) / 12 + 1}
              height={(SIZE - 20) / 12 + 1}
              fill={heatColor(c.y)}
            />
          ))}
          {/* ยอดจริง */}
          <circle
            cx={toPx(HILL_PEAK.x)}
            cy={SIZE - toPx(HILL_PEAK.z)}
            r={5}
            fill="none"
            stroke="#0f766e"
            strokeWidth={2}
          />
          {(mode === 'random' ? noiseRuns : mode === 'doe' ? doeRuns : []).map((r, i) => (
            <g key={`${r.x}-${r.z}-${i}`}>
              <circle
                cx={toPx(r.x)}
                cy={SIZE - toPx(r.z)}
                r={4.5}
                fill={mode === 'doe' ? '#0369a1' : '#7c3aed'}
                stroke="white"
                strokeWidth={1}
              />
            </g>
          ))}
        </svg>

        <div className="text-sm text-slate-700">
          {mode === 'idle' && (
            <p>
              กดปุ่มใดปุ่มหนึ่ง แล้วดูว่าได้ข้อมูลอะไรกลับมา — ทั้งสองแบบใช้ <strong>8 รัน</strong> เท่ากัน
              (DOE ใช้ 5 รัน + 3 รันที่เหลือเก็บไว้ยืนยัน)
            </p>
          )}

          {mode === 'random' && (
            <div>
              <p className="font-semibold text-slate-900">ลองเดาสุ่ม 8 รัน</p>
              <p className="mt-1">
                จุดที่ดีที่สุดที่เจอ: y = {bestRandom.y.toFixed(1)} ที่ (x {bestRandom.x.toFixed(2)},
                z {bestRandom.z.toFixed(2)})
              </p>
              <p className="mt-2 text-slate-600">
                รู้แค่ว่า “ตรงนี้ดี” แต่ไม่รู้ว่าปัจจัยไหนมีผล และไม่รู้ว่าควรขยับไปทางไหนต่อ
                การสุ่มชุดนี้โชคดีที่ได้ใกล้ยอด — ในงานจริงการเดาใหม่จะได้คำตอบใหม่ แต่ตัวจำลองนี้ใช้ seed คงที่ จึงได้ผลเดิมทุกครั้ง
              </p>
            </div>
          )}

          {mode === 'doe' && (
            <div>
              <p className="font-semibold text-slate-900">2² full factorial + center point (5 รัน)</p>
              <table className="mt-2 w-full text-left">
                <thead className="text-slate-500">
                  <tr>
                    <th className="py-1 font-medium">รัน</th>
                    <th className="py-1 font-medium">A</th>
                    <th className="py-1 font-medium">B</th>
                    <th className="py-1 font-medium">y</th>
                  </tr>
                </thead>
                <tbody>
                  {doeRuns.map((r) => (
                    <tr key={r.label} className="border-t border-slate-100">
                      <td className="py-1">{r.label}</td>
                      <td className="py-1 font-mono">{r.a > 0 ? '+' : r.a === 0 ? '0' : '−'}</td>
                      <td className="py-1 font-mono">{r.b > 0 ? '+' : r.b === 0 ? '0' : '−'}</td>
                      <td className="py-1 font-mono tabular-nums">{r.y.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <ul className="mt-2 space-y-1">
                <li>
                  effect A = {doeSummary.effectA >= 0 ? '+' : '−'}
                  {Math.abs(doeSummary.effectA).toFixed(2)}
                </li>
                <li>
                  effect B = {doeSummary.effectB >= 0 ? '+' : '−'}
                  {Math.abs(doeSummary.effectB).toFixed(2)}
                </li>
                <li>
                  curvature (center − เฉลี่ยมุม) = {doeSummary.curvature >= 0 ? '+' : '−'}
                  {Math.abs(doeSummary.curvature).toFixed(2)} → มีความโค้ง จึงควรขยับไปทางยอด
                </li>
              </ul>
              <p className="mt-2">
                ทิศทางที่ควรไป: {doeSummary.predictedBest.x > DOE_CENTER.x ? 'เพิ่ม A' : 'ลด A'} ·{' '}
                {doeSummary.predictedBest.z > DOE_CENTER.z ? 'เพิ่ม B' : 'ลด B'}
              </p>
            </div>
          )}

          {mode !== 'idle' && (
            <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
              ยอดจริง (วงกลมเขียว) อยู่ที่ y = {HILL_PEAK.y} ที่ (x {HILL_PEAK.x}, z {HILL_PEAK.z}) ·
              กลยุทธ์สุ่มเจอ {bestRandom.y.toFixed(1)} · DOE วัดได้สูงสุด {bestDoe.y.toFixed(1)} ที่จุดกลาง (ยังไม่ถึงยอด) · ค่าสูงสุดที่สุ่มเจอขึ้นกับโชค ส่วนสิ่งที่ DOE ให้เพิ่มคือ effect และทิศทางที่ซ้ำได้
            </p>
          )}
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-500">
        เส้นทางเป็นแบบจำลอง เนินเดียวกันทุกครั้ง (seed คงที่) เพื่อให้เทียบกันได้จริง
        · ระยะ half-step ของ DOE คือ ±{DOE_HALF.x} (A) และ ±{DOE_HALF.z} (B)
      </p>
    </div>
  );
}

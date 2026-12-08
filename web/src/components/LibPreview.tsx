import { useState } from 'react';
import { factorialEffects, meetsPpkTarget, PPK_TARGET, ppk } from '../lib/stats';
import { GAP_AFTER, GAP_BEFORE, GAP_LIMITS, PULL_STRENGTH } from '../lib/reference';

/**
 * ตัวอย่างตัวจำลองที่ต่อกับแกนกลางสูตรจริง (เฟส 1)
 * ใช้พิสูจน์ว่า lib/stats.ts ทำงานในเบราว์เซอร์ได้จริง ก่อนสร้างตัวจำลอง S01–S13 ในเฟส 2
 */
export default function LibPreview() {
  const [tab, setTab] = useState<'effects' | 'ppk'>('effects');
  const effects = factorialEffects(PULL_STRENGTH.runs, PULL_STRENGTH.y);
  const maxAbs = Math.max(...effects.terms.map((t) => Math.abs(t.effect)), 0.001);

  const ppkBefore = ppk(GAP_BEFORE, GAP_LIMITS.lsl, GAP_LIMITS.usl);
  const ppkAfter = ppk(GAP_AFTER, GAP_LIMITS.lsl, GAP_LIMITS.usl);

  return (
    <div>
      <div className="flex gap-2" role="tablist" aria-label="ตัวอย่างการคำนวณ">
        {(
          [
            ['effects', 'Effect ของ 2³ full factorial'],
            ['ppk', 'Ppk ของ capstone'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`rounded-lg px-3 py-2 text-sm font-medium ${
              tab === key ? 'bg-sky-700 text-white' : 'border border-slate-300 text-slate-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'effects' ? (
        <div className="mt-4">
          <p className="text-sm text-slate-600">
            ข้อมูล pull strength 8 รัน · ค่าเฉลี่ย {effects.mean.toFixed(3)} N
          </p>
          <ul className="mt-3 space-y-2">
            {effects.terms.map((t) => (
              <li key={t.name} className="flex items-center gap-2 text-sm">
                <span className="w-10 font-mono text-slate-700">{t.name}</span>
                <span className="h-3 flex-1 overflow-hidden rounded bg-slate-100">
                  <span
                    className={t.effect >= 0 ? 'block h-full bg-sky-600' : 'block h-full bg-rose-500'}
                    style={{ width: `${(Math.abs(t.effect) / maxAbs) * 100}%` }}
                  />
                </span>
                <span className="w-20 text-right font-mono tabular-nums text-slate-800">
                  {t.effect >= 0 ? '+' : '−'}
                  {Math.abs(t.effect).toFixed(3)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-slate-500">
            ค่าตรงกับ design/06_verification_targets.md (A = +10.625, B = +5.725, AB = +2.475)
          </p>
        </div>
      ) : (
        <div className="mt-4 text-sm text-slate-700">
          <table className="w-full text-left">
            <thead className="text-slate-500">
              <tr>
                <th className="py-1 font-medium">สถานะ</th>
                <th className="py-1 font-medium">Ppk</th>
                <th className="py-1 font-medium">เกณฑ์ AIAG ≥ {PPK_TARGET.AIAG}</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-slate-100">
                <td className="py-2">ก่อนปรับ</td>
                <td className="py-2 font-mono tabular-nums">{ppkBefore.toFixed(3)}</td>
                <td className="py-2 text-rose-600">
                  {meetsPpkTarget(ppkBefore, PPK_TARGET.AIAG) ? 'ผ่าน' : 'ยังไม่ผ่าน'}
                </td>
              </tr>
              <tr className="border-t border-slate-100">
                <td className="py-2">หลังปรับ</td>
                <td className="py-2 font-mono tabular-nums">{ppkAfter.toFixed(3)}</td>
                <td className="py-2 text-emerald-700">
                  {meetsPpkTarget(ppkAfter, PPK_TARGET.AIAG) ? 'ผ่าน' : 'ยังไม่ผ่าน'}
                </td>
              </tr>
            </tbody>
          </table>
          <p className="mt-3 text-xs text-slate-500">
            เกณฑ์ AIAG ≥ 1.67 / JEDEC ≥ 1.50 (เกณฑ์โรงงาน) · เทียบโดยปัดทศนิยม 2 ตำแหน่งก่อน (1.6686 → 1.67 ผ่าน) · Ppk คิดจาก SD ตัวอย่าง (n−1)
          </p>
        </div>
      )}
    </div>
  );
}

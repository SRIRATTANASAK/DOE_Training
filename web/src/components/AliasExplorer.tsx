import { useMemo, useState } from 'react';
import {
  aliasesOf,
  definingRelation,
  factorName,
  fullFactorial,
  resolution,
  termName,
  type Generator,
} from '../lib/stats';

const PRESETS: { key: string; label: string; k: number; p: number; generators: Generator[] }[] = [
  { key: '2^4-1', label: '2⁴⁻¹ · D = ABC (res IV)', k: 4, p: 1, generators: [{ factor: 3, from: [0, 1, 2] }] },
  { key: '2^5-1', label: '2⁵⁻¹ · E = ABCD (res V)', k: 5, p: 1, generators: [{ factor: 4, from: [0, 1, 2, 3] }] },
  {
    key: '2^5-2',
    label: '2⁵⁻² · D = AB, E = AC (res III)',
    k: 5,
    p: 2,
    generators: [
      { factor: 3, from: [0, 1] },
      { factor: 4, from: [0, 2] },
    ],
  },
  {
    key: '2^7-3',
    label: '2⁷⁻³ · E = ABC, F = BCD, G = ACD (res IV)',
    k: 7,
    p: 3,
    generators: [
      { factor: 4, from: [0, 1, 2] },
      { factor: 5, from: [1, 2, 3] },
      { factor: 6, from: [0, 2, 3] },
    ],
  },
];

const RES_MEANING: Record<number, string> = {
  3: 'resolution III — main effect ปนกับ interaction 2 ปัจจัย (ใช้คัดปัจจัยเท่านั้น)',
  4: 'resolution IV — main effect ไม่ปนกับ 2fi แต่ interaction 2 ปัจจัยปนกันเอง',
  5: 'resolution V — main effect และ interaction 2 ปัจจัยแยกออกจากกันได้',
};

export default function AliasExplorer() {
  const [presetKey, setPresetKey] = useState('2^4-1');
  const [genIndex, setGenIndex] = useState(0);

  const preset = PRESETS.find((p) => p.key === presetKey)!;
  const relation = useMemo(() => definingRelation(preset.generators), [preset.generators]);
  const res = resolution(preset.generators);
  const matrix = useMemo(() => designMatrixFor(preset.k, preset.generators), [preset.k, preset.generators]);

  const mainAliases = useMemo(
    () =>
      Array.from({ length: preset.k }, (_, f) => ({
        name: factorName(f),
        alias: aliasesOf([f], relation).map(termName),
      })),
    [preset.k, relation],
  );

  const selectedGen = preset.generators[Math.min(genIndex, preset.generators.length - 1)]!;
  const selectedAliases = aliasesOf([selectedGen.factor], relation).map(termName);

  return (
    <section className="my-8 rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-bold text-slate-900">S08 · Alias Explorer</h2>
      <p className="mt-1 text-sm text-slate-600">
        เลือกดีไซน์ แล้วดูว่า “main effect ที่คุณอ่านได้” จริง ๆ แล้วเป็นผลรวมของอะไรบ้าง — คำนวณจาก generator จริง ไม่ใช่ตารางสำเร็จรูป
      </p>

      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        {PRESETS.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => {
              setPresetKey(p.key);
              setGenIndex(0);
            }}
            className={`rounded-lg px-3 py-2 ${p.key === presetKey ? 'bg-sky-700 text-white' : 'bg-slate-100 text-slate-700'}`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_16rem]">
        <div>
          <p className="text-sm text-slate-700">
            <span className="font-semibold">defining relation:</span>{' '}
            <span className="font-mono text-xs">
              I = {relation.filter((w) => w.length > 0).map(termName).join(' = ')}
            </span>
          </p>
          <p className="mt-1 text-sm text-slate-700">
            <span className="font-semibold">resolution {res}</span> — {RES_MEANING[res] ?? 'resolution สูง'}
          </p>

          <div className="mt-3 overflow-x-auto">
            <table className="border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-200 px-2 py-1">รัน</th>
                  {Array.from({ length: preset.k }, (_, f) => (
                    <th key={f} className="border border-slate-200 px-2 py-1 font-mono">
                      {factorName(f)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matrix.map((row, i) => (
                  <tr key={i}>
                    <td className="border border-slate-200 px-2 py-0.5 text-slate-500">{i + 1}</td>
                    {row.map((v, f) => (
                      <td key={f} className="border border-slate-200 px-2 py-0.5 text-center font-mono">
                        {v > 0 ? '+1' : '−1'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-3 text-xs">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="font-semibold text-slate-900">main effect แต่ละตัวปนกับ</p>
            <ul className="mt-2 space-y-1">
              {mainAliases.map((m) => (
                <li key={m.name} className="font-mono">
                  <span className="font-semibold">{m.name}</span> = {m.alias.filter((a) => a !== m.name).join(' = ') || '—'}
                </li>
              ))}
            </ul>
          </div>

          {preset.generators.length > 0 ? (
            <div className="rounded-xl border border-slate-200 p-3">
              <label className="block">
                <span className="font-medium text-slate-800">ดู alias ของปัจจัยที่สร้างขึ้น</span>
                <select
                  value={genIndex}
                  onChange={(e) => setGenIndex(Number(e.target.value))}
                  className="mt-1 w-full rounded border border-slate-300 px-2 py-1"
                >
                  {preset.generators.map((g, i) => (
                    <option key={i} value={i}>
                      {factorName(g.factor)} = {g.from.map(factorName).join('')}
                    </option>
                  ))}
                </select>
              </label>
              <p className="mt-2 font-mono">
                {factorName(selectedGen.factor)} = {selectedAliases.filter((a) => a !== factorName(selectedGen.factor)).join(' = ')}
              </p>
            </div>
          ) : null}

          <div className="rounded-xl bg-amber-50 p-3 text-amber-900">
            จำนวนรัน = 2<sup>{preset.k - preset.p}</sup> = {matrix.length} (full จะใช้ {2 ** preset.k})
          </div>
        </div>
      </div>
    </section>
  );
}

/** สร้าง design matrix จาก generator: ปัจจัยฐาน = full factorial ของ k−p ตัว */
function designMatrixFor(k: number, generators: Generator[]): number[][] {
  const base = k - generators.length;
  const baseRuns = fullFactorial(base);
  return baseRuns.map((run) => {
    const row = [...run];
    for (const gen of generators) {
      row[gen.factor] = gen.from.reduce((acc, f) => acc * row[f]!, 1);
    }
    return row;
  });
}

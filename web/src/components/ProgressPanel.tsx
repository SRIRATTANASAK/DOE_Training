import { useEffect, useState } from 'react';
import { clearProgress, loadProgress, markLessonDone, progressPercent } from '../lib/progress';
import type { ModuleProgress } from '../lib/progress';

interface Props {
  /** บททั้งหมดของหลักสูตร ใช้คิด % ความคืบหน้า */
  lessonIds: string[];
  modules: { id: string; code: string; title: string; lessonIds: string[] }[];
}

/** แผงความคืบหน้า: อ่าน/เขียน localStorage ฝั่งเบราว์เซอร์เท่านั้น */
export default function ProgressPanel({ lessonIds, modules }: Props) {
  const [progress, setProgress] = useState<ModuleProgress | null>(null);

  useEffect(() => {
    setProgress(loadProgress());
  }, []);

  if (!progress) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
        กำลังอ่านความคืบหน้าในเครื่อง…
      </div>
    );
  }

  const percent = progressPercent(progress, lessonIds);
  const done = lessonIds.filter((id) => progress.lessons.includes(id)).length;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-slate-900">ความคืบหน้าของคุณ (เก็บในเครื่องนี้เท่านั้น)</p>
        <p className="text-sm text-slate-600">
          {done}/{lessonIds.length} บท · {percent}%
        </p>
      </div>
      <div
        className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label="ความคืบหน้าหลักสูตร DOE"
      >
        <div className="h-full rounded-full bg-sky-600" style={{ width: `${percent}%` }} />
      </div>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {modules.map((m) => {
          const moduleDone = m.lessonIds.filter((id) => progress.lessons.includes(id)).length;
          return (
            <li key={m.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
              <span className="text-slate-700">
                <span className="font-semibold text-slate-900">{m.code}</span> · {moduleDone}/
                {m.lessonIds.length} บท
              </span>
              {moduleDone === m.lessonIds.length && m.lessonIds.length > 0 ? (
                <span className="text-emerald-700">จบแล้ว</span>
              ) : (
                <span className="text-slate-500">ยังไม่จบ</span>
              )}
            </li>
          );
        })}
      </ul>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            const updated = markLessonDone(lessonIds[0] ?? 'demo');
            setProgress(updated);
          }}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50"
        >
          ทดสอบบันทึกความคืบหน้า
        </button>
        <button
          type="button"
          onClick={() => {
            clearProgress();
            setProgress(loadProgress());
          }}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50"
        >
          ล้างข้อมูลในเครื่อง
        </button>
      </div>
      <p className="mt-3 text-xs text-slate-500">
        ไม่มีข้อมูลส่งขึ้นเซิร์ฟเวอร์ · เปลี่ยนเครื่องหรือล้างเบราว์เซอร์แล้วความคืบหน้าจะหาย
      </p>
    </div>
  );
}

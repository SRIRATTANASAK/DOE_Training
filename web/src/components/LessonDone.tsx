import { useEffect, useState } from 'react';
import { loadProgress, markLessonDone, progressPercent } from '../lib/progress';

interface Props {
  lessonId: string;
  allLessonIds: string[];
}

/** ปุ่ม "อ่านจบแล้ว" + แถบความคืบหน้า (เขียน localStorage เท่านั้น) */
export default function LessonDone({ lessonId, allLessonIds }: Props) {
  const [done, setDone] = useState<boolean | null>(null);
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const progress = loadProgress();
    setDone(progress.lessons.includes(lessonId));
    setPercent(progressPercent(progress, allLessonIds));
  }, [lessonId, allLessonIds]);

  if (done === null) return null;

  return (
    <div className="no-print mt-8 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-900">
            {done ? 'บันทึกแล้วว่าอ่านบทนี้จบ' : 'อ่านจบแล้ว?'}
          </p>
          <p className="text-xs text-slate-500">ความคืบหน้าทั้งหลักสูตร {percent}% · เก็บในเครื่องนี้เท่านั้น</p>
        </div>
        <button
          type="button"
          disabled={done}
          onClick={() => {
            const next = markLessonDone(lessonId);
            setDone(next.lessons.includes(lessonId));
            setPercent(progressPercent(next, allLessonIds));
          }}
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:bg-emerald-200 disabled:text-emerald-900"
        >
          {done ? 'จบบทนี้แล้ว' : 'อ่านจบแล้ว'}
        </button>
      </div>
    </div>
  );
}

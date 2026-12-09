import { useEffect, useState } from 'react';
import { ALL_LESSONS, MODULES, TOTAL_LESSONS } from '../lib/course';
import { loadProgress, progressPercent, type ModuleProgress } from '../lib/progress';

const KEY_NAME = 'doe-training:name';

export default function CertificatePanel() {
  const [name, setName] = useState('');
  const [progress, setProgress] = useState<ModuleProgress | null>(null);

  useEffect(() => {
    setName(window.localStorage.getItem(KEY_NAME) ?? '');
    setProgress(loadProgress());
  }, []);

  const lessonIds = ALL_LESSONS.map((l) => l.id);
  const percent = progress ? progressPercent(progress, lessonIds) : 0;
  const done = progress ? progress.lessons.filter((id) => lessonIds.includes(id)).length : 0;

  const quizEntries = progress ? Object.entries(progress.quiz).filter(([id]) => lessonIds.includes(id)) : [];
  const quizCorrect = quizEntries.reduce((s, [, v]) => s + v.correct, 0);
  const quizTotal = quizEntries.reduce((s, [, v]) => s + v.total, 0);
  const quizPercent = quizTotal === 0 ? 0 : Math.round((quizCorrect / quizTotal) * 100);
  const allDone = done === TOTAL_LESSONS;
  const eligible = allDone && quizPercent >= 70 && name.trim().length > 1;

  const score = quizEntries.length === 0 ? 0 : Math.round((quizCorrect / quizTotal) * 100);
  const today = new Date();
  const dateText = today.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });

  function saveName(value: string) {
    setName(value);
    try {
      window.localStorage.setItem(KEY_NAME, value);
    } catch {
      /* โหมดส่วนตัว — ใช้ได้แต่ไม่บันทึก */
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">ใบประกาศจบหลักสูตร</h1>
      <p className="mt-2 text-sm text-slate-600">
        สร้างในเครื่องคุณเอง — ไม่มีข้อมูลส่งออกไปที่ใด · อ่านจบครบ {TOTAL_LESSONS} บท และทำ quiz เฉลี่ย ≥ 70% จึงออกใบประกาศได้
      </p>

      <div className="no-print mt-4 rounded-xl border border-slate-200 bg-white p-4">
        <label className="block text-sm">
          <span className="font-medium text-slate-800">ชื่อที่จะพิมพ์บนใบประกาศ</span>
          <input
            type="text"
            value={name}
            onChange={(e) => saveName(e.target.value)}
            placeholder="ชื่อ-นามสกุล"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>

        <dl className="mt-4 grid grid-cols-3 gap-3 text-center text-sm">
          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-xs text-slate-500">อ่านจบแล้ว</dt>
            <dd className="mt-1 text-xl font-semibold text-slate-900">
              {done}/{TOTAL_LESSONS}
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-xs text-slate-500">ความคืบหน้า</dt>
            <dd className="mt-1 text-xl font-semibold text-slate-900">{percent}%</dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-xs text-slate-500">quiz เฉลี่ย</dt>
            <dd className="mt-1 text-xl font-semibold text-slate-900">{quizPercent}%</dd>
          </div>
        </dl>

        {!eligible ? (
          <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            {allDone
              ? quizPercent >= 70
                ? 'ใส่ชื่อก่อนจึงจะออกใบประกาศได้'
                : `quiz เฉลี่ยยังไม่ถึง 70% (ตอนนี้ ${quizPercent}%) — ทำ quiz บทที่ยังไม่ผ่านซ้ำได้`
              : `ยังเรียนไม่ครบ — เหลืออีก ${TOTAL_LESSONS - done} บท (ทำ quiz ให้ครบทุกบทด้วย)`}
          </p>
        ) : (
          <button
            type="button"
            onClick={() => window.print()}
            className="mt-3 w-full rounded-lg bg-sky-700 px-4 py-2 font-semibold text-white hover:bg-sky-800"
          >
            พิมพ์ / บันทึกเป็น PDF
          </button>
        )}
      </div>

      <article
        className={`mt-6 rounded-2xl border-2 border-slate-800 bg-white p-8 text-center ${eligible ? '' : 'opacity-60'}`}
        aria-label="ใบประกาศจบหลักสูตร"
      >
        <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Certificate of completion</p>
        <h2 className="mt-3 text-xl font-bold text-slate-900">หลักสูตร Design of Experiments (DOE)</h2>
        <p className="mt-1 text-sm text-slate-600">สำหรับวิศวกรโรงงาน · 7 โมดูล {TOTAL_LESSONS} บท</p>

        <p className="mt-6 text-sm text-slate-600">ขอมอบให้</p>
        <p className="mt-1 text-2xl font-semibold text-slate-900">{name.trim() || '—'}</p>

        <p className="mt-6 text-sm text-slate-600">
          เรียนจบครบ {TOTAL_LESSONS} บท · คะแนน quiz เฉลี่ย {score}%
        </p>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-4 text-xs text-slate-600">
          <p>วันที่ {dateText}</p>
          <p>ตรวจสอบในเครื่องที่ออกใบประกาศนี้เท่านั้น</p>
        </div>

        <ul className="mt-6 flex flex-wrap justify-center gap-2 text-[11px] text-slate-500">
          {MODULES.map((m) => (
            <li key={m.slug} className="rounded bg-slate-100 px-2 py-1">
              {m.code} {m.title.split(' — ')[0]}
            </li>
          ))}
        </ul>
      </article>
    </div>
  );
}

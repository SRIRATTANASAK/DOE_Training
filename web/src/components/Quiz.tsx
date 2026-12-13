import { useMemo, useState } from 'react';
import { recordQuiz } from '../lib/progress';

export interface QuizQuestion {
  id: string;
  question: string;
  questionEn?: string;
  choices: string[];
  choicesEn?: string[];
  /** index ของคำตอบที่ถูก */
  answer: number;
  why: string;
  whyEn?: string;
}

interface Props {
  lessonId: string;
  questions: QuizQuestion[];
  bilingual?: boolean;
}

export default function Quiz({ lessonId, questions, bilingual = false }: Props) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [saved, setSaved] = useState<boolean | null>(null);

  const question = questions[index];
  const total = questions.length;
  const percent = useMemo(() => (total === 0 ? 0 : Math.round((score / total) * 100)), [score, total]);

  if (!question) return null;

  function choose(choice: number) {
    if (picked !== null) return;
    setPicked(choice);
    if (choice === question.answer) setScore((s) => s + 1);
  }

  function next() {
    if (index + 1 >= total) {
      const finalScore = score;
      setFinished(true);
      setSaved(recordQuiz(lessonId, finalScore, total) !== null);
      return;
    }
    setIndex((i) => i + 1);
    setPicked(null);
  }

  function restart() {
    setIndex(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
    setSaved(null);
  }

  if (finished) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-sm text-slate-600">
          เช็กความเข้าใจ · {lessonId}
          {bilingual && <span className="block text-xs text-slate-400">Check your understanding · {lessonId}</span>}
        </p>
        <p className="mt-1 text-2xl font-semibold text-slate-900">
          ได้ {score}/{total} ข้อ ({percent}%)
          {bilingual && <span className="block text-sm font-normal text-slate-500">Score {score}/{total} ({percent}%)</span>}
        </p>
        <p className="mt-2 text-sm text-slate-600">
          {percent >= 80
            ? 'ผ่านเกณฑ์บทนี้ (≥ 80%) — ไปบทถัดไปได้'
            : 'ยังไม่ถึง 80% — อ่านส่วนที่ผิดแล้วลองใหม่ได้ ไม่จำกัดจำนวนครั้ง'}
          {bilingual && (
            <span className="mt-0.5 block text-xs text-slate-500">
              {percent >= 80
                ? 'Passed this lesson (≥ 80%) — you can move to the next lesson'
                : 'Below 80% — review the parts you missed and try again, unlimited attempts'}
            </span>
          )}
        </p>
        {saved === false && (
          <p className="mt-2 text-sm text-amber-700">
            บันทึกคะแนนในเครื่องไม่ได้ (เบราว์เซอร์ปิดที่เก็บข้อมูล) — เรียนต่อได้ตามปกติ
            {bilingual && (
              <span className="mt-0.5 block text-xs text-amber-600">
                Could not save your score on this device (browser storage is off) — you can keep learning as usual
              </span>
            )}
          </p>
        )}
        <button
          type="button"
          onClick={restart}
          className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
        >
          {bilingual ? 'ทำใหม่ · Try again' : 'ทำใหม่'}
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between text-sm text-slate-500">
        <span>
          เช็กความเข้าใจ · {lessonId}
          {bilingual && <span className="block text-xs text-slate-400">Check your understanding · {lessonId}</span>}
        </span>
        <span>
          ข้อ {index + 1}/{total}
          {bilingual && <span className="ml-1.5 text-xs text-slate-400">· Question {index + 1}/{total}</span>}
        </span>
      </div>
      <p className="mt-2 text-lg font-medium text-slate-900">{question.question}</p>
      {bilingual && question.questionEn && (
        <p className="mt-0.5 text-sm text-slate-500">{question.questionEn}</p>
      )}
      <ul className="mt-4 space-y-2">
        {question.choices.map((choice, i) => {
          const isAnswer = i === question.answer;
          const isPicked = i === picked;
          const tone =
            picked === null
              ? 'border-slate-300 hover:bg-slate-50'
              : isAnswer
                ? 'border-emerald-500 bg-emerald-50'
                : isPicked
                  ? 'border-rose-400 bg-rose-50'
                  : 'border-slate-200 opacity-70';
          return (
            <li key={choice}>
              <button
                type="button"
                onClick={() => choose(i)}
                aria-pressed={isPicked}
                className={`w-full rounded-lg border px-4 py-3 text-left text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${tone}`}
              >
                <span className="mr-2 font-semibold text-slate-500">
                  {String.fromCharCode(65 + i)}
                </span>
                {choice}
                {bilingual && question.choicesEn?.[i] && (
                  <span className="mt-0.5 block text-xs text-slate-500">{question.choicesEn[i]}</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {picked !== null && (
        <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm text-slate-700">
          <p className="font-semibold text-slate-900">
            {picked === question.answer ? 'ถูกต้อง' : 'ยังไม่ถูก'}
            {bilingual && (
              <span className="ml-1.5 text-xs font-normal text-slate-500">
                · {picked === question.answer ? 'Correct' : 'Not quite'}
              </span>
            )}
          </p>
          <p className="mt-1">{question.why}</p>
          {bilingual && question.whyEn && (
            <p className="mt-1 text-xs text-slate-500">{question.whyEn}</p>
          )}
          <button
            type="button"
            onClick={next}
            className="mt-3 rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            {index + 1 >= total
              ? bilingual ? 'ดูผล · See result' : 'ดูผล'
              : bilingual ? 'ข้อถัดไป · Next' : 'ข้อถัดไป'}
          </button>
        </div>
      )}
    </div>
  );
}

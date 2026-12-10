/** ความคืบหน้าและคะแนนในเครื่องผู้เรียน (localStorage) — ไม่มี backend */

const KEY = 'doe-training:v1';

export interface ModuleProgress {
  /** บทที่อ่านจบแล้ว (id เช่น 'd3-2') */
  lessons: string[];
  /** จำนวนสไลด์ที่อ่านแล้วต่อบท */
  slidesRead?: Record<string, number>;
  /** คะแนน quiz ล่าสุดต่อบท */
  quiz: Record<string, { correct: number; total: number; at: string }>;
  /** อัปเดตล่าสุด */
  updatedAt: string | null;
}

export const EMPTY_PROGRESS: ModuleProgress = { lessons: [], slidesRead: {}, quiz: {}, updatedAt: null };

function storage(): Storage | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage;
  } catch {
    return null;
  }
}

export function loadProgress(): ModuleProgress {
  const store = storage();
  if (!store) return { ...EMPTY_PROGRESS };
  try {
    const raw = store.getItem(KEY);
    if (!raw) return { ...EMPTY_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<ModuleProgress>;
    return {
      lessons: Array.isArray(parsed.lessons) ? parsed.lessons : [],
      slidesRead: parsed.slidesRead && typeof parsed.slidesRead === 'object' ? parsed.slidesRead : {},
      quiz: parsed.quiz && typeof parsed.quiz === 'object' ? parsed.quiz : {},
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    };
  } catch {
    return { ...EMPTY_PROGRESS };
  }
}

export function saveProgress(progress: ModuleProgress): boolean {
  const store = storage();
  if (!store) return false;
  try {
    store.setItem(KEY, JSON.stringify({ ...progress, updatedAt: new Date().toISOString() }));
    return true;
  } catch {
    return false; // โหมดส่วนตัว/พื้นที่เต็ม — เรียนต่อได้แต่ไม่บันทึก
  }
}

export function markLessonDone(lessonId: string): ModuleProgress {
  const current = loadProgress();
  if (current.lessons.includes(lessonId)) return current;
  const next: ModuleProgress = { ...current, lessons: [...current.lessons, lessonId] };
  saveProgress(next);
  return next;
}

export function recordQuiz(
  lessonId: string,
  correct: number,
  total: number,
): ModuleProgress {
  const current = loadProgress();
  const next: ModuleProgress = {
    ...current,
    quiz: { ...current.quiz, [lessonId]: { correct, total, at: new Date().toISOString() } },
  };
  saveProgress(next);
  return next;
}

export function getSlidesRead(lessonId: string): number {
  const current = loadProgress();
  const val = current.slidesRead?.[lessonId];
  return typeof val === 'number' && Number.isFinite(val) ? val : 0;
}

export function recordSlidesRead(lessonId: string, count: number, maxSlides: number): number {
  const clamped = Math.max(0, Math.min(maxSlides, count));
  const current = loadProgress();
  const prev = current.slidesRead?.[lessonId] ?? 0;
  const nextCount = Math.min(maxSlides, Math.max(prev, clamped));
  if (nextCount === prev && current.slidesRead?.[lessonId] !== undefined) return nextCount;
  const next: ModuleProgress = {
    ...current,
    slidesRead: { ...(current.slidesRead ?? {}), [lessonId]: nextCount },
  };
  saveProgress(next);
  return nextCount;
}

export function clearProgress(): void {
  storage()?.removeItem(KEY);
}

/** ร้อยละความคืบหน้าของทั้งหลักสูตร (นับเฉพาะบทที่มีในรายการที่ให้มา) */
export function progressPercent(progress: ModuleProgress, lessonIds: string[]): number {
  if (lessonIds.length === 0) return 0;
  const done = lessonIds.filter((id) => progress.lessons.includes(id)).length;
  return Math.round((done / lessonIds.length) * 100);
}

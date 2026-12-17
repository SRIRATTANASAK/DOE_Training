/**
 * Screen reference code helpers for DOE lesson player.
 * Format: D<module>L<lesson>-S<2-digit-screen>, e.g. D3L3-S02, D0L1-S01.
 */

export function formatDoeLessonCode(lessonIdOrNumber: string): string {
  const raw = lessonIdOrNumber.trim();
  const match = raw.match(/^d?(\d+)[.-](\d+)$/i);
  if (match) {
    return `D${match[1]}L${match[2]}`;
  }
  return raw.toUpperCase();
}

export function formatDoeScreenCode(lessonIdOrNumber: string, slideNumber: number): string {
  const lessonCode = formatDoeLessonCode(lessonIdOrNumber);
  const num = Math.max(1, Math.floor(slideNumber));
  const padded = String(num).padStart(2, '0');
  return lessonCode ? `${lessonCode}-S${padded}` : `S${padded}`;
}

export function formatDoeHeaderCode(lessonIdOrNumber: string, slideNumber: number): string {
  const lessonCode = formatDoeLessonCode(lessonIdOrNumber);
  const screenCode = formatDoeScreenCode(lessonIdOrNumber, slideNumber);
  return lessonCode ? `${lessonCode} / ${screenCode}` : screenCode;
}

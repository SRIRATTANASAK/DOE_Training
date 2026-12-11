/**
 * บทบรรยายต้องอยู่ในสำนวนเดียวกับ SPC (กฎใน narration/STYLE_SPC.md)
 * ตรวจทุกหน้าจอของทุกบท: ความยาว ขึ้นต้น วลีต้องห้าม และความยาวที่ใช้เดินแถบเวลา
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

type Entry = {
  index: number;
  title: string;
  displayScriptTh: string;
  ttsCleanTh: string;
  seconds: number;
  audioId: string;
  audioFile: string;
};

const DIR = join(process.cwd(), 'src', 'data', 'narration');
const files = readdirSync(DIR).filter((name) => name.endsWith('.json'));
const lessons = files.map((name) => ({
  name,
  ...(JSON.parse(readFileSync(join(DIR, name), 'utf8')) as { lesson: string; screens: Entry[] }),
}));
const all = lessons.flatMap((lesson) => lesson.screens.map((screen) => ({ lesson: lesson.lesson, screen })));

const FORBIDDEN = [
  'ดูภาพและตารางบนหน้าจอประกอบคำอธิบาย',
  'ตัวเลขทั้งหมดอยู่ในตารางบนหน้าจอ',
  'หน้านี้เป็นตัวจำลอง',
  'หน้านี้จะ',
];

describe('บทบรรยายโทน SPC', () => {
  it('มีครบทุกบทและครบ 142 หน้าจอ', () => {
    expect(files.length).toBe(17);
    expect(all.length).toBe(142);
  });

  it('ทุกหน้าใช้งหัสและพาธไฟล์เสียงที่สม่ำเสมอ', () => {
    for (const { lesson, screen } of all) {
      expect(screen.audioId).toMatch(/^AUD-\d{2}-\d{2}$/);
      expect(screen.audioFile).toBe(`/audio/${lesson}/${screen.audioId}.mp3`);
    }
  });

  /* ปะป๊าสั่ง 11 ธ.ค. 2026: ความยาวบทพูดไม่จำกัด ให้พิจารณาตามเนื้อหาจริง
     จึงตรวจเพียงว่าบทไม่ว่างและยาวพอที่จะอ่านออกเสียงได้ */
  it('บทพูดมีความยาวพอที่จะอ่านออกเสียงได้ (ไม่จำกัดความยาวสูงสุด)', () => {
    const short = all.filter(({ screen }) => screen.displayScriptTh.length < 80);
    expect(short.map(({ lesson, screen }) => `${lesson}#${screen.index + 1}`)).toHaveLength(0);
  });

  it('ไม่ขึ้นต้นด้วยชื่อหน้าจอ และไม่มีวลีหุ่นยนต์', () => {
    /* A spoken topic phrase may open a screen ("สูตรเดียวที่ต้องจำ …"), but a
       bare recital of the page label with nothing after it is not allowed. */
    const recites = all.filter(({ screen }) => {
      const title = screen.title.replace(/^[\d.]+\s*/, '').trim();
      const script = screen.displayScriptTh;
      const terse = screen.index > 0 && title.length > 8 && script.startsWith(title) && script.length - title.length < 25;
      return terse || /^หน้านี้|^หน้า \d/.test(script);
    });
    const filler = all.filter(({ screen }) => FORBIDDEN.some((phrase) => screen.displayScriptTh.includes(phrase)));
    expect(recites.map(({ lesson, screen }) => `${lesson}#${screen.index + 1}`)).toHaveLength(0);
    expect(filler.map(({ lesson, screen }) => `${lesson}#${screen.index + 1}`)).toHaveLength(0);
  });

  it('บทพูดบรรยายมีทุกหน้า และความยาววินาทีสอดคล้องกับจำนวนตัวอักษร', () => {
    for (const { screen } of all) {
      expect(screen.displayScriptTh.trim().length).toBeGreaterThan(0);
      expect(screen.ttsCleanTh.trim().length).toBeGreaterThan(0);
      expect(screen.seconds).toBeGreaterThanOrEqual(6);
      expect(screen.seconds).toBeLessThanOrEqual(150);
      expect(Math.abs(screen.seconds - screen.displayScriptTh.length / 12)).toBeLessThan(1.5);
    }
  });

  it('บทสำหรับ TTS ไม่เหลือตัวเลข แต่อ่านเป็นคำแล้ว', () => {
    const leftOver = all.filter(({ screen }) => /(?<![A-Za-z0-9])\d+(?![A-Za-z])/.test(screen.ttsCleanTh));
    expect(leftOver.map(({ lesson, screen }) => `${lesson}#${screen.index + 1}`)).toHaveLength(0);
  });
});

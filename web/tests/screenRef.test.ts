import { describe, expect, it } from 'vitest';
import {
  formatDoeHeaderCode,
  formatDoeLessonCode,
  formatDoeScreenCode,
} from '../src/lib/screenRef';

describe('DOE screen reference code', () => {
  it('formats lesson codes from lessonId or lessonNumber', () => {
    expect(formatDoeLessonCode('d3-3')).toBe('D3L3');
    expect(formatDoeLessonCode('3-3')).toBe('D3L3');
    expect(formatDoeLessonCode('3.3')).toBe('D3L3');
    expect(formatDoeLessonCode('0.1')).toBe('D0L1');
    expect(formatDoeLessonCode('d0-1')).toBe('D0L1');
  });

  it('formats full screen codes with 2-digit zero-padded slide number', () => {
    expect(formatDoeScreenCode('d3-3', 2)).toBe('D3L3-S02');
    expect(formatDoeScreenCode('0.1', 1)).toBe('D0L1-S01');
    expect(formatDoeScreenCode('3.3', 12)).toBe('D3L3-S12');
  });

  it('formats header badge text', () => {
    expect(formatDoeHeaderCode('d3-3', 2)).toBe('D3L3 / D3L3-S02');
    expect(formatDoeHeaderCode('0.1', 1)).toBe('D0L1 / D0L1-S01');
  });
});

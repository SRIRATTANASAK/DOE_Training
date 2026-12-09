/**
 * S04 — DOE Cube: เรขาคณิตของลูกบาศก์ 2³ (หรือ 2^k ย่อ) + สีตามค่าผลตอบ
 * ฟังก์ชันบริสุทธิ์ ไม่ผูกกับ React เพื่อให้เทสต์ได้
 */

export interface CodedPoint {
  /** ระดับ coded ของแต่ละปัจจัย (−1 / 0 / +1) */
  coded: number[];
  y: number;
}

/** มุมทั้ง 8 ของลูกบาศก์ 3 ปัจจัย เรียงตามแบบแผนมาตรฐาน (A เร็วสุด) */
export function cubeCorners(): CodedPoint[] {
  const out: CodedPoint[] = [];
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      for (const c of [-1, 1]) {
        out.push({ coded: [a, b, c], y: Number.NaN });
      }
    }
  }
  return out;
}

export interface Projected {
  x: number;
  y: number;
  /** ระยะลึก: ค่ามาก = อยู่ใกล้ผู้ชม (ใช้เรียงลำดับการวาด) */
  depth: number;
}

/**
 * ฉายจุด 3 มิติแบบ dimetric ลงจอ SVG (หน่วย: px ในกรอบอ้างอิง)
 * viewDeg = หมุนรอบแกนตั้ง (0 = เห็น A ไปทางขวา, C ไปทางลึก)
 */
export function projectPoint(coded: number[], viewDeg: number): Projected {
  const [a = 0, b = 0, c = 0] = coded;
  const t = (viewDeg * Math.PI) / 180;
  const cos = Math.cos(t);
  const sin = Math.sin(t);

  // หมุนรอบแกนตั้ง (b คงที่)
  const xr = a * cos - c * sin;
  const zr = a * sin + c * cos;

  const scale = 46;
  const flatten = 0.5; // มุมกดลงเพื่อให้เห็นความลึก
  return {
    x: xr * scale,
    y: -(b * scale) + zr * scale * flatten,
    depth: zr,
  };
}

/** สีตามค่าผลตอบ: ต่ำ = ฟ้า, สูง = ส้ม (ใช้ HSL เพื่อให้อ่านง่ายบนมือถือ) */
export function responseColor(value: number, min: number, max: number): string {
  const span = max - min || 1;
  const t = Math.min(1, Math.max(0, (value - min) / span));
  const hue = 205 - 185 * t; // 205 (ฟ้า) → 20 (ส้ม)
  return `hsl(${hue.toFixed(0)} 78% ${(45 + 8 * (1 - Math.abs(t - 0.5) * 2)).toFixed(0)}%)`;
}

/** ความโค้ง = ค่าเฉลี่ย center − ค่าเฉลี่ยมุม (ค่าบวก = กลางสูงกว่ามุม) */
export function curvature(cornerValues: number[], centerValues: number[]): number {
  if (cornerValues.length === 0 || centerValues.length === 0) {
    throw new RangeError('curvature: ต้องมีทั้งค่ามุมและค่า center');
  }
  const avg = (xs: number[]) => xs.reduce((s, v) => s + v, 0) / xs.length;
  return avg(centerValues) - avg(cornerValues);
}

/** ตัดสินว่าความโค้งนี้ "ควรกังวล" ไหม เมื่อเทียบกับ noise ที่วัดได้ */
export function curvatureVerdict(value: number, noiseSd: number): 'negligible' | 'mild' | 'strong' {
  const ratio = Math.abs(value) / (noiseSd || 1);
  if (ratio < 1.5) return 'negligible';
  if (ratio < 4) return 'mild';
  return 'strong';
}

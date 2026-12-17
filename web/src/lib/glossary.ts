/** อภิธานศัพท์ DOE — ใช้ในหน้า /glossary (ค้นได้ทั้งไทยและอังกฤษ) */

export interface GlossaryTerm {
  term: string;
  th: string;
  meaning: string;
  module: string;
}

export const GLOSSARY: GlossaryTerm[] = [
  { term: '2^k factorial', th: 'แฟกทอเรียล 2 ระดับ', meaning: 'การทดลองที่วางทุกปัจจัยไว้ 2 ระดับ (ต่ำ/สูง) แล้วรันทุก combination — k ปัจจัย = 2^k รัน', module: 'D3' },
  { term: 'coding', th: 'การแปลงเป็นระดับ coded', meaning: 'แปลงหน่วยจริงเป็น −1 (ต่ำ) / 0 (กลาง) / +1 (สูง) เพื่อให้เทียบ effect ระหว่างปัจจัยต่างหน่วยได้', module: 'D3' },
  { term: 'contrast', th: 'ผลต่างถ่วงน้ำหนัก', meaning: '(ผลรวม y ฝั่ง +1) − (ผลรวม y ฝั่ง −1) ของปัจจัยหนึ่ง ใช้คำนวณ effect', module: 'D3' },
  { term: 'effect', th: 'ขนาดผลของปัจจัย', meaning: 'contrast ÷ (n/2) — บอกว่าเปลี่ยนจากต่ำไปสูงแล้วผลตอบเปลี่ยนเท่าไร (เท่ากับ 2 × สัมประสิทธิ์)', module: 'D3' },
  { term: 'interaction', th: 'ปฏิสัมพันธ์', meaning: 'ผลของปัจจัยหนึ่งขึ้นกับอีกระดับของอีกปัจจัย — เห็นได้จากเส้น interaction plot ที่ไม่ขนานกัน', module: 'D3' },
  { term: 'center point', th: 'จุดกลาง', meaning: 'รันที่ทุกปัจจัยอยู่ระดับกลาง ใช้ตรวจความโค้งและประมาณสัญญาณรบกวน (pure error)', module: 'D2' },
  { term: 'curvature', th: 'ความโค้ง', meaning: 'ผลต่างระหว่างค่าเฉลี่ย center กับค่าเฉลี่ยมุม — บอกว่าพื้นผิวเบี้ยวออกจากระนาบ', module: 'D2' },
  { term: 'replicate', th: 'การรันซ้ำ', meaning: 'รันเงื่อนไขเดิมซ้ำเพื่อให้ได้ค่าประมาณสัญญาณรบกวนและเพิ่มความน่าเชื่อถือ', module: 'D2' },
  { term: 'randomization', th: 'การสุ่มลำดับ', meaning: 'สุ่มลำดับการรันเพื่อกัน bias จากสิ่งที่ค่อย ๆ เปลี่ยนตามเวลา (อุณหภูมิห้อง การสึกของเครื่อง)', module: 'D2' },
  { term: 'blocking', th: 'การแบ่งบล็อก', meaning: 'จัดกลุ่มรันที่อยู่ในสภาวะเดียวกัน (ล็อต/กะ/เครื่อง) แล้ววิเคราะห์ผลของบล็อกแยกออกจากปัจจัยที่ศึกษา', module: 'D2' },
  { term: 'nuisance factor', th: 'ตัวแปรกวน', meaning: 'ตัวแปรที่เราไม่ได้สนใจแต่มีผลต่อผลตอบ เช่น ล็อตวัตถุดิบ หรือคนเดินเครื่อง', module: 'D2' },
  { term: 'OFAT', th: 'ทดลองทีละปัจจัย', meaning: 'One Factor At a Time — เปลี่ยนทีละตัวจากจุดฐาน มองไม่เห็น interaction และชี้จุดที่ดีที่สุดผิดเมื่อมี interaction แรง', module: 'D1' },
  { term: 'fractional factorial', th: 'แฟกทอเรียลบางส่วน', meaning: 'ใช้เพียงครึ่ง/เสี้ยวของมุมทั้งหมด โดยกำหนดปัจจัยใหม่จากผลคูณของปัจจัยฐาน — ลดรันแลกกับการปนกันของ effect', module: 'D4' },
  { term: 'generator', th: 'ตัวสร้าง (generator)', meaning: 'สมการที่กำหนดปัจจัยใหม่ เช่น D = ABC ทำให้เกิด defining relation', module: 'D4' },
  { term: 'defining relation', th: 'ความสัมพันธ์นิยาม', meaning: 'รายการคำที่เท่ากับ I (identity) เช่น I = ABCD ใช้ตรวจ alias ทุกตัวของดีไซน์', module: 'D4' },
  { term: 'alias / confounding', th: 'การปนกัน', meaning: 'สอง effect ที่คำนวณได้ค่าเดียวกันเพราะคอลัมน์เหมือนกันทุกแถว — แยกจากข้อมูลชุดนี้ไม่ได้', module: 'D4' },
  { term: 'resolution III / IV / V', th: 'ระดับความละเอียดของดีไซน์', meaning: 'III = main effect ปนกับ 2fi · IV = main effect ปลอด 2fi แต่ 2fi ปนกัน · V = main effect และ 2fi แยกกันได้', module: 'D4' },
  { term: 'foldover', th: 'รันชุดกลับเครื่องหมาย', meaning: 'รันชุดเดิมโดยกลับเครื่องหมายทุกคอลัมน์ แล้วรวมกับชุดแรกเพื่อแยก main effect ออกจาก 2fi', module: 'D4' },
  { term: 'screening', th: 'การคัดปัจจัย', meaning: 'ใช้ดีไซน์เล็ก ๆ คัดปัจจัยจำนวนมากให้เหลือไม่กี่ตัว — เป็นการคัด ไม่ใช่การสรุป', module: 'D4' },
  { term: 'RSM', th: 'วิธีพื้นผิวผลตอบ', meaning: 'Response Surface Methodology — ใช้แบบจำลองกำลังสองหาจุดที่ผลตอบดีที่สุดภายในช่วงทดลอง', module: 'D5' },
  { term: 'CCD', th: 'เซ็นทรัลคอมโพสิตดีไซน์', meaning: 'ดีไซน์สำหรับ fit กำลังสอง: factorial + axial (±1.414) + center', module: 'D5' },
  { term: 'contour plot', th: 'กราฟเส้นชั้นความสูง', meaning: 'เส้นที่ค่าผลตอบเท่ากันทุกจุด ใช้เห็นพื้นผิวทั้งใบและทิศทางที่ลาดชันที่สุด', module: 'D5' },
  { term: 'grid search', th: 'การค้นบนตาราง', meaning: 'หาค่าที่ดีที่สุดโดยคำนวณทุกจุดบนตาราง (เช่น 41×41) — ผลเป็นค่าประมาณ ละเอียดตามจำนวนจุด', module: 'D5' },
  { term: 'desirability', th: 'ค่าความพึงพอใจ', meaning: 'คะแนน 0–1 ที่แปลงหลายเป้าหมายให้เทียบกันได้ แล้วถ่วงน้ำหนักรวมเป็นคะแนนเดียว', module: 'D5' },
  { term: 'confirm run', th: 'การรันยืนยัน', meaning: 'รันใหม่ที่จุดที่เลือก เพื่อตรวจว่าแบบจำลองทำนายได้จริงก่อนปรับไลน์', module: 'D5' },
  { term: 'prediction interval', th: 'ช่วงทำนาย', meaning: 'ช่วงที่ค่าจริงควรอยู่ในนั้น (±2SD) — ต้องรายงานคู่กับค่าทำนายเสมอ', module: 'D5' },
  { term: 'Cpk(JEDEC)', th: 'ดัชนีสมรรถนะกระบวนการ (JEDEC)', meaning: 'ดัชนีที่ AIAG เรียก Ppk ใช้ SD รวมทั้งชุด (min(USL − x̄, x̄ − LSL) ÷ (3·SD)) เกณฑ์ ≥ 1.50', module: 'D6' },
  { term: 'Cpk(AIAG)', th: 'ดัชนีความสามารถกระบวนการ (AIAG)', meaning: 'ใช้ SD ภายในกลุ่ม (within) แทน SD รวมทั้งชุด เกณฑ์ ≥ 1.67', module: 'D6' },
  { term: 'out of spec', th: 'หลุดสเปก', meaning: 'ค่าที่อยู่นอกขอบ LSL/USL — คาดการณ์ได้จากพื้นที่ใต้กราฟปกติ ไม่ใช่จากการนับตัวอย่าง', module: 'D6' },
  { term: 'baseline', th: 'ค่าฐานก่อนปรับ', meaning: 'การวัดสถานะปัจจุบันก่อนเริ่ม DOE เพื่อรู้ว่าปัญหาคือเยื้องศูนย์หรือกระจายตัว และใช้เทียบผลหลังปรับ', module: 'D6' },
];

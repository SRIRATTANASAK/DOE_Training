import type { ReactNode } from 'react';

interface Props {
  /** id ใช้ทำ anchor เช่น #sim-cube เพื่อลิงก์ตรงจากห้องเรียน */
  id: string;
  title: string;
  /** คำอธิบาย 1–3 บรรทัดว่าผู้เรียนต้องทำอะไร */
  instruction: string;
  /** คำอธิบายภาพสำหรับผู้อ่านหน้าจอ (กราฟทุกตัวต้องมี) */
  description?: string;
  children: ReactNode;
  /** ตารางข้อมูลสำรองเมื่ออ่านกราฟไม่ได้ */
  fallbackTable?: ReactNode;
}

/**
 * กรอบมาตรฐานของตัวจำลองทุกตัว
 * - หัวข้อ + anchor สำหรับลิงก์ตรง
 * - คำอธิบายสำหรับ assistive tech
 * - ช่องเสียบตารางข้อมูลสำรอง
 */
export default function SimFrame({
  id,
  title,
  instruction,
  description,
  children,
  fallbackTable,
}: Props) {
  const describedBy = description ? `${id}-desc` : undefined;
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      aria-describedby={describedBy}
      className="scroll-mt-20 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6"
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-sky-700">ตัวจำลอง</p>
      <h3 id={`${id}-title`} className="mt-1 text-xl font-semibold text-slate-900">
        {title}
      </h3>
      <p className="mt-2 text-sm text-slate-600">{instruction}</p>
      {description && (
        <p id={`${id}-desc`} className="mt-2 text-sm text-slate-500">
          {description}
        </p>
      )}
      <div className="mt-4">{children}</div>
      {fallbackTable && (
        <details className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
          <summary className="cursor-pointer font-medium">ตารางข้อมูลสำรอง</summary>
          <div className="mt-2 overflow-x-auto">{fallbackTable}</div>
        </details>
      )}
    </section>
  );
}

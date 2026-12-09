/** ตัวช่วยสร้างลิงก์ภายในเว็บให้ทำงานใต้ base path ของ GitHub Pages */

export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${base}${clean}`;
}

/** /module/d1/1-2 — เลขบทใช้รูปแบบ 1-2 (แทน 1.2) เพื่อให้ URL สะอาด */
export function lessonPath(moduleSlug: string, number: string): string {
  return withBase(`/module/${moduleSlug}/${number.replace('.', '-')}`);
}

export function modulePath(slug: string, hash?: string): string {
  return withBase(`/module/${slug}${hash ? `#${hash.replace(/^#/, '')}` : ''}`);
}

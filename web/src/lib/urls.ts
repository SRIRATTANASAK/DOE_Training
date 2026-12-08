/** ตัวช่วยสร้างลิงก์ภายในเว็บให้ทำงานใต้ base path ของ GitHub Pages */

export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${base}${clean}`;
}

export function modulePath(slug: string, hash?: string): string {
  return withBase(`/module/${slug}${hash ? `#${hash.replace(/^#/, '')}` : ''}`);
}

import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * บทเรียน 1 บท = 1 ไฟล์ .mdx
 * - เนื้อหา (บล็อก 1–8) อยู่ในตัว MDX
 * - วัตถุประสงค์ / quiz / คำสำคัญ อยู่ใน frontmatter เพื่อให้หน้าเว็บสร้างจากข้อมูลได้
 */
const lessons = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/lessons' }),
  schema: z.object({
    moduleSlug: z.enum(['d0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6']),
    number: z.string(),
    title: z.string(),
    minutes: z.number(),
    hook: z.string(),
    objectives: z.array(z.string()).min(3).max(4),
    keywords: z.array(z.string()).default([]),
    summary: z.array(z.string()).min(2),
    quiz: z
      .array(
        z.object({
          id: z.string(),
          question: z.string(),
          choices: z.array(z.string()).min(3).max(5),
          answer: z.number().int().min(0),
          why: z.string(),
        }),
      )
      .min(5),
  }),
});

export const collections = { lessons };

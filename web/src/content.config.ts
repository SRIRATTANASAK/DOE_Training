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
    hookEn: z.string().optional(),
    objectives: z.array(z.string()).min(3).max(4),
    objectivesEn: z.array(z.string()).optional(),
    keywords: z.array(z.string()).default([]),
    summary: z.array(z.string()).min(2),
    summaryEn: z.array(z.string()).optional(),
    quiz: z
      .array(
        z.object({
          id: z.string(),
          question: z.string(),
          questionEn: z.string().optional(),
          choices: z.array(z.string()).min(3).max(5),
          choicesEn: z.array(z.string()).optional(),
          answer: z.number().int().min(0),
          why: z.string(),
          whyEn: z.string().optional(),
        }),
      )
      .min(5),
  }),
});

export const collections = { lessons };

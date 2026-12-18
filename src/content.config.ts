import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    date: z.union([z.date(), z.iso.date().transform((value) => new Date(value))]),
    tags: z.array(z.string().trim().min(1).regex(/^[\p{L}\p{N}][\p{L}\p{N} .+#_-]*$/u)).default([]),
    draft: z.boolean().default(true),
  }),
});

export const collections = { posts };

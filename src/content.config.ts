import { defineCollection } from 'astro:content'
import { z } from 'zod'
import { glob } from 'astro/loaders'

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      /** Quoted 'YYYY-MM' (or 'YYYY-MM-DD'); orders the projects, newest first */
      published: z
        .string()
        .regex(/^\d{4}-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?$/, "Use 'YYYY-MM' or 'YYYY-MM-DD'")
        .transform((value) => new Date(value)),
      /** A project with its own website links there and gets no page on this site */
      url: z.url().optional(),
      repo: z.url().optional(),
      tagline: z.string().optional(),
      /** Any CSS color: tints the placeholder icon when no `icon` is set */
      color: z.string().optional(),
      icon: image().optional(),
      /** `srcDark` replaces `src` in dark mode */
      screenshots: z
        .array(z.object({ src: image(), srcDark: image().optional(), alt: z.string() }))
        .default([]),
      platform: z.string().optional(),
      status: z.enum(['active', 'wip', 'archived']).optional(),
      stack: z.array(z.string()).default([]),
      features: z.array(z.object({ title: z.string(), text: z.string() })).default([]),
      changelog: z
        .array(
          z.object({
            version: z.string(),
            date: z.coerce.date(),
            notes: z.array(z.string()).min(1)
          })
        )
        .default([])
    })
})

export const collections = { projects }

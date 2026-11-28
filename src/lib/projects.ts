import type { CollectionEntry } from 'astro:content'

type Project = CollectionEntry<'projects'>

/** Sort comparator: most recently published project first, then by title */
export const byNewest = (a: Project, b: Project) =>
  b.data.published.getTime() - a.data.published.getTime() ||
  a.data.title.localeCompare(b.data.title)

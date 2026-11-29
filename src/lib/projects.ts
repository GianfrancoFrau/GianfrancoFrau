import type { CollectionEntry } from 'astro:content'

type Project = CollectionEntry<'projects'>

/** Sort comparator: most recently published project first, then by title */
export const byNewest = (a: Project, b: Project) =>
  b.data.published.getTime() - a.data.published.getTime() ||
  a.data.title.localeCompare(b.data.title)

/** Projects with their own website link there; only the others get a page on this site */
export const hasPage = (project: Project) => !project.data.url

/** Attributes for a link to the project: its website in a new tab, else its page here */
export const projectLink = (project: Project) =>
  project.data.url
    ? { href: project.data.url, target: '_blank', rel: 'noopener noreferrer' }
    : { href: `/projects/${project.id}/` }

import { projects, type Project, type ProjectSlug } from '@src/data/projects';

// Counts and measurements are set in numerals everywhere, with thousands grouped.
export const count = (value: number) => value.toLocaleString('en-US');

export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export const projectBySlug = (slug: ProjectSlug): Project => {
  const project = projects.find(item => item.slug === slug);
  if (!project) throw new Error(`No project "${slug}" in src/data/projects.ts`);
  return project;
};

import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// @TODO: first post "The bottleneck was not the router" from the Blogs canvas
const writing = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
  schema: z.object({
    // title goes into <title>, feeds and the cards, where search phrasing helps; displayTitle,
    // when set, is the headline a person reads on the page.
    title: z.string(),
    displayTitle: z.string().optional(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { writing };

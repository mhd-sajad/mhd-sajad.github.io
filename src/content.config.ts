import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const base = './src/content';
const text = z.string().trim().min(1);
const webLink = z.strictObject({ label: text, url: z.url() });

const site = defineCollection({
  loader: glob({ pattern: 'site.json', base }),
  schema: z.strictObject({
    name: text,
    shortName: text,
    jobTitle: text,
    seo: z.strictObject({ title: text, description: text, imageAlt: text }),
    nav: z.array(z.strictObject({ label: text, href: z.string().startsWith('/#') })).min(1),
    hero: z.strictObject({
      nameLines: z.tuple([text, text]),
      pitch: text,
      intro: text,
      projectsButton: text,
    }),
    cv: z.strictObject({ label: text, file: z.string().regex(/^\/.+\.pdf$/) }),
    contact: z.strictObject({ heading: text, email: z.email(), links: z.array(webLink).min(1) }),
    notFound: z.strictObject({ title: text, message: text, homeLink: text }),
    labels: z.strictObject({
      skipLink: text,
      backToTop: text,
      switchToLight: text,
      switchToDark: text,
      newTab: text,
    }),
  }),
});

const about = defineCollection({
  loader: glob({ pattern: 'about.md', base }),
  schema: z.strictObject({ title: text }),
});

const path = defineCollection({
  loader: glob({ pattern: 'path.json', base }),
  schema: z.strictObject({
    title: text,
    stops: z.array(z.strictObject({ date: text, title: text, text })).min(1),
  }),
});

const skills = defineCollection({
  loader: glob({ pattern: 'skills.json', base }),
  schema: z.strictObject({
    title: text,
    // One band for each of the five ribbon colours.
    bands: z.array(z.strictObject({ title: text, items: text })).length(5),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: `${base}/projects` }),
  schema: ({ image }) =>
    z.strictObject({
      title: text,
      order: z.number().int(),
      lead: text,
      builtWith: text,
      image: image(),
      imageAlt: text,
      links: z.array(webLink.extend({ primary: z.boolean().default(false) })).min(1),
      note: text.optional(),
      tone: z.enum(['accent', 'dark', 'sky', 'pale']),
    }),
});

const otherProjects = defineCollection({
  loader: glob({ pattern: 'other-projects.json', base }),
  schema: z.strictObject({
    title: text,
    projects: z.array(z.strictObject({ title: text, url: z.url(), text })).min(1),
  }),
});

export const collections = { site, about, path, skills, projects, otherProjects };

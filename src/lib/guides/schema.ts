// The guides' shapes: a guide file's front matter (data/curated/guides/<slug>.md) and what the build writes
// for the app (public/data/guides.json). docs/specs/guides-and-calendar.md has the rules.
import { z } from 'zod';
import { commonsFile, image, slug } from '../catalogue/schema.ts';

const bg = z.string().trim().min(1, 'the Bulgarian text is missing');

export const curatedGuide = z.object({
  title: bg,
  /** One line, under the title in the list of guides. */
  summary: bg,
  /** Its place in the list of guides, as in the plan. */
  order: z.number().int().min(1).max(12),
  appliesToClasses: z.array(slug).default([]),
  months: z.array(z.number().int().min(1).max(12)).default([]),
  /** Catalogue rose ids, shown as cards at the end ("Рози по темата"). */
  roses: z.array(slug).default([]),
  images: z.array(z.object({ file: commonsFile, caption: bg }).strict()).default([]),
}).strict();

const span = z.object({
  text: z.string().min(1),
  bold: z.literal(true).optional(),
  guide: slug.optional(),
}).strict();

export const block = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('heading'), level: z.union([z.literal(2), z.literal(3)]), spans: z.array(span) }).strict(),
  z.object({ kind: z.literal('paragraph'), spans: z.array(span) }).strict(),
  z.object({ kind: z.literal('list'), ordered: z.boolean(), items: z.array(z.array(span)) }).strict(),
  z.object({ kind: z.literal('image'), image: z.number().int().min(0) }).strict(),
]);

/** A guide's photo: a catalogue image's fields and credit, with its caption in place of the rose. */
export const guideImage = image.omit({ roseId: true }).extend({ caption: z.string().min(1) }).strict();

export const guide = z.object({
  slug,
  title: z.string(),
  summary: z.string(),
  order: z.number().int(),
  appliesToClasses: z.array(slug),
  months: z.array(z.number().int()),
  roses: z.array(slug),
  images: z.array(guideImage),
  /** The text, with every image placed: where the text says, the others after it. */
  body: z.array(block).min(1),
}).strict();

export const HALVES = ['early', 'late'] as const;
export type Half = (typeof HALVES)[number];

/** A task in data/curated/calendar.yaml: a month, maybe its half, the task and its guide, maybe only some classes. */
export const curatedCalendarTask = z.object({
  month: z.number().int().min(1).max(12),
  half: z.enum(HALVES).optional(),
  task: z.object({ bg, en: z.string().trim().min(1) }).strict(),
  guideId: slug,
  appliesToClasses: z.array(slug).default([]),
}).strict();

/** A calendar task as the app gets it: the Bulgarian text only. */
export const calendarTask = z.object({
  month: z.number().int().min(1).max(12),
  half: z.enum(HALVES).optional(),
  task: z.string().min(1),
  guideId: slug,
  appliesToClasses: z.array(slug),
}).strict();

export const guidesFile = z.object({
  version: z.literal(1),
  /** In their order. */
  guides: z.array(guide),
  /** The rose calendar for Ruse, in file order. */
  calendar: z.array(calendarTask),
}).strict();

export type CuratedGuide = z.infer<typeof curatedGuide>;
export type GuideImage = z.infer<typeof guideImage>;
export type Guide = z.infer<typeof guide>;
export type GuidesFile = z.infer<typeof guidesFile>;
export type CalendarTask = z.infer<typeof calendarTask>;

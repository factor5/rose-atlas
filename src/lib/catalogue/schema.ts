// The catalogue's shapes: what is curated by hand (data/curated), what the fetch step records
// (data/sources), and what the build writes for the app (public/data/catalogue.json).
// The plan's "Data model" section is the reference; docs/specs/catalogue-data.md has the rules.
import { z } from 'zod';

export const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'a lowercase slug such as hybrid-tea');
const qid = z.string().regex(/^Q\d+$/, 'a Wikidata id such as Q123');
const year = z.number().int().min(1000).max(2100);
const range = (min: number, max: number) =>
  z.tuple([z.number().min(min).max(max), z.number().min(min).max(max)])
    .refine(([a, b]) => a <= b, 'the first number is the smaller one');
export const commonsFile = z.string().regex(/^File:.+\.(jpe?g|png|webp|tiff?)$/i, 'a Commons file title such as File:Rosa Peace.jpg');

/** Text kept in Bulgarian for the app and in English, from the sources, for checking. Bulgarian is required. */
export const bgEn = z.object({
  bg: z.string().trim().min(1, 'the Bulgarian text is missing'),
  en: z.string().trim().optional(),
}).strict();

export const groups = ['species', 'old-garden', 'modern'] as const;
export const habits = ['bush', 'climber', 'rambler', 'groundcover', 'patio'] as const;
export const repeatKinds = ['once', 'repeat', 'continuous'] as const;
export const bloomForms = ['single', 'semi-double', 'double', 'very-double'] as const;

// ---- Curated by hand (data/curated) ----

export const curatedColor = z.object({ id: slug, name: z.string().min(1), hex: z.string().regex(/^#[0-9A-F]{6}$/) }).strict();

export const curatedClass = z.object({
  id: slug,
  code: z.string().min(1),
  group: z.enum(groups),
  name: bgEn,
  /** The guides a rose of this class links to from its page, in this order. */
  guideIds: z.array(slug).default([]),
}).strict();

export const curatedBreeder = z.object({
  id: slug,
  name: z.string().min(1),
  country: z.string().regex(/^[A-Z]{2}$/, 'an ISO country code such as FR').optional(),
  website: z.url().optional(),
}).strict();

export const curatedAward = z.object({
  id: slug,
  name: bgEn,
  issuer: z.string().min(1),
}).strict();

export const curatedRose = z.object({
  name: z.string().min(1),
  registrationName: z.string().min(1).optional(),
  synonyms: z.array(z.string().min(1)).default([]),
  /** Bulgarian spellings of the name, for search ("Пиер дьо Ронсар"). */
  bgNames: z.array(z.string().min(1)).min(1, 'give at least one Bulgarian spelling of the name'),
  class: slug,
  breeder: slug.optional(),
  year: year.optional(),
  country: z.string().regex(/^[A-Z]{2}$/).optional(),
  colors: z.array(slug).min(1),
  colorDescription: bgEn,
  bloomForm: z.enum(bloomForms),
  petalCount: range(1, 200).optional(),
  bloomSizeCm: range(1, 30).optional(),
  fragrance: z.number().int().min(0).max(4),
  fragranceNotes: bgEn.optional(),
  heightCm: range(10, 2000),
  widthCm: range(10, 2000),
  habit: z.enum(habits),
  repeatFlowering: z.enum(repeatKinds),
  /** USDA hardiness zone: the coldest zone the rose survives. */
  hardinessZone: z.number().int().min(1).max(11).optional(),
  shadeTolerant: z.boolean(),
  diseaseResistance: z.number().int().min(1).max(5).optional(),
  awards: z.array(z.object({ award: slug, year: year.optional() }).strict()).default([]),
  parentage: z.string().min(1).optional(),
  description: bgEn,
  careNotes: bgEn,
  /** draft: written by Claude from the sources, not yet proofread by the author. */
  textStatus: z.enum(['draft', 'proofread']),
  wikidata: qid.optional(),
  images: z.array(commonsFile).min(1, 'pick at least one Commons image').max(6),
  links: z.object({
    helpmefind: z.url().optional(),
    ars: z.url().optional(),
    breeder: z.url().optional(),
  }).strict().default({}),
  /** Where the facts were checked. */
  sources: z.array(z.url()).min(1),
  addedAt: z.iso.date(),
}).strict();

// ---- Recorded by the fetch step (data/sources) ----

export const wikidataEntry = z.object({
  labels: z.object({ bg: z.string().optional(), en: z.string().optional() }).strict(),
  commonsCategory: z.string().optional(),
  wikipedia: z.object({ bg: z.url().optional(), en: z.url().optional() }).strict(),
}).strict();
export const wikidataSnapshot = z.record(qid, wikidataEntry);

export const commonsImage = z.object({
  url: z.url(),
  thumbUrl: z.url(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  /** Plain-text author, as Commons credits the file. Empty means the build must fail. */
  author: z.string(),
  /** Commons' short licence name, e.g. "CC BY-SA 4.0" or "Public domain". */
  license: z.string(),
  licenseUrl: z.url().optional(),
  sourceUrl: z.url(),
}).strict();
export const commonsSnapshot = z.record(commonsFile, commonsImage);

// ---- Built for the app (public/data/catalogue.json) ----

export const image = z.object({
  id: z.string().min(1),
  roseId: slug,
  url: z.url(),
  thumbUrl: z.url(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  author: z.string().min(1),
  license: z.string().min(1),
  licenseUrl: z.url().optional(),
  sourceUrl: z.url(),
}).strict();

export const rose = z.object({
  id: slug,
  name: z.string(),
  registrationName: z.string().optional(),
  synonyms: z.array(z.string()),
  bgNames: z.array(z.string()),
  group: z.enum(groups),
  classId: slug,
  breederId: slug.optional(),
  year: year.optional(),
  country: z.string().optional(),
  colors: z.array(slug),
  colorDescription: z.string(),
  bloomForm: z.enum(bloomForms),
  petalCount: z.tuple([z.number(), z.number()]).optional(),
  bloomSizeCm: z.tuple([z.number(), z.number()]).optional(),
  fragrance: z.number(),
  fragranceNotes: z.string().optional(),
  heightCm: z.tuple([z.number(), z.number()]),
  widthCm: z.tuple([z.number(), z.number()]),
  habit: z.enum(habits),
  repeatFlowering: z.enum(repeatKinds),
  hardinessZone: z.number().optional(),
  shadeTolerant: z.boolean(),
  diseaseResistance: z.number().optional(),
  awards: z.array(z.object({ awardId: slug, year: year.optional() })),
  parentage: z.string().optional(),
  description: z.string(),
  careNotes: z.string(),
  imageIds: z.array(z.string()).min(1),
  links: z.object({
    helpmefind: z.url().optional(),
    ars: z.url().optional(),
    breeder: z.url().optional(),
    wikipedia: z.url().optional(),
    wikidata: z.url().optional(),
  }),
  addedAt: z.iso.date(),
}).strict();

export const catalogue = z.object({
  version: z.literal(1),
  roses: z.array(rose),
  classes: z.array(z.object({ id: slug, code: z.string(), group: z.enum(groups), name: z.string(), guideIds: z.array(slug) })),
  breeders: z.array(z.object({ id: slug, name: z.string(), country: z.string().optional(), website: z.url().optional() })),
  awards: z.array(z.object({ id: slug, name: z.string(), issuer: z.string() })),
  colors: z.array(z.object({ id: slug, name: z.string(), hex: z.string() })),
  images: z.array(image),
}).strict();

export type CuratedRose = z.infer<typeof curatedRose>;
export type CuratedClass = z.infer<typeof curatedClass>;
export type CuratedBreeder = z.infer<typeof curatedBreeder>;
export type CuratedAward = z.infer<typeof curatedAward>;
export type CuratedColor = z.infer<typeof curatedColor>;
export type WikidataSnapshot = z.infer<typeof wikidataSnapshot>;
export type CommonsImage = z.infer<typeof commonsImage>;
export type CommonsSnapshot = z.infer<typeof commonsSnapshot>;
export type Rose = z.infer<typeof rose>;
export type Image = z.infer<typeof image>;
export type Catalogue = z.infer<typeof catalogue>;

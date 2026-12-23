// Builds the app's catalogue from the curated files and the fetched snapshots, and collects
// every reason the data cannot ship (docs/specs/catalogue-data.md). Pure: the files are read
// and written by tools/data/build-data.ts.
import type { z } from 'zod';
import {
  catalogue as catalogueSchema, commonsSnapshot, curatedAward, curatedBreeder, curatedClass, curatedColor,
  curatedRose, wikidataSnapshot,
  type Catalogue, type CuratedRose, type Image, type Rose,
} from './schema.ts';
import { creditProblems } from './licences.ts';
import type { Guide } from '../guides/schema.ts';

export interface BuildInputs {
  /** Rose id (the file name without .yaml) to its parsed YAML. */
  roses: Record<string, unknown>;
  classes: unknown;
  breeders: unknown;
  awards: unknown;
  colors: unknown;
  wikidata: unknown;
  commons: unknown;
}

export type BuildResult =
  | { ok: true; catalogue: Catalogue; drafts: string[] }
  | { ok: false; errors: string[] };

/** A zod error's issues as lines of the build's problem list, each naming where it is. */
export function issues(where: string, error: z.ZodError): string[] {
  return error.issues.map((i) => `${where}${i.path.length ? ` → ${i.path.join('.')}` : ''}: ${i.message}`);
}

function parseList<T extends { id: string }>(where: string, schema: z.ZodType<T>, raw: unknown, errors: string[]): Map<string, T> {
  const out = new Map<string, T>();
  if (!Array.isArray(raw)) { errors.push(`${where}: expected a list`); return out; }
  raw.forEach((item, i) => {
    const r = schema.safeParse(item);
    if (!r.success) { errors.push(...issues(`${where} [${i}]`, r.error)); return; }
    if (out.has(r.data.id)) errors.push(`${where}: id "${r.data.id}" appears twice`);
    out.set(r.data.id, r.data);
  });
  return out;
}

/** The image id: the Commons file name without "File:". */
export const imageId = (file: string) => file.replace(/^File:/, '');

export function buildCatalogue(input: BuildInputs): BuildResult {
  const errors: string[] = [];
  const classes = parseList('classes.yaml', curatedClass, input.classes, errors);
  const breeders = parseList('breeders.yaml', curatedBreeder, input.breeders, errors);
  const awards = parseList('awards.yaml', curatedAward, input.awards, errors);
  const colors = parseList('colors.yaml', curatedColor, input.colors, errors);

  const wd = wikidataSnapshot.safeParse(input.wikidata ?? {});
  if (!wd.success) errors.push(...issues('sources/wikidata.json', wd.error));
  const cm = commonsSnapshot.safeParse(input.commons ?? {});
  if (!cm.success) errors.push(...issues('sources/commons.json', cm.error));
  const wikidata = wd.success ? wd.data : {};
  const commons = cm.success ? cm.data : {};

  const roses: Rose[] = [];
  const images: Image[] = [];
  const imageOwner = new Map<string, string>();
  const drafts: string[] = [];

  for (const id of Object.keys(input.roses).sort()) {
    const where = `roses/${id}.yaml`;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) { errors.push(`${where}: the file name must be a lowercase slug`); continue; }
    const parsed = curatedRose.safeParse(input.roses[id]);
    if (!parsed.success) { errors.push(...issues(where, parsed.error)); continue; }
    const r: CuratedRose = parsed.data;
    const bad = (msg: string) => errors.push(`${where}: ${msg}`);

    const cls = classes.get(r.class);
    if (!cls) bad(`class "${r.class}" is not in classes.yaml`);
    if (r.breeder && !breeders.has(r.breeder)) bad(`breeder "${r.breeder}" is not in breeders.yaml`);
    for (const c of r.colors) if (!colors.has(c)) bad(`colour "${c}" is not in colors.yaml`);
    for (const a of r.awards) if (!awards.has(a.award)) bad(`award "${a.award}" is not in awards.yaml`);

    const wdEntry = r.wikidata ? wikidata[r.wikidata] : undefined;
    if (r.wikidata && !wdEntry) bad(`${r.wikidata} is not in sources/wikidata.json (run npm run fetch:data)`);

    const imageIds: string[] = [];
    for (const file of r.images) {
      const img = commons[file];
      if (!img) { bad(`${file} is not in sources/commons.json (run npm run fetch:data)`); continue; }
      creditProblems(file, img).forEach(bad);
      const iid = imageId(file);
      const owner = imageOwner.get(iid);
      if (owner) { bad(`${file} is already used by ${owner}`); continue; }
      imageOwner.set(iid, id);
      imageIds.push(iid);
      images.push({ id: iid, roseId: id, ...img });
    }

    if (r.textStatus === 'draft') drafts.push(id);
    if (!cls) continue;
    const wikipedia = wdEntry?.wikipedia.bg ?? wdEntry?.wikipedia.en;
    roses.push({
      id,
      name: r.name,
      ...(r.registrationName ? { registrationName: r.registrationName } : {}),
      synonyms: r.synonyms,
      bgNames: r.bgNames,
      group: cls.group,
      classId: r.class,
      ...(r.breeder ? { breederId: r.breeder } : {}),
      ...(r.year ? { year: r.year } : {}),
      ...(r.country ? { country: r.country } : {}),
      colors: r.colors,
      colorDescription: r.colorDescription.bg,
      bloomForm: r.bloomForm,
      ...(r.petalCount ? { petalCount: r.petalCount } : {}),
      ...(r.bloomSizeCm ? { bloomSizeCm: r.bloomSizeCm } : {}),
      fragrance: r.fragrance,
      ...(r.fragranceNotes ? { fragranceNotes: r.fragranceNotes.bg } : {}),
      heightCm: r.heightCm,
      widthCm: r.widthCm,
      habit: r.habit,
      repeatFlowering: r.repeatFlowering,
      ...(r.hardinessZone ? { hardinessZone: r.hardinessZone } : {}),
      shadeTolerant: r.shadeTolerant,
      ...(r.diseaseResistance ? { diseaseResistance: r.diseaseResistance } : {}),
      awards: r.awards.map((a) => ({ awardId: a.award, ...(a.year ? { year: a.year } : {}) })),
      ...(r.parentage ? { parentage: r.parentage } : {}),
      description: r.description.bg,
      careNotes: r.careNotes.bg,
      imageIds,
      links: {
        ...r.links,
        ...(wikipedia ? { wikipedia } : {}),
        ...(r.wikidata ? { wikidata: `https://www.wikidata.org/wiki/${r.wikidata}` } : {}),
      },
      addedAt: r.addedAt,
    });
  }

  if (Object.keys(input.roses).length === 0) errors.push('roses/: no roses');
  if (errors.length) return { ok: false, errors };

  const byId = <T extends { id: string }>(m: Map<string, T>) => [...m.values()].sort((a, b) => a.id.localeCompare(b.id));
  const result = catalogueSchema.safeParse({
    version: 1,
    roses,
    classes: byId(classes).map((c) => ({ id: c.id, code: c.code, group: c.group, name: c.name.bg, guideIds: c.guideIds })),
    breeders: byId(breeders),
    awards: byId(awards).map((a) => ({ id: a.id, name: a.name.bg, issuer: a.issuer })),
    colors: byId(colors),
    images,
  });
  if (!result.success) return { ok: false, errors: issues('catalogue.json', result.error) };
  return { ok: true, catalogue: result.data, drafts };
}

/** DATA-LICENSES.md: the text licence and every image's credit, the roses' and the guides'. */
export function licencesMarkdown(cat: Catalogue, guides: Guide[] = []): string {
  const names = new Map(cat.roses.map((r) => [r.id, r.name]));
  const esc = (s: string) => s.replace(/\|/g, '\\|');
  const row = (owner: string, i: Pick<Image, 'id' | 'sourceUrl' | 'author' | 'license' | 'licenseUrl'>) =>
    `| ${esc(owner)} | [${esc(i.id)}](${i.sourceUrl}) | ${esc(i.author)} | ${i.licenseUrl ? `[${esc(i.license)}](${i.licenseUrl})` : esc(i.license)} |`;
  const rows = cat.images.map((i) => row(names.get(i.roseId) ?? i.roseId, i));
  const guideRows = guides.flatMap((g) => g.images.map((i) => row(g.title, i)));
  return [
    '# Data licences',
    '',
    'Written by `npm run build:data`; do not edit by hand.',
    '',
    '- **App code:** MIT (`LICENSE`).',
    '- **Catalogue and guide text** (descriptions, care notes, the guides and the other texts in `data/curated/`), written for this app: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).',
    '- **Facts and ids from Wikidata:** CC0.',
    '- **Images:** each keeps its own licence, below. They are shown from Wikimedia Commons, not copied into this repository.',
    '',
    '| Rose | Image | Author | Licence |',
    '|---|---|---|---|',
    ...rows,
    ...(guideRows.length ? ['', '## Guide images', '', '| Guide | Image | Author | Licence |', '|---|---|---|---|', ...guideRows] : []),
    '',
  ].join('\n');
}

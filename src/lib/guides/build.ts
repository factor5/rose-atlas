// Builds the app's guides (public/data/guides.json) from data/curated/guides/<slug>.md and the Commons snapshot,
// and collects every reason they cannot ship (docs/specs/guides-and-calendar.md). Pure: the files are read and
// written by tools/data/build-data.ts, after the catalogue, whose classes and roses the guides refer to.
import { parse } from 'yaml';
import type { z } from 'zod';
import { commonsSnapshot } from '../catalogue/schema.ts';
import { creditProblems } from '../catalogue/licences.ts';
import { imageId } from '../catalogue/build.ts';
import { parseMarkdown, splitFrontMatter, type Block, type Span } from './markdown.ts';
import { curatedGuide, guidesFile, type Guide, type GuideImage, type GuidesFile } from './schema.ts';

export interface GuideInputs {
  /** Guide slug (the file name without .md) to the file's text. */
  guides: Record<string, string>;
  /** The catalogue's classes, with the guides each names for its roses' pages. */
  classes: { id: string; guideIds: string[] }[];
  roseIds: string[];
  /** The Commons snapshot (data/sources/commons.json). */
  commons: unknown;
}

export type GuidesResult = { ok: true; guides: GuidesFile } | { ok: false; errors: string[] };

const issues = (where: string, error: z.ZodError) =>
  error.issues.map((i) => `${where}${i.path.length ? ` → ${i.path.join('.')}` : ''}: ${i.message}`);

/** Every span of a block. */
const spansOf = (b: Block): Span[] =>
  b.kind === 'heading' || b.kind === 'paragraph' ? b.spans : b.kind === 'list' ? b.items.flat() : [];

export function buildGuides(input: GuideInputs): GuidesResult {
  const errors: string[] = [];
  const cm = commonsSnapshot.safeParse(input.commons ?? {});
  if (!cm.success) errors.push(...issues('sources/commons.json', cm.error));
  const commons = cm.success ? cm.data : {};
  const slugs = new Set(Object.keys(input.guides));
  const classIds = new Set(input.classes.map((c) => c.id));
  const roseIds = new Set(input.roseIds);
  const orders = new Map<number, string>();
  const guides: Guide[] = [];

  for (const slug of Object.keys(input.guides).sort()) {
    const where = `guides/${slug}.md`;
    const bad = (msg: string) => errors.push(`${where}: ${msg}`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) { bad('the file name must be a lowercase slug'); continue; }
    const parts = splitFrontMatter(input.guides[slug]);
    if (!parts) { bad('the file must start with front matter between two --- lines'); continue; }
    let meta: unknown;
    try { meta = parse(parts.meta); } catch (e) { bad(`the front matter is not YAML: ${(e as Error).message}`); continue; }
    const parsed = curatedGuide.safeParse(meta ?? {});
    if (!parsed.success) { errors.push(...issues(where, parsed.error)); continue; }
    const g = parsed.data;

    const other = orders.get(g.order);
    if (other) bad(`order ${g.order} is also used by guides/${other}.md`);
    orders.set(g.order, slug);
    for (const c of g.appliesToClasses) if (!classIds.has(c)) bad(`class "${c}" is not in classes.yaml`);
    for (const r of g.roses) if (!roseIds.has(r)) bad(`rose "${r}" is not in the catalogue`);

    const images: GuideImage[] = [];
    for (const { file, caption } of g.images) {
      const img = commons[file];
      if (!img) { bad(`${file} is not in sources/commons.json (run npm run fetch:data)`); continue; }
      creditProblems(file, img).forEach(bad);
      images.push({ id: imageId(file), caption, ...img });
    }

    // Problems in the text, with their line in the file.
    const fileLine = (bodyLine: number) => bodyLine + parts.bodyLine - 1;
    const atLine = (msg: string) => msg.replace(/^line (\d+): /, (_, n: string) => `${where} line ${fileLine(Number(n))}: `);
    const { blocks, errors: textErrors } = parseMarkdown(parts.body);
    errors.push(...textErrors.map(atLine));
    if (!blocks.length) { if (!textErrors.length) bad('the guide has no text'); continue; }
    // Check references line by line, so a problem names its line.
    const placed = new Set<number>();
    parts.body.split(/\r?\n/).forEach((text, i) => {
      const line = parseMarkdown(text).blocks;
      for (const b of line) {
        if (b.kind === 'image') {
          if (b.image >= g.images.length) errors.push(`${where} line ${fileLine(i + 1)}: there is no image ${b.image + 1}; images has ${g.images.length}`);
          else if (placed.has(b.image)) errors.push(`${where} line ${fileLine(i + 1)}: image ${b.image + 1} is placed twice`);
          placed.add(b.image);
        }
        for (const s of spansOf(b)) {
          if (s.guide && !slugs.has(s.guide)) errors.push(`${where} line ${fileLine(i + 1)}: there is no guide "${s.guide}"`);
        }
      }
    });
    const unplaced: Block[] = g.images.flatMap((_, n) => (placed.has(n) ? [] : [{ kind: 'image' as const, image: n }]));

    guides.push({
      slug,
      title: g.title,
      summary: g.summary,
      order: g.order,
      appliesToClasses: g.appliesToClasses,
      months: g.months,
      roses: g.roses,
      images,
      body: [...blocks, ...unplaced],
    });
  }

  for (const c of input.classes) {
    for (const id of c.guideIds) if (!slugs.has(id)) errors.push(`classes.yaml: class "${c.id}" names guide "${id}", which does not exist`);
  }
  if (errors.length) return { ok: false, errors };

  const result = guidesFile.safeParse({ version: 1, guides: guides.sort((a, b) => a.order - b.order) });
  if (!result.success) return { ok: false, errors: issues('guides.json', result.error) };
  return { ok: true, guides: result.data };
}

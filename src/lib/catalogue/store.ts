// The catalogue store: loads public/data/catalogue.json once (the data build has already checked it)
// and answers what the screens ask: roses in name order, search and sort, a rose, its photos, its facts
// in Bulgarian. Screens never read the JSON themselves (docs/specs/catalogue-ui.md).
import MiniSearch from 'minisearch';
import { t, type TextKey } from '../i18n.ts';
import type { Catalogue, Image, Rose } from './schema.ts';
import { habits, repeatKinds } from './schema.ts';
import type { ListName } from '../user/lists.ts';

export type { Image as Photo, Rose } from './schema.ts';
type Named = { id: string; name: string };

/** By name (Bulgarian collation of the Latin names), by year (oldest first), by fragrance (strongest first). */
export const sortKeys = ['name', 'year', 'fragrance'] as const;
export type SortKey = (typeof sortKeys)[number];

export type Habit = (typeof habits)[number];
export type RepeatKind = (typeof repeatKinds)[number];
export type Range = [number, number];

/**
 * The choices in the filter sheet. Within a group a rose matches any chosen value; across groups it
 * must match all. An empty group, `false` or `undefined` leaves the group out.
 */
export interface Filters {
  classes: string[];
  colors: string[];
  fragrance: number[];
  /** Roses whose height range overlaps this one. */
  height?: Range;
  repeat: RepeatKind[];
  habits: Habit[];
  /** Only roses that tolerate shade. */
  shade: boolean;
  /** At least this disease resistance score; roses without a score are left out. */
  diseaseMin?: number;
  awards: string[];
  breeders: string[];
  /** Roses from these years; roses without a year are left out unless the range is the catalogue's whole span. */
  years?: Range;
  /** Roses in any of these personal lists ("в моите списъци"). */
  lists: ListName[];
}

export const noFilters = (): Filters => ({
  classes: [], colors: [], fragrance: [], repeat: [], habits: [], shade: false, awards: [], breeders: [], lists: [],
});

const fragranceLevels = [0, 1, 2, 3, 4] as const;
export const diseaseChoices = [3, 4, 5] as const;

export interface CatalogueQuery {
  /** What she typed in the search field; empty for every rose. */
  text: string;
  sort: SortKey;
  filters: Filters;
  /** The personal lists a rose is in, for the lists filter; left out when signed out (no rose is in a list). */
  inLists?: (roseId: string) => readonly ListName[];
}

/** What the filter sheet offers: only values some rose has, and the span of the ranges. */
export interface FilterOptions {
  classes: Named[];
  colors: Catalogue['colors'];
  awards: Named[];
  /** Breeders with the most roses first, then by name. */
  breeders: Named[];
  fragrance: number[];
  repeat: RepeatKind[];
  habits: Habit[];
  height: Range;
  years: Range;
}

export interface CatalogueIndex {
  /** Every rose, by name in Bulgarian collation. */
  roses: Rose[];
  /** The roses that match the search, in the chosen order. */
  query(q: CatalogueQuery): Rose[];
  /** The ids of the roses that match what she typed; undefined for an empty search (every rose). */
  search(text: string): Set<string> | undefined;
  /** What the filter sheet offers. */
  options: FilterOptions;
  /** Every class, by name, and every colour, in the curated order: what her own roses can be. */
  allClasses: Named[];
  allColors: Catalogue['colors'];
  rose(id: string): Rose | undefined;
  /** A rose's photos in the curated order; the first one is its card photo. */
  photos(roseId: string): Image[];
  className(id: string): string;
  /** The guides a class names for its roses' pages (classes.yaml guideIds), in that order. */
  classGuideIds(id: string): string[];
  breeder(id: string): Catalogue['breeders'][number] | undefined;
  award(id: string): Named | undefined;
  color(id: string): Catalogue['colors'][number] | undefined;
}

const byId = <T extends { id: string }>(items: T[]) => new Map(items.map((i) => [i.id, i]));

export const nameCollator = new Intl.Collator('bg', { sensitivity: 'base', numeric: true });

export function indexCatalogue(cat: Catalogue): CatalogueIndex {
  const roses = new Map(cat.roses.map((r) => [r.id, r]));
  const images = byId(cat.images);
  const classes = byId(cat.classes);
  const breeders = byId(cat.breeders);
  const awards = byId(cat.awards);
  const colors = byId(cat.colors);
  const byName = [...cat.roses].sort((a, b) => nameCollator.compare(a.name, b.name));
  const sorted: Record<SortKey, Rose[]> = {
    name: byName,
    // Array.sort is stable, so roses that tie stay in name order.
    year: [...byName].sort((a, b) => (a.year ?? Infinity) - (b.year ?? Infinity)),
    fragrance: [...byName].sort((a, b) => b.fragrance - a.fragrance),
  };
  const search = searchIndex(cat.roses, (id) => breeders.get(id)?.name);
  const options = filterOptions(cat, byName);
  return {
    roses: byName,
    options,
    allClasses: [...cat.classes].sort((a, b) => nameCollator.compare(a.name, b.name)),
    allColors: cat.colors,
    search: (text) => (text.trim() ? new Set(search.search(text).map((hit) => hit.id as string)) : undefined),
    query({ text, sort, filters, inLists = () => [] }) {
      const found = this.search(text);
      const fits = matcher(filters, options, inLists);
      return sorted[sort].filter((r) => (!found || found.has(r.id)) && fits(r));
    },
    rose: (id) => roses.get(id),
    photos: (roseId) => (roses.get(roseId)?.imageIds ?? []).flatMap((id) => images.get(id) ?? []),
    className: (id) => classes.get(id)?.name ?? id,
    classGuideIds: (id) => classes.get(id)?.guideIds ?? [],
    breeder: (id) => breeders.get(id),
    award: (id) => awards.get(id),
    color: (id) => colors.get(id),
  };
}

// ---- Filters ----

/** No range chosen, or one that covers the whole span: no filter at all. */
const isFullRange = (chosen: Range | undefined, span: Range) => !chosen || (chosen[0] <= span[0] && chosen[1] >= span[1]);

function filterOptions(cat: Catalogue, byName: Rose[]): FilterOptions {
  const has = <T>(values: (r: Rose) => T[]) => new Set(byName.flatMap(values));
  const used = { classes: has((r) => [r.classId]), colors: has((r) => r.colors), awards: has((r) => r.awards.map((a) => a.awardId)) };
  const byNameOf = (a: Named, b: Named) => nameCollator.compare(a.name, b.name);
  const perBreeder = new Map<string, number>();
  for (const r of byName) if (r.breederId) perBreeder.set(r.breederId, (perBreeder.get(r.breederId) ?? 0) + 1);
  const years = byName.flatMap((r) => (r.year === undefined ? [] : [r.year]));
  return {
    classes: cat.classes.filter((c) => used.classes.has(c.id)).sort(byNameOf),
    colors: cat.colors.filter((c) => used.colors.has(c.id)),
    awards: cat.awards.filter((a) => used.awards.has(a.id)),
    breeders: cat.breeders.filter((b) => perBreeder.has(b.id))
      .sort((a, b) => perBreeder.get(b.id)! - perBreeder.get(a.id)! || byNameOf(a, b)),
    fragrance: fragranceLevels.filter((level) => byName.some((r) => r.fragrance === level)),
    repeat: repeatKinds.filter((k) => byName.some((r) => r.repeatFlowering === k)),
    habits: habits.filter((h) => byName.some((r) => r.habit === h)),
    height: [Math.min(...byName.map((r) => r.heightCm[0])), Math.max(...byName.map((r) => r.heightCm[1]))],
    years: [Math.min(...years), Math.max(...years)],
  };
}

function matcher(f: Filters, options: FilterOptions, inLists: (roseId: string) => readonly ListName[]): (rose: Rose) => boolean {
  const any = <T>(chosen: T[], value: T | T[]) =>
    !chosen.length || (Array.isArray(value) ? value.some((v) => chosen.includes(v)) : chosen.includes(value));
  const height = isFullRange(f.height, options.height) ? undefined : f.height;
  const years = isFullRange(f.years, options.years) ? undefined : f.years;
  return (r) =>
    any(f.classes, r.classId) &&
    any(f.colors, r.colors) &&
    any(f.fragrance, r.fragrance) &&
    (!height || (r.heightCm[0] <= height[1] && r.heightCm[1] >= height[0])) &&
    any(f.repeat, r.repeatFlowering) &&
    any(f.habits, r.habit) &&
    (!f.shade || r.shadeTolerant) &&
    (f.diseaseMin === undefined || (r.diseaseResistance ?? 0) >= f.diseaseMin) &&
    any(f.awards, r.awards.map((a) => a.awardId)) &&
    any(f.breeders, r.breederId ?? []) &&
    (!years || (r.year !== undefined && r.year >= years[0] && r.year <= years[1])) &&
    any(f.lists, [...inLists(r.id)]);
}

type ListGroup = 'classes' | 'colors' | 'fragrance' | 'repeat' | 'habits' | 'awards' | 'breeders' | 'lists';
type FlagGroup = 'height' | 'shade' | 'diseaseMin' | 'years';

/** One choice in force, shown as a removable chip above the grid. */
export interface ActiveFilter {
  group: ListGroup | FlagGroup;
  value?: string | number;
  label: string;
}

/** The choices in force, in the order of the sheet; a range at its full width is not one. */
export function activeFilters(f: Filters, cat: CatalogueIndex): ActiveFilter[] {
  const list = <G extends ListGroup>(group: G, label: (v: Filters[G][number]) => string): ActiveFilter[] =>
    (f[group] as (string | number)[]).map((value) => ({ group, value, label: label(value as Filters[G][number]) }));
  const { height, years } = cat.options;
  return [
    ...list('classes', (id) => cat.className(id)),
    ...list('colors', (id) => cat.color(id)?.name ?? id),
    ...list('fragrance', (level) => fragranceName(level)),
    ...(isFullRange(f.height, height) ? [] : [{ group: 'height' as const, label: t('filters.heightChip', { value: formatRange(f.height!) }) }]),
    ...list('repeat', (k) => t(`repeat.${k}`)),
    ...list('habits', (h) => t(`habit.${h}`)),
    ...(f.shade ? [{ group: 'shade' as const, label: t('shade.yes') }] : []),
    ...(f.diseaseMin === undefined ? [] : [{ group: 'diseaseMin' as const, label: t(f.diseaseMin === 5 ? 'filters.diseaseChip.5' : 'filters.diseaseChip', { value: f.diseaseMin }) }]),
    ...list('awards', (id) => cat.award(id)?.name ?? id),
    ...list('breeders', (id) => cat.breeder(id)?.name ?? id),
    ...(isFullRange(f.years, years) ? [] : [{ group: 'years' as const, label: t('filters.yearsChip', { value: formatYears(f.years!) }) }]),
    ...list('lists', (name) => t(`lists.${name}`)),
  ];
}

/** The filters without one choice; the given filters are left as they are. */
export function removeFilter(f: Filters, active: ActiveFilter): Filters {
  const next: Filters = { ...f };
  switch (active.group) {
    case 'height': case 'years': case 'diseaseMin': delete next[active.group]; break;
    case 'shade': next.shade = false; break;
    default: (next[active.group] as (string | number)[]) = (f[active.group] as (string | number)[]).filter((v) => v !== active.value);
  }
  return next;
}

// ---- Search ----

/** Lower case, without accents, so "Zéphirine" and "zephirine", "Пиер" and "пиер" are the same word. */
const plain = (term: string) => term.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const searchFields = ['name', 'registrationName', 'synonyms', 'bgNames', 'breeder', 'description'] as const;

function searchIndex(roses: Rose[], breederName: (id: string) => string | undefined) {
  const index = new MiniSearch<Rose>({
    fields: [...searchFields],
    extractField: (rose, field) => {
      if (field === 'id') return rose.id;
      if (field === 'breeder') return rose.breederId ? (breederName(rose.breederId) ?? '') : '';
      const value = rose[field as keyof Rose];
      return Array.isArray(value) ? value.join(' ') : String(value ?? '');
    },
    processTerm: plain,
    searchOptions: {
      boost: { name: 3, bgNames: 3, synonyms: 2, registrationName: 2, breeder: 1.5 },
      combineWith: 'AND',
      prefix: true,
      // A slip of one letter in longer words; short words must be typed as they are.
      fuzzy: (term) => (term.length >= 5 ? 0.2 : false),
    },
  });
  index.addAll(roses);
  return index;
}

const plural = new Intl.PluralRules('bg-BG');
const countFormat = new Intl.NumberFormat('bg-BG');

/** "1 роза", "12 рози". */
export function countLabel(n: number): string {
  return t(plural.select(n) === 'one' ? 'catalogue.count.one' : 'catalogue.count.other', { count: countFormat.format(n) });
}

let loading: Promise<CatalogueIndex> | undefined;

/** The catalogue, fetched once per app start (the service worker serves it offline). */
export function loadCatalogue(): Promise<CatalogueIndex> {
  loading ??= fetch(`${import.meta.env.BASE_URL}data/catalogue.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`catalogue.json: ${res.status}`);
      return res.json() as Promise<Catalogue>;
    })
    .then(indexCatalogue)
    .catch((error) => {
      loading = undefined; // let the next visit try again
      throw error;
    });
  return loading;
}

// ---- Facts in Bulgarian ----

const number = new Intl.NumberFormat('bg-BG');
const regions = new Intl.DisplayNames(['bg'], { type: 'region' });

/** "40–45", or "5" when both ends are the same. */
export function formatRange([min, max]: [number, number]): string {
  return min === max ? number.format(min) : `${number.format(min)}–${number.format(max)}`;
}

/** "120–150 см". */
export const cm = (range: [number, number]) => t('unit.cm', { value: formatRange(range) });
const fragrance = (rose: Rose) => t(`fragrance.${rose.fragrance}` as TextKey);
/** "много силен аромат", or "без аромат", for a fragrance level. */
export const fragranceName = (level: number) =>
  level === 0 ? t('fragrance.0') : t('fragrance.chip', { strength: t(`fragrance.${level}` as TextKey) });
const yearFormat = new Intl.NumberFormat('bg-BG', { useGrouping: false });
/** Years without digit grouping: "1900–1980". */
export const formatYears = ([a, b]: Range) => (a === b ? yearFormat.format(a) : `${yearFormat.format(a)}–${yearFormat.format(b)}`);

/** "силен аромат", or "без аромат": the fragrance as a chip or a card icon's label says it. */
export function fragranceLabel(rose: Rose): string {
  return fragranceName(rose.fragrance);
}

/** The chips under a rose's name: class, height, fragrance, repeat flowering. */
export function quickFacts(rose: Rose, cat: CatalogueIndex): string[] {
  return [cat.className(rose.classId), cm(rose.heightCm), fragranceLabel(rose), t(`repeat.${rose.repeatFlowering}`)];
}

export interface Fact {
  label: string;
  value: string;
}

/** The "Характеристики" list of a rose page; facts without data are left out. */
export function roseFacts(rose: Rose, cat: CatalogueIndex): Fact[] {
  const facts: [TextKey, string | undefined][] = [
    ['fact.group', t(`group.${rose.group}`)],
    ['fact.breeder', rose.breederId && cat.breeder(rose.breederId)?.name],
    ['fact.year', rose.year === undefined ? undefined : String(rose.year)],
    ['fact.country', rose.country && regions.of(rose.country)],
    ['fact.colors', rose.colors.map((c) => cat.color(c)?.name ?? c).join(', ')],
    ['fact.bloomForm', t(`bloomForm.${rose.bloomForm}`)],
    ['fact.petalCount', rose.petalCount && formatRange(rose.petalCount)],
    ['fact.bloomSize', rose.bloomSizeCm && cm(rose.bloomSizeCm)],
    ['fact.fragrance', fragrance(rose)],
    ['fact.fragranceNotes', rose.fragranceNotes],
    ['fact.height', cm(rose.heightCm)],
    ['fact.width', cm(rose.widthCm)],
    ['fact.habit', t(`habit.${rose.habit}`)],
    ['fact.repeat', t(`repeat.${rose.repeatFlowering}`)],
    ['fact.zone', rose.hardinessZone === undefined ? undefined : t('zone', { zone: rose.hardinessZone })],
    ['fact.disease', rose.diseaseResistance === undefined ? undefined : t('outOf5', { value: rose.diseaseResistance })],
    ['fact.shade', t(rose.shadeTolerant ? 'shade.yes' : 'shade.no')],
    ['fact.parentage', rose.parentage],
  ];
  return facts.flatMap(([label, value]) => (value ? [{ label: t(label), value }] : []));
}

// ---- Photos ----

const LARGE = 1280;

/**
 * A copy of a photo `width` pixels wide (by default 1280, for full-screen viewing): Commons' thumbnail of that width,
 * or the original when it is no wider.
 */
export function largePhotoUrl(photo: Pick<Image, 'url' | 'thumbUrl' | 'width'>, width = LARGE): string {
  if (photo.width <= width) return photo.url;
  return photo.thumbUrl.replace(/\/\d+px-(?=[^/]*$)/, `/${width}px-`);
}

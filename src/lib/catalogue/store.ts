// The catalogue store: loads public/data/catalogue.json once (the data build has already checked it)
// and answers what the screens ask: roses in name order, search and sort, a rose, its photos, its facts
// in Bulgarian. Screens never read the JSON themselves (docs/specs/catalogue-ui.md).
import MiniSearch from 'minisearch';
import { t, type TextKey } from '../i18n.ts';
import type { Catalogue, Image, Rose } from './schema.ts';

export type { Image as Photo, Rose } from './schema.ts';
type Named = { id: string; name: string };

/** By name (Bulgarian collation of the Latin names), by year (oldest first), by fragrance (strongest first). */
export const sortKeys = ['name', 'year', 'fragrance'] as const;
export type SortKey = (typeof sortKeys)[number];

export interface CatalogueQuery {
  /** What she typed in the search field; empty for every rose. */
  text: string;
  sort: SortKey;
}

export interface CatalogueIndex {
  /** Every rose, by name in Bulgarian collation. */
  roses: Rose[];
  /** The roses that match the search, in the chosen order. */
  query(q: CatalogueQuery): Rose[];
  rose(id: string): Rose | undefined;
  /** A rose's photos in the curated order; the first one is its card photo. */
  photos(roseId: string): Image[];
  className(id: string): string;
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
  return {
    roses: byName,
    query: ({ text, sort }) => {
      if (!text.trim()) return sorted[sort];
      const found = new Set(search.search(text).map((hit) => hit.id as string));
      return sorted[sort].filter((r) => found.has(r.id));
    },
    rose: (id) => roses.get(id),
    photos: (roseId) => (roses.get(roseId)?.imageIds ?? []).flatMap((id) => images.get(id) ?? []),
    className: (id) => classes.get(id)?.name ?? id,
    breeder: (id) => breeders.get(id),
    award: (id) => awards.get(id),
    color: (id) => colors.get(id),
  };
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

const cm = (range: [number, number]) => t('unit.cm', { value: formatRange(range) });
const fragrance = (rose: Rose) => t(`fragrance.${rose.fragrance}` as TextKey);

/** "силен аромат", or "без аромат": the fragrance as a chip or a card icon's label says it. */
export function fragranceLabel(rose: Rose): string {
  return rose.fragrance === 0 ? t('fragrance.0') : t('fragrance.chip', { strength: fragrance(rose) });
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

/** A copy of a photo for full-screen viewing: Commons' 1280 px thumbnail, or the original when it is no wider. */
export function largePhotoUrl(photo: Pick<Image, 'url' | 'thumbUrl' | 'width'>): string {
  if (photo.width <= LARGE) return photo.url;
  return photo.thumbUrl.replace(/\/\d+px-(?=[^/]*$)/, `/${LARGE}px-`);
}

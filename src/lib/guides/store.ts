// The guides store: loads public/data/guides.json once (the data build has already checked it) and answers
// what the screens ask: the guides in order, a guide by its slug, the guides for a rose's class and the calendar
// (docs/specs/guides-and-calendar.md). Screens never read the JSON themselves.
import type { CatalogueIndex } from '../catalogue/store.ts';
import type { CalendarTask, Guide, GuidesFile } from './schema.ts';

export type { CalendarTask, Guide, GuideImage } from './schema.ts';
export type { Block, Span } from './markdown.ts';

export interface GuidesIndex {
  /** Every guide, in the plan's order. */
  guides: Guide[];
  guide(slug: string): Guide | undefined;
  /** The rose calendar for Ruse, in file order (calendar.ts shifts it for her place). */
  calendar: CalendarTask[];
  /** The guides a rose's class names, in its order; none without a class. */
  forClass(cat: CatalogueIndex, classId: string | undefined): Guide[];
}

export function indexGuides(file: GuidesFile): GuidesIndex {
  const bySlug = new Map(file.guides.map((g) => [g.slug, g]));
  return {
    guides: file.guides,
    calendar: file.calendar,
    guide: (slug) => bySlug.get(slug),
    forClass: (cat, classId) => (classId ? cat.classGuideIds(classId).flatMap((id) => bySlug.get(id) ?? []) : []),
  };
}

let loading: Promise<GuidesIndex> | undefined;

/** The guides, fetched once per app start (the service worker serves them offline). */
export function loadGuides(): Promise<GuidesIndex> {
  loading ??= fetch(`${import.meta.env.BASE_URL}data/guides.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`guides.json: ${res.status}`);
      return res.json() as Promise<GuidesFile>;
    })
    .then(indexGuides)
    .catch((error) => {
      loading = undefined; // let the next visit try again
      throw error;
    });
  return loading;
}

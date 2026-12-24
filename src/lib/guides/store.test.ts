import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildCatalogue } from '../catalogue/build.ts';
import { indexCatalogue } from '../catalogue/store.ts';
import { readCalendar, readGuides, readInputs } from '../../../tools/data/files.ts';
import { buildGuides } from './build.ts';
import { indexGuides, loadGuides } from './store.ts';

// The real catalogue and guides, built in memory from data/ as `npm run build:data` builds them.
const inputs = readInputs();
const built = buildCatalogue(inputs);
if (!built.ok) throw new Error(built.errors.join('\n'));
const cat = indexCatalogue(built.catalogue);
const builtGuides = buildGuides({
  guides: readGuides(), classes: built.catalogue.classes, roseIds: built.catalogue.roses.map((r) => r.id), commons: inputs.commons, calendar: readCalendar(),
});
if (!builtGuides.ok) throw new Error(builtGuides.errors.join('\n'));
const guides = indexGuides(builtGuides.guides);

describe('indexGuides', () => {
  it('lists the guides in the plan\'s order', () => {
    expect(guides.guides.map((g) => g.slug)).toEqual([
      'choosing', 'planning', 'buying', 'planting', 'watering', 'feeding', 'pruning', 'pests-diseases', 'winter', 'cuttings', 'cut-roses', 'calendar',
    ]);
  });

  it('finds a guide by its slug, and nothing for an unknown one', () => {
    expect(guides.guide('pruning')?.title).toBe('Резитба според вида роза');
    expect(guides.guide('no-such-guide')).toBeUndefined();
  });

  it('gives the guides a class names, in its order, and none for a rose without a class', () => {
    expect(guides.forClass(cat, 'hybrid-tea').map((g) => g.slug))
      .toEqual(['planting', 'watering', 'feeding', 'pruning', 'pests-diseases', 'winter']);
    expect(guides.forClass(cat, undefined)).toEqual([]);
    expect(guides.forClass(cat, 'no-such-class')).toEqual([]);
  });

  it('every guide has its photos with author, licence and source', () => {
    for (const g of guides.guides) {
      expect(g.images.every((i) => i.author && i.license && i.sourceUrl && i.caption)).toBe(true);
    }
    expect(guides.guide('pests-diseases')?.images).toHaveLength(3);
  });
});

describe('loadGuides', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('forgets a failed load, so „Опитай пак“ asks again', async () => {
    const fetch = vi.fn()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(Response.json(builtGuides.ok && builtGuides.guides));
    vi.stubGlobal('fetch', fetch);
    await expect(loadGuides()).rejects.toThrow('Failed to fetch');
    const loaded = await loadGuides();
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(loaded.guide('calendar')).toBeDefined();
    await loadGuides();
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

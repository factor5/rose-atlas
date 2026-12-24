import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ListName } from '../user/lists';
import { buildCatalogue } from './build.ts';
import { readInputs } from '../../../tools/data/files.ts';
import {
  activeFilters, countLabel, fragranceLabel, indexCatalogue, largePhotoUrl, loadCatalogue, nameCollator, noFilters, quickFacts, removeFilter,
  roseFacts, type Filters,
} from './store.ts';

// The real catalogue, built in memory from data/ as `npm run build:data` builds it.
const built = buildCatalogue(readInputs());
if (!built.ok) throw new Error(built.errors.join('\n'));
const cat = indexCatalogue(built.catalogue);

const fact = (facts: { label: string; value: string }[], label: string) => facts.find((f) => f.label === label)?.value;

describe('indexCatalogue', () => {
  it('lists every rose, by name in Bulgarian collation', () => {
    expect(cat.roses).toHaveLength(50);
    const names = cat.roses.map((r) => r.name);
    expect(names[0]).toBe('Abraham Darby');
    expect(names.indexOf('Rosa canina')).toBeLessThan(names.indexOf('Rosa gallica'));
    expect(names.indexOf('Yesterday')).toBeLessThan(names.indexOf('Zéphirine Drouhin'));
  });

  it('finds a rose and its photos, in the curated order', () => {
    const peace = cat.rose('peace');
    expect(peace?.name).toBe('Peace');
    const photos = cat.photos('peace');
    expect(photos).toHaveLength(6);
    expect(photos[0].id).toBe('Kulturrose "Gloria Dei".JPG');
    expect(photos.every((p) => p.author && p.license && p.sourceUrl)).toBe(true);
  });

  it('has nothing for an unknown rose', () => {
    expect(cat.rose('no-such-rose')).toBeUndefined();
    expect(cat.photos('no-such-rose')).toEqual([]);
  });
});

describe('quickFacts', () => {
  it('gives class, height, fragrance and repeat flowering in Bulgarian', () => {
    expect(quickFacts(cat.rose('peace')!, cat)).toEqual(['Чайно-хибридна', '120–150 см', 'лек аромат', 'повтарящ се цъфтеж']);
  });
});

describe('fragranceLabel', () => {
  it('names the strength as a fragrance, or says there is none', () => {
    expect(fragranceLabel(cat.rose('peace')!)).toBe('лек аромат');
    const scentless = cat.roses.find((r) => r.fragrance === 0);
    if (scentless) expect(fragranceLabel(scentless)).toBe('без аромат');
  });
});

describe('roseFacts', () => {
  it('lists the characteristics of Peace with Bulgarian labels', () => {
    const facts = roseFacts(cat.rose('peace')!, cat);
    expect(fact(facts, 'Група')).toBe('Модерна роза');
    expect(fact(facts, 'Селекционер')).toBe('Meilland International');
    expect(fact(facts, 'Година')).toBe('1945');
    expect(fact(facts, 'Страна')).toBe('Франция');
    expect(fact(facts, 'Цветове')).toBe('жълто, светлорозово');
    expect(fact(facts, 'Форма на цвета')).toBe('изпълнен');
    expect(fact(facts, 'Брой венчелистчета')).toBe('40–45');
    expect(fact(facts, 'Размер на цвета')).toBe('12–15 см');
    expect(fact(facts, 'Аромат')).toBe('лек');
    expect(fact(facts, 'Характер на аромата')).toBe('Лек, плодов.');
    expect(fact(facts, 'Височина')).toBe('120–150 см');
    expect(fact(facts, 'Ширина')).toBe('90–120 см');
    expect(fact(facts, 'Растеж')).toBe('храст');
    expect(fact(facts, 'Цъфтеж')).toBe('повтарящ се цъфтеж');
    expect(fact(facts, 'Студоустойчивост')).toBe('зона 6 (USDA)');
    expect(fact(facts, 'Устойчивост на болести')).toBe('3 от 5');
    expect(fact(facts, 'Сянка')).toBe('нужда от слънце');
    expect(fact(facts, 'Произход')).toBe("Unnamed seedling × 'Margaret McGredy'");
  });

  it('shows a single number once and leaves out facts the rose has no data for', () => {
    const facts = roseFacts(cat.rose('rosa-canina')!, cat);
    expect(fact(facts, 'Брой венчелистчета')).toBe('5');
    expect(fact(facts, 'Група')).toBe('Дива роза');
    expect(fact(facts, 'Селекционер')).toBeUndefined();
    expect(fact(facts, 'Година')).toBeUndefined();
    expect(facts.every((f) => f.value !== '')).toBe(true);
  });
});

describe('largePhotoUrl', () => {
  const photo = { url: 'https://upload.wikimedia.org/wikipedia/commons/f/fd/A.jpg', thumbUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/A.jpg/500px-A.jpg?x=1' };

  it('asks Commons for a 1280 px copy of a large photo', () => {
    expect(largePhotoUrl({ ...photo, width: 3000 })).toBe('https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/A.jpg/1280px-A.jpg?x=1');
  });

  it('uses the original of a photo no wider than that', () => {
    expect(largePhotoUrl({ ...photo, width: 1000 })).toBe(photo.url);
  });

  it('asks for another width when given one, as a guide does for its photos', () => {
    expect(largePhotoUrl({ ...photo, width: 3000 }, 960)).toBe('https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/A.jpg/960px-A.jpg?x=1');
    expect(largePhotoUrl({ ...photo, width: 900 }, 960)).toBe(photo.url);
  });
});

describe('query: search', () => {
  const found = (text: string) => cat.query({ text, sort: 'name', filters: noFilters() }).map((r) => r.id);

  it('finds everything for an empty search', () => {
    expect(found('')).toHaveLength(50);
    expect(found('   ')).toHaveLength(50);
  });

  it.each([
    ['a Latin name', 'Pierre de Ronsard', 'pierre-de-ronsard'],
    ['a Cyrillic spelling, in any case', 'пиер дьо ронсар', 'pierre-de-ronsard'],
    ['a name without its accents', 'zephirine', 'zephirine-drouhin'],
    ['a name with them', 'Zéphirine', 'zephirine-drouhin'],
    ['a Bulgarian common name', 'шипка', 'rosa-canina'],
    ['a synonym', 'Gloria Dei', 'peace'],
    ['a breeder', 'Meilland', 'peace'],
    ['the start of a word, as she types', 'ронс', 'pierre-de-ronsard'],
    ['a missing letter', 'Ronsad', 'pierre-de-ronsard'],
  ])('finds a rose by %s', (_, text, id) => {
    expect(found(text)).toContain(id);
  });

  it('needs every word to match', () => {
    expect(found('Pierre de Ronsard')).toEqual(['pierre-de-ronsard']);
  });

  it('finds nothing for words no rose has', () => {
    expect(found('xyzzy')).toEqual([]);
  });

  it('gives the ids that match, for searching a list in Градина', () => {
    expect(cat.search('Gloria Dei')).toContain('peace');
    expect(cat.search('xyzzy')).toEqual(new Set());
    expect(cat.search('  ')).toBeUndefined();
  });

  it('keeps the chosen order among the results', () => {
    const names = cat.query({ text: 'Meilland', sort: 'name', filters: noFilters() }).map((r) => r.name);
    expect(names.length).toBeGreaterThan(1);
    expect(names).toEqual([...names].sort(nameCollator.compare));
  });
});

describe('query: sort', () => {
  it('sorts by name by default order of the catalogue', () => {
    expect(cat.query({ text: '', sort: 'name', filters: noFilters() })).toEqual(cat.roses);
  });

  it('sorts by year, oldest first, roses without a year last', () => {
    const roses = cat.query({ text: '', sort: 'year', filters: noFilters() });
    const years = roses.map((r) => r.year);
    const known = years.filter((y) => y !== undefined);
    expect(known).toEqual([...known].sort((a, b) => a - b));
    expect(years.slice(known.length).every((y) => y === undefined)).toBe(true);
    expect(roses.at(-1)?.year).toBeUndefined();
  });

  it('sorts by fragrance, strongest first, then by name', () => {
    const roses = cat.query({ text: '', sort: 'fragrance', filters: noFilters() });
    for (let i = 1; i < roses.length; i++) {
      const [a, b] = [roses[i - 1], roses[i]];
      expect(a.fragrance).toBeGreaterThanOrEqual(b.fragrance);
      if (a.fragrance === b.fragrance) expect(nameCollator.compare(a.name, b.name)).toBeLessThanOrEqual(0);
    }
  });
});

describe('countLabel', () => {
  it('says how many roses, in Bulgarian', () => {
    expect(countLabel(1)).toBe('1 роза');
    expect(countLabel(12)).toBe('12 рози');
    expect(countLabel(0)).toBe('0 рози');
  });
});

describe('query: filters', () => {
  const filtered = (f: Partial<Filters>, text = '') => cat.query({ text, sort: 'name', filters: { ...noFilters(), ...f } });
  const ids = (f: Partial<Filters>, text = '') => filtered(f, text).map((r) => r.id);

  it('keeps every rose with no filter chosen', () => {
    expect(filtered({})).toHaveLength(50);
  });

  // Counts from the 50 curated roses in data/curated (December 2026).
  it.each<[string, Partial<Filters>, number]>([
    ['a class', { classes: ['english'] }, 11],
    ['two classes: either one', { classes: ['english', 'gallica'] }, 14],
    ['a colour', { colors: ['orange'] }, 3],
    ['a fragrance', { fragrance: [4] }, 10],
    ['two fragrances', { fragrance: [3, 4] }, 26],
    ['a repeat kind', { repeat: ['continuous'] }, 5],
    ['a habit', { habits: ['climber'] }, 7],
    ['shade', { shade: true }, 14],
    ['an award', { awards: ['adr'] }, 9],
    ['a breeder', { breeders: ['david-austin'] }, 11],
    ['disease resistance of at least 4', { diseaseMin: 4 }, 18],
    ['disease resistance of 5', { diseaseMin: 5 }, 3],
  ])('filters by %s', (_, f, count) => {
    expect(filtered(f)).toHaveLength(count);
  });

  it('matches a rose with any chosen colour', () => {
    const roses = filtered({ colors: ['orange', 'mauve'] });
    expect(roses.length).toBeGreaterThan(3);
    expect(roses.every((r) => r.colors.includes('orange') || r.colors.includes('mauve'))).toBe(true);
  });

  it('needs every group to match', () => {
    const roses = filtered({ classes: ['english'], fragrance: [4] });
    expect(roses.length).toBeGreaterThan(0);
    expect(roses.length).toBeLessThan(10);
    expect(roses.every((r) => r.classId === 'english' && r.fragrance === 4)).toBe(true);
  });

  it('leaves out roses without a disease score when one is chosen', () => {
    expect(filtered({ diseaseMin: 3 }).every((r) => r.diseaseResistance !== undefined && r.diseaseResistance >= 3)).toBe(true);
    expect(filtered({ diseaseMin: 3 })).toHaveLength(27);
  });

  it('keeps roses whose height range overlaps the chosen one', () => {
    const roses = filtered({ height: [300, 400] });
    // 'Abraham Darby' grows 150–300 cm, so it touches the range; 'Peace' (120–150) does not.
    expect(roses.map((r) => r.id)).toContain('abraham-darby');
    expect(roses.map((r) => r.id)).not.toContain('peace');
    expect(roses.every((r) => r.heightCm[0] <= 400 && r.heightCm[1] >= 300)).toBe(true);
  });

  it('keeps roses from the chosen years and leaves out roses without a year', () => {
    const roses = filtered({ years: [1940, 1960] });
    expect(roses.map((r) => r.id)).toContain('peace');
    expect(roses.every((r) => r.year !== undefined && r.year >= 1940 && r.year <= 1960)).toBe(true);
  });

  it('keeps roses without a year while the year range is its full width', () => {
    const { years } = cat.options;
    expect(filtered({ years })).toHaveLength(50);
  });

  describe('in my lists', () => {
    const mine: Record<string, ListName[]> = { peace: ['mine', 'favourites'], 'mary-rose': ['wish'], iceberg: ['favourites'] };
    const inLists = (roseId: string) => mine[roseId] ?? [];
    const listed = (lists: ListName[], text = '') =>
      cat.query({ text, sort: 'name', filters: { ...noFilters(), lists }, inLists }).map((r) => r.id);

    it('keeps the roses in a chosen list', () => {
      expect(listed(['favourites'])).toEqual(['iceberg', 'peace']);
      expect(listed(['wish'])).toEqual(['mary-rose']);
    });

    it('keeps a rose in any chosen list', () => {
      expect(listed(['wish', 'mine'])).toEqual(['mary-rose', 'peace']);
    });

    it('keeps every rose with no list chosen', () => {
      expect(listed([])).toHaveLength(50);
    });

    it('finds nothing in the lists of someone signed out', () => {
      expect(cat.query({ text: '', sort: 'name', filters: { ...noFilters(), lists: ['favourites'] } })).toEqual([]);
    });

    it('names the chosen lists as the buttons do', () => {
      expect(activeFilters({ ...noFilters(), lists: ['wish', 'favourites'] }, cat).map((a) => a.label)).toEqual(['Искам я', 'Любими']);
      const f: Filters = { ...noFilters(), lists: ['wish', 'favourites'] };
      expect(removeFilter(f, activeFilters(f, cat)[0]).lists).toEqual(['favourites']);
    });
  });

  it('filters the search results', () => {
    expect(ids({ breeders: ['meilland'] }, 'Peace')).toEqual(['peace']);
    expect(ids({ breeders: ['david-austin'] }, 'Peace')).toEqual([]);
  });
});

describe('options', () => {
  it('offers the classes, colours and awards the roses have, by name', () => {
    expect(cat.options.classes).toHaveLength(15);
    expect(cat.options.colors).toHaveLength(10);
    expect(cat.options.awards).toHaveLength(4);
    const classNames = cat.options.classes.map((c) => c.name);
    expect(classNames).toEqual([...classNames].sort(nameCollator.compare));
  });

  it('lists every class by name and every colour, for her own roses', () => {
    expect(cat.allClasses.length).toBeGreaterThan(cat.options.classes.length);
    const classNames = cat.allClasses.map((c) => c.name);
    expect(classNames).toEqual([...classNames].sort(nameCollator.compare));
    expect(cat.allColors).toHaveLength(10);
  });

  it('offers the breeders with the most roses first, then by name', () => {
    const breeders = cat.options.breeders;
    expect(breeders).toHaveLength(19);
    expect(breeders[0].name).toBe('David Austin Roses');
    expect(breeders[1].id).toBe('meilland');
  });

  it('spans the heights and years of the catalogue', () => {
    expect(cat.options.height).toEqual([30, 700]);
    expect(cat.options.years).toEqual([1843, 2013]);
  });
});

describe('activeFilters and removeFilter', () => {
  it('names each choice in Bulgarian, in the order of the sheet', () => {
    const f: Filters = { ...noFilters(), classes: ['english'], colors: ['red'], fragrance: [4], shade: true, diseaseMin: 4, height: [100, 200], years: [1900, 1980] };
    expect(activeFilters(f, cat).map((a) => a.label)).toEqual([
      'Английска роза (Дейвид Остин)', 'червено', 'много силен аромат', 'Височина 100–200 см', 'понася полусянка', 'Устойчивост поне 4 от 5', 'Година 1900–1980',
    ]);
  });

  it('says a top disease score as it is', () => {
    expect(activeFilters({ ...noFilters(), diseaseMin: 5 }, cat).map((a) => a.label)).toEqual(['Устойчивост 5 от 5']);
  });

  it('leaves out a range at its full width', () => {
    const f: Filters = { ...noFilters(), height: cat.options.height, years: cat.options.years };
    expect(activeFilters(f, cat)).toEqual([]);
  });

  it('removes one choice and keeps the rest', () => {
    const f: Filters = { ...noFilters(), classes: ['english', 'gallica'], shade: true };
    const [english] = activeFilters(f, cat);
    const after = removeFilter(f, english);
    expect(after.classes).toEqual(['gallica']);
    expect(after.shade).toBe(true);
    expect(f.classes).toEqual(['english', 'gallica']);
  });
});

describe('loadCatalogue', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('forgets a failed load, so „Опитай пак“ asks again', async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(new Response('', { status: 503 }))
      .mockResolvedValueOnce(Response.json(built.ok && built.catalogue));
    vi.stubGlobal('fetch', fetch);
    await expect(loadCatalogue()).rejects.toThrow('catalogue.json: 503');
    const loaded = await loadCatalogue();
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(loaded.rose('peace')?.name).toBe('Peace');
    // Once loaded, it is kept.
    await loadCatalogue();
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

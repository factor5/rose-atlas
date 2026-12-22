import { describe, expect, it } from 'vitest';
import { buildCatalogue } from './build.ts';
import { readInputs } from '../../../tools/data/files.ts';
import { fragranceLabel, indexCatalogue, largePhotoUrl, quickFacts, roseFacts } from './store.ts';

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
});

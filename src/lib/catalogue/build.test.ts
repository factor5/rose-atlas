import { describe, expect, it } from 'vitest';
import { buildCatalogue, licencesMarkdown, type BuildInputs } from './build.ts';

const file = 'File:Rosa Peace.jpg';

function inputs(): BuildInputs {
  return {
    classes: [{ id: 'hybrid-tea', code: 'HT', group: 'modern', name: { bg: 'Чайно-хибридна', en: 'Hybrid Tea' }, guideIds: ['pruning'] }],
    breeders: [{ id: 'meilland', name: 'Meilland', country: 'FR' }],
    awards: [{ id: 'wfrs-hall-of-fame', name: { bg: 'Световна зала на славата на розите', en: 'Rose Hall of Fame' }, issuer: 'WFRS' }],
    colors: [{ id: 'yellow', name: 'жълт', hex: '#F2C94C' }, { id: 'pink', name: 'розов', hex: '#E58FB0' }],
    wikidata: { Q1: { labels: { en: 'Peace' }, wikipedia: { en: 'https://en.wikipedia.org/wiki/Rosa_%27Peace%27' } } },
    commons: {
      [file]: {
        url: 'https://upload.wikimedia.org/a.jpg',
        thumbUrl: 'https://upload.wikimedia.org/thumb/a.jpg',
        width: 800,
        height: 1000,
        author: 'Ana',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Rosa_Peace.jpg',
      },
    },
    roses: {
      peace: {
        name: 'Peace',
        synonyms: ['Gloria Dei'],
        bgNames: ['Пийс', 'Глория Дей'],
        class: 'hybrid-tea',
        breeder: 'meilland',
        year: 1945,
        country: 'FR',
        colors: ['yellow', 'pink'],
        colorDescription: { bg: 'жълта с розов ръб', en: 'yellow edged pink' },
        bloomForm: 'double',
        fragrance: 1,
        heightCm: [120, 150],
        widthCm: [90, 120],
        habit: 'bush',
        repeatFlowering: 'repeat',
        shadeTolerant: false,
        awards: [{ award: 'wfrs-hall-of-fame', year: 1976 }],
        description: { bg: 'Описание.', en: 'Description.' },
        careNotes: { bg: 'Грижи.', en: 'Care.' },
        textStatus: 'draft',
        wikidata: 'Q1',
        images: [file],
        sources: ['https://en.wikipedia.org/wiki/Rosa_%27Peace%27'],
        addedAt: '2026-12-21',
      },
    },
  };
}

type RoseInput = Record<string, unknown>;
const withRose = (change: (r: RoseInput) => void) => {
  const i = inputs();
  change(i.roses.peace as RoseInput);
  return i;
};
const errorsOf = (i: BuildInputs) => {
  const r = buildCatalogue(i);
  return r.ok ? [] : r.errors;
};

describe('buildCatalogue', () => {
  it('builds a rose with only the Bulgarian texts, its group from the class and its links', () => {
    const r = buildCatalogue(inputs());
    if (!r.ok) throw new Error(r.errors.join('\n'));
    const rose = r.catalogue.roses[0];
    expect(rose).toMatchObject({
      id: 'peace',
      group: 'modern',
      classId: 'hybrid-tea',
      description: 'Описание.',
      careNotes: 'Грижи.',
      colorDescription: 'жълта с розов ръб',
      imageIds: ['Rosa Peace.jpg'],
      awards: [{ awardId: 'wfrs-hall-of-fame', year: 1976 }],
      links: {
        wikipedia: 'https://en.wikipedia.org/wiki/Rosa_%27Peace%27',
        wikidata: 'https://www.wikidata.org/wiki/Q1',
      },
    });
    expect(r.catalogue.classes).toEqual([{ id: 'hybrid-tea', code: 'HT', group: 'modern', name: 'Чайно-хибридна', guideIds: ['pruning'] }]);
    expect(r.catalogue.images[0]).toMatchObject({ id: 'Rosa Peace.jpg', roseId: 'peace', author: 'Ana', license: 'CC BY-SA 4.0' });
    expect(r.drafts).toEqual(['peace']);
    expect(JSON.stringify(r.catalogue)).not.toContain('Description.');
  });

  it('fails when an image has no licence or author', () => {
    const i = inputs();
    (i.commons as Record<string, Record<string, unknown>>)[file].license = '';
    (i.commons as Record<string, Record<string, unknown>>)[file].author = ' ';
    expect(errorsOf(i)).toEqual([
      `roses/peace.yaml: ${file} has no author`,
      `roses/peace.yaml: ${file} has no licence`,
    ]);
  });

  it('fails on a licence the catalogue may not use', () => {
    const i = inputs();
    (i.commons as Record<string, Record<string, unknown>>)[file].license = 'CC BY-NC 2.0';
    expect(errorsOf(i)[0]).toMatch(/licence "CC BY-NC 2.0"; only CC0, CC BY, CC BY-SA or public domain/);
  });

  it('fails when an image was not fetched', () => {
    const i = inputs();
    i.commons = {};
    expect(errorsOf(i)).toEqual([`roses/peace.yaml: ${file} is not in sources/commons.json (run npm run fetch:data)`]);
  });

  it('fails on a missing Bulgarian text', () => {
    expect(errorsOf(withRose((r) => { r.careNotes = { en: 'Care.' }; }))).toEqual([
      'roses/peace.yaml → careNotes.bg: Invalid input: expected string, received undefined',
    ]);
    expect(errorsOf(withRose((r) => { r.description = { bg: '  ', en: 'x' }; }))).toEqual([
      'roses/peace.yaml → description.bg: the Bulgarian text is missing',
    ]);
  });

  it('fails on a class name without Bulgarian', () => {
    const i = inputs();
    i.classes = [{ id: 'hybrid-tea', code: 'HT', group: 'modern', name: { en: 'Hybrid Tea' } }];
    expect(errorsOf(i)[0]).toMatch(/^classes.yaml \[0\] → name.bg:/);
  });

  it('fails on references to things that are not listed', () => {
    const errors = errorsOf(withRose((r) => {
      r.class = 'floribunda';
      r.breeder = 'austin';
      r.colors = ['blue'];
      r.awards = [{ award: 'adr' }];
      r.wikidata = 'Q2';
    }));
    expect(errors).toEqual([
      'roses/peace.yaml: class "floribunda" is not in classes.yaml',
      'roses/peace.yaml: breeder "austin" is not in breeders.yaml',
      'roses/peace.yaml: colour "blue" is not in colors.yaml',
      'roses/peace.yaml: award "adr" is not in awards.yaml',
      'roses/peace.yaml: Q2 is not in sources/wikidata.json (run npm run fetch:data)',
    ]);
  });

  it('fails when two roses use the same image', () => {
    const i = inputs();
    i.roses['peace-2'] = structuredClone(i.roses.peace);
    expect(errorsOf(i)).toEqual([`roses/peace-2.yaml: ${file} is already used by peace`]);
  });

  it('fails on unknown fields, so typos are caught', () => {
    expect(errorsOf(withRose((r) => { r.fragance = 2; }))[0]).toMatch(/Unrecognized key: "fragance"/);
  });

  it('fails on a rose without images', () => {
    expect(errorsOf(withRose((r) => { r.images = []; }))).toEqual(['roses/peace.yaml → images: pick at least one Commons image']);
  });
});

describe('licencesMarkdown', () => {
  it('lists each image with its author and licence', () => {
    const r = buildCatalogue(inputs());
    if (!r.ok) throw new Error(r.errors.join('\n'));
    expect(licencesMarkdown(r.catalogue)).toContain(
      '| Peace | [Rosa Peace.jpg](https://commons.wikimedia.org/wiki/File:Rosa_Peace.jpg) | Ana | CC BY-SA 4.0 |');
  });

  it('lists the guides\' images under their own heading', () => {
    const r = buildCatalogue(inputs());
    if (!r.ok) throw new Error(r.errors.join('\n'));
    const image = { id: 'Shears.jpg', caption: 'Ножица.', url: 'https://upload.wikimedia.org/s.jpg', thumbUrl: 'https://upload.wikimedia.org/t/s.jpg',
      width: 10, height: 10, author: 'Bo', license: 'CC0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Shears.jpg' };
    const md = licencesMarkdown(r.catalogue, [{ slug: 'pruning', title: 'Резитба', summary: '', order: 7, appliesToClasses: [], months: [], roses: [],
      images: [image], body: [{ kind: 'image', image: 0 }] }]);
    expect(md).toContain('## Guide images\n\n| Guide | Image | Author | Licence |');
    expect(md).toContain('| Резитба | [Shears.jpg](https://commons.wikimedia.org/wiki/File:Shears.jpg) | Bo | CC0 |');
  });
});

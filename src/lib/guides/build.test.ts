import { describe, expect, it } from 'vitest';
import { buildGuides, type GuideInputs } from './build.ts';

const photo = (author = 'Ana', license = 'CC BY-SA 4.0') => ({
  url: 'https://upload.wikimedia.org/a.jpg',
  thumbUrl: 'https://upload.wikimedia.org/thumb/a.jpg',
  width: 800,
  height: 600,
  author,
  license,
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:A.jpg',
});

const pruning = `---
title: Резитба според вида роза
summary: Кога и колко да режеш.
order: 7
appliesToClasses: [hybrid-tea]
roses: [peace]
images:
  - file: "File:Pruning.jpg"
    caption: Чист срез над пъпка.
  - file: "File:Shears.jpg"
    caption: Ножица.
---

## Кога

Когато цъфне форзицията. Виж [Засаждане](guide:planting).

![](image:2)
`;

const planting = `---
title: Засаждане стъпка по стъпка
summary: Яма, корени, вода.
order: 4
---

1. Изкопай яма.
`;

/** A calendar task for every month, for all roses and the whole month. */
const everyMonth = () => Array.from({ length: 12 }, (_, i) => ({ month: i + 1, task: { bg: 'Огледай розите.', en: 'Look at the roses.' }, guideId: 'planting' }));

function inputs(): GuideInputs {
  return {
    calendar: everyMonth(),
    guides: { pruning, planting },
    classes: [{ id: 'hybrid-tea', guideIds: ['pruning', 'planting'] }],
    roseIds: ['peace'],
    commons: { 'File:Pruning.jpg': photo(), 'File:Shears.jpg': photo('Bo', 'CC0') },
  };
}

const errorsOf = (i: GuideInputs) => {
  const r = buildGuides(i);
  return r.ok ? [] : r.errors;
};

describe('buildGuides', () => {
  it('builds the guides in their order, with their body, images and credits', () => {
    const r = buildGuides(inputs());
    if (!r.ok) throw new Error(r.errors.join('\n'));
    expect(r.guides.guides.map((g) => g.slug)).toEqual(['planting', 'pruning']);
    const g = r.guides.guides[1];
    expect(g).toMatchObject({
      slug: 'pruning', title: 'Резитба според вида роза', summary: 'Кога и колко да режеш.', order: 7,
      appliesToClasses: ['hybrid-tea'], months: [], roses: ['peace'],
    });
    expect(g.images.map((i) => [i.id, i.caption, i.author, i.license])).toEqual([
      ['Pruning.jpg', 'Чист срез над пъпка.', 'Ana', 'CC BY-SA 4.0'],
      ['Shears.jpg', 'Ножица.', 'Bo', 'CC0'],
    ]);
    // The second image where the text places it; the first, not placed, after the text.
    expect(g.body.filter((b) => b.kind === 'image')).toEqual([{ kind: 'image', image: 1 }, { kind: 'image', image: 0 }]);
    expect(g.body.at(-1)).toEqual({ kind: 'image', image: 0 });
  });

  it('fails on a file without front matter, a missing Bulgarian text or an empty body', () => {
    const i = inputs();
    i.guides.planting = '## Без начало\n';
    i.guides.pruning = pruning.replace('summary: Кога и колко да режеш.', 'summary: ""').replace(/\n## Кога[\s\S]*$/, '\n');
    expect(errorsOf(i)).toEqual([
      'guides/planting.md: the file must start with front matter between two --- lines',
      'guides/pruning.md → summary: the Bulgarian text is missing',
    ]);
    const empty = inputs();
    empty.guides.planting = planting.replace('1. Изкопай яма.\n', '');
    expect(errorsOf(empty)).toEqual(['guides/planting.md: the guide has no text']);
  });

  it('fails on an image without licence data or with a licence the app may not use', () => {
    const i = inputs();
    i.commons = { 'File:Pruning.jpg': photo(''), 'File:Shears.jpg': photo('Bo', 'CC BY-NC 4.0') };
    expect(errorsOf(i)).toEqual([
      'guides/pruning.md: File:Pruning.jpg has no author',
      'guides/pruning.md: File:Shears.jpg has licence "CC BY-NC 4.0"; only CC0, CC BY, CC BY-SA or public domain are allowed',
    ]);
    const missing = inputs();
    missing.commons = { 'File:Pruning.jpg': photo() };
    expect(errorsOf(missing)).toEqual(['guides/pruning.md: File:Shears.jpg is not in sources/commons.json (run npm run fetch:data)']);
  });

  it('fails on references to roses, classes, guides or images that do not exist', () => {
    const i = inputs();
    i.guides.pruning = pruning
      .replace('roses: [peace]', 'roses: [no-rose]')
      .replace('appliesToClasses: [hybrid-tea]', 'appliesToClasses: [no-class]')
      .replace('guide:planting', 'guide:no-guide')
      .replace('image:2', 'image:3');
    i.classes = [{ id: 'hybrid-tea', guideIds: ['pruning', 'watering'] }];
    expect(errorsOf(i)).toEqual([
      'guides/pruning.md: class "no-class" is not in classes.yaml',
      'guides/pruning.md: rose "no-rose" is not in the catalogue',
      'guides/pruning.md line 16: there is no guide "no-guide"',
      'guides/pruning.md line 18: there is no image 3; images has 2',
      'classes.yaml: class "hybrid-tea" names guide "watering", which does not exist',
    ]);
  });

  it('fails on Markdown it cannot show, with the line in the file', () => {
    const i = inputs();
    i.guides.planting = planting.replace('1. Изкопай яма.', '# Заглавие');
    expect(errorsOf(i)).toEqual(['guides/planting.md line 7: use ## or ### for headings; the title is in the front matter']);
  });

  it('fails on a duplicate order, a bad file name or an image placed twice', () => {
    const i = inputs();
    i.guides.planting = planting.replace('order: 4', 'order: 7');
    i.guides.Bad_Name = planting.replace('order: 4', 'order: 1');
    i.guides.pruning = pruning.replace('![](image:2)', '![](image:2)\n\n![](image:2)');
    expect(errorsOf(i)).toEqual([
      'guides/Bad_Name.md: the file name must be a lowercase slug',
      'guides/pruning.md: order 7 is also used by guides/planting.md',
      'guides/pruning.md line 20: image 2 is placed twice',
    ]);
  });

  it('fails on unknown front matter fields, so typos are caught', () => {
    const i = inputs();
    i.guides.planting = planting.replace('order: 4', 'order: 4\nrosses: [peace]');
    expect(errorsOf(i)).toEqual(['guides/planting.md: Unrecognized key: "rosses"']);
  });

  it('builds the calendar in file order, with its Bulgarian text only', () => {
    const i = inputs();
    (i.calendar as object[]).push(
      { month: 3, half: 'late', task: { bg: 'Режи.', en: 'Prune.' }, guideId: 'pruning', appliesToClasses: ['hybrid-tea'] },
    );
    const r = buildGuides(i);
    if (!r.ok) throw new Error(r.errors.join('\n'));
    expect(r.guides.calendar).toHaveLength(13);
    expect(r.guides.calendar[0]).toEqual({ month: 1, task: 'Огледай розите.', guideId: 'planting', appliesToClasses: [] });
    expect(r.guides.calendar[12]).toEqual({ month: 3, half: 'late', task: 'Режи.', guideId: 'pruning', appliesToClasses: ['hybrid-tea'] });
  });

  it('fails on a calendar task with an unknown guide or class, or missing Bulgarian text', () => {
    const i = inputs();
    const tasks = i.calendar as Record<string, unknown>[];
    tasks[1].guideId = 'no-guide';
    tasks[2].appliesToClasses = ['no-class'];
    tasks[3].task = { bg: ' ', en: 'x' };
    expect(errorsOf(i)).toEqual([
      'calendar.yaml: task 4 → task.bg: the Bulgarian text is missing',
    ]);
    tasks[3].task = { bg: 'Огледай.', en: 'x' };
    expect(errorsOf(i)).toEqual([
      'calendar.yaml: task 2 names guide "no-guide", which does not exist',
      'calendar.yaml: task 3 names class "no-class", which is not in classes.yaml',
    ]);
  });

  it('fails on a month without a seasonal tip for each half', () => {
    const i = inputs();
    const tasks = i.calendar as Record<string, unknown>[];
    tasks[4].half = 'early';
    tasks.splice(5, 1);
    expect(errorsOf(i)).toEqual([
      'calendar.yaml: month 5 has no task for its late half (the seasonal tip): add one without a half, or one in each half',
      'calendar.yaml: month 6 has no task for its early half (the seasonal tip): add one without a half, or one in each half',
      'calendar.yaml: month 6 has no task for its late half (the seasonal tip): add one without a half, or one in each half',
    ]);
    tasks.push({ month: 5, half: 'late', task: { bg: 'Полей.', en: 'Water.' }, guideId: 'planting' }, { month: 6, task: { bg: 'Полей.', en: 'Water.' }, guideId: 'planting' });
    expect(errorsOf(i)).toEqual([]);
  });

  it('fails on a missing calendar', () => {
    const i = inputs();
    i.calendar = undefined;
    expect(errorsOf(i)).toEqual(['calendar.yaml: the calendar has no tasks']);
  });
});

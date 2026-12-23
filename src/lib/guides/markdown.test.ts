import { describe, expect, it } from 'vitest';
import { parseMarkdown, splitFrontMatter } from './markdown.ts';

describe('parseMarkdown', () => {
  it('reads headings, paragraphs joined across lines, and bold text', () => {
    const { blocks, errors } = parseMarkdown('## Кога\n\nРанно **напролет**, преди\nда напъпят.\n\n### Защо\nЗа корените.');
    expect(errors).toEqual([]);
    expect(blocks).toEqual([
      { kind: 'heading', level: 2, spans: [{ text: 'Кога' }] },
      { kind: 'paragraph', spans: [{ text: 'Ранно ' }, { text: 'напролет', bold: true }, { text: ', преди да напъпят.' }] },
      { kind: 'heading', level: 3, spans: [{ text: 'Защо' }] },
      { kind: 'paragraph', spans: [{ text: 'За корените.' }] },
    ]);
  });

  it('reads numbered and bulleted lists, with items that run over two lines', () => {
    const { blocks, errors } = parseMarkdown('1. Изкопай яма.\n2. Накисни корените\n   за час.\n\n- лопата\n- ножица');
    expect(errors).toEqual([]);
    expect(blocks).toEqual([
      { kind: 'list', ordered: true, items: [[{ text: 'Изкопай яма.' }], [{ text: 'Накисни корените за час.' }]] },
      { kind: 'list', ordered: false, items: [[{ text: 'лопата' }], [{ text: 'ножица' }]] },
    ]);
  });

  it('reads links to other guides and to web pages, also in bold', () => {
    const { blocks, errors } = parseMarkdown('Виж [Резитба](guide:pruning) и **[Уикипедия](https://bg.wikipedia.org/wiki/Роза)**.');
    expect(errors).toEqual([]);
    expect(blocks).toEqual([{
      kind: 'paragraph',
      spans: [
        { text: 'Виж ' },
        { text: 'Резитба', guide: 'pruning' },
        { text: ' и ' },
        { text: 'Уикипедия', bold: true, href: 'https://bg.wikipedia.org/wiki/Роза' },
        { text: '.' },
      ],
    }]);
  });

  it('places an image on its own line by its number in the list, counted from 1', () => {
    const { blocks, errors } = parseMarkdown('Текст.\n\n![](image:2)\n\nОще.');
    expect(errors).toEqual([]);
    expect(blocks[1]).toEqual({ kind: 'image', image: 1 });
  });

  it('refuses what it cannot show', () => {
    const { errors } = parseMarkdown([
      '# Заглавие',
      '#### Твърде дълбоко',
      '![](https://example.org/a.jpg)',
      'Снимка ![](image:1) в реда.',
      'Връзка [тук](mailto:a@b.bg).',
    ].join('\n\n'));
    expect(errors).toEqual([
      'line 1: use ## or ### for headings; the title is in the front matter',
      'line 3: use ## or ### for headings; the title is in the front matter',
      'line 5: write an image as ![](image:N), N its place in images',
      'line 7: an image must stand on its own line',
      'line 9: a link must point to guide:<slug> or an https:// address, not "mailto:a@b.bg"',
    ]);
  });

  it('refuses an unclosed "**"', () => {
    expect(parseMarkdown('Текст\n\nНеизчистено **удебеляване.').errors).toEqual(['line 3: "**" is not closed']);
  });
});

describe('splitFrontMatter', () => {
  it('splits the YAML front matter from the body', () => {
    expect(splitFrontMatter('---\ntitle: Резитба\n---\n\n## Кога\n')).toEqual({ meta: 'title: Резитба', body: '\n## Кога\n', bodyLine: 4 });
  });

  it('has nothing for a file without front matter', () => {
    expect(splitFrontMatter('## Кога\n')).toBeUndefined();
  });
});

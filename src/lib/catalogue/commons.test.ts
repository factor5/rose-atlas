import { describe, expect, it } from 'vitest';
import { htmlToText, imageFromPage, type ImageInfoPage } from './commons.ts';

describe('htmlToText', () => {
  it('drops tags and decodes entities', () => {
    expect(htmlToText('<a href="//commons.wikimedia.org/wiki/User:Ana">Ana&nbsp;Petrova</a> &amp; <i>Ivan</i>'))
      .toBe('Ana Petrova & Ivan');
    expect(htmlToText('Jos&#233; &#x41;')).toBe('José A');
  });
});

describe('imageFromPage', () => {
  const page = {
    title: 'File:Rosa Peace.jpg',
    imageinfo: [{
      url: 'https://upload.wikimedia.org/wikipedia/commons/a/ab/Rosa_Peace.jpg',
      thumburl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Rosa_Peace.jpg/400px-Rosa_Peace.jpg',
      width: 3000,
      height: 4000,
      descriptionurl: 'https://commons.wikimedia.org/wiki/File:Rosa_Peace.jpg',
      extmetadata: {
        Artist: { value: '<a href="//commons.wikimedia.org/wiki/User:Ana">Ana</a>' },
        LicenseShortName: { value: 'CC BY-SA 4.0' },
        LicenseUrl: { value: 'https://creativecommons.org/licenses/by-sa/4.0' },
      } as Record<string, { value: string }>,
    }],
  } satisfies ImageInfoPage;

  it('keeps url, size, author, licence and source', () => {
    expect(imageFromPage(page)).toEqual({
      url: page.imageinfo[0].url,
      thumbUrl: page.imageinfo[0].thumburl,
      width: 3000,
      height: 4000,
      author: 'Ana',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Rosa_Peace.jpg',
    });
  });

  it('falls back to the credit line when there is no author', () => {
    const p = structuredClone(page);
    p.imageinfo[0].extmetadata = { ...p.imageinfo[0].extmetadata, Artist: { value: '' }, Credit: { value: 'Own work by Ivan' } };
    expect(imageFromPage(p)).toMatchObject({ author: 'Own work by Ivan' });
  });

  it('reports a missing file', () => {
    expect(imageFromPage({ title: 'File:Nope.jpg', missing: true })).toEqual({ error: 'File:Nope.jpg: no such file on Commons' });
  });
});

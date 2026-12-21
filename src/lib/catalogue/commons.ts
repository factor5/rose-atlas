// Turns Wikimedia Commons API answers (action=query, prop=imageinfo, formatversion=2) into
// the image records kept in data/sources/commons.json.
import type { CommonsImage } from './schema.ts';

const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

/** Plain text from the small HTML snippets Commons uses for authors and credits. */
export function htmlToText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
      if (e[0] === '#') {
        const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : m;
      }
      return entities[e.toLowerCase()] ?? m;
    })
    .replace(/\s+/g, ' ')
    .trim();
}

interface ExtValue { value?: string }
export interface ImageInfoPage {
  title: string;
  missing?: boolean;
  imageinfo?: {
    url: string;
    thumburl?: string;
    width: number;
    height: number;
    descriptionurl: string;
    extmetadata?: Record<string, ExtValue | undefined>;
  }[];
}

/** The record for one Commons file page, or a reason it cannot be used. */
export function imageFromPage(page: ImageInfoPage): CommonsImage | { error: string } {
  const info = page.imageinfo?.[0];
  if (page.missing || !info) return { error: `${page.title}: no such file on Commons` };
  const meta = info.extmetadata ?? {};
  const author = htmlToText(meta.Artist?.value ?? '') || htmlToText(meta.Credit?.value ?? '');
  const licenseUrl = meta.LicenseUrl?.value?.trim();
  return {
    url: info.url,
    thumbUrl: info.thumburl ?? info.url,
    width: info.width,
    height: info.height,
    author,
    license: htmlToText(meta.LicenseShortName?.value ?? ''),
    ...(licenseUrl ? { licenseUrl: licenseUrl.startsWith('//') ? `https:${licenseUrl}` : licenseUrl } : {}),
    sourceUrl: info.descriptionurl,
  };
}

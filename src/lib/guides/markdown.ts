// The small part of Markdown a guide is written in (docs/specs/guides-and-calendar.md), read at build time
// into blocks the app shows without HTML: ## and ### headings, paragraphs, numbered and bulleted lists, **bold**,
// links to other guides ([Резитба](guide:pruning)) or web pages, and images on their own line (![](image:1)).
// Anything else is refused with its line, so the data build fails rather than show broken text.

/** A run of text: plain, bold, a link to another guide (its slug) or to a web page. */
export interface Span {
  text: string;
  bold?: true;
  guide?: string;
  href?: string;
}

export type Block =
  | { kind: 'heading'; level: 2 | 3; spans: Span[] }
  | { kind: 'paragraph'; spans: Span[] }
  | { kind: 'list'; ordered: boolean; items: Span[][] }
  /** `image`: its index in the guide's images, from 0. */
  | { kind: 'image'; image: number };

const IMAGE_LINE = /^!\[[^\]]*\]\(([^)]*)\)\s*$/;
const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/** The spans of one paragraph, heading or list item. */
function inline(text: string, line: number, errors: string[]): Span[] {
  const spans: Span[] = [];
  if (text.includes('![')) errors.push(`line ${line}: an image must stand on its own line`);
  const parts = text.split('**');
  if (parts.length % 2 === 0) errors.push(`line ${line}: "**" is not closed`);
  parts.forEach((part, i) => {
    const bold = i % 2 === 1 ? { bold: true as const } : {};
    let at = 0;
    for (const m of part.matchAll(LINK)) {
      if (m.index > at) spans.push({ text: part.slice(at, m.index), ...bold });
      const [, label, target] = m;
      if (target.startsWith('guide:')) spans.push({ text: label, ...bold, guide: target.slice('guide:'.length) });
      else if (target.startsWith('https://')) spans.push({ text: label, ...bold, href: target });
      else {
        errors.push(`line ${line}: a link must point to guide:<slug> or an https:// address, not "${target}"`);
        spans.push({ text: label, ...bold });
      }
      at = m.index + m[0].length;
    }
    if (at < part.length) spans.push({ text: part.slice(at), ...bold });
  });
  return spans.filter((s) => s.text !== '');
}

/** The blocks of a guide's body, and every problem with its line in the body (from 1). */
export function parseMarkdown(source: string): { blocks: Block[]; errors: string[] } {
  const blocks: Block[] = [];
  const errors: string[] = [];
  let paragraph: { text: string[]; line: number } | undefined;
  let list: { ordered: boolean; items: { text: string; line: number }[] } | undefined;

  const flush = () => {
    if (paragraph) blocks.push({ kind: 'paragraph', spans: inline(paragraph.text.join(' '), paragraph.line, errors) });
    if (list) blocks.push({ kind: 'list', ordered: list.ordered, items: list.items.map((i) => inline(i.text, i.line, errors)) });
    paragraph = undefined;
    list = undefined;
  };

  source.split(/\r?\n/).forEach((raw, i) => {
    const line = i + 1;
    const text = raw.trim();
    if (!text) { flush(); return; }

    const heading = /^(#+)\s+(.*)$/.exec(text);
    if (heading) {
      flush();
      const level = heading[1].length;
      if (level === 2 || level === 3) blocks.push({ kind: 'heading', level, spans: inline(heading[2], line, errors) });
      else errors.push(`line ${line}: use ## or ### for headings; the title is in the front matter`);
      return;
    }

    const image = IMAGE_LINE.exec(text);
    if (image) {
      flush();
      const n = /^image:(\d+)$/.exec(image[1]);
      if (n && Number(n[1]) >= 1) blocks.push({ kind: 'image', image: Number(n[1]) - 1 });
      else errors.push(`line ${line}: write an image as ![](image:N), N its place in images`);
      return;
    }

    const item = /^(?:([-*])|\d+[.)])\s+(.*)$/.exec(text);
    if (item) {
      const ordered = !item[1];
      if (!list || list.ordered !== ordered) { flush(); list = { ordered, items: [] }; }
      list.items.push({ text: item[2], line });
      return;
    }

    // A line that goes on from a list item, or from a paragraph.
    if (list) list.items[list.items.length - 1].text += ` ${text}`;
    else if (paragraph) paragraph.text.push(text);
    else paragraph = { text: [text], line };
  });
  flush();
  return { blocks, errors };
}

/** A guide file's YAML front matter and its body, with the line the body starts on; undefined without front matter. */
export function splitFrontMatter(file: string): { meta: string; body: string; bodyLine: number } | undefined {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(file);
  if (!m) return undefined;
  return { meta: m[1], body: file.slice(m[0].length), bodyLine: m[0].split('\n').length };
}

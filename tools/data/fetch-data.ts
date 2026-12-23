// npm run fetch:data — refreshes data/sources/ from Wikidata and Wikimedia Commons for the roses in
// data/curated/roses/ and the photos of the guides in data/curated/guides/. Run by hand, with network; commit the result. One request a second.
// Behind an HTTPS proxy, run with NODE_USE_ENV_PROXY=1 (Node's fetch ignores HTTPS_PROXY otherwise).
//
//   npm run fetch:data                      refresh both snapshots
//   npm run fetch:data -- find <name>       search Wikidata for a rose's id
//   npm run fetch:data -- files <category>  list a Commons category's images with their licences, to pick from
import { writeFileSync, mkdirSync } from 'node:fs';
import { imageFromPage, type ImageInfoPage } from '../../src/lib/catalogue/commons.ts';
import { isAllowedLicence } from '../../src/lib/catalogue/licences.ts';
import type { CommonsSnapshot, WikidataSnapshot } from '../../src/lib/catalogue/schema.ts';
import { parse } from 'yaml';
import { splitFrontMatter } from '../../src/lib/guides/markdown.ts';
import { commonsFile, readGuides, readInputs, sourcesDir, stableJson, wikidataFile } from './files.ts';

const UA = 'RoseAtlasDataBuild/0.1 (https://github.com/factor5/rose-atlas; catalogue build, run by hand)';
const WIKIDATA = 'https://www.wikidata.org/w/api.php';
const COMMONS = 'https://commons.wikimedia.org/w/api.php';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function api(base: string, params: Record<string, string>): Promise<Record<string, unknown>> {
  const url = `${base}?${new URLSearchParams({ format: 'json', formatversion: '2', maxlag: '5', ...params })}`;
  for (let attempt = 1; ; attempt++) {
    await sleep(1000); // at most one request a second
    const res = await fetch(url, { headers: { 'User-Agent': UA, 'Api-User-Agent': UA } });
    const retryAfter = Number(res.headers.get('retry-after'));
    if (res.ok && !retryAfter) return (await res.json()) as Record<string, unknown>;
    if ((res.ok || res.status === 429 || res.status >= 500) && attempt < 5) {
      await sleep(1000 * (retryAfter || 5 * attempt));
      continue;
    }
    throw new Error(`${res.status} ${res.statusText} for ${url}`);
  }
}

const chunks = <T>(xs: T[], n: number) => Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, i * n + n));

interface WdEntity {
  id: string;
  missing?: string;
  labels?: Record<string, { value: string }>;
  claims?: Record<string, { mainsnak: { datavalue?: { value: unknown } } }[]>;
  sitelinks?: Record<string, { url?: string }>;
}

async function fetchWikidata(ids: string[]): Promise<WikidataSnapshot> {
  const out: WikidataSnapshot = {};
  for (const batch of chunks(ids, 50)) {
    const data = await api(WIKIDATA, {
      action: 'wbgetentities', ids: batch.join('|'), props: 'labels|claims|sitelinks/urls', languages: 'bg|en', sitefilter: 'bgwiki|enwiki',
    });
    for (const e of Object.values((data.entities ?? {}) as Record<string, WdEntity>)) {
      if (e.missing !== undefined) throw new Error(`Wikidata has no item ${e.id}`);
      const category = e.claims?.P373?.[0]?.mainsnak.datavalue?.value;
      out[e.id] = {
        labels: { ...(e.labels?.bg ? { bg: e.labels.bg.value } : {}), ...(e.labels?.en ? { en: e.labels.en.value } : {}) },
        ...(typeof category === 'string' ? { commonsCategory: category } : {}),
        wikipedia: {
          ...(e.sitelinks?.bgwiki?.url ? { bg: e.sitelinks.bgwiki.url } : {}),
          ...(e.sitelinks?.enwiki?.url ? { en: e.sitelinks.enwiki.url } : {}),
        },
      };
    }
  }
  return out;
}

async function imageInfo(titles: string[]): Promise<{ pages: ImageInfoPage[]; renamed: Map<string, string> }> {
  const pages: ImageInfoPage[] = [];
  const renamed = new Map<string, string>();
  for (const batch of chunks(titles, 50)) {
    const data = await api(COMMONS, {
      action: 'query', titles: batch.join('|'), prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: '400',
      iiextmetadatafilter: 'Artist|Credit|LicenseShortName|LicenseUrl',
    });
    const q = data.query as { pages: ImageInfoPage[]; normalized?: { from: string; to: string }[] };
    for (const n of q.normalized ?? []) renamed.set(n.to, n.from);
    pages.push(...q.pages);
  }
  return { pages, renamed };
}

async function fetchCommons(files: string[]): Promise<CommonsSnapshot> {
  const out: CommonsSnapshot = {};
  const problems: string[] = [];
  const { pages, renamed } = await imageInfo(files);
  for (const page of pages) {
    const img = imageFromPage(page);
    if ('error' in img) { problems.push(img.error); continue; }
    out[renamed.get(page.title) ?? page.title] = img;
  }
  if (problems.length) throw new Error(problems.join('\n'));
  return out;
}

async function refresh() {
  const { roses } = readInputs();
  const all = Object.values(roses) as { wikidata?: string; images?: string[] }[];
  const ids = [...new Set(all.flatMap((r) => (r.wikidata ? [r.wikidata] : [])))].sort();
  const guideFiles = Object.values(readGuides()).flatMap((text) => {
    const meta = parse(splitFrontMatter(text)?.meta ?? '') as { images?: { file: string }[] } | null;
    return (meta?.images ?? []).map((i) => i.file);
  });
  const files = [...new Set([...all.flatMap((r) => r.images ?? []), ...guideFiles])].sort();
  mkdirSync(sourcesDir, { recursive: true });
  writeFileSync(wikidataFile, stableJson(await fetchWikidata(ids)));
  console.log(`fetch:data: ${ids.length} Wikidata item(s) → data/sources/wikidata.json`);
  writeFileSync(commonsFile, stableJson(await fetchCommons(files)));
  console.log(`fetch:data: ${files.length} Commons image(s) → data/sources/commons.json`);
}

async function find(name: string) {
  for (const language of ['en', 'bg']) {
    const data = await api(WIKIDATA, { action: 'wbsearchentities', search: name, language, uselang: language, limit: '10', type: 'item' });
    for (const s of (data.search ?? []) as { id: string; label?: string; description?: string }[]) {
      console.log(`${s.id}\t${s.label ?? ''}\t${s.description ?? ''}`);
    }
  }
}

async function files(category: string) {
  const data = await api(COMMONS, {
    action: 'query', list: 'categorymembers', cmtitle: `Category:${category.replace(/^Category:/, '')}`, cmtype: 'file', cmlimit: '100',
  });
  const titles = ((data.query as { categorymembers: { title: string }[] }).categorymembers).map((m) => m.title);
  const { pages } = await imageInfo(titles);
  for (const page of pages) {
    const img = imageFromPage(page);
    if ('error' in img) continue;
    const ok = isAllowedLicence(img.license) && img.author ? 'ok ' : 'NO ';
    console.log(`${ok}\t${img.width}x${img.height}\t${img.license}\t${img.author.slice(0, 40)}\t${page.title}`);
  }
}

const [cmd, ...rest] = process.argv.slice(2);
const run = cmd === 'find' ? find(rest.join(' ')) : cmd === 'files' ? files(rest.join(' ')) : refresh();
run.catch((e: unknown) => { console.error(`fetch:data: ${e instanceof Error ? e.message : String(e)}`); process.exit(1); });

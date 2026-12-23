// Reading and writing the catalogue's data files, shared by fetch-data.ts and build-data.ts.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import type { BuildInputs } from '../../src/lib/catalogue/build.ts';

export const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const curatedDir = path.join(root, 'data', 'curated');
export const sourcesDir = path.join(root, 'data', 'sources');
export const wikidataFile = path.join(sourcesDir, 'wikidata.json');
export const commonsFile = path.join(sourcesDir, 'commons.json');
export const catalogueFile = path.join(root, 'public', 'data', 'catalogue.json');
export const guidesFile = path.join(root, 'public', 'data', 'guides.json');
export const licencesFile = path.join(root, 'DATA-LICENSES.md');

const yamlFile = (f: string): unknown => parse(readFileSync(f, 'utf8'));
const jsonFile = (f: string): unknown => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {});

export function readInputs(): BuildInputs {
  const rosesDir = path.join(curatedDir, 'roses');
  const roses: Record<string, unknown> = {};
  for (const f of readdirSync(rosesDir).filter((f) => f.endsWith('.yaml')).sort()) {
    roses[f.slice(0, -'.yaml'.length)] = yamlFile(path.join(rosesDir, f));
  }
  return {
    roses,
    classes: yamlFile(path.join(curatedDir, 'classes.yaml')),
    breeders: yamlFile(path.join(curatedDir, 'breeders.yaml')),
    awards: yamlFile(path.join(curatedDir, 'awards.yaml')),
    colors: yamlFile(path.join(curatedDir, 'colors.yaml')),
    wikidata: jsonFile(wikidataFile),
    commons: jsonFile(commonsFile),
  };
}

/** JSON with sorted keys, so snapshots diff cleanly. */
export function stableJson(value: unknown): string {
  const sort = (v: unknown): unknown =>
    Array.isArray(v) ? v.map(sort)
      : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sort((v as Record<string, unknown>)[k])]))
        : v;
  return JSON.stringify(sort(value), null, 2) + '\n';
}

/** data/curated/calendar.yaml, parsed; undefined when it is missing (the build says so). */
export function readCalendar(): unknown {
  const file = path.join(curatedDir, 'calendar.yaml');
  return existsSync(file) ? yamlFile(file) : undefined;
}

/** Each guide's file text, by its slug (the file name without .md), from data/curated/guides/. */
export function readGuides(): Record<string, string> {
  const dir = path.join(curatedDir, 'guides');
  if (!existsSync(dir)) return {};
  return Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith('.md')).sort()
    .map((f) => [f.slice(0, -'.md'.length), readFileSync(path.join(dir, f), 'utf8')]));
}

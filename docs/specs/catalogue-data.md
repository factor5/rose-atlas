# Spec: Catalogue data

Status: agreed, 2026-12-21. Roadmap item: **Roadmap for Claude Code → 2. Catalogue data**.

## Why

The catalogue, search, filters and rose pages (milestone 3) need a valid `catalogue.json` built from openly licensed sources, with every image's author and licence, and every visible text in Bulgarian. This milestone builds that data and the pipeline that checks it; it adds no screens.

## Behaviour

- `npm run build:data` builds `catalogue.json` from files in the repo only, without network, so it runs the same on a laptop and in CI (`tools/check.sh`, deploy). It fails, naming the rose and field, when:
  - an image has no author, licence or source URL, or its licence is not CC0, CC BY, CC BY-SA or public domain;
  - a Bulgarian text the app shows is missing (description, care notes, class names);
  - a record breaks the schema (zod), or points at a class, breeder, award or image that does not exist.
- `npm run fetch:data` (by hand, with network) refreshes the source snapshots from Wikidata and Wikimedia Commons, politely (one request at a time, a descriptive User-Agent, no rehosting of images). Its output is committed, so a change in the sources shows up as a reviewable diff.
- Images are referenced by their Commons URLs (thumbnails about 400 px wide for cards); nothing is copied into the repo.

## Data

| Where | What |
|---|---|
| `data/curated/roses/<id>.yaml` | one file per rose: facts checked by hand (class, breeder, year, colours, fragrance, size, habit, awards), Wikidata id, chosen Commons files, Bulgarian description and care notes with the English source text, links, and `textStatus: draft` or `proofread` |
| `data/curated/{classes,breeders,awards,colors}.yaml` | the shared lists the roses point at; class names in Bulgarian |
| `data/sources/wikidata.json`, `data/sources/commons.json` | committed snapshots written by `fetch:data`: labels, ids, Commons categories; image size, author, licence, source |
| `public/data/catalogue.json` | the build output the app loads; not committed, built before `vite build`; precached by the service worker |
| `DATA-LICENSES.md` | text licence (CC BY) and the list of images with author, licence and source, written by the build |

The schema follows the plan's data model (Rose, RoseClass, Breeder, Award, Image). The shipped JSON holds only the Bulgarian texts; the English sources stay in the curated files for checking.

## Bulgarian texts

Claude drafts each description and care note in Bulgarian from the English sources, using Bulgarian rose terms (чайно-хибридна, флорибунда, катерлива), and keeps the source links. Each rose is `textStatus: draft` until the author has proofread it; drafts ship, and the build reports how many are left to proofread.

## The first 50 roses

Claude proposed the mix and the author reviews it in the second PR. As built: 15 modern roses (hybrid teas, floribundas, a grandiflora, shrubs, climbers and a rambler), 11 David Austin English roses, 6 ADR winners (Heidetraum, Aspirin-Rose, Yesterday, Elbflorenz, Schloss Ippenburg, Sirius; Fragrant Cloud, Bonica and Elina among the modern roses also hold the ADR), 11 old garden roses including the Kazanlak rose (Rosa × damascena 'Trigintipetala') and the white oil rose (Rosa × alba), and 7 species, among them Rosa canina (шипка). An award is recorded only when an open source states it (Wikipedia, Wikidata); an ADR that was later withdrawn, as for Iceberg, is told in the description, not listed. Photos are picked by eye from each rose's Commons category, up to 6 per rose.

## Pull requests

1. Schema, pipeline scripts (`fetch:data`, `build:data`), licence and text checks, CI and deploy running `build:data`, with about 5 roses that cover each group.
2. Grow to 50 roses with images and credits; mark milestone 2 done in the roadmap.

## Tests

- Vitest: the schema, licence normalisation (Commons licence names to the allowed set), the checks that fail the build (missing licence, missing Bulgarian text, broken references), and the build from small fixture files.
- `tools/check.sh` runs `build:data` on the real data.
- No browser tests: there is no screen yet.

## Out of scope

Screens, search and filters (milestone 3); iNaturalist images and GBIF or POWO enrichment (later, when species need them); the full Wikidata list of all rose cultivars.

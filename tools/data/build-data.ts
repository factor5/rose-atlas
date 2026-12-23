// npm run build:data — builds public/data/catalogue.json, public/data/guides.json and DATA-LICENSES.md from
// data/ without network. Exits 1, listing every problem, when the data cannot ship
// (docs/specs/catalogue-data.md, docs/specs/guides-and-calendar.md).
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { buildCatalogue, licencesMarkdown } from '../../src/lib/catalogue/build.ts';
import { buildGuides } from '../../src/lib/guides/build.ts';
import { catalogueFile, guidesFile, licencesFile, readCalendar, readGuides, readInputs, root } from './files.ts';

const fail = (errors: string[]) => {
  console.error(`build:data: ${errors.length} problem(s) in data/:`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
};

const inputs = readInputs();
const result = buildCatalogue(inputs);
if (!result.ok) fail(result.errors);
else {
  const { catalogue, drafts } = result;
  const built = buildGuides({ guides: readGuides(), classes: catalogue.classes, roseIds: catalogue.roses.map((r) => r.id), commons: inputs.commons, calendar: readCalendar() });
  if (!built.ok) fail(built.errors);
  else {
    const { guides } = built.guides;
    mkdirSync(path.dirname(catalogueFile), { recursive: true });
    writeFileSync(catalogueFile, JSON.stringify(catalogue));
    writeFileSync(guidesFile, JSON.stringify(built.guides));
    writeFileSync(licencesFile, licencesMarkdown(catalogue, guides));
    const kb = (data: unknown) => (Buffer.byteLength(JSON.stringify(data)) / 1024).toFixed(0);
    console.log(`build:data: ${catalogue.roses.length} roses, ${catalogue.images.length} images, ${kb(catalogue)} KB → ${path.relative(root, catalogueFile)}`);
    console.log(`build:data: ${built.guides.calendar.length} calendar tasks`);
    console.log(`build:data: ${guides.length} guides, ${guides.reduce((n, g) => n + g.images.length, 0)} images, ${kb(built.guides)} KB → ${path.relative(root, guidesFile)}`);
    if (drafts.length) console.log(`build:data: ${drafts.length} rose text(s) still to proofread (textStatus: draft): ${drafts.join(', ')}`);
  }
}

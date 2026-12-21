// npm run build:data — builds public/data/catalogue.json and DATA-LICENSES.md from data/ without network.
// Exits 1, listing every problem, when the data cannot ship (docs/specs/catalogue-data.md).
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { buildCatalogue, licencesMarkdown } from '../../src/lib/catalogue/build.ts';
import { catalogueFile, licencesFile, readInputs, root } from './files.ts';

const result = buildCatalogue(readInputs());
if (!result.ok) {
  console.error(`build:data: ${result.errors.length} problem(s) in data/:`);
  for (const e of result.errors) console.error(`  - ${e}`);
  process.exit(1);
}
const { catalogue, drafts } = result;
mkdirSync(path.dirname(catalogueFile), { recursive: true });
writeFileSync(catalogueFile, JSON.stringify(catalogue));
writeFileSync(licencesFile, licencesMarkdown(catalogue));
const kb = (Buffer.byteLength(JSON.stringify(catalogue)) / 1024).toFixed(0);
console.log(`build:data: ${catalogue.roses.length} roses, ${catalogue.images.length} images, ${kb} KB → ${path.relative(root, catalogueFile)}`);
if (drafts.length) console.log(`build:data: ${drafts.length} rose text(s) still to proofread (textStatus: draft): ${drafts.join(', ')}`);

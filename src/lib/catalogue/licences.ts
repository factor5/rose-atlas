// Which image licences the catalogue may use (CLAUDE.md: CC0, CC BY, CC BY-SA or public domain),
// judged from the short licence name Wikimedia Commons gives a file.

export type LicenceFamily = 'CC0' | 'PD' | 'CC BY' | 'CC BY-SA';

/** The allowed family of a Commons licence name, or null if the catalogue may not use it. */
export function licenceFamily(shortName: string): LicenceFamily | null {
  const s = shortName.trim().replace(/\s+/g, ' ').toUpperCase();
  if (/^CC0\b/.test(s) || s === 'CC ZERO') return 'CC0';
  if (/^(PUBLIC DOMAIN|PD\b|PD-)/.test(s)) return 'PD';
  // Non-commercial and no-derivatives variants are not allowed.
  if (/\b(NC|ND)\b/.test(s)) return null;
  if (/^CC[ -]BY[ -]SA\b/.test(s)) return 'CC BY-SA';
  if (/^CC[ -]BY\b/.test(s)) return 'CC BY';
  return null;
}

export function isAllowedLicence(shortName: string): boolean {
  return licenceFamily(shortName) !== null;
}

/** Why a fetched Commons image cannot be shown: no author, no licence, or a licence the app may not use. */
export function creditProblems(file: string, img: { author: string; license: string }): string[] {
  const problems: string[] = [];
  if (!img.author.trim()) problems.push(`${file} has no author`);
  if (!img.license.trim()) problems.push(`${file} has no licence`);
  else if (!isAllowedLicence(img.license)) problems.push(`${file} has licence "${img.license}"; only CC0, CC BY, CC BY-SA or public domain are allowed`);
  return problems;
}

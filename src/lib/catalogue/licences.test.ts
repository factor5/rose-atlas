import { describe, expect, it } from 'vitest';
import { licenceFamily } from './licences.ts';

describe('licenceFamily', () => {
  it.each([
    ['CC0', 'CC0'],
    ['CC0 1.0', 'CC0'],
    ['Public domain', 'PD'],
    ['PD-old-70', 'PD'],
    ['CC BY 2.0', 'CC BY'],
    ['CC BY 4.0', 'CC BY'],
    ['CC-BY-3.0', 'CC BY'],
    ['CC BY-SA 3.0', 'CC BY-SA'],
    ['CC BY-SA 2.5 nl', 'CC BY-SA'],
    ['cc by-sa 4.0', 'CC BY-SA'],
  ])('allows %s', (name, family) => {
    expect(licenceFamily(name)).toBe(family);
  });

  it.each(['CC BY-NC 2.0', 'CC BY-NC-SA 4.0', 'CC BY-ND 4.0', 'GFDL', 'All rights reserved', ''])('refuses %j', (name) => {
    expect(licenceFamily(name)).toBeNull();
  });
});

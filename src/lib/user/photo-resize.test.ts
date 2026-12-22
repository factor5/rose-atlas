import { describe, expect, it } from 'vitest';
import { fitWithin } from './photo-resize';

describe('resizing her photos', () => {
  it('brings the longest side down to 1600 px, keeping the shape', () => {
    expect(fitWithin(4000, 3000)).toEqual({ width: 1600, height: 1200 });
    expect(fitWithin(3024, 4032)).toEqual({ width: 1200, height: 1600 });
    expect(fitWithin(2000, 2000)).toEqual({ width: 1600, height: 1600 });
  });

  it('rounds to whole pixels, at least one', () => {
    expect(fitWithin(4001, 3001)).toEqual({ width: 1600, height: 1200 });
    expect(fitWithin(10000, 3)).toEqual({ width: 1600, height: 1 });
  });

  it('leaves a smaller photo as it is', () => {
    expect(fitWithin(1600, 900)).toEqual({ width: 1600, height: 900 });
    expect(fitWithin(640, 480)).toEqual({ width: 640, height: 480 });
  });
});

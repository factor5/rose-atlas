import { describe, expect, it } from 'vitest';
import { cardPicture, movesPhoto } from './photo-move';

// docs/specs/polish.md, "Motion" and "Decided after PR 3": the photo moves between a rose's card and its page only
// when both show the same picture; otherwise the screen fades.
describe('movesPhoto', () => {
  it('moves the picture the card showed when she opened the rose', () => {
    expect(movesPhoto('peace-1', 'peace-1')).toBe(true);
  });

  it('fades from a card with her own photo, which is not the page’s picture', () => {
    expect(movesPhoto('peace-1', undefined)).toBe(false);
  });

  it('fades back after swiping the gallery to another photo', () => {
    expect(movesPhoto('peace-2', 'peace-1')).toBe(false);
  });

  it('fades when the screen shows no picture', () => {
    expect(movesPhoto(undefined, undefined)).toBe(false);
  });
});

describe('cardPicture', () => {
  it('is the catalogue photo on a card that shows it', () => {
    expect(cardPicture(undefined, 'peace-1')).toBe('peace-1');
  });

  it('is none on a catalogue rose’s card with her own photo, so opening the rose fades', () => {
    const own = { id: 'g1', onPage: false };
    expect(cardPicture(own, 'peace-1')).toBeUndefined();
    expect(movesPhoto(cardPicture(own, 'peace-1'), 'peace-1')).toBe(false);
  });

  // docs/specs/rose-page-and-own-photos.md: her own rose's main photo is on its card and at the top of its page.
  it('is her main photo on her own rose’s card, which the page shows too', () => {
    const own = { id: 'g1', onPage: true };
    expect(cardPicture(own, undefined)).toBe('g1');
    expect(movesPhoto('g1', cardPicture(own, undefined))).toBe(true);
  });

  it('is none on a card without a photo', () => {
    expect(cardPicture(undefined, undefined)).toBeUndefined();
  });
});

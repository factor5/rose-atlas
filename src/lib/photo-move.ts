// Whether a picture takes part in the photo's move between a rose's card and its page (docs/specs/polish.md,
// "Motion"): the move runs only when the card and the page show the same picture, so a catalogue rose's card with
// her own photo, or a page whose gallery she swiped to another photo, changes screen with the fade instead.

/**
 * `shown`: the id of the picture an element shows, a catalogue photo or her own (undefined for the drawing or no picture);
 * `moving`: the id of the picture the card showed when she opened the rose.
 */
export function movesPhoto(shown: string | undefined, moving: string | undefined): boolean {
  return shown !== undefined && shown === moving;
}

/**
 * The picture a rose's card can move into the page, by id: her own photo where the page shows it too (her own rose's
 * main photo, at the top of its page; docs/specs/rose-page-and-own-photos.md), none where it does not (a catalogue
 * rose's card in Градина, whose page shows the catalogue gallery), else its catalogue photo, or none without one.
 */
export function cardPicture(ownPhoto: { id: string; onPage: boolean } | undefined, cataloguePhotoId: string | undefined): string | undefined {
  return ownPhoto ? (ownPhoto.onPage ? ownPhoto.id : undefined) : cataloguePhotoId;
}

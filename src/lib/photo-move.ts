// Whether a picture takes part in the photo's move between a rose's card and its page (docs/specs/polish.md,
// "Motion"): the move runs only when the card and the page show the same picture, so a card with her own photo,
// or a page whose gallery she swiped to another photo, changes screen with the fade instead.

/**
 * `shown`: the catalogue picture's id an element shows (undefined for her own photo, the drawing or no picture);
 * `moving`: the id of the picture the card showed when she opened the rose.
 */
export function movesPhoto(shown: string | undefined, moving: string | undefined): boolean {
  return shown !== undefined && shown === moving;
}

/**
 * The picture a rose's card can move into the page: its catalogue photo, or none when the card shows her own photo
 * (in Градина), which is not the page's picture, or has no photo.
 */
export function cardPicture(showsOwnPhoto: boolean, cataloguePhotoId: string | undefined): string | undefined {
  return showsOwnPhoto ? undefined : cataloguePhotoId;
}

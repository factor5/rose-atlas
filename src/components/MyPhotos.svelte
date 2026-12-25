<script lang="ts">
  // "Мои снимки" (docs/specs/notes.md, docs/specs/rose-page-and-own-photos.md): her own photos of a rose, the
  // last added first. Where she can change them (her own rose in any list, a catalogue rose in Имам я) she adds
  // them with "+ Снимка" (the phone's own picker, several at once; each made smaller here, at most 1600 px, WebP,
  // and kept on the device until it uploads) and deletes one with the × on its thumbnail or from the full-screen
  // view, with an undo toast, and stars one as her main photo („Основна снимка“) from the full-screen view. The main
  // photo (the starred one, else the newest) comes first, with a small star on its thumbnail. A catalogue rose out
  // of Имам я keeps its photos, shown but not changed.
  // A section of its own on the rose's page, after the list's card, shown where she can change the photos or
  // when there are some.
  import Icon from './Icon.svelte';
  import MyPhoto from './MyPhoto.svelte';
  import PhotoViewer from './PhotoViewer.svelte';
  import { t } from '../lib/i18n';
  import { prompts } from '../lib/prompts.svelte';
  import type { RoseRef } from '../lib/user/list-actions';
  import { userLists } from '../lib/user/lists.svelte';
  import { resizePhoto } from '../lib/user/photo-resize';
  import { userPhotos } from '../lib/user/photos.svelte';
  import type { GalleryPhoto } from '../lib/user/notes';

  let { rose }: { rose: RoseRef } = $props();

  const id = $props.id();
  const photos = $derived(userLists.galleryOf(rose.id));
  const editable = $derived(userLists.canChangePhotos(rose.id));
  let fileInput: HTMLInputElement | undefined = $state();
  /** Photos being made smaller, shown as empty places until they are added. */
  let resizing = $state(0);
  let failed = $state(false);
  /** The full-screen view: where it starts, and the photos as they were when it opened. */
  let viewing: { start: number; photos: GalleryPhoto[] } | undefined = $state();
  const alt = (n: number) => t('gallery.photo', { n, count: photos.length });
  /** A thumbnail's name: which photo, whether it is the main one, and „чака връзка“ while the mark on it says so. */
  const label = (photo: GalleryPhoto, i: number) =>
    [alt(i + 1), ...(i === 0 ? [t('gallery.isMain')] : []), ...(userPhotos.waiting(photo.path) ? [t('notes.waiting')] : [])].join(', ');

  /** Makes the picked photos smaller and adds them to the gallery. */
  async function picked() {
    const files = [...(fileInput?.files ?? [])];
    if (fileInput) fileInput.value = '';
    failed = false;
    resizing += files.length;
    await Promise.all(files.map(async (file) => {
      try {
        const path = userPhotos.newPath();
        if (!path) return;
        const { blob, width, height } = await resizePhoto(file);
        await userLists.addPhoto(rose.id, { path, blob, width, height });
      } catch (error) {
        console.error('Розов атлас: a photo could not be added', error);
        failed = true;
      } finally {
        resizing -= 1;
      }
    }));
  }

  /** Deletes the photo shown, by its id, so a photo arriving from another device meanwhile changes nothing. */
  async function remove(photoId: string) {
    const deletion = await userLists.deletePhoto(photoId);
    if (deletion) prompts.showToast(t('gallery.deleted'), deletion.undo, deletion.settle);
  }
</script>

{#if editable || photos.length}
  <section class="gallery" aria-labelledby="{id}-title">
    <h2 id="{id}-title">{t('gallery.title')}</h2>
    <ul class="photos" aria-labelledby="{id}-title">
      {#each photos as photo, i (photo.id)}
        <li>
          <button type="button" class="thumb" onclick={() => (viewing = { start: i, photos })} aria-label={label(photo, i)}>
            <MyPhoto path={photo.path} alt={alt(i + 1)} />
          </button>
          {#if i === 0}<span class="main" aria-hidden="true"><Icon name="star" size={16} filled /></span>{/if}
          {#if editable}
            <!-- A 48 px touch target around a smaller round mark. -->
            <button type="button" class="remove" aria-label={t('gallery.remove', { n: i + 1 })} onclick={() => void remove(photo.id)}>
              <span class="mark"><Icon name="close" size={16} /></span>
            </button>
          {/if}
        </li>
      {/each}
      {#each { length: resizing }, i (i)}<li class="busy" aria-busy="true"></li>{/each}
    </ul>
    {#if editable}
      <button type="button" class="add" onclick={() => fileInput?.click()}>
        <Icon name="plus" size={20} />{t('gallery.add')}
      </button>
      <input type="file" accept="image/*" multiple hidden bind:this={fileInput} onchange={picked} aria-label={t('gallery.add')} />
    {/if}
    {#if failed}<p class="error" role="alert">{t('notes.photoFailed')}</p>{/if}
  </section>
{/if}

{#if viewing}
  <PhotoViewer name={rose.name} start={viewing.start} onclose={() => (viewing = undefined)}
    ondelete={editable ? (photoId) => void remove(photoId) : undefined}
    onstar={editable ? (photoId) => void userLists.starPhoto(photoId) : undefined} mainId={photos[0]?.id}
    photos={viewing.photos.map((photo) => ({ id: photo.id, src: userPhotos.url(photo.path) }))} />
{/if}

<style>
  .gallery {
    display: grid;
    gap: 10px;
  }

  h2 {
    font-size: 24px;
    font-weight: 500;
  }

  /* Three across, so the × in a corner stays clear of the thumbnail's middle, which opens the photo. */
  .photos {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .photos:empty {
    display: none;
  }

  .photos li {
    position: relative;
    aspect-ratio: 1;
  }

  .photos li:empty,
  .photos li > :global(:first-child) {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: 10px;
    overflow: hidden;
    background: var(--line);
  }

  .thumb {
    display: block;
    width: 100%;
    height: 100%;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
  }

  .add {
    display: inline-flex;
    align-items: center;
    justify-self: start;
    gap: 6px;
    min-height: var(--touch);
    padding: 0 18px;
    border: 1px solid var(--primary);
    border-radius: 999px;
    background: transparent;
    color: var(--primary);
    font: inherit;
    font-weight: 500;
    cursor: pointer;
  }

  .remove {
    position: absolute;
    top: -6px;
    right: -6px;
    display: grid;
    place-items: center;
    width: var(--touch);
    height: var(--touch);
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
  }

  /* The main photo's star, in the corner away from the ×; it shows, and is not a button. */
  .main {
    position: absolute;
    left: 6px;
    bottom: 6px;
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: var(--viewer-button);
    color: var(--viewer-text);
    pointer-events: none;
  }

  .mark {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: var(--viewer-button);
    color: var(--viewer-text);
  }

  .error {
    margin: 0;
    color: var(--primary);
    font-size: 14px;
  }
</style>

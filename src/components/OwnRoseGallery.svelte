<script lang="ts">
  // The top of her own rose's page (docs/specs/rose-page-and-own-photos.md): her photos of it, edge to edge,
  // swiped sideways, her main photo first, then the newest first, a tap opening the full-screen view; the line
  // drawing while it has none. Adding, deleting and starring them is in „Мои снимки“ further down the page. The
  // main photo is the one on the rose's card in Градина, so it moves between the two (docs/specs/polish.md).
  import MyPhoto from './MyPhoto.svelte';
  import PhotoViewer from './PhotoViewer.svelte';
  import RoseDrawing from './RoseDrawing.svelte';
  import { t } from '../lib/i18n';
  import type { GalleryPhoto } from '../lib/user/notes';
  import { userPhotos } from '../lib/user/photos.svelte';
  import { movesPhoto } from '../lib/photo-move';

  /** `movingPhotoId`: the picture that moves from the rose's card, as in Gallery.svelte. */
  let { photos, name, movingPhotoId }: { photos: GalleryPhoto[]; name: string; movingPhotoId?: string } = $props();

  let strip: HTMLElement | undefined = $state();
  let current = $state(0);
  /** The full-screen view: where it starts, and the photos as they were when it opened. */
  let viewing: { start: number; photos: GalleryPhoto[] } | undefined = $state();

  // A photo added, deleted or starred: back to the first, the main one, so it doesn't open on whichever photo slid
  // into place.
  $effect(() => {
    void photos.length;
    void photos[0]?.id;
    strip?.scrollTo({ left: 0 });
    current = 0;
  });

  function onscroll() {
    if (strip) current = Math.round(strip.scrollLeft / strip.clientWidth);
  }

  function closed(index: number) {
    viewing = undefined;
    strip?.scrollTo({ left: index * strip.clientWidth });
  }
</script>

{#if photos.length}
  <section class="gallery" aria-label={t('photo.gallery')}>
    <div class="strip" bind:this={strip} {onscroll}>
      {#each photos as photo, i (photo.id)}
        <button type="button" class={['slide', { morph: i === current && movesPhoto(photo.id, movingPhotoId) }]} data-morph="page"
          onclick={() => (viewing = { start: i, photos })}>
          <MyPhoto path={photo.path} alt={t('gallery.photo', { n: i + 1, count: photos.length })} />
        </button>
      {/each}
    </div>
    {#if photos.length > 1}
      <div class="dots" aria-hidden="true">
        {#each photos as photo, i (photo.id)}<span class={{ on: i === current }}></span>{/each}
      </div>
    {/if}
  </section>
{:else}
  <div class="drawing"><RoseDrawing size={160} /></div>
{/if}

{#if viewing}
  <PhotoViewer {name} start={viewing.start} onclose={closed}
    photos={viewing.photos.map((photo) => ({ id: photo.id, src: userPhotos.url(photo.path) }))} />
{/if}

<style>
  .gallery {
    position: relative;
    margin: 0 -20px;
  }

  .strip {
    display: flex;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
  }

  .strip::-webkit-scrollbar {
    display: none;
  }

  .slide {
    flex: 0 0 100%;
    aspect-ratio: 4 / 5;
    max-height: 70vh;
    padding: 0;
    border: 0;
    background: var(--line);
    scroll-snap-align: start;
    cursor: zoom-in;
  }

  .dots {
    position: absolute;
    inset: auto 0 12px;
    display: flex;
    justify-content: center;
    gap: 6px;
    pointer-events: none;
  }

  .dots span {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--photo-dot);
    opacity: 0.5;
    box-shadow: 0 0 2px var(--viewer-button);
  }

  .dots span.on {
    opacity: 1;
  }

  .drawing {
    display: grid;
    place-items: center;
    aspect-ratio: 4 / 3;
    max-height: 320px;
    margin-top: 8px;
    border-radius: var(--radius-card);
    background: var(--line);
  }

  @media (min-width: 720px) {
    .gallery {
      margin: 0;
    }

    .slide {
      border-radius: var(--radius-card);
      overflow: hidden;
    }
  }
</style>

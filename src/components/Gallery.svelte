<script lang="ts">
  // A rose's photos, edge to edge, swiped sideways with scroll snapping; a tap opens the full-screen viewer.
  import Photo from './Photo.svelte';
  import PhotoViewer from './PhotoViewer.svelte';
  import { t } from '../lib/i18n';
  import { largePhotoUrl, type Photo as PhotoData } from '../lib/catalogue/store';
  import { movesPhoto } from '../lib/photo-move';

  /**
   * `movingPhotoId`: the picture that moves from the rose's card; the photo shown takes part in the move only while it is
   * that picture, so after a swipe to another photo, going back fades (docs/specs/polish.md, "Motion").
   */
  let { photos, name, movingPhotoId }: { photos: PhotoData[]; name: string; movingPhotoId?: string } = $props();

  let strip: HTMLElement | undefined = $state();
  let current = $state(0);
  let viewing: number | undefined = $state();

  function onscroll() {
    if (strip) current = Math.round(strip.scrollLeft / strip.clientWidth);
  }

  function closed(index: number) {
    viewing = undefined;
    strip?.scrollTo({ left: index * strip.clientWidth });
  }
</script>

<section class="gallery" aria-label={t('photo.gallery')}>
  <div class="strip" bind:this={strip} {onscroll}>
    {#each photos as photo, i (photo.id)}
      <button type="button" class={['slide', { morph: i === current && movesPhoto(photo.id, movingPhotoId) }]} data-morph="page" onclick={() => (viewing = i)}>
        <Photo src={photo.thumbUrl} alt={t('photo.alt', { name, n: i + 1, count: photos.length })} eager={i === 0} />
      </button>
    {/each}
  </div>
  {#if photos.length > 1}
    <div class="dots" aria-hidden="true">
      {#each photos as photo, i (photo.id)}
        <span class={{ on: i === current }}></span>
      {/each}
    </div>
  {/if}
</section>

{#if viewing !== undefined}
  <PhotoViewer {name} start={viewing} onclose={closed} photos={photos.map((photo) => ({
    id: photo.id, src: largePhotoUrl(photo), caption: t('photo.credit', { author: photo.author, license: photo.license }),
  }))} />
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

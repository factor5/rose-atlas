<script lang="ts">
  // Full-screen photos: swipe sideways between them; pinch with two fingers (or double-tap) to zoom,
  // drag to move a zoomed photo. Closes with the button or Back on Android (Escape). With `ondelete`, a button
  // under the photo deletes the one shown ("Изтрий снимката" in "Мои снимки"); with `onstar`, a star makes it her
  // main photo of the rose („Основна снимка“, docs/specs/rose-page-and-own-photos.md), pressed on the main one.
  import { onMount } from 'svelte';
  import Icon from './Icon.svelte';
  import Photo from './Photo.svelte';
  import { t } from '../lib/i18n';

  /** A photo to show: where from (none yet: the placeholder), and a line under it, such as a catalogue photo's credit. */
  export interface ViewerPhoto {
    id: string;
    src: string | null | undefined;
    caption?: string;
  }

  let { photos, name, start, onclose, ondelete, onstar, mainId }: {
    photos: ViewerPhoto[];
    name: string;
    start: number;
    onclose: (index: number) => void;
    /** Deletes the photo shown, by its id; the viewer closes first. */
    ondelete?: (id: string) => void;
    /** Makes the photo shown the main one, by its id; the viewer stays open. */
    onstar?: (id: string) => void;
    /** The main photo's id, as it is now. */
    mainId?: string;
  } = $props();

  let dialog: HTMLDialogElement | undefined = $state();
  let strip: HTMLElement | undefined = $state();
  let current = $state(0);

  // Zoom of the current photo.
  let scale = $state(1);
  let x = $state(0);
  let y = $state(0);
  // Plain state of the fingers on the photo; nothing renders from it.
  // eslint-disable-next-line svelte/prefer-svelte-reactivity
  const pointers = new Map<number, { x: number; y: number }>();
  let pinchStart: { dist: number; scale: number } | undefined;

  const MAX = 4;
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  const distance = () => {
    const [a, b] = [...pointers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  function reset() {
    scale = 1;
    x = 0;
    y = 0;
  }

  onMount(() => {
    // Set the start index on mount only: later changes come from swiping.
    current = start;
    dialog?.showModal();
    strip?.scrollTo({ left: current * strip.clientWidth });
  });

  function close() {
    dialog?.close();
  }

  function remove() {
    const id = photos[current]?.id;
    close();
    if (id !== undefined) ondelete?.(id);
  }

  const shownIsMain = $derived(photos[current]?.id === mainId);

  function star() {
    const id = photos[current]?.id;
    if (id !== undefined && id !== mainId) onstar?.(id);
  }

  function onscroll() {
    if (!strip) return;
    const index = Math.round(strip.scrollLeft / strip.clientWidth);
    if (index !== current) {
      current = index;
      reset();
    }
  }

  function onpointerdown(e: PointerEvent) {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) pinchStart = { dist: distance(), scale };
  }

  function onpointermove(e: PointerEvent) {
    const last = pointers.get(e.pointerId);
    if (!last) return;
    const moved = { x: e.clientX, y: e.clientY };
    pointers.set(e.pointerId, moved);
    if (pointers.size === 2 && pinchStart) {
      scale = clamp((pinchStart.scale * distance()) / pinchStart.dist, 1, MAX);
      if (scale === 1) reset();
    } else if (pointers.size === 1 && scale > 1) {
      x += moved.x - last.x;
      y += moved.y - last.y;
    }
  }

  function onpointerup(e: PointerEvent) {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinchStart = undefined;
  }

  function ondblclick() {
    if (scale > 1) reset();
    else scale = 2.5;
  }
</script>

<dialog bind:this={dialog} aria-label={t('photo.viewer')} onclose={() => onclose(current)}>
  <!-- Focusable, so the arrow keys move between the photos too. -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div class={["strip", { zoomed: scale > 1 }]} bind:this={strip} {onscroll} tabindex="0">
    {#each photos as photo, i (photo.id)}
      <figure>
        <div class="frame" {onpointerdown} {onpointermove} {onpointerup} onpointercancel={onpointerup} {ondblclick}
          role="presentation"
          style:transform={i === current ? `translate(${x}px, ${y}px) scale(${scale})` : undefined}>
          {#if Math.abs(i - current) <= 1}
            <Photo src={photo.src} alt={t('photo.alt', { name, n: i + 1, count: photos.length })} eager />
          {/if}
        </div>
        {#if photo.caption}<figcaption>{photo.caption}</figcaption>{/if}
      </figure>
    {/each}
  </div>
  <!-- Focus starts on the close button, as before the photos could take focus. -->
  <button type="button" class="close" aria-label={t('photo.close')} onclick={close} autofocus>
    <Icon name="close" />
  </button>
  {#if onstar}
    <button type="button" class="star" aria-pressed={shownIsMain} aria-label={t('gallery.main')} onclick={star}>
      <Icon name="star" filled={shownIsMain} />
    </button>
  {/if}
  {#if ondelete}
    <button type="button" class="delete" onclick={remove}>{t('gallery.delete')}</button>
  {/if}
</dialog>

<style>
  dialog {
    width: 100vw;
    height: 100dvh;
    max-width: none;
    max-height: none;
    margin: 0;
    padding: 0;
    border: 0;
    background: var(--viewer-bg);
    color: var(--viewer-text);
  }

  dialog::backdrop {
    background: var(--viewer-bg);
  }

  .strip {
    display: flex;
    height: 100%;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
  }

  .strip.zoomed {
    overflow: hidden;
  }

  figure {
    flex: 0 0 100%;
    margin: 0;
    display: flex;
    flex-direction: column;
    scroll-snap-align: start;
    overflow: hidden;
  }

  .frame {
    flex: 1;
    min-height: 0;
    touch-action: pan-x;
    transform-origin: center;
  }

  .strip.zoomed .frame {
    touch-action: none;
  }

  .frame :global(img) {
    object-fit: contain;
  }

  figcaption {
    padding: 8px 16px calc(12px + env(safe-area-inset-bottom));
    font-size: 13px;
    opacity: 0.8;
    text-align: center;
  }

  .delete {
    position: fixed;
    left: 50%;
    bottom: calc(16px + env(safe-area-inset-bottom));
    transform: translateX(-50%);
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--touch);
    padding: 0 18px;
    border: 0;
    border-radius: 999px;
    background: var(--viewer-button);
    color: var(--viewer-text);
    font: inherit;
    font-weight: 500;
    cursor: pointer;
  }

  .close,
  .star {
    position: fixed;
    top: calc(8px + env(safe-area-inset-top));
    right: 8px;
    width: var(--touch);
    height: var(--touch);
    display: grid;
    place-items: center;
    border: 0;
    border-radius: 50%;
    background: var(--viewer-button);
    color: var(--viewer-text);
    cursor: pointer;
  }

  .star {
    right: auto;
    left: 8px;
  }
</style>

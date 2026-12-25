<script lang="ts">
  // One note in a rose's "Бележки" and in Дневник (docs/specs/notes.md): its date, its type as a chip, its
  // text (the first lines only, with "още" to show all) and up to 4 photo thumbnails. Tapping it opens it in the
  // editor; tapping a thumbnail opens the photo full screen. In Дневник the rose's name stands above it, as a
  // link to the rose's page (none when the rose is no longer in the catalogue).
  import MyPhoto from './MyPhoto.svelte';
  import PhotoViewer from './PhotoViewer.svelte';
  import { t } from '../lib/i18n';
  import { formatDate } from '../lib/user/lists';
  import type { Note } from '../lib/user/notes';
  import { userPhotos } from '../lib/user/photos.svelte';

  let { note, onopen, rose, roseName = rose?.name ?? '' }: {
    note: Note;
    onopen: () => void;
    /** The rose's name, for the photos' descriptions; on the rose page, where `rose` is not given. */
    roseName?: string;
    /** In Дневник: the rose's name, and its page. */
    rose?: { name: string; href?: string };
  } = $props();

  // Longer than about three lines on a phone: shown cut, with "още".
  const long = $derived(note.text.length > 180 || note.text.split('\n').length > 3);
  let all = $state(false);
  let viewing: number | undefined = $state();
  const photoAlt = (n: number) => t('notes.photo', { n, count: note.photos.length });
</script>

<li class="note">
  {#if rose}
    {#if rose.href}<a class="rose" href={rose.href}>{rose.name}</a>{:else}<span class="rose">{rose.name}</span>{/if}
  {/if}
  <button type="button" class="open" onclick={onopen}>
    <span class="top">
      <span class="date">{formatDate(note.date)}</span>
      <span class="type">{t(`noteType.${note.type}`)}</span>
    </span>
    <span class={['text', { cut: long && !all }]}>{note.text}</span>
  </button>
  {#if long && !all}<button type="button" class="more" onclick={() => (all = true)}>{t('notes.more')}</button>{/if}
  {#if note.photos.length}
    <span class="photos">
      {#each note.photos as photo, i (photo.path)}
        <button type="button" class="thumb" aria-label={photoAlt(i + 1)} onclick={() => (viewing = i)}>
          <MyPhoto path={photo.path} alt={photoAlt(i + 1)} />
        </button>
      {/each}
    </span>
  {/if}
</li>

{#if viewing !== undefined}
  <PhotoViewer name={roseName} start={viewing} onclose={() => (viewing = undefined)}
    photos={note.photos.map((photo) => ({ id: photo.path, src: userPhotos.url(photo.path) }))} />
{/if}

<style>
  .note {
    display: grid;
    justify-items: start;
    gap: 4px;
    padding: 12px 0;
  }

  /* A line between notes only, so the last one doesn't add a line under the list. */
  .note + :global(.note) {
    border-top: 1px solid var(--line);
  }

  .rose {
    color: var(--primary);
    font-family: var(--font-heading);
    font-size: 20px;
    font-weight: 500;
  }

  .open {
    display: grid;
    gap: 6px;
    width: 100%;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--text);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }

  .top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .date {
    color: var(--muted);
    font-size: 14px;
  }

  .type {
    padding: 2px 10px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface);
    font-size: 13px;
  }

  .text {
    white-space: pre-line;
    overflow-wrap: anywhere;
  }

  .cut {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    overflow: hidden;
  }

  .photos {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 6px;
    width: 100%;
    max-width: 360px;
    margin-top: 4px;
  }

  .thumb {
    aspect-ratio: 1;
    padding: 0;
    border: 0;
    border-radius: 10px;
    overflow: hidden;
    background: var(--line);
    cursor: pointer;
  }

  .more {
    min-height: 32px;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--primary);
    font: inherit;
    font-size: 14px;
    cursor: pointer;
  }
</style>

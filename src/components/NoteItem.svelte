<script lang="ts">
  // One note in a rose's "Бележки" and in Дневник (docs/specs/notes.md): its date, its type as a chip and its
  // text, the first lines only with "още" to show all. Tapping it opens it in the editor. In Дневник the rose's
  // name stands above it, as a link to the rose's page (none when the rose is no longer in the catalogue).
  import { t } from '../lib/i18n';
  import { formatDate } from '../lib/user/lists';
  import type { Note } from '../lib/user/notes';

  let { note, onopen, rose }: {
    note: Note;
    onopen: () => void;
    /** In Дневник: the rose's name, and its page. */
    rose?: { name: string; href?: string };
  } = $props();

  // Longer than about three lines on a phone: shown cut, with "още".
  const long = $derived(note.text.length > 180 || note.text.split('\n').length > 3);
  let all = $state(false);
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
</li>

<style>
  .note {
    display: grid;
    justify-items: start;
    gap: 4px;
    padding: 12px 0;
    border-bottom: 1px solid var(--line);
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

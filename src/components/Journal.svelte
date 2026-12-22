<script module lang="ts">
  import type { NoteType } from '../lib/user/notes';

  // The chosen type chips are kept while the app is open, like the lists' search.
  let types: NoteType[] = $state([]);
</script>

<script lang="ts">
  // Дневник in Градина (docs/specs/notes.md): all her notes across roses, the latest day first (future-dated ones
  // on top), grouped by month, each under its rose's name as a link to the rose's page. Type chips filter it:
  // any chosen type matches, none chosen shows all. Tapping a note opens it in the editor.
  import EmptyState from './EmptyState.svelte';
  import NoteEditor from './NoteEditor.svelte';
  import NoteItem from './NoteItem.svelte';
  import { t } from '../lib/i18n';
  import { hashForRose, hashForTab } from '../lib/tabs';
  import type { CatalogueIndex } from '../lib/catalogue/store';
  import { userLists } from '../lib/user/lists.svelte';
  import { NOTE_TYPES, byMonth, ofTypes, type Note } from '../lib/user/notes';

  let { cat }: { cat: CatalogueIndex } = $props();

  const id = $props.id();
  const months = $derived(byMonth(ofTypes(userLists.notes, types)));
  let editing: Note | undefined = $state();

  /** The rose a note is on: a catalogue rose or her own, with its page; a rose gone from the catalogue by its id alone. */
  function roseOf(roseId: string): { id: string; name: string; href?: string } {
    const rose = cat.rose(roseId) ?? userLists.customRose(roseId);
    return rose ? { id: roseId, name: rose.name, href: hashForRose(roseId, 'garden') } : { id: roseId, name: roseId };
  }
</script>

{#if userLists.notes.length}
  <fieldset class="types">
    <legend class="hidden">{t('journal.types')}</legend>
    {#each NOTE_TYPES as type (type)}
      <label class="chip">
        <input type="checkbox" value={type} bind:group={types} />
        <span>{t(`noteType.${type}`)}</span>
      </label>
    {/each}
  </fieldset>
  {#each months as month, i (month.label)}
    <section aria-labelledby="{id}-{i}">
      <h2 id="{id}-{i}">{month.label}</h2>
      <ul aria-label={month.label}>
        {#each month.notes as note (note.id)}
          <NoteItem {note} rose={roseOf(note.roseId)} onopen={() => (editing = note)} />
        {/each}
      </ul>
    </section>
  {:else}
    <EmptyState text={t('journal.none')} />
  {/each}
{:else}
  <EmptyState text={t('journal.empty')}>
    <a class="browse" href={hashForTab('catalogue')}>{t('garden.browse')}</a>
  </EmptyState>
{/if}

{#if editing}
  <NoteEditor rose={roseOf(editing.roseId)} note={editing} onclose={() => (editing = undefined)} />
{/if}

<style>
  .types {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 12px 0 0;
    padding: 0;
    border: 0;
  }

  .hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  .chip {
    position: relative;
    display: inline-flex;
    align-items: center;
    min-height: 40px;
    padding: 0 14px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface);
    color: var(--text);
    font-size: 14px;
    cursor: pointer;
  }

  .chip:has(input:checked) {
    border-color: var(--primary);
    background: var(--primary);
    color: var(--on-primary);
  }

  .chip:has(input:focus-visible) {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }

  .chip input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }

  h2 {
    margin-top: 20px;
    font-size: 24px;
    font-weight: 500;
  }

  ul {
    margin: 4px 0 0;
    padding: 0;
    list-style: none;
  }

  .browse {
    display: inline-flex;
    align-items: center;
    min-height: var(--touch);
    padding: 0 20px;
    border: 1px solid var(--primary);
    border-radius: 999px;
    color: var(--primary);
    text-decoration: none;
    font-weight: 500;
  }
</style>

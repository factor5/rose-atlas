<script lang="ts">
  // "Бележки" on a rose's page (docs/specs/notes.md): on every rose, in a list or not, the rose's notes, the
  // latest day first, with "+ Бележка". Signed out, one sentence and "Влез с Google"; hidden while Firebase is
  // not set up.
  import EmptyState from './EmptyState.svelte';
  import Icon from './Icon.svelte';
  import NoteEditor from './NoteEditor.svelte';
  import NoteItem from './NoteItem.svelte';
  import SignInButton from './SignInButton.svelte';
  import { t } from '../lib/i18n';
  import type { RoseRef } from '../lib/user/list-actions';
  import { userLists } from '../lib/user/lists.svelte';
  import type { Note } from '../lib/user/notes';
  import { session } from '../lib/user/session.svelte';

  let { rose }: { rose: RoseRef } = $props();

  const id = $props.id();
  const notes = $derived(userLists.notesOf(rose.id));
  /** The editor: open on a note, or on a new one (null). */
  let editing: Note | null | undefined = $state();
</script>

{#if session.status !== 'unavailable'}
  <section class="notes" aria-labelledby="{id}-title">
    <div class="head">
      <h2 id="{id}-title">{t('notes.title')}</h2>
      {#if session.status === 'signed-in'}
        <button type="button" class="add" onclick={() => (editing = null)}><Icon name="plus" size={20} />{t('notes.add')}</button>
      {/if}
    </div>
    {#if session.status !== 'signed-in'}
      <p class="hint">{t('notes.signedOut')}</p>
      <SignInButton />
    {:else if notes.length}
      <ul aria-label={t('notes.list')}>
        {#each notes as note (note.id)}<NoteItem {note} roseName={rose.name} onopen={() => (editing = note)} />{/each}
      </ul>
    {:else if userLists.ready}
      <EmptyState text={t('notes.empty')} />
    {/if}
  </section>
{/if}

{#if editing !== undefined}
  <NoteEditor {rose} note={editing ?? undefined} onclose={() => (editing = undefined)} />
{/if}

<style>
  .notes {
    margin-top: 20px;
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  h2 {
    font-size: 24px;
    font-weight: 500;
  }

  .add {
    display: inline-flex;
    align-items: center;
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

  .hint {
    margin: 8px 0 12px;
    color: var(--muted);
  }

  ul {
    margin: 8px 0 0;
    padding: 0;
    list-style: none;
  }
</style>

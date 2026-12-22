<script lang="ts">
  // The note editor (docs/specs/notes.md): a full-screen sheet with the rose's name, the date (today by default,
  // any day), the type chips (Друго by default) and the text. "Запази" saves and closes; a note needs text.
  // Closing with changes asks first. An existing note also has "Изтрий", which deletes it at once with an undo
  // toast. Back on Android (Escape) closes it like the close button.
  import { onMount } from 'svelte';
  import Icon from './Icon.svelte';
  import { t } from '../lib/i18n';
  import { prompts } from '../lib/prompts.svelte';
  import type { RoseRef } from '../lib/user/list-actions';
  import { formatDate, localDate } from '../lib/user/lists';
  import { userLists } from '../lib/user/lists.svelte';
  import { DEFAULT_NOTE_TYPE, MAX_NOTE_TEXT, NOTE_TYPES, cleanNote, type Note } from '../lib/user/notes';

  let { rose, note, onclose }: {
    rose: RoseRef;
    /** The note to change; none for a new one. */
    note?: Note;
    onclose: () => void;
  } = $props();

  const id = $props.id();
  // The form starts from the note as it was when the editor opened.
  // svelte-ignore state_referenced_locally
  const start = { date: note?.date ?? localDate(new Date()), type: note?.type ?? DEFAULT_NOTE_TYPE, text: note?.text ?? '' };
  const form = $state({ ...start });
  const changed = $derived(form.date !== start.date || form.type !== start.type || form.text !== start.text);
  let textMissing = $state(false);
  let done = false;
  let dialog: HTMLDialogElement | undefined = $state();
  let textField: HTMLTextAreaElement | undefined = $state();

  onMount(() => {
    dialog?.showModal();
    if (!note) textField?.focus();
  });

  function close() {
    done = true;
    dialog?.close();
  }

  /** Closes, asking first when something was changed. */
  async function leave() {
    if (!changed || (await prompts.confirm(t('notes.discard'), t('notes.discardYes')))) close();
  }

  // Back on Android (Escape): the same as the close button.
  function oncancel(e: Event) {
    if (done) return;
    e.preventDefault();
    void leave();
  }

  function save(e: SubmitEvent) {
    e.preventDefault();
    if (done) return;
    const fields = cleanNote({ ...form, date: form.date || start.date });
    textMissing = !fields;
    if (!fields) {
      textField?.focus();
      return;
    }
    void (note ? userLists.editNote(note.id, fields) : userLists.addNote(rose.id, fields));
    close();
  }

  async function remove() {
    if (!note) return;
    close();
    const undo = await userLists.deleteNote(note.id);
    if (undo) prompts.showToast(t('notes.deleted'), undo);
  }

  // A tap anywhere on the field opens the picker; on a computer a click opens only the part it lands on.
  function openPicker(e: MouseEvent) {
    try {
      (e.currentTarget as HTMLInputElement).showPicker();
    } catch {
      // Not offered by this browser: the field still takes typing.
    }
  }
</script>

<dialog bind:this={dialog} aria-labelledby="{id}-title" {onclose} {oncancel}>
  <form class="sheet" novalidate onsubmit={save}>
    <header>
      <button type="button" class="icon" aria-label={t('lists.cancel')} onclick={leave}><Icon name="close" size={22} /></button>
      <h2 id="{id}-title">{t(note ? 'notes.edit' : 'notes.new')}</h2>
      <button type="submit" class="save">{t('notes.save')}</button>
    </header>

    <div class="fields">
      <p class="rose">{rose.name}</p>

      <div class="field">
        <label for="{id}-date">{t('notes.date')}</label>
        <!-- The day in Bulgarian, with the phone's own date picker laid over it, so a tap opens the picker. -->
        <span class="date">
          <span class="shown" aria-hidden="true">{formatDate(form.date || start.date)}</span>
          <input id="{id}-date" type="date" bind:value={form.date} onclick={openPicker} />
        </span>
      </div>

      <fieldset>
        <legend>{t('notes.type')}</legend>
        <div class="chips">
          {#each NOTE_TYPES as type (type)}
            <label class="chip">
              <input type="radio" name="{id}-type" value={type} bind:group={form.type} />
              <span>{t(`noteType.${type}`)}</span>
            </label>
          {/each}
        </div>
      </fieldset>

      <div class="field">
        <label for="{id}-text">{t('notes.text')}</label>
        <textarea id="{id}-text" rows="8" bind:this={textField} bind:value={form.text} maxlength={MAX_NOTE_TEXT}
          aria-invalid={textMissing} aria-describedby={textMissing ? `${id}-text-error` : undefined}
          oninput={() => (textMissing = false)}></textarea>
      </div>
      {#if textMissing}<p class="error" id="{id}-text-error">{t('notes.textRequired')}</p>{/if}

      {#if note}<button type="button" class="delete" onclick={remove}>{t('notes.delete')}</button>{/if}
    </div>
  </form>
</dialog>

<style>
  dialog {
    width: 100%;
    max-width: 640px;
    height: 100dvh;
    max-height: 100dvh;
    margin: 0 auto;
    padding: 0;
    border: 0;
    background: var(--bg);
    color: var(--text);
  }

  dialog::backdrop {
    background: var(--backdrop);
  }

  .sheet {
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  header {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: calc(8px + env(safe-area-inset-top)) 12px 8px;
    border-bottom: 1px solid var(--line);
    background: var(--surface);
  }

  h2 {
    flex: 1;
    font-size: 24px;
    font-weight: 500;
  }

  .icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: var(--touch);
    min-height: var(--touch);
    border: 0;
    background: transparent;
    color: var(--text);
    cursor: pointer;
  }

  .save {
    min-height: 40px;
    padding: 0 20px;
    border: 0;
    border-radius: 999px;
    background: var(--primary);
    color: var(--on-primary);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }

  .fields {
    display: flex;
    flex-direction: column;
    gap: 18px;
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 16px 20px calc(24px + env(safe-area-inset-bottom));
  }

  .rose {
    margin: 0;
    font-family: var(--font-heading);
    font-size: 20px;
  }

  .field {
    display: grid;
    gap: 6px;
  }

  .field > label,
  legend {
    color: var(--muted);
    font-size: 14px;
  }

  legend {
    padding: 0;
    margin-bottom: 8px;
  }

  fieldset {
    margin: 0;
    padding: 0;
    border: 0;
  }

  textarea {
    min-height: var(--touch);
    padding: 10px 14px;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--surface);
    color: var(--text);
    font: inherit;
    resize: vertical;
  }

  textarea:focus {
    outline: 0;
    border-color: var(--primary);
  }

  textarea[aria-invalid='true'] {
    border-color: var(--primary);
  }

  .error {
    margin: -12px 0 0;
    color: var(--primary);
    font-size: 14px;
  }

  .date {
    position: relative;
    display: grid;
  }

  .shown {
    display: flex;
    align-items: center;
    min-height: var(--touch);
    padding: 10px 14px;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--surface);
  }

  .date input {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
  }

  .date:focus-within .shown {
    border-color: var(--primary);
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .chip {
    position: relative;
    display: inline-flex;
    align-items: center;
    min-height: var(--touch);
    padding: 0 16px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface);
    color: var(--text);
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

  .delete {
    align-self: flex-start;
    min-height: var(--touch);
    padding: 0 20px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface);
    color: var(--text);
    font: inherit;
    font-weight: 500;
    cursor: pointer;
  }
</style>

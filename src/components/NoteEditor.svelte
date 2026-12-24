<script lang="ts">
  // The note editor (docs/specs/notes.md): a full-screen sheet with the rose's name, the date (today by default,
  // any day), the type chips (Друго by default), the text and up to 4 photos. "+ Снимка" opens the phone's own
  // picker (camera or gallery, several at once); each photo is made smaller here (at most 1600 px, WebP) and kept
  // on the device when she saves. "Запази" saves and closes; a note needs text or a photo. Closing with changes
  // asks first. An existing note also has "Изтрий", which deletes it at once with an undo toast; its photo files
  // go when the toast does. Back on Android (Escape) closes it like the close button.
  import { closeSheet } from '../lib/motion.svelte';
  import { onDestroy, onMount } from 'svelte';
  import Icon from './Icon.svelte';
  import MyPhoto from './MyPhoto.svelte';
  import { t } from '../lib/i18n';
  import { openPicker } from '../lib/picker';
  import { prompts } from '../lib/prompts.svelte';
  import type { RoseRef } from '../lib/user/list-actions';
  import { formatDate, localDate } from '../lib/user/lists';
  import { userLists } from '../lib/user/lists.svelte';
  import { DEFAULT_NOTE_TYPE, MAX_NOTE_PHOTOS, MAX_NOTE_TEXT, NOTE_TYPES, cleanNote, type Note, type NotePhoto } from '../lib/user/notes';
  import { resizePhoto } from '../lib/user/photo-resize';
  import { userPhotos } from '../lib/user/photos.svelte';

  /** A photo in the editor: one the note has, or one just added, with its file and where to show it from. */
  type EditorPhoto = NotePhoto & { blob?: Blob; local?: string };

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
  // svelte-ignore state_referenced_locally
  const startPhotos = note?.photos ?? [];
  let photos: EditorPhoto[] = $state([...startPhotos]);
  /** Photos being made smaller; they count towards the limit, and "Запази" waits for them. */
  let resizing = $state(0);
  let photoFailed = $state(false);
  const changed = $derived(form.date !== start.date || form.type !== start.type || form.text !== start.text
    || photos.map((p) => p.path).join() !== startPhotos.map((p) => p.path).join());
  let textMissing = $state(false);
  let fileInput: HTMLInputElement | undefined = $state();
  let done = false;
  let dialog: HTMLDialogElement | undefined = $state();
  let textField: HTMLTextAreaElement | undefined = $state();

  onMount(() => {
    dialog?.showModal();
    if (!note) textField?.focus();
  });

  onDestroy(() => photos.forEach((photo) => photo.local && URL.revokeObjectURL(photo.local)));

  function close() {
    done = true;
    void closeSheet(dialog);
  }

  /** Makes the picked photos smaller and adds them, up to the limit. */
  async function picked() {
    const files = [...(fileInput?.files ?? [])].slice(0, MAX_NOTE_PHOTOS - photos.length - resizing);
    if (fileInput) fileInput.value = '';
    photoFailed = false;
    resizing += files.length;
    await Promise.all(files.map(async (file) => {
      try {
        const path = userPhotos.newPath();
        if (!path) return;
        const { blob, width, height } = await resizePhoto(file);
        if (done) return;
        photos.push({ path, width, height, blob, local: URL.createObjectURL(blob) });
        textMissing = false;
      } catch (error) {
        console.error('Розов атлас: a photo could not be added', error);
        photoFailed = true;
      } finally {
        resizing -= 1;
      }
    }));
  }

  function removePhoto(index: number) {
    const [photo] = photos.splice(index, 1);
    if (photo?.local) URL.revokeObjectURL(photo.local);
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
    if (done || resizing) return;
    const fields = cleanNote({ ...form, date: form.date || start.date, photos });
    textMissing = !fields;
    if (!fields) {
      textField?.focus();
      return;
    }
    const files = photos.flatMap((photo) => (photo.blob ? [{ path: photo.path, blob: photo.blob }] : []));
    void (note ? userLists.editNote(note.id, fields, files) : userLists.addNote(rose.id, fields, files));
    close();
  }

  async function remove() {
    if (!note) return;
    close();
    const deletion = await userLists.deleteNote(note.id);
    if (deletion) prompts.showToast(t('notes.deleted'), deletion.undo, deletion.settle);
  }
</script>

<dialog bind:this={dialog} data-sheet aria-labelledby="{id}-title" {onclose} {oncancel}>
  <form class="sheet" novalidate onsubmit={save}>
    <header>
      <button type="button" class="icon" aria-label={t('lists.cancel')} onclick={leave}><Icon name="close" size={22} /></button>
      <h2 id="{id}-title">{t(note ? 'notes.edit' : 'notes.new')}</h2>
      <button type="submit" class="save" disabled={resizing > 0}>{t('notes.save')}</button>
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
      {#if textMissing}<p class="error text-error" id="{id}-text-error">{t('notes.textRequired')}</p>{/if}

      <div class="field">
        <span class="label" id="{id}-photos">{t('notes.photos')}</span>
        <ul class="photos" aria-labelledby="{id}-photos">
          {#each photos as photo, i (photo.path)}
            <li>
              <MyPhoto path={photo.path} src={photo.local} alt={t('notes.photo', { n: i + 1, count: photos.length })} />
              <button type="button" class="remove" aria-label={t('notes.removePhoto', { n: i + 1 })} onclick={() => removePhoto(i)}>
                <Icon name="close" size={16} />
              </button>
            </li>
          {/each}
          {#each { length: resizing }, i (i)}<li class="busy" aria-busy="true"></li>{/each}
        </ul>
        {#if photos.length + resizing < MAX_NOTE_PHOTOS}
          <button type="button" class="add-photo" onclick={() => fileInput?.click()}>
            <Icon name="plus" size={20} />{t('notes.addPhoto')}
          </button>
        {/if}
        <input type="file" accept="image/*" multiple hidden bind:this={fileInput} onchange={picked}
          aria-label={t('notes.addPhoto')} />
        {#if photoFailed}<p class="error" role="alert">{t('notes.photoFailed')}</p>{/if}
      </div>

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
  .label,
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
    margin: 0;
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

  .photos {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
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
    border-radius: 10px;
    overflow: hidden;
    background: var(--line);
  }

  .remove {
    position: absolute;
    top: 4px;
    right: 4px;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: var(--viewer-button);
    color: var(--viewer-text);
    cursor: pointer;
  }

  .add-photo {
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

  .save:disabled {
    opacity: 0.6;
    cursor: progress;
  }

  .text-error {
    margin-top: -12px;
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

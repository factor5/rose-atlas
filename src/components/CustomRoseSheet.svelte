<script lang="ts">
  // The full-screen sheet for her own rose (docs/specs/accounts-and-lists.md): "Добави роза" in Градина opens it
  // empty, with the list to add the rose to (the current segment by default); "Редактирай" on the rose's page
  // opens it with the rose's facts. A name is required; class, colours and a description are optional. Saving
  // a new rose opens its page. „Снимки“ takes up to 10 new photos at a time, each made smaller here (at most
  // 1600 px, WebP) and kept, to upload when there is network, on „Запази“ (docs/specs/rose-page-and-own-photos.md);
  // the photos she already has are changed in „Мои снимки“ on the page. A star on a picked photo makes it her main
  // photo of the rose; the first picked is the main one until she stars another, except on a rose that already has
  // photos, whose main photo stays unless she stars a new one. Closing with changes (Откажи, Back on Android) asks
  // first.
  import { closeSheet } from '../lib/motion.svelte';
  import { onDestroy, onMount } from 'svelte';
  import Icon from './Icon.svelte';
  import MyPhoto from './MyPhoto.svelte';
  import { t } from '../lib/i18n';
  import { prompts } from '../lib/prompts.svelte';
  import { resizePhoto } from '../lib/user/photo-resize';
  import { userPhotos } from '../lib/user/photos.svelte';
  import { hashForRose } from '../lib/tabs';
  import type { CatalogueIndex } from '../lib/catalogue/store';
  import { CUSTOM_LIMITS, LIST_NAMES, cleanCustomRose, type CustomRose, type ListName } from '../lib/user/lists';
  import { userLists } from '../lib/user/lists.svelte';
  import { pickedMain } from '../lib/user/notes';

  let { cat, rose, list = 'mine', onclose }: {
    cat: CatalogueIndex;
    /** The rose to change; none for a new one. */
    rose?: CustomRose;
    /** The list a new rose goes into, until she picks another. */
    list?: ListName;
    onclose: () => void;
  } = $props();

  const id = $props.id();
  // The form starts from the rose as it was when the sheet opened.
  // svelte-ignore state_referenced_locally
  const start = {
    name: rose?.name ?? '',
    classId: rose?.classId ?? '',
    colors: [...(rose?.colors ?? [])],
    description: rose?.description ?? '',
    list,
  };
  const form = $state({ ...start, colors: [...start.colors] });
  /** The photos picked in the sheet, made smaller and not yet kept. */
  let photos: { path: string; blob: Blob; width: number; height: number; local: string }[] = $state([]);
  /** Photos being made smaller; they count towards the limit, and „Запази“ waits for them. */
  let resizing = $state(0);
  let photoFailed = $state(false);
  /** The picked photo she starred, by path. */
  let starred: string | undefined = $state();
  // Whether the rose had photos when the sheet opened: then its main photo stays unless she stars a new one.
  // svelte-ignore state_referenced_locally
  const hadPhotos = rose ? userLists.galleryOf(rose.id).length > 0 : false;
  const main = $derived(pickedMain(photos.map((photo) => photo.path), starred, hadPhotos));
  let fileInput: HTMLInputElement | undefined = $state();
  const changed = $derived(photos.length > 0 || resizing > 0 || form.name !== start.name || form.classId !== start.classId
    || form.description !== start.description || form.list !== start.list
    || [...form.colors].sort().join() !== [...start.colors].sort().join());
  let nameMissing = $state(false);
  let saving = false;
  let done = false;
  let dialog: HTMLDialogElement | undefined = $state();
  let nameField: HTMLInputElement | undefined = $state();

  onMount(() => {
    dialog?.showModal();
    if (!rose) nameField?.focus();
  });

  onDestroy(() => photos.forEach((photo) => URL.revokeObjectURL(photo.local)));

  function close() {
    done = true;
    void closeSheet(dialog);
  }

  /** Closes, asking first when something was changed. */
  async function leave() {
    if (!changed || (await prompts.confirm(t('notes.discard'), t('notes.discardYes')))) close();
  }

  // Back on Android (Escape): the same as the close button.
  function oncancel(e: Event) {
    e.preventDefault();
    if (!done) void leave();
  }

  /** Makes the picked photos smaller and adds them, up to the limit, in the order she picked them. */
  async function picked() {
    const files = [...(fileInput?.files ?? [])].slice(0, CUSTOM_LIMITS.photos - photos.length - resizing);
    if (fileInput) fileInput.value = '';
    photoFailed = false;
    resizing += files.length;
    const made = await Promise.all(files.map(async (file) => {
      try {
        const path = userPhotos.newPath();
        if (!path) return [];
        const { blob, width, height } = await resizePhoto(file);
        return [{ path, blob, width, height }];
      } catch (error) {
        console.error('Розов атлас: a photo could not be added', error);
        photoFailed = true;
        return [];
      } finally {
        resizing -= 1;
      }
    }));
    if (done) return;
    // In the order she picked them, whichever was made smaller first, so the first picked is the first shown.
    for (const photo of made.flat()) photos.push({ ...photo, local: URL.createObjectURL(photo.blob) });
  }

  function removePhoto(index: number) {
    const [photo] = photos.splice(index, 1);
    if (photo) URL.revokeObjectURL(photo.local);
  }

  /** Keeps the picked photos in the rose's gallery, to upload when there is network. */
  function keepPhotos(roseId: string) {
    for (const { path, blob, width, height } of photos) void userLists.addPhoto(roseId, { path, blob, width, height }, path === main);
  }

  async function save(e: SubmitEvent) {
    e.preventDefault();
    const fields = cleanCustomRose({ ...form, classId: form.classId || undefined });
    nameMissing = !fields;
    if (!fields) {
      nameField?.focus();
      return;
    }
    if (saving || resizing) return;
    saving = true;
    if (rose) {
      await userLists.editCustom(rose.id, fields);
      keepPhotos(rose.id);
      close();
      return;
    }
    const roseId = await userLists.createCustom(fields, form.list);
    if (roseId) keepPhotos(roseId);
    close();
    if (roseId) location.hash = hashForRose(roseId, 'garden');
  }
</script>

<dialog bind:this={dialog} data-sheet aria-labelledby="{id}-title" {onclose} {oncancel}>
  <form class="sheet" novalidate onsubmit={save}>
    <header>
      <button type="button" class="icon" aria-label={t('lists.cancel')} onclick={leave}><Icon name="close" size={22} /></button>
      <h2 id="{id}-title">{t(rose ? 'custom.editTitle' : 'custom.new')}</h2>
      <button type="submit" class="save" disabled={resizing > 0}>{t('custom.save')}</button>
    </header>

    <div class="fields">
      <!-- Labels sit beside their fields, so a field's name is only its label, not its value too. -->
      <div class="field">
        <label for="{id}-name">{t('custom.name')}</label>
        <input id="{id}-name" type="text" bind:this={nameField} bind:value={form.name} maxlength={CUSTOM_LIMITS.name} required autocomplete="off"
          aria-invalid={nameMissing} aria-describedby={nameMissing ? `${id}-name-error` : undefined}
          oninput={() => (nameMissing = false)} />
      </div>
      {#if nameMissing}<p class="error" id="{id}-name-error">{t('custom.nameRequired')}</p>{/if}

      <div class="field">
        <label for="{id}-class">{t('custom.class')}</label>
        <select id="{id}-class" bind:value={form.classId}>
          <option value="">{t('custom.noClass')}</option>
          {#each cat.allClasses as c (c.id)}<option value={c.id}>{c.name}</option>{/each}
        </select>
      </div>

      <fieldset>
        <legend>{t('custom.colors')}</legend>
        <div class="chips">
          {#each cat.allColors as color (color.id)}
            <label class="chip">
              <input type="checkbox" value={color.id} bind:group={form.colors} />
              <span class="swatch" style:--dot={color.hex} aria-hidden="true"></span>
              <span>{color.name}</span>
            </label>
          {/each}
        </div>
      </fieldset>

      <div class="field">
        <label for="{id}-description">{t('custom.description')}</label>
        <textarea id="{id}-description" rows="4" bind:value={form.description} maxlength={CUSTOM_LIMITS.description}></textarea>
      </div>

      <div class="field">
        <span class="label" id="{id}-photos">{t('custom.photos')}</span>
        <ul class="photos" aria-labelledby="{id}-photos">
          {#each photos as photo, i (photo.path)}
            <li>
              <MyPhoto path={photo.path} src={photo.local} alt={t('notes.photo', { n: i + 1, count: photos.length })} />
              <button type="button" class="remove" aria-label={t('gallery.remove', { n: i + 1 })} onclick={() => removePhoto(i)}>
                <span class="mark"><Icon name="close" size={16} /></span>
              </button>
              <button type="button" class="star" aria-label={t('gallery.mainNumbered', { n: i + 1 })} aria-pressed={photo.path === main}
                onclick={() => (starred = photo.path)}>
                <span class="mark"><Icon name="star" size={16} filled={photo.path === main} /></span>
              </button>
            </li>
          {/each}
          {#each { length: resizing }, i (i)}<li class="busy" aria-busy="true"></li>{/each}
        </ul>
        {#if photos.length + resizing < CUSTOM_LIMITS.photos}
          <button type="button" class="add-photo" onclick={() => fileInput?.click()}>
            <Icon name="plus" size={20} />{t('gallery.add')}
          </button>
        {/if}
        <input type="file" accept="image/*" multiple hidden bind:this={fileInput} onchange={picked} aria-label={t('gallery.add')} />
        {#if photoFailed}<p class="error" role="alert">{t('notes.photoFailed')}</p>{/if}
      </div>

      {#if !rose}
        <fieldset>
          <legend>{t('custom.list')}</legend>
          <div class="chips">
            {#each LIST_NAMES as name (name)}
              <label class="chip">
                <input type="radio" name="{id}-list" value={name} bind:group={form.list} />
                <span>{t(`lists.${name}`)}</span>
              </label>
            {/each}
          </div>
        </fieldset>
      {/if}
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

  input[type='text'],
  select,
  textarea {
    min-height: var(--touch);
    padding: 10px 14px;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--surface);
    color: var(--text);
    font: inherit;
  }

  textarea {
    resize: vertical;
  }

  input[type='text']:focus,
  select:focus,
  textarea:focus {
    outline: 0;
    border-color: var(--primary);
  }

  input[aria-invalid='true'] {
    border-color: var(--primary);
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

  .remove,
  .star {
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

  .star {
    top: auto;
    right: auto;
    bottom: -6px;
    left: -6px;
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
  }

  .error {
    margin: -12px 0 0;
    color: var(--primary);
    font-size: 14px;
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
    gap: 8px;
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

  .swatch {
    width: 16px;
    height: 16px;
    border: 1px solid var(--line);
    border-radius: 50%;
    background: var(--dot);
  }
</style>

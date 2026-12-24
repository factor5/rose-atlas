<script lang="ts">
  // The full-screen sheet for her own rose (docs/specs/accounts-and-lists.md): "Добави роза" in Градина opens it
  // empty, with the list to add the rose to (the current segment by default); "Редактирай" on the rose's page
  // opens it with the rose's facts. A name is required; class, colours and a description are optional. Saving
  // a new rose opens its page. Back on Android (Escape) closes it without saving.
  import { cancelSheet, closeSheet } from '../lib/motion.svelte';
  import { onMount } from 'svelte';
  import Icon from './Icon.svelte';
  import { t } from '../lib/i18n';
  import { hashForRose } from '../lib/tabs';
  import type { CatalogueIndex } from '../lib/catalogue/store';
  import { CUSTOM_LIMITS, LIST_NAMES, cleanCustomRose, type CustomRose, type ListName } from '../lib/user/lists';
  import { userLists } from '../lib/user/lists.svelte';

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
  const form = $state({
    name: rose?.name ?? '',
    classId: rose?.classId ?? '',
    colors: [...(rose?.colors ?? [])],
    description: rose?.description ?? '',
    list,
  });
  let nameMissing = $state(false);
  let saving = false;
  let dialog: HTMLDialogElement | undefined = $state();
  let nameField: HTMLInputElement | undefined = $state();

  onMount(() => {
    dialog?.showModal();
    if (!rose) nameField?.focus();
  });

  function close() {
    void closeSheet(dialog);
  }

  async function save(e: SubmitEvent) {
    e.preventDefault();
    const fields = cleanCustomRose({ ...form, classId: form.classId || undefined });
    nameMissing = !fields;
    if (!fields) {
      nameField?.focus();
      return;
    }
    if (saving) return;
    saving = true;
    if (rose) {
      await userLists.editCustom(rose.id, fields);
      close();
      return;
    }
    const roseId = await userLists.createCustom(fields, form.list);
    close();
    if (roseId) location.hash = hashForRose(roseId, 'garden');
  }
</script>

<dialog bind:this={dialog} data-sheet aria-labelledby="{id}-title" {onclose} oncancel={cancelSheet}>
  <form class="sheet" novalidate onsubmit={save}>
    <header>
      <button type="button" class="icon" aria-label={t('lists.cancel')} onclick={close}><Icon name="close" size={22} /></button>
      <h2 id="{id}-title">{t(rose ? 'custom.editTitle' : 'custom.new')}</h2>
      <button type="submit" class="save">{t('custom.save')}</button>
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

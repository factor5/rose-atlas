<script lang="ts">
  // The bottom sheet for a list's fields on a rose's page (docs/specs/rose-page-and-own-photos.md): „Моето
  // растение“ (planting day, place, source) or „Искам я“ (priority, where to buy it, price, note). „Запази“ saves
  // what changed and closes; „Откажи“, Back on Android (Escape) or a tap on the dimmed page closes it, asking
  // first when something was changed.
  import { closeSheet } from '../lib/motion.svelte';
  import { onMount } from 'svelte';
  import Icon from './Icon.svelte';
  import { t } from '../lib/i18n';
  import { openPicker } from '../lib/picker';
  import { prompts } from '../lib/prompts.svelte';
  import {
    MAX_LENGTH, formatDate, mineEdit, mineForm, wishEdit, wishForm, type Entry, type MineForm, type WishForm,
  } from '../lib/user/lists';
  import { userLists } from '../lib/user/lists.svelte';

  let { roseId, list, entry, onclose }: { roseId: string; list: 'mine' | 'wish'; entry: Entry; onclose: () => void } = $props();

  const id = $props.id();
  // The form starts from the entry as it was when the sheet opened.
  // svelte-ignore state_referenced_locally
  const startMine: MineForm = mineForm(entry);
  // svelte-ignore state_referenced_locally
  const startWish: WishForm = wishForm(entry);
  const mine = $state({ ...startMine });
  const wish = $state({ ...startWish });
  let priceInvalid = $state(false);
  let done = false;
  let dialog: HTMLDialogElement | undefined = $state();

  const changed = $derived(list === 'mine'
    ? Object.keys(mineEdit(startMine, mine)).length > 0
    : wishEdit(startWish, wish) === undefined || Object.keys(wishEdit(startWish, wish)!).length > 0);

  const plural = new Intl.PluralRules('bg-BG');
  const stars = (count: number) => t(plural.select(count) === 'one' ? 'fields.stars.one' : 'fields.stars.other', { count });

  onMount(() => dialog?.showModal());

  function close() {
    done = true;
    void closeSheet(dialog);
  }

  async function leave() {
    if (!changed || (await prompts.confirm(t('notes.discard'), t('notes.discardYes')))) close();
  }

  function oncancel(e: Event) {
    if (done) return;
    e.preventDefault();
    void leave();
  }

  function onclick(e: MouseEvent) {
    if (e.target === dialog) void leave();
  }

  function save(e: SubmitEvent) {
    e.preventDefault();
    if (done) return;
    if (list === 'mine') {
      const edit = mineEdit(startMine, mine);
      if (Object.keys(edit).length) void userLists.edit('mine', roseId, edit);
    } else {
      const edit = wishEdit(startWish, wish);
      priceInvalid = edit === undefined;
      if (!edit) return;
      if (Object.keys(edit).length) void userLists.edit('wish', roseId, edit);
    }
    close();
  }
</script>

<dialog bind:this={dialog} data-sheet aria-labelledby="{id}-title" {onclose} {oncancel} {onclick}>
  <form class="sheet" novalidate onsubmit={save}>
    <span class="grip" aria-hidden="true"></span>
    <h2 id="{id}-title">{t(list === 'mine' ? 'fields.mine' : 'lists.wish')}</h2>
    {#if list === 'mine'}
      <!-- The day in Bulgarian, with the phone's own date picker laid over it, so a tap opens the picker. -->
      <div class="field">
        <label for="{id}-planted">{t('fields.plantedAt')}</label>
        <span class="date">
          <span class="shown" aria-hidden="true">{formatDate(mine.plantedAt || startMine.plantedAt)}</span>
          <input id="{id}-planted" type="date" bind:value={mine.plantedAt} onclick={openPicker} />
        </span>
      </div>
      <label class="field">
        <span>{t('fields.location')}</span>
        <input type="text" bind:value={mine.location} maxlength={MAX_LENGTH.location} />
      </label>
      <label class="field">
        <span>{t('fields.source')}</span>
        <input type="text" bind:value={mine.source} maxlength={MAX_LENGTH.source} />
      </label>
    {:else}
      <div class="field">
        <span id="{id}-priority">{t('fields.priority')}</span>
        <div class="stars" role="radiogroup" aria-labelledby="{id}-priority">
          {#each [1, 2, 3] as n (n)}
            <button type="button" role="radio" aria-checked={wish.priority === n} aria-label={stars(n)} onclick={() => (wish.priority = n)}>
              <Icon name="star" size={28} filled={n <= wish.priority} />
            </button>
          {/each}
        </div>
      </div>
      <label class="field">
        <span>{t('fields.shop')}</span>
        <input type="text" inputmode="url" bind:value={wish.shop} maxlength={MAX_LENGTH.shop} />
      </label>
      <label class="field">
        <span>{t('fields.price')}</span>
        <input type="text" inputmode="decimal" bind:value={wish.price} placeholder={t('fields.priceHint')}
          aria-invalid={priceInvalid} aria-describedby={priceInvalid ? `${id}-price-error` : undefined} oninput={() => (priceInvalid = false)} />
      </label>
      {#if priceInvalid}<p class="error" id="{id}-price-error">{t('fields.priceInvalid')}</p>{/if}
      <label class="field">
        <span>{t('fields.note')}</span>
        <textarea rows="3" bind:value={wish.note} maxlength={MAX_LENGTH.note}></textarea>
      </label>
    {/if}
    <div class="actions">
      <button type="button" class="cancel" onclick={leave}>{t('lists.cancel')}</button>
      <button type="submit" class="save">{t('custom.save')}</button>
    </div>
  </form>
</dialog>

<style>
  dialog {
    width: 100%;
    max-width: 480px;
    max-height: 90dvh;
    margin: auto auto 0;
    padding: 0;
    border: 0;
    border-radius: var(--radius-sheet) var(--radius-sheet) 0 0;
    background: var(--surface);
    color: var(--text);
  }

  dialog::backdrop {
    background: var(--backdrop);
  }

  .sheet {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 10px 20px calc(20px + env(safe-area-inset-bottom));
  }

  .grip {
    align-self: center;
    width: 40px;
    height: 4px;
    border-radius: 2px;
    background: var(--line);
  }

  h2 {
    font-size: 24px;
    font-weight: 500;
  }

  .field {
    display: grid;
    gap: 6px;
  }

  .field > span:not(.date),
  .field > label {
    color: var(--muted);
    font-size: 14px;
  }

  input,
  textarea {
    min-height: var(--touch);
    padding: 10px 14px;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--bg);
    color: var(--text);
    font: inherit;
  }

  textarea {
    resize: vertical;
  }

  input:focus,
  textarea:focus {
    outline: 0;
    border-color: var(--primary);
  }

  input[aria-invalid='true'] {
    border-color: var(--primary);
  }

  .error {
    margin: -8px 0 0;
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
    background: var(--bg);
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

  .stars {
    display: flex;
    gap: 4px;
  }

  .stars button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: var(--touch);
    min-height: var(--touch);
    border: 0;
    background: transparent;
    color: var(--accent);
    cursor: pointer;
  }

  .actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 4px;
  }

  .actions button {
    min-height: var(--touch);
    padding: 0 20px;
    border-radius: 999px;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }

  .cancel {
    border: 1px solid var(--line);
    background: transparent;
    color: var(--text);
  }

  .save {
    border: 0;
    background: var(--primary);
    color: var(--on-primary);
  }
</style>

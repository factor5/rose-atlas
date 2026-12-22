<script lang="ts">
  // The bottom sheet behind the "Филтри" chip (docs/specs/catalogue-ui.md). It holds the sort for now;
  // the filter groups join it in the next part of milestone 3. The button at the bottom shows the live
  // count and closes the sheet; Back on Android (Escape) or a tap outside closes it too.
  import { onMount } from 'svelte';
  import { t } from '../lib/i18n';
  import { countLabel, sortKeys, type SortKey } from '../lib/catalogue/store';

  let { sort = $bindable(), count, onclose }: { sort: SortKey; count: number; onclose: () => void } = $props();

  let dialog: HTMLDialogElement | undefined = $state();

  onMount(() => dialog?.showModal());

  function close() {
    dialog?.close();
  }

  // A tap on the dimmed page around the sheet lands on the dialog itself.
  function onclick(e: MouseEvent) {
    if (e.target === dialog) close();
  }
</script>

<dialog bind:this={dialog} aria-labelledby="filters-title" {onclose} {onclick}>
  <div class="sheet">
    <span class="grip" aria-hidden="true"></span>
    <h2 id="filters-title">{t('filters.title')}</h2>
    <fieldset>
      <legend>{t('filters.sort')}</legend>
      <div class="chips">
        {#each sortKeys as key (key)}
          <label class="chip">
            <input type="radio" name="sort" value={key} bind:group={sort} />
            <span>{t(`sort.${key}`)}</span>
          </label>
        {/each}
      </div>
    </fieldset>
    <button type="button" class="show" onclick={close}>{t('filters.show', { count: countLabel(count) })}</button>
  </div>
</dialog>

<style>
  dialog {
    width: 100%;
    max-width: 640px;
    max-height: 85dvh;
    margin: auto auto 0;
    padding: 0;
    border: 0;
    border-radius: var(--radius-sheet) var(--radius-sheet) 0 0;
    background: var(--surface);
    color: var(--text);
  }

  dialog::backdrop {
    background: rgb(0 0 0 / 0.4);
  }

  .sheet {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 10px 20px calc(16px + env(safe-area-inset-bottom));
  }

  .grip {
    align-self: center;
    width: 40px;
    height: 4px;
    border-radius: 2px;
    background: var(--line);
  }

  h2 {
    font-size: 26px;
  }

  fieldset {
    margin: 0;
    padding: 0;
    border: 0;
  }

  legend {
    padding: 0;
    margin-bottom: 8px;
    color: var(--muted);
    font-size: 14px;
    font-weight: 500;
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
    background: var(--bg);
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

  input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }

  .show {
    min-height: var(--touch);
    border: 0;
    border-radius: 999px;
    background: var(--primary);
    color: var(--on-primary);
    font-weight: 600;
    cursor: pointer;
  }
</style>

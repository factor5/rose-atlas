<script lang="ts">
  // The bottom sheet behind the "Филтри" chip (docs/specs/catalogue-ui.md): grouped filter chips, the
  // height and year sliders, "в моите списъци" (only when signed in) and the sort. Within a group a rose matches any
  // chosen value; across groups it must match all. The button at the bottom shows the live count and closes
  // the sheet; Back on Android (Escape) or a tap outside closes it too. The Цвят, Клас and Аромат chips above
  // the grid open it at their group.
  import { cancelSheet, closeSheet } from '../lib/motion.svelte';
  import { onMount } from 'svelte';
  import RangeSlider from './RangeSlider.svelte';
  import { t, type TextKey } from '../lib/i18n';
  import {
    cm, countLabel, diseaseChoices, formatYears, sortKeys, type CatalogueIndex, type Filters, type SortKey,
  } from '../lib/catalogue/store';

  export type SheetGroup = 'classes' | 'colors' | 'fragrance';

  let { sort = $bindable(), filters = $bindable(), cat, count, focus, signedIn, onclose }: {
    sort: SortKey;
    filters: Filters;
    cat: CatalogueIndex;
    count: number;
    focus?: SheetGroup;
    /** The lists group works only when signed in. */
    signedIn: boolean;
    onclose: () => void;
  } = $props();

  const options = $derived(cat.options);
  const listsHint = $props.id();
  // In the spec's order for this group (Любими first), not Градина's segment order.
  const listChoices = ['favourites', 'wish', 'mine'] as const;
  let dialog: HTMLDialogElement | undefined = $state();

  onMount(() => {
    dialog?.showModal();
    if (focus) dialog?.querySelector(`#filter-${focus}`)?.scrollIntoView({ block: 'start' });
  });

  function close() {
    void closeSheet(dialog);
  }

  // A tap on the dimmed page around the sheet lands on the dialog itself.
  function onclick(e: MouseEvent) {
    if (e.target === dialog) close();
  }

  // Disease resistance is one "at least" choice: tapping the chosen one again takes it away.
  function toggleDisease(score: number) {
    filters.diseaseMin = filters.diseaseMin === score ? undefined : score;
  }
</script>

{#snippet checks<T extends string | number>(id: string, legend: TextKey, values: readonly T[], label: (v: T) => string, group: T[])}
  <fieldset id="filter-{id}">
    <legend>{t(legend)}</legend>
    <div class="chips">
      {#each values as value (value)}
        <label class="chip">
          <input type="checkbox" {value} checked={group.includes(value)}
            onchange={(e) => {
              const i = group.indexOf(value);
              if (e.currentTarget.checked && i < 0) group.push(value);
              if (!e.currentTarget.checked && i >= 0) group.splice(i, 1);
            }} />
          <span>{label(value)}</span>
        </label>
      {/each}
    </div>
  </fieldset>
{/snippet}

<dialog bind:this={dialog} data-sheet aria-labelledby="filters-title" {onclose} {onclick} oncancel={cancelSheet}>
  <div class="sheet">
    <span class="grip" aria-hidden="true"></span>
    <h2 id="filters-title">{t('filters.title')}</h2>
    <div class="groups">
      {@render checks('classes', 'filters.class', options.classes.map((c) => c.id), (id) => cat.className(id), filters.classes)}

      <fieldset id="filter-colors">
        <legend>{t('filters.color')}</legend>
        <div class="chips">
          {#each options.colors as color (color.id)}
            <label class="chip">
              <input type="checkbox" value={color.id} bind:group={filters.colors} />
              <span class="swatch" style:--dot={color.hex} aria-hidden="true"></span>
              <span>{color.name}</span>
            </label>
          {/each}
        </div>
      </fieldset>

      {@render checks('fragrance', 'filters.fragrance', options.fragrance, (level) => t(`fragrance.${level}` as TextKey), filters.fragrance)}

      <fieldset>
        <legend>{t('filters.height')}</legend>
        <RangeSlider name={t('filters.height')} bounds={options.height} step={10} value={filters.height ?? options.height}
          format={cm} onchange={(r) => (filters.height = r)} />
      </fieldset>

      {@render checks('repeat', 'filters.repeat', options.repeat, (k) => t(`repeat.${k}`), filters.repeat)}
      {@render checks('habits', 'filters.habit', options.habits, (h) => t(`habit.${h}`), filters.habits)}

      <fieldset>
        <legend>{t('filters.shade')}</legend>
        <div class="chips">
          <label class="chip">
            <input type="checkbox" bind:checked={filters.shade} />
            <span>{t('shade.yes')}</span>
          </label>
        </div>
      </fieldset>

      <fieldset>
        <legend>{t('filters.disease')}</legend>
        <div class="chips">
          {#each diseaseChoices as score (score)}
            <label class="chip">
              <input type="checkbox" checked={filters.diseaseMin === score} onchange={() => toggleDisease(score)} />
              <span>{t(`filters.disease.${score}`)}</span>
            </label>
          {/each}
        </div>
      </fieldset>

      {@render checks('awards', 'filters.awards', options.awards.map((a) => a.id), (id) => cat.award(id)?.name ?? id, filters.awards)}
      {@render checks('breeders', 'filters.breeder', options.breeders.map((b) => b.id), (id) => cat.breeder(id)?.name ?? id, filters.breeders)}

      <fieldset>
        <legend>{t('filters.years')}</legend>
        <RangeSlider name={t('filters.years')} bounds={options.years} step={1} value={filters.years ?? options.years}
          format={formatYears} onchange={(r) => (filters.years = r)} />
      </fieldset>

      {#if signedIn}
        {@render checks('lists', 'filters.lists', listChoices, (name) => t(`lists.${name}`), filters.lists)}
      {:else}
        <fieldset>
          <legend>{t('filters.lists')}</legend>
          <div class="chips">
            {#each listChoices as name (name)}
              <button type="button" class="chip" aria-disabled="true" aria-describedby={listsHint}>{t(`lists.${name}`)}</button>
            {/each}
          </div>
          <p class="hint" id={listsHint}>{t('filters.listsSignedOut')}</p>
        </fieldset>
      {/if}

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
    </div>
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
    background: var(--backdrop);
  }

  .sheet {
    display: flex;
    flex-direction: column;
    gap: 12px;
    max-height: 85dvh;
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

  .groups {
    display: flex;
    flex-direction: column;
    gap: 20px;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  fieldset {
    margin: 0;
    padding: 0;
    border: 0;
    scroll-margin-top: 4px;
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
    gap: 8px;
    min-height: var(--touch);
    padding: 0 16px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--bg);
    color: var(--text);
    font: inherit;
    text-align: left;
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

  .chip[aria-disabled='true'] {
    color: var(--muted);
    cursor: not-allowed;
    opacity: 0.6;
  }

  .swatch {
    width: 16px;
    height: 16px;
    border: 1px solid var(--line);
    border-radius: 50%;
    background: var(--dot);
  }

  .hint {
    margin: 6px 0 0;
    color: var(--muted);
    font-size: 13px;
  }

  input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }

  .show {
    flex: none;
    min-height: var(--touch);
    border: 0;
    border-radius: 999px;
    background: var(--primary);
    color: var(--on-primary);
    font-weight: 600;
    cursor: pointer;
  }
</style>

<script lang="ts">
  // „Място“ in Профил (docs/specs/guides-and-calendar.md): search a town or village with Open-Meteo's geocoding,
  // in Bulgarian, as she types; choosing one asks for its spring temperature and suggests the calendar shift,
  // which she can change; "Запази" keeps both in her settings. The shift can be changed without a new search,
  // and "Върни Русе" goes back to the default.
  import Sheet from './Sheet.svelte';
  import { t } from '../lib/i18n';
  import { SHIFTS, type Shift } from '../lib/guides/calendar';
  import { MIN_QUERY, searchPlaces, suggestedShift } from '../lib/places';
  import { DEFAULT_SETTINGS, isRuse, placeLabel, shiftKey, type Place } from '../lib/user/settings';
  import { userLists } from '../lib/user/lists.svelte';

  let { onclose }: { onclose: () => void } = $props();

  let place: Place = $state(userLists.settings.place);
  let shift: Shift = $state(userLists.settings.calendarShift);
  let query = $state('');
  let results: Place[] = $state([]);
  let problem: 'offline' | 'noClimate' | null = $state(null);
  /** While the chosen place's climate is asked for. */
  let suggesting = $state(false);

  /** A short pause after each letter, so the search asks once she stops typing. */
  const PAUSE = 300;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let searching: AbortController | undefined;

  function oninput() {
    clearTimeout(timer);
    searching?.abort();
    if (query.trim().length < MIN_QUERY) {
      results = [];
      return;
    }
    timer = setTimeout(search, PAUSE);
  }

  async function search() {
    if (!navigator.onLine) {
      problem = 'offline';
      return;
    }
    const controller = (searching = new AbortController());
    try {
      results = await searchPlaces(query, controller.signal);
      problem = null;
    } catch (error) {
      if ((error as Error).name !== 'AbortError') problem = 'offline';
    }
  }

  async function choose(next: Place) {
    place = next;
    results = [];
    query = '';
    if (!navigator.onLine) {
      shift = 0;
      problem = 'offline';
      return;
    }
    suggesting = true;
    const suggestion = await suggestedShift(next).catch(() => null);
    suggesting = false;
    shift = suggestion ?? 0;
    problem = suggestion === null ? 'noClimate' : null;
  }

  const regionOf = (p: Place) => [p.region, p.country].filter(Boolean).join(', ');
</script>

<Sheet title={t('place.title')} {onclose}>
  {#snippet children(close)}
    <label class="search">
      <span class="visually-hidden">{t('place.search')}</span>
      <input type="search" bind:value={query} {oninput} placeholder={t('place.search')} autocomplete="off" enterkeyhint="search" />
    </label>
    {#if results.length}
      <ul class="results" aria-label={t('place.results')}>
        {#each results as r, i (i)}
          <li>
            <button type="button" class="sheet-action" onclick={() => choose(r)}>
              <span class="name">{r.name}</span><span class="region">{regionOf(r)}</span>
            </button>
          </li>
        {/each}
      </ul>
    {/if}
    {#if problem}<p class="problem" role="alert">{t(problem === 'offline' ? 'place.offline' : 'place.noClimate')}</p>{/if}

    <p class="chosen">{placeLabel(place)}</p>
    <fieldset disabled={suggesting}>
      <legend>{t('place.shift')}</legend>
      <div class="shifts" role="radiogroup" aria-label={t('place.shift')}>
        {#each SHIFTS as option (option)}
          <button type="button" role="radio" aria-checked={shift === option} onclick={() => (shift = option)}>{t(shiftKey(option))}</button>
        {/each}
      </div>
    </fieldset>
    <button type="button" class="sheet-action strong" disabled={suggesting}
      onclick={async () => { await userLists.saveSettings({ place, calendarShift: shift }); close(); }}>{t('place.save')}</button>
    {#if !isRuse(userLists.settings.place) || userLists.settings.calendarShift !== 0}
      <button type="button" class="sheet-action reset"
        onclick={async () => { await userLists.resetPlace(); place = DEFAULT_SETTINGS.place; shift = 0; close(); }}>{t('place.reset')}</button>
    {/if}
    <p class="credit"><a href="https://open-meteo.com/" target="_blank" rel="noopener">{t('place.credit')}</a></p>
  {/snippet}
</Sheet>

<style>
  .search {
    display: flex;
    align-items: center;
    padding: 0 16px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--bg);
  }

  .search:focus-within {
    border-color: var(--primary);
  }

  input {
    flex: 1;
    min-width: 0;
    height: calc(var(--touch) - 2px);
    border: 0;
    outline: 0;
    background: transparent;
    color: var(--text);
    font: inherit;
  }

  input::placeholder {
    color: var(--muted);
  }

  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .results {
    display: grid;
    gap: 6px;
    max-height: 40vh;
    margin: 0;
    padding: 0;
    overflow-y: auto;
    list-style: none;
  }

  .results button {
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    gap: 0;
    padding: 6px 16px;
  }

  .region {
    color: var(--muted);
    font-size: 13px;
    font-weight: 400;
  }

  .problem {
    margin: 0;
    color: var(--primary);
    font-size: 14px;
  }

  .chosen {
    margin: 0;
    font-weight: 600;
  }

  fieldset {
    margin: 0;
    padding: 0;
    border: 0;
  }

  legend {
    margin-bottom: 6px;
    color: var(--muted);
    font-size: 14px;
  }

  .shifts {
    display: grid;
    gap: 6px;
  }

  .shifts button {
    min-height: 40px;
    padding: 0 14px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--bg);
    color: var(--text);
    font: inherit;
    font-size: 14px;
    text-align: left;
    cursor: pointer;
  }

  .shifts button[aria-checked='true'] {
    border-color: var(--primary);
    background: var(--primary);
    color: var(--on-primary);
  }

  .reset {
    justify-content: center;
  }

  .credit {
    margin: 0;
    font-size: 13px;
  }

  .credit a {
    color: var(--muted);
  }
</style>

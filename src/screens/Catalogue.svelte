<script lang="ts">
  import EmptyState from '../components/EmptyState.svelte';
  import FilterSheet, { type SheetGroup } from '../components/FilterSheet.svelte';
  import Icon from '../components/Icon.svelte';
  import RoseCard from '../components/RoseCard.svelte';
  import RoseDetail from './RoseDetail.svelte';
  import { t } from '../lib/i18n';
  import { hashForTab } from '../lib/tabs';
  import {
    activeFilters, countLabel, loadCatalogue, noFilters, removeFilter, type ActiveFilter, type CatalogueIndex,
  } from '../lib/catalogue/store';
  import { catalogueSession } from '../lib/catalogue/session';
  import { userLists } from '../lib/user/lists.svelte';
  import { session } from '../lib/user/session.svelte';

  let { path }: { path: string[] } = $props();

  const roseId = $derived(path[0]);
  let cat: CatalogueIndex | undefined = $state();
  const rose = $derived(roseId ? cat?.rose(roseId) : undefined);
  let failed = $state(false);
  let scrolled = $state(false);
  let sheetOpen = $state(false);
  let sheetFocus: SheetGroup | undefined = $state();

  // The search, filters and sort live in the session, so they are still there after opening a rose.
  const query = $state(catalogueSession.query);
  catalogueSession.query = query;
  // "в моите списъци" counts only while signed in; signed out, a chosen list is set aside, not cleared.
  const signedIn = $derived(session.status === 'signed-in');
  const filters = $derived(signedIn ? query.filters : { ...query.filters, lists: [] });
  const results = $derived(cat?.query({ ...query, filters, inLists: (id) => userLists.listsOf(id) }) ?? []);
  const active = $derived(cat ? activeFilters(filters, cat) : []);

  // The chips above the grid: each opens the sheet at its group, and says how many are chosen in it.
  const quick: { group: SheetGroup; label: 'filters.color' | 'filters.class' | 'filters.fragrance' }[] = [
    { group: 'colors', label: 'filters.color' },
    { group: 'classes', label: 'filters.class' },
    { group: 'fragrance', label: 'filters.fragrance' },
  ];

  function openSheet(focus?: SheetGroup) {
    sheetFocus = focus;
    sheetOpen = true;
  }

  function remove(filter: ActiveFilter) {
    query.filters = removeFilter($state.snapshot(query.filters), filter);
  }

  function clearFilters() {
    query.filters = noFilters();
  }

  function showAll() {
    query.text = '';
    clearFilters();
  }

  loadCatalogue().then((c) => (cat = c), () => (failed = true));

  // Back on the grid: return to where she was when she opened a rose.
  $effect(() => {
    if (!cat || roseId) return;
    const y = catalogueSession.scrollY;
    catalogueSession.openedFromGrid = false;
    requestAnimationFrame(() => window.scrollTo(0, y));
  });

  function opening() {
    catalogueSession.scrollY = window.scrollY;
    catalogueSession.openedFromGrid = true;
  }

  function onscroll() {
    scrolled = window.scrollY > 900;
  }
</script>

<svelte:window {onscroll} />

{#if failed}
  <h1>{t('catalogue.title')}</h1>
  <EmptyState text={t('catalogue.error')} />
{:else if !cat}
  <h1>{t('catalogue.title')}</h1>
  <p class="loading">{t('catalogue.loading')}</p>
{:else if roseId}
  {#if rose}
    {#key rose.id}<RoseDetail {rose} {cat} />{/key}
  {:else}
    <h1>{t('catalogue.title')}</h1>
    <EmptyState text={t('rose.notFound')} />
    <p class="center"><a href={hashForTab('catalogue')}>{t('rose.toCatalogue')}</a></p>
  {/if}
{:else}
  <h1>{t('catalogue.title')}</h1>
  <div class="bar">
    <label class="search">
      <Icon name="search" size={20} />
      <input type="search" bind:value={query.text} aria-label={t('catalogue.search')} placeholder={t('catalogue.searchHint')}
        autocomplete="off" spellcheck="false" enterkeyhint="search" />
    </label>
    <div class="chips">
      <button type="button" class="chip" aria-haspopup="dialog" onclick={() => openSheet()}>
        <Icon name="filter" size={18} />{t('filters.open')}
      </button>
      {#each quick as { group, label } (group)}
        <button type="button" class={['chip', { on: query.filters[group].length > 0 }]} aria-haspopup="dialog" onclick={() => openSheet(group)}>
          {query.filters[group].length ? t('filters.chosen', { name: t(label), count: query.filters[group].length }) : t(label)}
        </button>
      {/each}
      <p class="count" role="status">{countLabel(results.length)}</p>
    </div>
    {#if active.length}
      <ul class="active" aria-label={t('filters.active')}>
        {#each active as filter (`${filter.group}:${filter.value ?? ''}`)}
          <li>
            <button type="button" class="chip on" aria-label={t('filters.remove', { label: filter.label })} onclick={() => remove(filter)}>
              {filter.label}<Icon name="close" size={16} />
            </button>
          </li>
        {/each}
        <li><button type="button" class="chip clear-all" onclick={clearFilters}>{t('filters.clearAll')}</button></li>
      </ul>
    {/if}
  </div>
  {#if results.length}
    <ul class="grid" aria-label={t('catalogue.roses')}>
      {#each results as rose (rose.id)}
        <RoseCard {rose} {cat} onopen={opening} />
      {/each}
    </ul>
  {:else}
    <EmptyState text={t('catalogue.none')} />
    <p class="center"><button type="button" class="clear" onclick={showAll}>{t('catalogue.showAll')}</button></p>
  {/if}
  {#if sheetOpen}
    <FilterSheet bind:sort={query.sort} bind:filters={query.filters} {cat} count={results.length} focus={sheetFocus} {signedIn}
      onclose={() => (sheetOpen = false)} />
  {/if}
  {#if scrolled}
    <button type="button" class="top" aria-label={t('catalogue.toTop')} onclick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
      <Icon name="up" />
    </button>
  {/if}
{/if}

<style>
  .bar {
    position: sticky;
    top: 0;
    z-index: 4;
    margin: 0 -20px;
    padding: 12px 20px 4px;
    background: var(--bg);
  }

  .search {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: var(--touch);
    padding: 0 16px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface);
    color: var(--muted);
  }

  .search:focus-within {
    border-color: var(--primary);
  }

  .search input {
    flex: 1;
    min-width: 0;
    height: calc(var(--touch) - 2px);
    border: 0;
    outline: 0;
    background: transparent;
    color: var(--text);
    font: inherit;
  }

  .search input::placeholder {
    color: var(--muted);
  }

  .chips {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 8px;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .chip {
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: 6px;
    min-height: var(--touch);
    padding: 0 14px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface);
    color: var(--text);
    cursor: pointer;
  }

  .chip.on {
    border-color: var(--primary);
    background: var(--primary);
    color: var(--on-primary);
  }

  .active {
    display: flex;
    gap: 8px;
    margin: 8px -20px 0;
    padding: 0 20px;
    list-style: none;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .active li {
    flex: none;
  }

  .active .chip {
    white-space: nowrap;
  }

  .clear-all {
    border-color: transparent;
    background: transparent;
    color: var(--primary);
    font-weight: 500;
  }

  .count {
    margin: 0 0 0 auto;
    flex: none;
    color: var(--muted);
    font-size: 14px;
  }

  .clear {
    min-height: var(--touch);
    padding: 0 20px;
    border: 1px solid var(--primary);
    border-radius: 999px;
    background: transparent;
    color: var(--primary);
    font-weight: 500;
    cursor: pointer;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(156px, 1fr));
    gap: 14px;
    margin: 12px 0 0;
    padding: 0;
    list-style: none;
  }

  .loading,
  .center {
    color: var(--muted);
    text-align: center;
  }

  .center a {
    display: inline-flex;
    align-items: center;
    min-height: var(--touch);
    color: var(--primary);
    font-weight: 500;
  }

  .top {
    position: fixed;
    right: 16px;
    bottom: calc(var(--tabbar-height) + env(safe-area-inset-bottom) + 16px);
    width: var(--touch);
    height: var(--touch);
    display: grid;
    place-items: center;
    border: 1px solid var(--line);
    border-radius: 50%;
    background: var(--surface);
    color: var(--primary);
    box-shadow: var(--shadow);
    cursor: pointer;
    z-index: 5;
  }
</style>

<script module lang="ts">
  import { perList, type ListName, type ListSort } from '../lib/user/lists';

  // The chosen segment, and each list's search and sort, are kept while the app is open
  // (docs/specs/accounts-and-lists.md).
  let segment: ListName = $state('mine');
  const views = $state(perList((): { text: string; sort: ListSort } => ({ text: '', sort: 'added' })));
</script>

<script lang="ts">
  // Градина: Имам я, Искам я and Любими as the catalogue's cards, each with a search (the catalogue's, over the
  // roses in the list) and a sort (newest first by default; Искам я also by priority), and each rose's page,
  // with the list's fields, at #/garden/<rose-id>. Signed out, one sentence and "Влез с Google".
  import EmptyState from '../components/EmptyState.svelte';
  import Icon from '../components/Icon.svelte';
  import RoseCard from '../components/RoseCard.svelte';
  import SignInButton from '../components/SignInButton.svelte';
  import RoseDetail from './RoseDetail.svelte';
  import { t } from '../lib/i18n';
  import { hashForRose, hashForTab } from '../lib/tabs';
  import { loadCatalogue, type CatalogueIndex, type Rose } from '../lib/catalogue/store';
  import { LIST_NAMES, LIST_SORTS, sortEntries } from '../lib/user/lists';
  import { userLists } from '../lib/user/lists.svelte';
  import { session } from '../lib/user/session.svelte';

  let { path }: { path: string[] } = $props();

  const roseId = $derived(path[0]);
  const id = $props.id();
  let cat: CatalogueIndex | undefined = $state();
  let failed = $state(false);
  loadCatalogue().then((c) => (cat = c), () => (failed = true));

  const rose = $derived(roseId ? cat?.rose(roseId) : undefined);
  const view = $derived(views[segment]);
  const sorts = $derived(LIST_SORTS.filter((sort) => sort !== 'priority' || segment === 'wish'));
  // A list's roses that are in the catalogue, found by the catalogue's search and in the chosen order.
  const inList: ReadonlyMap<string, Rose> = $derived(
    new Map(userLists.entries(segment).flatMap((entry) => {
      const r = cat?.rose(entry.roseId);
      return r ? [[entry.roseId, r] as const] : [];
    })),
  );
  const roses = $derived.by(() => {
    const found = cat?.search(view.text);
    const entries = userLists.entries(segment).filter((entry) => inList.has(entry.roseId) && (!found || found.has(entry.roseId)));
    return sortEntries(entries, view.sort, (entry) => inList.get(entry.roseId)!.name).map((entry) => inList.get(entry.roseId)!);
  });
</script>

{#if roseId && rose && cat}
  {#key rose.id}<RoseDetail {rose} {cat} from="garden" />{/key}
{:else if roseId && (cat || failed)}
  <h1>{t('garden.title')}</h1>
  <EmptyState text={t('rose.notFound')} />
{:else if !roseId}
  <h1>{t('garden.title')}</h1>
  {#if session.status === 'signed-in'}
    <div class="segmented" role="radiogroup" aria-label={t('garden.lists')}>
      {#each LIST_NAMES as list (list)}
        <button type="button" role="radio" aria-checked={segment === list} onclick={() => (segment = list)}>{t(`lists.${list}`)}</button>
      {/each}
    </div>
  {/if}

  {#if session.status !== 'signed-in'}
    <EmptyState text={t('garden.signedOut')}>
      {#if session.status !== 'unavailable'}<SignInButton />{/if}
    </EmptyState>
  {:else if failed}
    <EmptyState text={t('catalogue.error')} />
  {:else if cat && userLists.ready}
    {#if inList.size}
      <div class="bar">
        <label class="search">
          <Icon name="search" size={20} />
          <input type="search" bind:value={view.text} aria-label={t('garden.search')} placeholder={t('garden.search')}
            autocomplete="off" spellcheck="false" enterkeyhint="search" />
        </label>
        <div class="sort">
          <label for="{id}-sort">{t('garden.sort')}</label>
          <select id="{id}-sort" bind:value={view.sort}>
            {#each sorts as sort (sort)}<option value={sort}>{t(`sort.${sort}`)}</option>{/each}
          </select>
        </div>
      </div>
      {#if roses.length}
        <ul class="grid" aria-label={t('garden.roses')}>
          {#each roses as r (r.id)}
            <RoseCard rose={r} {cat} href={hashForRose(r.id, 'garden')} />
          {/each}
        </ul>
      {:else}
        <EmptyState text={t('garden.none')} />
      {/if}
    {:else}
      <EmptyState text={t(`garden.empty.${segment}`)}>
        <a class="browse" href={hashForTab('catalogue')}>{t('garden.browse')}</a>
      </EmptyState>
    {/if}
  {/if}
{/if}

<style>
  .segmented {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    margin-top: 12px;
    padding: 4px;
    gap: 4px;
    border-radius: 999px;
    background: var(--surface);
    border: 1px solid var(--line);
  }

  .segmented button {
    min-height: 40px;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: var(--text);
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
  }

  .segmented button[aria-checked='true'] {
    background: var(--primary);
    color: var(--on-primary);
  }

  .bar {
    display: grid;
    gap: 10px;
    margin-top: 12px;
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

  .sort {
    display: flex;
    align-items: center;
    gap: 10px;
    color: var(--muted);
    font-size: 14px;
  }

  .sort select {
    min-height: 40px;
    padding: 0 12px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface);
    color: var(--text);
    font: inherit;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(156px, 1fr));
    gap: 14px;
    margin: 16px 0 0;
    padding: 0;
    list-style: none;
  }

  .browse {
    display: inline-flex;
    align-items: center;
    min-height: var(--touch);
    padding: 0 20px;
    border: 1px solid var(--primary);
    border-radius: 999px;
    color: var(--primary);
    text-decoration: none;
    font-weight: 500;
  }
</style>

<script module lang="ts">
  import { LIST_NAMES, perList, type ListName, type ListSort } from '../lib/user/lists';

  // The chosen segment (a list, or Дневник), and each list's search and sort, are kept while the app is open
  // (docs/specs/accounts-and-lists.md, docs/specs/notes.md).
  type Segment = ListName | 'journal';
  const SEGMENTS: readonly Segment[] = [...LIST_NAMES, 'journal'];
  let segment: Segment = $state('mine');
  const views = $state(perList((): { text: string; sort: ListSort } => ({ text: '', sort: 'added' })));
</script>

<script lang="ts">
  // Градина: Имам я, Искам я and Любими as the catalogue's cards, each with a search (the catalogue's, over the
  // roses in the list; her own roses by name) and a sort (newest first by default; Искам я also by priority),
  // and each rose's page, with the list's fields, at #/garden/<rose-id> (#/garden/custom-<id> for her own).
  // "Добави роза" adds her own rose. The fourth segment, Дневник, is the timeline of her notes. Signed out, one
  // sentence and "Влез с Google".
  import CustomRoseDetail from './CustomRoseDetail.svelte';
  import CustomRoseSheet from '../components/CustomRoseSheet.svelte';
  import EmptyState from '../components/EmptyState.svelte';
  import Journal from '../components/Journal.svelte';
  import Icon from '../components/Icon.svelte';
  import RoseCard from '../components/RoseCard.svelte';
  import SignInButton from '../components/SignInButton.svelte';
  import RoseDetail from './RoseDetail.svelte';
  import { t } from '../lib/i18n';
  import { hashForRose, hashForTab } from '../lib/tabs';
  import { loadCatalogue, type CatalogueIndex, type Rose } from '../lib/catalogue/store';
  import { LIST_SORTS, customRoseIdOf, nameMatches, sortEntries, type CustomRose } from '../lib/user/lists';
  import { userLists } from '../lib/user/lists.svelte';
  import { session } from '../lib/user/session.svelte';

  let { path }: { path: string[] } = $props();

  const roseId = $derived(path[0]);
  const id = $props.id();
  let cat: CatalogueIndex | undefined = $state();
  let failed = $state(false);
  /** Loads the catalogue; again from „Опитай пак“, since the store forgets a failed load. */
  function load() {
    failed = false;
    loadCatalogue().then((c) => (cat = c), () => (failed = true));
  }
  load();

  const rose = $derived(roseId ? cat?.rose(roseId) : undefined);
  const isCustom = $derived(!!roseId && customRoseIdOf(roseId) !== null);
  const customRose = $derived(isCustom ? userLists.customRose(roseId) : undefined);
  let adding = $state(false);

  // Her own rose was deleted (here, on another device, or with its last list): back to the list.
  $effect(() => {
    if (isCustom && !customRose && userLists.ready) location.replace(hashForTab('garden'));
  });
  /** The list shown; Имам я behind Дневник, so the lists' code always has one. */
  const list: ListName = $derived(segment === 'journal' ? 'mine' : segment);
  const view = $derived(views[list]);
  const sorts = $derived(LIST_SORTS.filter((sort) => sort !== 'priority' || list === 'wish'));
  // A list's roses that are in the catalogue or her own, found by the catalogue's search (her own by name) and in
  // the chosen order.
  const inList: ReadonlyMap<string, Rose | CustomRose> = $derived(
    new Map(userLists.entries(list).flatMap((entry) => {
      const r = cat?.rose(entry.roseId) ?? userLists.customRose(entry.roseId);
      return r ? [[entry.roseId, r] as const] : [];
    })),
  );
  const roses = $derived.by(() => {
    const found = cat?.search(view.text);
    const matches = (r: Rose | CustomRose) => !found || ('fragrance' in r ? found.has(r.id) : nameMatches(r.name, view.text));
    const entries = userLists.entries(list).filter((entry) => inList.has(entry.roseId) && matches(inList.get(entry.roseId)!));
    return sortEntries(entries, view.sort, (entry) => inList.get(entry.roseId)!.name).map((entry) => inList.get(entry.roseId)!);
  });
</script>

{#if roseId && rose && cat}
  {#key rose.id}<RoseDetail {rose} {cat} from="garden" />{/key}
{:else if customRose && cat}
  {#key customRose.id}<CustomRoseDetail rose={customRose} {cat} />{/key}
{:else if isCustom && session.status === 'signed-in' && !userLists.ready}
  <!-- Her own rose: waiting for the lists. -->
{:else if roseId && (cat || failed)}
  <h1>{t('garden.title')}</h1>
  <EmptyState text={t('rose.notFound')}>
    <a class="empty-action" href={hashForTab('catalogue')}>{t('rose.toCatalogue')}</a>
  </EmptyState>
{:else if !roseId}
  <h1>{t('garden.title')}</h1>
  {#if session.status === 'signed-in'}
    <div class="segmented" role="radiogroup" aria-label={t('garden.lists')}>
      {#each SEGMENTS as s (s)}
        <button type="button" role="radio" aria-checked={segment === s} onclick={() => (segment = s)}>
          {t(s === 'journal' ? 'garden.journal' : `lists.${s}`)}
        </button>
      {/each}
    </div>
  {/if}

  {#if session.status !== 'signed-in'}
    <EmptyState text={t('garden.signedOut')}>
      {#if session.status !== 'unavailable'}<SignInButton />{/if}
    </EmptyState>
  {:else if failed}
    <EmptyState text={t('catalogue.error')}>
      <button type="button" class="empty-action" onclick={load}>{t('app.retry')}</button>
    </EmptyState>
  {:else if cat && userLists.ready && segment === 'journal'}
    <Journal {cat} />
  {:else if cat && userLists.ready}
    <button type="button" class="add" onclick={() => (adding = true)}><Icon name="plus" size={20} />{t('garden.addCustom')}</button>
    {#if adding}<CustomRoseSheet {cat} {list} onclose={() => (adding = false)} />{/if}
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
            <RoseCard rose={r} {cat} href={hashForRose(r.id, 'garden')} ownPhoto />
          {/each}
        </ul>
      {:else}
        <EmptyState text={t('garden.none')}>
          <button type="button" class="empty-action" onclick={() => (view.text = '')}>{t('garden.clearSearch')}</button>
        </EmptyState>
      {/if}
    {:else}
      <EmptyState text={t(`garden.empty.${list}`)}>
        <a class="empty-action" href={hashForTab('catalogue')}>{t('garden.browse')}</a>
      </EmptyState>
    {/if}
  {/if}
{/if}

<style>
  .segmented {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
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

  .add {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    width: 100%;
    min-height: var(--touch);
    margin-top: 12px;
    border: 1px dashed var(--primary);
    border-radius: 999px;
    background: transparent;
    color: var(--primary);
    font: inherit;
    font-weight: 500;
    cursor: pointer;
  }
</style>

<script module lang="ts">
  import type { ListName } from '../lib/user/lists';

  // The chosen segment is kept while the app is open (docs/specs/accounts-and-lists.md).
  let segment: ListName = $state('mine');
</script>

<script lang="ts">
  // Градина: Имам я, Искам я and Любими as the catalogue's cards, newest first, and each rose's page at
  // #/garden/<rose-id>. Signed out, one sentence and "Влез с Google".
  import EmptyState from '../components/EmptyState.svelte';
  import RoseCard from '../components/RoseCard.svelte';
  import SignInButton from '../components/SignInButton.svelte';
  import RoseDetail from './RoseDetail.svelte';
  import { t } from '../lib/i18n';
  import { hashForRose, hashForTab } from '../lib/tabs';
  import { loadCatalogue, type CatalogueIndex } from '../lib/catalogue/store';
  import { LIST_NAMES } from '../lib/user/lists';
  import { userLists } from '../lib/user/lists.svelte';
  import { session } from '../lib/user/session.svelte';

  let { path }: { path: string[] } = $props();

  const roseId = $derived(path[0]);
  let cat: CatalogueIndex | undefined = $state();
  let failed = $state(false);
  loadCatalogue().then((c) => (cat = c), () => (failed = true));

  const rose = $derived(roseId ? cat?.rose(roseId) : undefined);
  const roses = $derived(cat ? userLists.entries(segment).flatMap((entry) => cat!.rose(entry.roseId) ?? []) : []);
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
    {#if roses.length}
      <ul class="grid" aria-label={t('garden.roses')}>
        {#each roses as r (r.id)}
          <RoseCard rose={r} {cat} href={hashForRose(r.id, 'garden')} />
        {/each}
      </ul>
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

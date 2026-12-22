<script lang="ts">
  import EmptyState from '../components/EmptyState.svelte';
  import Icon from '../components/Icon.svelte';
  import RoseCard from '../components/RoseCard.svelte';
  import RoseDetail from './RoseDetail.svelte';
  import { t } from '../lib/i18n';
  import { hashForTab } from '../lib/tabs';
  import { loadCatalogue, type CatalogueIndex } from '../lib/catalogue/store';
  import { catalogueSession } from '../lib/catalogue/session';

  let { path }: { path: string[] } = $props();

  const roseId = $derived(path[0]);
  let cat: CatalogueIndex | undefined = $state();
  const rose = $derived(roseId ? cat?.rose(roseId) : undefined);
  let failed = $state(false);
  let scrolled = $state(false);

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
  <ul class="grid" aria-label={t('catalogue.roses')}>
    {#each cat.roses as rose (rose.id)}
      <RoseCard {rose} {cat} onopen={opening} />
    {/each}
  </ul>
  {#if scrolled}
    <button type="button" class="top" aria-label={t('catalogue.toTop')} onclick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
      <Icon name="up" />
    </button>
  {/if}
{/if}

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(156px, 1fr));
    gap: 14px;
    margin: 20px 0 0;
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

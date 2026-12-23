<script lang="ts">
  // Съвети (docs/specs/guides-and-calendar.md): the guides in the plan's order, each with its photo, title and
  // one-line summary; `#/guides/<slug>` opens one.
  import EmptyState from '../components/EmptyState.svelte';
  import Photo from '../components/Photo.svelte';
  import RoseDrawing from '../components/RoseDrawing.svelte';
  import GuideArticle from './GuideArticle.svelte';
  import { t } from '../lib/i18n';
  import { hashForGuide, hashForTab } from '../lib/tabs';
  import { loadGuides, type GuidesIndex } from '../lib/guides/store';

  let { path }: { path: string[] } = $props();

  const slug = $derived(path[0]);
  let index: GuidesIndex | undefined = $state();
  let failed = $state(false);
  const guide = $derived(slug ? index?.guide(slug) : undefined);

  loadGuides().then((g) => (index = g), () => (failed = true));
</script>

{#if failed}
  <h1>{t('guides.title')}</h1>
  <EmptyState text={t('guides.error')} />
{:else if !index}
  <h1>{t('guides.title')}</h1>
  <p class="center">{t('guides.loading')}</p>
{:else if slug}
  {#if guide}
    {#key guide.slug}<GuideArticle {guide} />{/key}
  {:else}
    <h1>{t('guides.title')}</h1>
    <EmptyState text={t('guides.notFound')} />
    <p class="center"><a href={hashForTab('guides')}>{t('guides.toGuides')}</a></p>
  {/if}
{:else}
  <h1>{t('guides.title')}</h1>
  <ul class="guides" aria-label={t('guides.list')}>
    {#each index.guides as g (g.slug)}
      <li>
        <a href={hashForGuide(g.slug)}>
          <div class="photo">
            {#if g.images[0]}<Photo src={g.images[0].thumbUrl} alt={g.images[0].caption} />{:else}<RoseDrawing size={56} />{/if}
          </div>
          <div class="text">
            <h2>{g.title}</h2>
            <p>{g.summary}</p>
          </div>
        </a>
      </li>
    {/each}
  </ul>
{/if}

<style>
  .guides {
    display: grid;
    gap: 12px;
    margin: 16px 0 0;
    padding: 0;
    list-style: none;
  }

  a {
    display: flex;
    gap: 14px;
    align-items: center;
    padding: 10px;
    border: 1px solid var(--line);
    border-radius: var(--radius-card);
    background: var(--surface);
    box-shadow: var(--shadow);
    color: inherit;
    text-decoration: none;
  }

  .photo {
    flex: none;
    display: grid;
    place-items: center;
    overflow: hidden;
    width: 84px;
    height: 84px;
    border-radius: 12px;
    background: var(--line);
    color: var(--muted);
  }

  .text {
    min-width: 0;
  }

  h2 {
    font-size: 22px;
    font-weight: 500;
    line-height: 1.15;
  }

  p {
    margin: 4px 0 0;
    color: var(--muted);
    font-size: 14px;
  }

  .center {
    color: var(--muted);
    text-align: center;
  }

  .center a {
    display: inline-flex;
    padding: 0;
    border: 0;
    box-shadow: none;
    background: none;
    min-height: var(--touch);
    color: var(--primary);
    font-weight: 500;
  }
</style>

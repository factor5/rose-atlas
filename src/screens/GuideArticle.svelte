<script lang="ts">
  // A guide's reading view (docs/specs/guides-and-calendar.md): a back link to Съвети, the large serif title, the
  // text with its photos (each with a caption and a credit line), links to other guides, and at the end the
  // catalogue roses on its topic as Каталог cards ("Рози по темата").
  import BackLink from '../components/BackLink.svelte';
  import GuideBody from '../components/GuideBody.svelte';
  import RoseCard from '../components/RoseCard.svelte';
  import { t } from '../lib/i18n';
  import { hashForTab } from '../lib/tabs';
  import { loadCatalogue, type CatalogueIndex } from '../lib/catalogue/store';
  import type { Guide } from '../lib/guides/store';

  let { guide }: { guide: Guide } = $props();

  let cat: CatalogueIndex | undefined = $state();
  const roses = $derived(cat ? guide.roses.flatMap((id) => cat!.rose(id) ?? []) : []);
  loadCatalogue().then((c) => (cat = c), () => {});
</script>

<BackLink href={hashForTab('guides')} label={t('guides.back')} />

<article aria-labelledby="guide-title">
  <h1 id="guide-title">{guide.title}</h1>
  <GuideBody {guide} />
</article>

{#if roses.length && cat}
  <section aria-labelledby="guide-roses">
    <h2 id="guide-roses">{t('guides.roses')}</h2>
    <ul class="grid" aria-label={t('guides.roses')}>
      {#each roses as rose (rose.id)}
        <RoseCard {rose} {cat} />
      {/each}
    </ul>
  </section>
{/if}

<style>
  article {
    max-width: 40rem;
    line-height: 1.6;
  }

  h1 {
    margin: 8px 0 16px;
    line-height: 1.1;
  }

  h2 {
    margin: 28px 0 8px;
    font-size: 28px;
    font-weight: 500;
    line-height: 1.2;
  }

  section {
    margin-top: 24px;
    padding-top: 4px;
    border-top: 1px solid var(--line);
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(156px, 1fr));
    gap: 14px;
    margin: 12px 0 0;
    padding: 0;
    list-style: none;
    line-height: normal;
  }
</style>

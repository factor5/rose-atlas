<script lang="ts">
  // A guide's reading view (docs/specs/guides-and-calendar.md): a back link to Съвети, the large serif title, the
  // text with its photos (each with a caption and a credit line), links to other guides, and at the end the
  // catalogue roses on its topic as Каталог cards ("Рози по темата").
  import BackLink from '../components/BackLink.svelte';
  import Photo from '../components/Photo.svelte';
  import PhotoCredit from '../components/PhotoCredit.svelte';
  import RoseCard from '../components/RoseCard.svelte';
  import { t } from '../lib/i18n';
  import { hashForGuide, hashForTab } from '../lib/tabs';
  import { largePhotoUrl, loadCatalogue, type CatalogueIndex } from '../lib/catalogue/store';
  import type { Guide, GuideImage, Span } from '../lib/guides/store';

  let { guide }: { guide: Guide } = $props();

  let cat: CatalogueIndex | undefined = $state();
  const roses = $derived(cat ? guide.roses.flatMap((id) => cat!.rose(id) ?? []) : []);
  loadCatalogue().then((c) => (cat = c), () => {});

  // Photos fill the column on a phone; 960 px is one of Commons' standard thumbnail widths.
  const PHOTO_WIDTH = 960;
</script>

{#snippet text(span: Span)}{#if span.bold}<strong>{span.text}</strong>{:else}{span.text}{/if}{/snippet}

{#snippet spans(list: Span[])}{#each list as span, i (i)}{#if span.guide}<a href={hashForGuide(span.guide)}>{@render text(span)}</a>{:else if span.href}<a href={span.href} target="_blank" rel="noopener">{@render text(span)}</a>{:else}{@render text(span)}{/if}{/each}{/snippet}

{#snippet figure(image: GuideImage, n: number)}
  <figure aria-labelledby="guide-photo-{n}">
    <div class="photo" style:aspect-ratio="{image.width} / {image.height}">
      <Photo src={largePhotoUrl(image, PHOTO_WIDTH)} alt={image.caption} />
    </div>
    <figcaption>
      <span id="guide-photo-{n}">{image.caption}</span>
      <span class="credit"><PhotoCredit photo={image} /></span>
    </figcaption>
  </figure>
{/snippet}

<BackLink href={hashForTab('guides')} label={t('guides.back')} />

<article aria-labelledby="guide-title">
  <h1 id="guide-title">{guide.title}</h1>
  {#each guide.body as block, i (i)}
    {#if block.kind === 'heading'}
      {#if block.level === 2}<h2>{@render spans(block.spans)}</h2>{:else}<h3>{@render spans(block.spans)}</h3>{/if}
    {:else if block.kind === 'paragraph'}
      <p>{@render spans(block.spans)}</p>
    {:else if block.kind === 'list'}
      {#if block.ordered}
        <ol>{#each block.items as item, j (j)}<li>{@render spans(item)}</li>{/each}</ol>
      {:else}
        <ul>{#each block.items as item, j (j)}<li>{@render spans(item)}</li>{/each}</ul>
      {/if}
    {:else}
      {@render figure(guide.images[block.image], block.image)}
    {/if}
  {/each}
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

  h3 {
    margin: 20px 0 6px;
    font-size: 22px;
    font-weight: 500;
  }

  p {
    margin: 0 0 12px;
  }

  ol,
  ul {
    margin: 0 0 12px;
    padding-left: 1.4em;
    display: grid;
    gap: 6px;
  }

  li::marker {
    color: var(--secondary);
    font-weight: 600;
  }

  a {
    color: var(--primary);
  }

  figure {
    margin: 16px 0 20px;
  }

  .photo {
    overflow: hidden;
    max-height: 70vh;
    border-radius: var(--radius-card);
    background: var(--line);
  }

  figcaption {
    display: grid;
    gap: 2px;
    margin-top: 6px;
    font-size: 14px;
    line-height: 1.4;
  }

  .credit {
    color: var(--muted);
    font-size: 13px;
    overflow-wrap: anywhere;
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

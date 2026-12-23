<script lang="ts">
  // A guide's text (docs/specs/guides-and-calendar.md): headings, paragraphs, step lists, bold, links to other
  // guides, and its photos, each with a caption and a credit line. In the guide article and above the calendar.
  import Photo from './Photo.svelte';
  import PhotoCredit from './PhotoCredit.svelte';
  import { hashForGuide } from '../lib/tabs';
  import { largePhotoUrl } from '../lib/catalogue/store';
  import type { Guide, GuideImage, Span } from '../lib/guides/store';

  let { guide }: { guide: Guide } = $props();

  // Photos fill the column on a phone; 960 px is one of Commons' standard thumbnail widths.
  const PHOTO_WIDTH = 960;
</script>

{#snippet text(span: Span)}{#if span.bold}<strong>{span.text}</strong>{:else}{span.text}{/if}{/snippet}

{#snippet spans(list: Span[])}{#each list as span, i (i)}{#if span.guide}<a href={hashForGuide(span.guide)}>{@render text(span)}</a>{:else}{@render text(span)}{/if}{/each}{/snippet}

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

<style>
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
</style>

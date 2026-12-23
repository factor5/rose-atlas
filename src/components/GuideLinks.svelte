<script lang="ts">
  // The guides for a rose's class, as links (docs/specs/guides-and-calendar.md, "Rose page: Съвети"): on a catalogue
  // rose's page and on a rose she added by hand. `children` wraps the list in the page's own section; nothing is
  // shown while the guides load, if they cannot load, or when the class names none.
  import type { Snippet } from 'svelte';
  import { hashForGuide } from '../lib/tabs';
  import type { CatalogueIndex } from '../lib/catalogue/store';
  import { loadGuides, type GuidesIndex } from '../lib/guides/store';

  let { cat, classId, children }: { cat: CatalogueIndex; classId: string | undefined; children: Snippet<[Snippet]> } = $props();

  let index: GuidesIndex | undefined = $state();
  loadGuides().then((g) => (index = g), () => {});
  const guides = $derived(index?.forClass(cat, classId) ?? []);
</script>

{#snippet list()}
  <ul>
    {#each guides as guide (guide.slug)}
      <li><a href={hashForGuide(guide.slug)}>{guide.title}</a></li>
    {/each}
  </ul>
{/snippet}

{#if guides.length}{@render children(list)}{/if}

<style>
  ul {
    display: grid;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: 14px;
  }

  a {
    color: var(--primary);
  }
</style>

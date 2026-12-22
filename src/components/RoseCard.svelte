<script lang="ts">
  import Icon from './Icon.svelte';
  import ListButtons from './ListButtons.svelte';
  import Photo from './Photo.svelte';
  import { t, type TextKey } from '../lib/i18n';
  import { hashForRose } from '../lib/tabs';
  import type { CatalogueIndex, Rose } from '../lib/catalogue/store';

  let { rose, cat, onopen }: { rose: Rose; cat: CatalogueIndex; onopen: () => void } = $props();

  const photo = $derived(cat.photos(rose.id)[0]);
  const colors = $derived(rose.colors.flatMap((id) => cat.color(id) ?? []));
  const scent = $derived(t('fragrance.chip', { strength: t(`fragrance.${rose.fragrance}` as TextKey) }));
</script>

<li class="card">
  <a href={hashForRose(rose.id)} onclick={onopen}>
    <div class="photo">
      {#if photo}<Photo src={photo.thumbUrl} alt={rose.name} />{/if}
    </div>
    <div class="text">
      <h2>{rose.name}</h2>
      <p class="class">{cat.className(rose.classId)}</p>
      <div class="meta">
        <span class="dots" role="img" aria-label={t('rose.colors', { colors: colors.map((c) => c.name).join(', ') })}>
          {#each colors as color (color.id)}
            <span class="dot" style:--dot={color.hex}></span>
          {/each}
        </span>
        {#if rose.fragrance >= 2}
          <span class="scent" role="img" aria-label={scent} title={scent}><Icon name="scent" size={18} /></span>
        {/if}
      </div>
    </div>
  </a>
  <div class="actions"><ListButtons compact /></div>
</li>

<style>
  .card {
    position: relative;
    display: flex;
    flex-direction: column;
    background: var(--surface);
    border-radius: var(--radius-card);
    box-shadow: var(--shadow);
    border: 1px solid var(--line);
    overflow: hidden;
  }

  a {
    color: inherit;
    text-decoration: none;
    flex: 1;
  }

  .photo {
    aspect-ratio: 4 / 5;
    background: var(--line);
  }

  .text {
    padding: 10px 12px 0;
  }

  h2 {
    font-size: 20px;
    font-weight: 500;
  }

  .class {
    margin: 2px 0 0;
    font-size: 13px;
    color: var(--muted);
  }

  .meta {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 6px;
    min-height: 20px;
  }

  .dots {
    display: inline-flex;
    gap: 4px;
  }

  .dot {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--dot);
    box-shadow: inset 0 0 0 1px var(--line);
  }

  .scent {
    display: inline-flex;
    color: var(--secondary);
  }

  .actions {
    display: flex;
    justify-content: flex-end;
    padding: 0 2px;
  }
</style>

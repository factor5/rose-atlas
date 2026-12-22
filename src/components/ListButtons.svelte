<script lang="ts">
  // The Favourites, Wish list and My roses buttons. Disabled until milestone 4 brings sign-in and
  // the lists (docs/specs/catalogue-ui.md): visible, greyed out, and doing nothing when tapped.
  import Icon from './Icon.svelte';
  import { t } from '../lib/i18n';

  let { compact = false }: { compact?: boolean } = $props();
</script>

{#if compact}
  <div class="compact">
    <button type="button" aria-disabled="true" aria-label={t('lists.favourites')} title={t('lists.soon')}>
      <Icon name="heart" size={20} />
    </button>
    <button type="button" aria-disabled="true" aria-label={t('lists.add')} title={t('lists.soon')}>
      <Icon name="plus" size={20} />
    </button>
  </div>
{:else}
  <div class="bar">
    <button type="button" aria-disabled="true" title={t('lists.soon')}>
      <Icon name="heart" size={20} /><span>{t('lists.favourites')}</span>
    </button>
    <button type="button" aria-disabled="true" title={t('lists.soon')}>
      <Icon name="star" size={20} /><span>{t('lists.wish')}</span>
    </button>
    <button type="button" aria-disabled="true" title={t('lists.soon')}>
      <Icon name="check" size={20} /><span>{t('lists.mine')}</span>
    </button>
  </div>
  <p class="soon">{t('lists.soon')}</p>
{/if}

<style>
  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: var(--touch);
    border: 1px solid var(--line);
    background: var(--surface);
    color: var(--muted);
    cursor: not-allowed;
    opacity: 0.6;
  }

  .compact {
    display: flex;
  }

  .compact button {
    min-width: var(--touch);
    border: 0;
    background: transparent;
  }

  .bar {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
  }

  .bar button {
    border-radius: 999px;
    font-size: 14px;
    font-weight: 500;
  }

  .soon {
    margin: 6px 0 0;
    font-size: 13px;
    color: var(--muted);
    text-align: center;
  }
</style>

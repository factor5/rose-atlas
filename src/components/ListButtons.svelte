<script lang="ts">
  // The Любими, Искам я and Имам я buttons (docs/specs/accounts-and-lists.md). Compact on a card: the heart
  // and a "+" that opens the list menu, marked with a star or a tick while the rose is in Искам я or Имам я.
  // On the rose page: three buttons showing which lists the rose is in. Signed out, a tap asks her to sign in
  // and is then done. Until Firebase is set up they stay greyed out.
  import Icon from './Icon.svelte';
  import ListMenu from './ListMenu.svelte';
  import { t } from '../lib/i18n';
  import { toggle, whenSignedIn, type RoseRef } from '../lib/user/list-actions';
  import { userLists } from '../lib/user/lists.svelte';
  import { session } from '../lib/user/session.svelte';

  let { rose, compact = false }: { rose: RoseRef; compact?: boolean } = $props();
  const hint = $props.id();

  const favourite = $derived(userLists.has('favourites', rose.id));
  const wish = $derived(userLists.has('wish', rose.id));
  const mine = $derived(userLists.has('mine', rose.id));
  let menuOpen = $state(false);
</script>

{#if session.status === 'unavailable'}
  {#if compact}
    <div class="compact off">
      <button type="button" aria-disabled="true" aria-label={t('lists.favourites')} aria-describedby={hint}><Icon name="heart" size={20} /></button>
      <button type="button" aria-disabled="true" aria-label={t('lists.add')} aria-describedby={hint}><Icon name="plus" size={20} /></button>
      <span id={hint} hidden>{t('lists.soon')}</span>
    </div>
  {:else}
    <div class="bar off">
      <button type="button" aria-disabled="true" aria-describedby={hint}><Icon name="heart" size={20} /><span>{t('lists.favourites')}</span></button>
      <button type="button" aria-disabled="true" aria-describedby={hint}><Icon name="star" size={20} /><span>{t('lists.wish')}</span></button>
      <button type="button" aria-disabled="true" aria-describedby={hint}><Icon name="check" size={20} /><span>{t('lists.mine')}</span></button>
    </div>
    <p class="soon" id={hint}>{t('lists.soon')}</p>
  {/if}
{:else if compact}
  <div class="compact">
    <button type="button" aria-label={t('lists.favourites')} aria-pressed={favourite} class={{ on: favourite }}
      onclick={() => whenSignedIn(() => void toggle('favourites', rose))}>
      <Icon name="heart" size={20} filled={favourite} />
    </button>
    <button type="button" aria-haspopup="dialog" class={{ on: wish || mine }}
      aria-label={wish ? t('lists.inWish') : mine ? t('lists.inMine') : t('lists.add')}
      onclick={() => whenSignedIn(() => (menuOpen = true))}>
      <Icon name={wish ? 'star' : mine ? 'check' : 'plus'} size={20} filled={wish} />
    </button>
  </div>
  {#if menuOpen}<ListMenu {rose} onclose={() => (menuOpen = false)} />{/if}
{:else}
  <div class="bar">
    <button type="button" aria-pressed={favourite} class={{ on: favourite }} onclick={() => whenSignedIn(() => void toggle('favourites', rose))}>
      <Icon name="heart" size={20} filled={favourite} /><span>{t('lists.favourites')}</span>
    </button>
    <button type="button" aria-pressed={wish} class={{ on: wish }} onclick={() => whenSignedIn(() => void toggle('wish', rose))}>
      <Icon name="star" size={20} filled={wish} /><span>{t('lists.wish')}</span>
    </button>
    <button type="button" aria-pressed={mine} class={{ on: mine }} onclick={() => whenSignedIn(() => void toggle('mine', rose))}>
      <Icon name="check" size={20} /><span>{t('lists.mine')}</span>
    </button>
  </div>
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
    color: var(--text);
    font: inherit;
    cursor: pointer;
  }

  .off button {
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
    color: var(--muted);
  }

  .compact button.on {
    color: var(--primary);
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

  .bar button.on {
    border-color: var(--primary);
    background: var(--primary);
    color: var(--on-primary);
  }

  .soon {
    margin: 6px 0 0;
    font-size: 13px;
    color: var(--muted);
    text-align: center;
  }
</style>

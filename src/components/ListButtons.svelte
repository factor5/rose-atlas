<script lang="ts">
  // The Любими, Искам я and Имам я buttons (docs/specs/accounts-and-lists.md). Compact on a card: the heart
  // and a "+" that opens the list menu, marked with a star or a tick while the rose is in Искам я or Имам я.
  // On the rose page: three buttons showing which lists the rose is in. Signed out, a tap asks her to sign in
  // and is then done. Without a Firebase project (sign-in hidden) there are no lists, so no buttons.
  import Icon from './Icon.svelte';
  import ListMenu from './ListMenu.svelte';
  import { t } from '../lib/i18n';
  import { toggle, whenSignedIn, type RoseRef } from '../lib/user/list-actions';
  import { userLists } from '../lib/user/lists.svelte';
  import { session } from '../lib/user/session.svelte';

  let { rose, compact = false }: { rose: RoseRef; compact?: boolean } = $props();

  const favourite = $derived(userLists.has('favourites', rose.id));
  const wish = $derived(userLists.has('wish', rose.id));
  const mine = $derived(userLists.has('mine', rose.id));
  const inList = $derived(userLists.wishOrMine(rose.id));
  // The "+" of a card: what it says and shows, by the one of Искам я and Имам я the rose is in.
  const plus = { wish: { label: 'lists.inWish', icon: 'star' }, mine: { label: 'lists.inMine', icon: 'check' } } as const;
  let menuOpen = $state(false);
  // The heart blooms (grows a little and settles) when a tap adds the rose to Любими; removing it doesn't move.
  let blooming = $state(false);

  function toggleFavourite() {
    whenSignedIn(() => {
      if (!userLists.has('favourites', rose.id)) blooming = true;
      void toggle('favourites', rose);
    });
  }
</script>

{#snippet heart()}
  <span class={['heart', { bloom: blooming }]} onanimationend={() => (blooming = false)}>
    <Icon name="heart" size={20} filled={favourite} />
  </span>
{/snippet}

{#if session.status === 'unavailable'}
  <!-- No Firebase project: no lists. -->
{:else if compact}
  <div class="compact">
    <button type="button" aria-label={t('lists.favourites')} aria-pressed={favourite} class={{ on: favourite }} onclick={toggleFavourite}>
      {@render heart()}
    </button>
    <button type="button" aria-haspopup="dialog" class={{ on: inList }} aria-label={t(inList ? plus[inList].label : 'lists.add')}
      onclick={() => whenSignedIn(() => (menuOpen = true))}>
      <Icon name={inList ? plus[inList].icon : 'plus'} size={20} filled={inList === 'wish'} />
    </button>
  </div>
  {#if menuOpen}<ListMenu {rose} onclose={() => (menuOpen = false)} />{/if}
{:else}
  <div class="bar">
    <button type="button" aria-pressed={favourite} class={{ on: favourite }} onclick={toggleFavourite}>
      {@render heart()}<span>{t('lists.favourites')}</span>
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
  .heart {
    display: inline-flex;
  }

  .bloom {
    animation: bloom var(--motion-medium) ease-out;
  }

  @keyframes bloom {
    50% {
      transform: scale(1.3);
    }
  }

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
</style>

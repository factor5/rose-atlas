<script lang="ts">
  // The "+" menu of a card (docs/specs/accounts-and-lists.md): Искам я and Имам я for the lists the rose is
  // not in (adding to one takes it out of the other), and "Махни от …" for the one it is in. From Искам я,
  // Имам я is "Купих я": the rose moves to Имам я, planted today.
  import Icon from './Icon.svelte';
  import Sheet from './Sheet.svelte';
  import { t } from '../lib/i18n';
  import { addTo, removeFrom, type RoseRef } from '../lib/user/list-actions';
  import { userLists } from '../lib/user/lists.svelte';

  let { rose, onclose }: { rose: RoseRef; onclose: () => void } = $props();

  const inList = $derived(userLists.wishOrMine(rose.id));

  function closeAndRun(close: () => void, action: () => Promise<void>) {
    close();
    void action();
  }
</script>

<Sheet title={rose.name} {onclose}>
  {#snippet children(close)}
    {#if inList !== 'wish'}
      <button type="button" class="sheet-action" onclick={() => closeAndRun(close, () => addTo('wish', rose))}>
        <Icon name="star" size={20} />{t('lists.wish')}
      </button>
    {/if}
    {#if inList !== 'mine'}
      <button type="button" class="sheet-action" onclick={() => closeAndRun(close, () => addTo('mine', rose))}>
        <Icon name="check" size={20} />{t(inList === 'wish' ? 'lists.bought' : 'lists.mine')}
      </button>
    {/if}
    {#if inList}
      <button type="button" class="sheet-action" onclick={() => closeAndRun(close, () => removeFrom(inList!, rose))}>
        <Icon name="close" size={20} />{t('lists.removeFrom', { list: t(`lists.${inList}`) })}
      </button>
    {/if}
  {/snippet}
</Sheet>

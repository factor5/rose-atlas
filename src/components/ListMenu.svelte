<script lang="ts">
  // The "+" menu of a card (docs/specs/accounts-and-lists.md): Искам я and Имам я for the lists the rose is
  // not in (adding to one takes it out of the other), and "Махни от …" for the one it is in.
  import Icon from './Icon.svelte';
  import Sheet from './Sheet.svelte';
  import { t } from '../lib/i18n';
  import { addTo, removeFrom, type RoseRef } from '../lib/user/list-actions';
  import { userLists } from '../lib/user/lists.svelte';

  let { rose, onclose }: { rose: RoseRef; onclose: () => void } = $props();

  const wish = $derived(userLists.has('wish', rose.id));
  const mine = $derived(userLists.has('mine', rose.id));

  function then(close: () => void, action: () => Promise<void>) {
    close();
    void action();
  }
</script>

<Sheet title={rose.name} {onclose}>
  {#snippet children(close)}
    {#if !wish}
      <button type="button" class="sheet-action" onclick={() => then(close, () => addTo('wish', rose))}>
        <Icon name="star" size={20} />{t('lists.wish')}
      </button>
    {/if}
    {#if !mine}
      <button type="button" class="sheet-action" onclick={() => then(close, () => addTo('mine', rose))}>
        <Icon name="check" size={20} />{t('lists.mine')}
      </button>
    {/if}
    {#if wish || mine}
      <button type="button" class="sheet-action" onclick={() => then(close, () => removeFrom(wish ? 'wish' : 'mine', rose))}>
        <Icon name="close" size={20} />{t('lists.removeFrom', { list: t(wish ? 'lists.wish' : 'lists.mine') })}
      </button>
    {/if}
  {/snippet}
</Sheet>

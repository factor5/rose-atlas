<script lang="ts">
  // The card on a rose's page in Градина for the list it is in (docs/specs/accounts-and-lists.md,
  // docs/specs/rose-page-and-own-photos.md): what she filled in, read only, with empty fields left out; for Имам я
  // („Моето растение“) the planting day, place and source; for Искам я the priority, where to buy it, the price and
  // a note, with „Купих я“. „Редактирай“ opens the sheet that changes them.
  import Icon from './Icon.svelte';
  import ListFieldsSheet from './ListFieldsSheet.svelte';
  import { t } from '../lib/i18n';
  import { addTo, type RoseRef } from '../lib/user/list-actions';
  import { formatDate, formatPrice, priorityOf, starsKey, type Entry } from '../lib/user/lists';
  import { userLists } from '../lib/user/lists.svelte';

  let { rose }: { rose: RoseRef } = $props();

  const list = $derived(userLists.wishOrMine(rose.id));
  const entry = $derived(list ? userLists.entry(list, rose.id) : undefined);
  const priority = $derived(priorityOf(entry ?? {}));
  const id = $props.id();
  /** The sheet, open on the list and entry as they were when she tapped „Редактирай“. */
  let editing: { list: 'mine' | 'wish'; entry: Entry } | undefined = $state();
  function edit() {
    if (list && entry) editing = { list, entry: { ...entry } };
  }
  const title = $derived(t(list === 'mine' ? 'fields.mine' : 'lists.wish'));

  const stars = (count: number) => t(starsKey(count), { count });
  const isLink = (text: string | undefined) => !!text && /^https?:\/\/\S+$/.test(text.trim());
</script>

{#if list && entry}
  <section class="card" aria-labelledby="{id}-title">
    <div class="head">
      <h2 id="{id}-title">{title}</h2>
      <button type="button" class="edit" aria-label={t('fields.edit', { name: title })} onclick={edit}>
        {t('custom.edit')}
      </button>
    </div>
    {#if list === 'mine'}
      {#if entry.plantedAt || entry.location || entry.source}<dl>
        {#if entry.plantedAt}<div><dt>{t('fields.plantedAt')}</dt><dd>{formatDate(entry.plantedAt)}</dd></div>{/if}
        {#if entry.location}<div><dt>{t('fields.location')}</dt><dd>{entry.location}</dd></div>{/if}
        {#if entry.source}<div><dt>{t('fields.source')}</dt><dd>{entry.source}</dd></div>{/if}
      </dl>{/if}
      {#if !entry.plantedAt && !entry.location && !entry.source}
        <button type="button" class="details" onclick={edit}>{t('fields.addDetails')}</button>
      {/if}
    {:else}
      <dl>
        <div>
          <dt>{t('fields.priority')}</dt>
          <dd><span class="stars" role="img" aria-label={stars(priority)}>
            {#each [1, 2, 3] as n (n)}<Icon name="star" size={20} filled={n <= priority} />{/each}
          </span></dd>
        </div>
        {#if entry.shop}
          <div>
            <dt>{t('fields.shop')}</dt>
            <dd>{#if isLink(entry.shop)}<a href={entry.shop.trim()} target="_blank" rel="noopener">{t('fields.openShop')}</a>{:else}{entry.shop}{/if}</dd>
          </div>
        {/if}
        {#if entry.price !== undefined}<div><dt>{t('fields.price')}</dt><dd>{formatPrice(entry.price)}</dd></div>{/if}
        {#if entry.note}<div><dt>{t('fields.note')}</dt><dd class="note">{entry.note}</dd></div>{/if}
      </dl>
      <button type="button" class="bought" onclick={() => void addTo('mine', rose)}>
        <Icon name="check" size={20} />{t('lists.bought')}
      </button>
    {/if}
  </section>
{/if}
<!-- Kept open if the rose changes list meanwhile, so her edits are not lost without asking. -->
{#if editing}<ListFieldsSheet roseId={rose.id} list={editing.list} entry={editing.entry} onclose={() => (editing = undefined)} />{/if}

<style>
  .card {
    display: grid;
    gap: 12px;
    padding: 16px;
    border: 1px solid var(--line);
    border-radius: var(--radius-card);
    background: var(--surface);
    box-shadow: var(--shadow);
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  h2 {
    font-size: 24px;
    font-weight: 500;
  }

  .edit,
  .details {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--touch);
    padding: 0 14px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: transparent;
    color: var(--primary);
    font: inherit;
    font-weight: 500;
    cursor: pointer;
  }

  .details {
    justify-self: start;
  }

  dl {
    display: grid;
    gap: 10px;
    margin: 0;
  }

  dt {
    color: var(--muted);
    font-size: 14px;
  }

  dd {
    margin: 2px 0 0;
    overflow-wrap: anywhere;
  }

  .note {
    white-space: pre-line;
  }

  .stars {
    display: inline-flex;
    gap: 2px;
    color: var(--accent);
  }

  dd a {
    color: var(--primary);
  }

  .bought {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: var(--touch);
    border: 1px solid var(--primary);
    border-radius: 999px;
    background: var(--primary);
    color: var(--on-primary);
    font: inherit;
    font-weight: 500;
    cursor: pointer;
  }
</style>

<script lang="ts">
  // The card on a rose's page in Градина for the list it is in (docs/specs/accounts-and-lists.md): for Имам я
  // ("Моето растение") the planting date, place and source; for Искам я the priority, where to buy it, the price
  // and a note, with "Купих я". Each field is saved as she leaves it; there is no Save button.
  import Icon from './Icon.svelte';
  import { t } from '../lib/i18n';
  import { addTo, type RoseRef } from '../lib/user/list-actions';
  import { MAX_LENGTH, formatDate, formatPrice, localDate, parsePrice, priorityOf, type FieldsEdit } from '../lib/user/lists';
  import { userLists } from '../lib/user/lists.svelte';

  let { rose }: { rose: RoseRef } = $props();

  const list = $derived(userLists.wishOrMine(rose.id));
  const entry = $derived(list ? userLists.entry(list, rose.id) : undefined);
  const priority = $derived(priorityOf(entry ?? {}));
  // Set to the day it was added; an older entry without one shows that day too.
  const plantedAt = $derived(entry?.plantedAt ?? localDate(new Date(entry?.addedAt ?? Date.now())));
  const id = $props.id();
  let priceInvalid = $state(false);

  const plural = new Intl.PluralRules('bg-BG');
  const stars = (count: number) => t(plural.select(count) === 'one' ? 'fields.stars.one' : 'fields.stars.other', { count });
  const isLink = (text: string | undefined) => !!text && /^https?:\/\/\S+$/.test(text.trim());

  /** The text of a field as she left it: trimmed, and null (cleared) when empty. */
  const text = (e: Event) => (e.currentTarget as HTMLInputElement).value.trim() || null;

  const save = <L extends 'wish' | 'mine'>(list: L, edit: FieldsEdit<L>) => void userLists.edit(list, rose.id, edit);
  const saveMine = (edit: FieldsEdit<'mine'>) => save('mine', edit);
  const saveWish = (edit: FieldsEdit<'wish'>) => save('wish', edit);

  // A tap anywhere on the field opens the picker; on a computer a click opens only the part it lands on.
  function openPicker(e: MouseEvent) {
    try {
      (e.currentTarget as HTMLInputElement).showPicker();
    } catch {
      // Not offered by this browser: the field still takes typing.
    }
  }

  function savePrice(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const price = parsePrice(input.value);
    priceInvalid = price === undefined;
    if (price === undefined) return;
    saveWish({ price });
    input.value = price === null ? '' : formatPrice(price);
  }
</script>

{#if list === 'mine' && entry}
  <section class="card" aria-labelledby="{id}-title">
    <h2 id="{id}-title">{t('fields.mine')}</h2>
    <!-- The day in Bulgarian, with the phone's own date picker laid over it, so a tap opens the picker. -->
    <div class="field">
      <label for="{id}-planted">{t('fields.plantedAt')}</label>
      <span class="date">
        <span class="shown" aria-hidden="true">{formatDate(plantedAt)}</span>
        <input id="{id}-planted" type="date" value={plantedAt} onclick={openPicker} onchange={(e) => saveMine({ plantedAt: (e.currentTarget as HTMLInputElement).value || null })} />
      </span>
    </div>
    <label>
      <span>{t('fields.location')}</span>
      <input type="text" value={entry.location ?? ''} maxlength={MAX_LENGTH.location} onchange={(e) => saveMine({ location: text(e) })} />
    </label>
    <label>
      <span>{t('fields.source')}</span>
      <input type="text" value={entry.source ?? ''} maxlength={MAX_LENGTH.source} onchange={(e) => saveMine({ source: text(e) })} />
    </label>
  </section>
{:else if list === 'wish' && entry}
  <section class="card" aria-labelledby="{id}-title">
    <h2 id="{id}-title">{t('lists.wish')}</h2>
    <div class="field">
      <span id="{id}-priority">{t('fields.priority')}</span>
      <div class="stars" role="radiogroup" aria-labelledby="{id}-priority">
        {#each [1, 2, 3] as n (n)}
          <button type="button" role="radio" aria-checked={priority === n} aria-label={stars(n)} onclick={() => saveWish({ priority: n })}>
            <Icon name="star" size={28} filled={n <= priority} />
          </button>
        {/each}
      </div>
    </div>
    <label>
      <span>{t('fields.shop')}</span>
      <input type="text" inputmode="url" value={entry.shop ?? ''} maxlength={MAX_LENGTH.shop} onchange={(e) => saveWish({ shop: text(e) })} />
    </label>
    {#if isLink(entry.shop)}
      <a class="shop" href={entry.shop!.trim()} target="_blank" rel="noopener">{t('fields.openShop')}</a>
    {/if}
    <label>
      <span>{t('fields.price')}</span>
      <input type="text" inputmode="decimal" value={entry.price === undefined ? '' : formatPrice(entry.price)} placeholder={t('fields.priceHint')}
        aria-invalid={priceInvalid} aria-describedby={priceInvalid ? `${id}-price-error` : undefined} onchange={savePrice} />
    </label>
    {#if priceInvalid}<p class="error" id="{id}-price-error">{t('fields.priceInvalid')}</p>{/if}
    <label>
      <span>{t('fields.note')}</span>
      <textarea rows="3" value={entry.note ?? ''} maxlength={MAX_LENGTH.note} onchange={(e) => saveWish({ note: text(e) })}></textarea>
    </label>
    <button type="button" class="bought" onclick={() => void addTo('mine', rose)}>
      <Icon name="check" size={20} />{t('lists.bought')}
    </button>
  </section>
{/if}

<style>
  .card {
    display: grid;
    gap: 14px;
    margin-top: 20px;
    padding: 16px;
    border: 1px solid var(--line);
    border-radius: var(--radius-card);
    background: var(--surface);
    box-shadow: var(--shadow);
  }

  h2 {
    font-size: 24px;
    font-weight: 500;
  }

  label,
  .field {
    display: grid;
    gap: 6px;
  }

  label > span,
  .field > label,
  .field > span:not(.date) {
    color: var(--muted);
    font-size: 14px;
  }

  input,
  textarea {
    min-height: var(--touch);
    padding: 10px 14px;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--bg);
    color: var(--text);
    font: inherit;
  }

  textarea {
    resize: vertical;
  }

  .date {
    position: relative;
    display: grid;
  }

  .shown {
    display: flex;
    align-items: center;
    min-height: var(--touch);
    padding: 10px 14px;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--bg);
  }

  .date input {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
  }

  .date:focus-within .shown {
    border-color: var(--primary);
  }

  input:focus,
  textarea:focus {
    outline: 0;
    border-color: var(--primary);
  }

  input[aria-invalid='true'] {
    border-color: var(--primary);
  }

  .error {
    margin: -8px 0 0;
    color: var(--primary);
    font-size: 14px;
  }

  .stars {
    display: flex;
    gap: 4px;
  }

  .stars button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: var(--touch);
    min-height: var(--touch);
    border: 0;
    background: transparent;
    color: var(--accent);
    cursor: pointer;
  }

  .shop {
    margin-top: -8px;
    color: var(--primary);
    font-size: 14px;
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

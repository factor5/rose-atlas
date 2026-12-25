<script lang="ts">
  // The page of a rose she added by hand, in Градина (docs/specs/accounts-and-lists.md): like a catalogue rose's
  // page, with her photos at the top, her main photo first, or the line drawing while it has none
  // (docs/specs/rose-page-and-own-photos.md),
  // and her own facts in place of the catalogue's sections, the
  // list buttons, the list's fields, her photos and notes on it, and "Редактирай" and "Изтрий".
  import BackLink from '../components/BackLink.svelte';
  import CustomRoseSheet from '../components/CustomRoseSheet.svelte';
  import GuideLinks from '../components/GuideLinks.svelte';
  import ListButtons from '../components/ListButtons.svelte';
  import ListFields from '../components/ListFields.svelte';
  import MyPhotos from '../components/MyPhotos.svelte';
  import OwnRoseGallery from '../components/OwnRoseGallery.svelte';
  import RoseNotes from '../components/RoseNotes.svelte';
  import { t } from '../lib/i18n';
  import { morph } from '../lib/motion.svelte';
  import { hashForTab } from '../lib/tabs';
  import type { CatalogueIndex } from '../lib/catalogue/store';
  import { deleteCustomRose } from '../lib/user/list-actions';
  import type { CustomRose } from '../lib/user/lists';
  import { userLists } from '../lib/user/lists.svelte';

  let { rose, cat }: { rose: CustomRose; cat: CatalogueIndex } = $props();

  const colors = $derived(rose.colors.flatMap((id) => cat.color(id) ?? []));
  let editing = $state(false);

  async function remove() {
    if (await deleteCustomRose(rose)) location.replace(hashForTab('garden'));
  }
</script>

<BackLink href={hashForTab('garden')} label={t('garden.back')} />

<OwnRoseGallery photos={userLists.galleryOf(rose.id)} name={rose.name} movingPhotoId={morph.photoId} />

<div class="head">
  <h1>{rose.name}</h1>
  <p class="sub">{t('custom.own')}</p>
  {#if rose.classId}
    <ul class="chips" aria-label={t('rose.facts')}><li>{cat.className(rose.classId)}</li></ul>
  {/if}
</div>

<ListButtons {rose} />

<!-- About the rose first, then hers (docs/specs/rose-page-and-own-photos.md). -->
<div class="blocks">
  <section class="about" aria-labelledby="custom-about">
    <h2 id="custom-about">{t('custom.about')}</h2>
    {#if rose.description}<p>{rose.description}</p>{/if}
    <dl>
      <div><dt>{t('custom.class')}</dt><dd>{rose.classId ? cat.className(rose.classId) : '—'}</dd></div>
      <div>
        <dt>{t('custom.colors')}</dt>
        <dd>
          {#each colors as color (color.id)}
            <span class="color"><span class="dot" style:--dot={color.hex} aria-hidden="true"></span>{color.name}</span>
          {:else}—{/each}
        </dd>
      </div>
    </dl>
    <div class="actions">
      <button type="button" onclick={() => (editing = true)}>{t('custom.edit')}</button>
      <button type="button" onclick={remove}>{t('custom.deleteRose')}</button>
    </div>
  </section>

  <ListFields {rose} />
  <MyPhotos {rose} />
  <RoseNotes {rose} />

  <!-- The guides for its class, if it has one. -->
  <GuideLinks {cat} classId={rose.classId}>
    {#snippet children(list)}
      <section class="guides" aria-labelledby="custom-guides">
        <h2 id="custom-guides">{t('section.guides')}</h2>
        {@render list()}
      </section>
    {/snippet}
  </GuideLinks>
</div>

{#if editing}<CustomRoseSheet {cat} {rose} onclose={() => (editing = false)} />{/if}

<style>
  .head {
    padding: 16px 0 12px;
  }

  .sub {
    margin: 4px 0 0;
    color: var(--muted);
    font-size: 14px;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 14px 0 0;
    padding: 0;
    list-style: none;
  }

  .chips li {
    padding: 6px 12px;
    border-radius: 999px;
    background: var(--surface);
    border: 1px solid var(--line);
    font-size: 13px;
  }

  /* The page's blocks after the list buttons, evenly apart. */
  .blocks {
    display: grid;
    gap: 28px;
    margin-top: 20px;
  }

  .about {
    display: grid;
    gap: 12px;
    padding-top: 12px;
    border-top: 1px solid var(--line);
  }

  .guides {
    padding-top: 12px;
    border-top: 1px solid var(--line);
  }

  .guides h2 {
    margin-bottom: 8px;
  }

  h2 {
    font-size: 24px;
    font-weight: 500;
  }

  p {
    margin: 0;
    white-space: pre-line;
  }

  dl {
    margin: 0;
    display: grid;
    gap: 8px;
  }

  dl div {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    gap: 12px;
  }

  dt {
    color: var(--muted);
    font-size: 14px;
  }

  dd {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
    margin: 0;
  }

  .color {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .dot {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--dot);
    box-shadow: inset 0 0 0 1px var(--line);
  }

  .actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    margin-top: 8px;
  }

  .actions button {
    min-height: var(--touch);
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface);
    color: var(--text);
    font: inherit;
    font-weight: 500;
    cursor: pointer;
  }
</style>

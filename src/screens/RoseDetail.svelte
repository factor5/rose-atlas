<script lang="ts">
  import BackLink from '../components/BackLink.svelte';
  import Gallery from '../components/Gallery.svelte';
  import Icon from '../components/Icon.svelte';
  import PhotoCredit from '../components/PhotoCredit.svelte';
  import ListButtons from '../components/ListButtons.svelte';
  import ListFields from '../components/ListFields.svelte';
  import MyPhotos from '../components/MyPhotos.svelte';
  import RoseNotes from '../components/RoseNotes.svelte';
  import { t, type TextKey } from '../lib/i18n';
  import { hashForGuide, hashForTab } from '../lib/tabs';
  import { quickFacts, roseFacts, type CatalogueIndex, type Rose } from '../lib/catalogue/store';
  import { loadGuides, type GuidesIndex } from '../lib/guides/store';
  import { catalogueSession } from '../lib/catalogue/session';

  /** `from`: the tab the page is shown in, Каталог or Градина; its back link leads there. */
  let { rose, cat, from = 'catalogue' }: { rose: Rose; cat: CatalogueIndex; from?: 'catalogue' | 'garden' } = $props();

  const photos = $derived(cat.photos(rose.id));
  const chips = $derived(quickFacts(rose, cat));
  const facts = $derived(roseFacts(rose, cat));
  const awards = $derived(rose.awards.flatMap((a) => {
    const award = cat.award(a.awardId);
    return award ? [{ ...a, name: award.name }] : [];
  }));
  const linkKeys = ['helpmefind', 'ars', 'breeder', 'wikipedia', 'wikidata'] as const;
  const links = $derived(linkKeys.flatMap((key) => (rose.links[key] ? [{ key, url: rose.links[key] }] : [])));

  // The guides its class names (docs/specs/guides-and-calendar.md); the section waits for them, and stays away if they cannot load.
  let guideIndex: GuidesIndex | undefined = $state();
  loadGuides().then((g) => (guideIndex = g), () => {});
  const guides = $derived(guideIndex?.forClass(cat, rose.classId) ?? []);

  // Back to the grid: go back in history when the grid opened this page, so it returns to the same place.
  function back(e: MouseEvent) {
    if (from === 'catalogue' && catalogueSession.openedFromGrid) {
      e.preventDefault();
      history.back();
    }
  }
</script>

<BackLink href={hashForTab(from)} label={t(from === 'garden' ? 'garden.back' : 'rose.back')} onclick={back} />

<Gallery {photos} name={rose.name} />

<div class="head">
  <h1>{rose.name}</h1>
  {#if rose.registrationName}<p class="sub">{t('rose.registration', { name: rose.registrationName })}</p>{/if}
  {#if rose.synonyms.length}<p class="sub">{t('rose.synonyms', { names: rose.synonyms.join(', ') })}</p>{/if}
  <ul class="chips" aria-label={t('rose.facts')}>
    {#each chips as chip (chip)}<li>{chip}</li>{/each}
  </ul>
</div>

<ListButtons {rose} />
<!-- In Градина: the fields of the list the rose is in. -->
{#if from === 'garden'}<ListFields {rose} />{/if}
<!-- Her photos once the rose has left Имам я; while it is there, they are in "Моето растение". -->
<MyPhotos {rose} />
<RoseNotes {rose} />

{#snippet section(id: string, title: TextKey, open: boolean, body: import('svelte').Snippet)}
  <section aria-labelledby={id}>
    <details {open}>
      <summary><h2 id={id}>{t(title)}</h2></summary>
      <div class="body">{@render body()}</div>
    </details>
  </section>
{/snippet}

{#snippet description()}
  <p>{rose.description}</p>
  <p><strong>{t('rose.colour')}:</strong> {rose.colorDescription}</p>
{/snippet}

{#snippet characteristics()}
  <dl>
    {#each facts as fact (fact.label)}
      <div><dt>{fact.label}</dt><dd>{fact.value}</dd></div>
    {/each}
  </dl>
{/snippet}

{#snippet care()}
  <p>{rose.careNotes}</p>
{/snippet}

{#snippet guideList()}
  <ul class="plain">
    {#each guides as guide (guide.slug)}
      <li><a href={hashForGuide(guide.slug)}>{guide.title}</a></li>
    {/each}
  </ul>
{/snippet}

{#snippet awardList()}
  <ul class="plain">
    {#each awards as award (award.awardId)}
      <li><Icon name="star" size={16} /> {award.name}{award.year ? `, ${award.year}` : ''}</li>
    {/each}
  </ul>
{/snippet}

{#snippet linkList()}
  <ul class="plain">
    {#each links as link (link.key)}
      <li><a href={link.url} target="_blank" rel="noopener">{t(`link.${link.key}`)}</a></li>
    {/each}
  </ul>
{/snippet}

{#snippet credits()}
  <ol class="plain">
    {#each photos as photo (photo.id)}
      <li><PhotoCredit {photo} /></li>
    {/each}
  </ol>
{/snippet}

<div class="sections">
  {@render section('rose-description', 'section.description', true, description)}
  {@render section('rose-facts', 'section.facts', true, characteristics)}
  {@render section('rose-care', 'section.care', false, care)}
  {#if guides.length}{@render section('rose-guides', 'section.guides', false, guideList)}{/if}
  {#if awards.length}{@render section('rose-awards', 'section.awards', false, awardList)}{/if}
  {#if links.length}{@render section('rose-links', 'section.links', false, linkList)}{/if}
  {@render section('rose-credits', 'section.credits', false, credits)}
</div>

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

  .sections {
    margin-top: 20px;
    border-top: 1px solid var(--line);
  }

  section {
    border-bottom: 1px solid var(--line);
  }

  summary {
    display: flex;
    align-items: center;
    min-height: var(--touch);
    padding: 8px 0;
    cursor: pointer;
    list-style: none;
  }

  summary::-webkit-details-marker {
    display: none;
  }

  summary::after {
    content: '';
    margin-left: auto;
    width: 9px;
    height: 9px;
    border-right: 1.6px solid var(--muted);
    border-bottom: 1.6px solid var(--muted);
    transform: rotate(45deg);
    transition: transform 0.2s;
  }

  details[open] summary::after {
    transform: rotate(-135deg);
  }

  h2 {
    font-size: 24px;
    font-weight: 500;
  }

  .body {
    padding-bottom: 16px;
  }

  .body p {
    margin: 0 0 10px;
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
    margin: 0;
  }

  .plain {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 8px;
    font-size: 14px;
  }

  .plain :global(svg) {
    color: var(--accent);
    vertical-align: -3px;
  }

  a {
    color: var(--primary);
  }
</style>

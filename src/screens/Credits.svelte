<script lang="ts">
  import BackLink from '../components/BackLink.svelte';
  import Photo from '../components/Photo.svelte';
  import PhotoCredit from '../components/PhotoCredit.svelte';
  import { t } from '../lib/i18n';
  import { hashForRose, hashForTab } from '../lib/tabs';
  import { loadCatalogue, type CatalogueIndex } from '../lib/catalogue/store';

  let cat: CatalogueIndex | undefined = $state();
  let failed = $state(false);
  loadCatalogue().then((c) => (cat = c), () => (failed = true));
</script>

<BackLink href={hashForTab('profile')} label={t('credits.back')} />
<h1>{t('credits.title')}</h1>
<p class="intro">{t('credits.intro')}</p>

{#if failed}
  <p class="intro">{t('catalogue.error')}</p>
{:else if cat}
  {#each cat.roses as rose (rose.id)}
    <section aria-labelledby="credits-{rose.id}">
      <h2 id="credits-{rose.id}"><a href={hashForRose(rose.id)}>{rose.name}</a></h2>
      <ul>
        {#each cat.photos(rose.id) as photo (photo.id)}
          <li>
            <span class="thumb"><Photo src={photo.thumbUrl} alt="" /></span>
            <span><PhotoCredit {photo} /></span>
          </li>
        {/each}
      </ul>
    </section>
  {/each}
{/if}

<style>
  .intro {
    color: var(--muted);
    font-size: 14px;
  }

  section {
    margin-top: 24px;
  }

  h2 {
    font-size: 22px;
    font-weight: 500;
  }

  h2 a {
    color: inherit;
    text-decoration: none;
  }

  ul {
    margin: 8px 0 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 10px;
  }

  li {
    display: flex;
    gap: 12px;
    align-items: center;
    font-size: 14px;
    overflow-wrap: anywhere;
  }

  .thumb {
    flex: none;
    overflow: hidden;
    width: 48px;
    height: 60px;
    border-radius: 8px;
    background: var(--line);
  }
</style>

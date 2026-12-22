<script lang="ts">
  import Icon from '../components/Icon.svelte';
  import { t } from '../lib/i18n';
  import { hashForRose, hashForTab } from '../lib/tabs';
  import { loadCatalogue, type CatalogueIndex } from '../lib/catalogue/store';

  let cat: CatalogueIndex | undefined = $state();
  let failed = $state(false);
  loadCatalogue().then((c) => (cat = c), () => (failed = true));
</script>

<a class="back" href={hashForTab('profile')}><Icon name="back" size={20} />{t('credits.back')}</a>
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
            <img src={photo.thumbUrl} alt="" loading="lazy" decoding="async" crossorigin="anonymous" />
            <span>
              <span class="author">{photo.author}</span><br />
              {#if photo.licenseUrl}<a href={photo.licenseUrl} target="_blank" rel="noopener">{photo.license}</a>{:else}{photo.license}{/if}
              · <a href={photo.sourceUrl} target="_blank" rel="noopener">{t('credits.source')}</a>
            </span>
          </li>
        {/each}
      </ul>
    </section>
  {/each}
{/if}

<style>
  .back {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: var(--touch);
    color: var(--primary);
    text-decoration: none;
    font-weight: 500;
  }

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

  img {
    flex: none;
    width: 48px;
    height: 60px;
    object-fit: cover;
    border-radius: 8px;
    background: var(--line);
  }

  li a {
    color: var(--primary);
  }
</style>

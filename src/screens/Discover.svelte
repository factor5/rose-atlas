<script lang="ts">
  // Открий (docs/specs/guides-and-calendar.md, "Открий"), top to bottom: the rose of the day, the watering tip
  // from today's weather at her place, the seasonal tip for today's half of the month there, the roses newest in
  // the catalogue, and the guides. None of it needs her account; signed out it follows Ruse.
  import EmptyState from '../components/EmptyState.svelte';
  import Photo from '../components/Photo.svelte';
  import RoseCard from '../components/RoseCard.svelte';
  import RoseDrawing from '../components/RoseDrawing.svelte';
  import WateringCard from '../components/WateringCard.svelte';
  import { t } from '../lib/i18n';
  import { hashForGuide, hashForRose } from '../lib/tabs';
  import { largePhotoUrl, loadCatalogue, type CatalogueIndex } from '../lib/catalogue/store';
  import { CALENDAR_SLUG, placeDate, seasonalTip } from '../lib/guides/calendar';
  import { loadGuides, type GuidesIndex } from '../lib/guides/store';
  import { newestRoses, roseOfTheDay } from '../lib/discover';
  import { userLists } from '../lib/user/lists.svelte';

  let cat: CatalogueIndex | undefined = $state();
  let guides: GuidesIndex | undefined = $state();
  let failed = $state(false);
  /** Loads the catalogue and guides; again from „Опитай пак“, since the stores forget a failed load. */
  function load() {
    failed = false;
    Promise.all([loadCatalogue(), loadGuides()]).then(([c, g]) => {
      cat = c;
      guides = g;
    }, () => (failed = true));
  }
  load();

  const settings = $derived(userLists.settings);
  const today = $derived(placeDate(new Date(), settings.place.timezone));
  const rose = $derived(cat ? roseOfTheDay(cat.roses, today) : undefined);
  const rosePhoto = $derived(rose && cat ? cat.photos(rose.id)[0] : undefined);
  const tip = $derived(guides ? seasonalTip(guides.calendar, settings.calendarShift, today) : undefined);
  const newest = $derived(cat ? newestRoses(cat.roses) : []);
</script>

<h1>{t('discover.title')}</h1>

{#if failed}
  <EmptyState text={t('discover.error')}>
    <button type="button" class="empty-action" onclick={load}>{t('app.retry')}</button>
  </EmptyState>
{:else if !cat || !guides}
  <p class="center">{t('discover.loading')}</p>
{:else}
  {#if rose}
    <section aria-labelledby="discover-rose">
      <h2 id="discover-rose">{t('discover.roseOfDay')}</h2>
      <a class="hero" href={hashForRose(rose.id)}>
        <div class="photo">{#if rosePhoto}<Photo src={largePhotoUrl(rosePhoto)} alt={rose.name} eager />{/if}</div>
        <div class="text">
          <h3>{rose.name}</h3>
          <p class="class">{cat.className(rose.classId)}</p>
          <p class="description">{rose.description}</p>
        </div>
      </a>
    </section>
  {/if}

  <WateringCard place={settings.place} {today} />

  {#if tip}
    <section class="tip" aria-labelledby="discover-tip">
      <h2 id="discover-tip">{t('discover.tip')}</h2>
      <p>{tip.task.task}</p>
      <p class="links">
        <a href={hashForGuide(tip.task.guideId)}>{guides.guide(tip.task.guideId)?.title}</a>
        <a href={hashForGuide(CALENDAR_SLUG)}>{t('discover.fullCalendar')}</a>
      </p>
    </section>
  {/if}

  <section aria-labelledby="discover-new">
    <h2 id="discover-new">{t('discover.new')}</h2>
    <ul class="row roses" aria-label={t('discover.new')}>
      {#each newest as r (r.id)}<RoseCard rose={r} {cat} />{/each}
    </ul>
  </section>

  <section aria-labelledby="discover-guides">
    <h2 id="discover-guides">{t('discover.guides')}</h2>
    <ul class="row guides" aria-label={t('discover.guides')}>
      {#each guides.guides as g (g.slug)}
        <li>
          <a href={hashForGuide(g.slug)}>
            <div class="thumb">
              {#if g.images[0]}<Photo src={g.images[0].thumbUrl} alt={g.images[0].caption} />{:else}<RoseDrawing size={48} />{/if}
            </div>
            <h3>{g.title}</h3>
          </a>
        </li>
      {/each}
    </ul>
  </section>
{/if}

<style>
  section {
    margin-top: 24px;
  }

  h2 {
    margin-bottom: 10px;
    font-size: 24px;
    font-weight: 500;
  }

  a {
    color: inherit;
    text-decoration: none;
  }

  .hero {
    display: block;
    overflow: hidden;
    border: 1px solid var(--line);
    border-radius: var(--radius-card);
    background: var(--surface);
    box-shadow: var(--shadow);
  }

  .hero .photo {
    aspect-ratio: 4 / 3;
    background: var(--line);
  }

  .hero .text {
    padding: 12px 16px 16px;
  }

  .hero h3 {
    font-family: var(--font-name);
    font-size: 36px;
    font-weight: 400;
    line-height: 1.1;
  }

  .class {
    margin: 2px 0 6px;
    color: var(--muted);
    font-size: 14px;
  }

  .description {
    display: -webkit-box;
    margin: 0;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    line-clamp: 3;
  }

  .tip {
    padding: 14px 16px;
    border-radius: var(--radius-card);
    background: var(--tip-bg);
    color: var(--tip-text);
  }

  .tip h2 {
    margin-bottom: 6px;
    font-size: 22px;
  }

  .tip p {
    margin: 0;
  }

  .tip .links {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
  }

  .tip a {
    display: inline-flex;
    align-items: center;
    min-height: var(--touch);
    color: inherit;
    font-weight: 600;
    text-decoration: underline;
  }

  .row {
    display: grid;
    grid-auto-flow: column;
    gap: 12px;
    margin: 0 -20px;
    padding: 0 20px 8px;
    overflow-x: auto;
    list-style: none;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
  }

  .row > :global(li) {
    scroll-snap-align: start;
  }

  .roses {
    grid-auto-columns: 156px;
  }

  .guides {
    grid-auto-columns: 132px;
  }

  .guides a {
    display: block;
    height: 100%;
    overflow: hidden;
    border: 1px solid var(--line);
    border-radius: var(--radius-card);
    background: var(--surface);
  }

  .thumb {
    display: grid;
    place-items: center;
    aspect-ratio: 1;
    background: var(--line);
    color: var(--muted);
  }

  .guides h3 {
    padding: 8px 10px 10px;
    font-size: 17px;
    font-weight: 500;
    line-height: 1.2;
  }

  .center {
    color: var(--muted);
    text-align: center;
  }
</style>

<script lang="ts">
  // Съвети (docs/specs/guides-and-calendar.md): on top a card for the calendar, with this month's first task in
  // her place; then the guides in the plan's order, each with its photo, title and one-line summary.
  // `#/guides/<slug>` opens one, and `#/guides/calendar` the calendar.
  import EmptyState from '../components/EmptyState.svelte';
  import Photo from '../components/Photo.svelte';
  import RoseDrawing from '../components/RoseDrawing.svelte';
  import Calendar from './Calendar.svelte';
  import GuideArticle from './GuideArticle.svelte';
  import { t } from '../lib/i18n';
  import { hashForGuide, hashForTab } from '../lib/tabs';
  import { loadGuides, type GuidesIndex } from '../lib/guides/store';
  import { CALENDAR_SLUG, monthName, placeDate, tasksForMonth } from '../lib/guides/calendar';
  import { userLists } from '../lib/user/lists.svelte';

  let { path }: { path: string[] } = $props();

  const slug = $derived(path[0]);
  let index: GuidesIndex | undefined = $state();
  let failed = $state(false);
  const guide = $derived(slug ? index?.guide(slug) : undefined);

  const settings = $derived(userLists.settings);
  const month = $derived(placeDate(new Date(), settings.place.timezone).month);
  const firstTask = $derived(index ? tasksForMonth(index.calendar, month, settings.calendarShift)[0] : undefined);

  /** Loads the guides; again from „Опитай пак“, since the store forgets a failed load. */
  function load() {
    failed = false;
    loadGuides().then((g) => (index = g), () => (failed = true));
  }
  load();
</script>

{#if failed}
  <h1>{t('guides.title')}</h1>
  <EmptyState text={t('guides.error')}>
    <button type="button" class="empty-action" onclick={load}>{t('app.retry')}</button>
  </EmptyState>
{:else if !index}
  <h1>{t('guides.title')}</h1>
  <p class="center">{t('guides.loading')}</p>
{:else if slug}
  {#if guide?.slug === CALENDAR_SLUG}
    <Calendar {index} {guide} />
  {:else if guide}
    {#key guide.slug}<GuideArticle {guide} />{/key}
  {:else}
    <h1>{t('guides.title')}</h1>
    <EmptyState text={t('guides.notFound')}>
      <a class="empty-action" href={hashForTab('guides')}>{t('guides.toGuides')}</a>
    </EmptyState>
  {/if}
{:else}
  <h1>{t('guides.title')}</h1>
  <a class="calendar" href={hashForGuide(CALENDAR_SLUG)}>
    <h2>{t('calendar.card', { place: settings.place.name })}</h2>
    <p class="when">{monthName(month)}</p>
    {#if firstTask}<p>{firstTask.task.task}</p>{/if}
  </a>
  <ul class="guides" aria-label={t('guides.list')}>
    {#each index.guides as g (g.slug)}
      <li>
        <a href={hashForGuide(g.slug)}>
          <div class="photo">
            {#if g.images[0]}<Photo src={g.images[0].thumbUrl} alt={g.images[0].caption} />{:else}<RoseDrawing size={56} />{/if}
          </div>
          <div class="text">
            <h2>{g.title}</h2>
            <p>{g.summary}</p>
          </div>
        </a>
      </li>
    {/each}
  </ul>
{/if}

<style>
  .guides {
    display: grid;
    gap: 12px;
    margin: 16px 0 0;
    padding: 0;
    list-style: none;
  }

  .calendar {
    display: block;
    margin-top: 16px;
    padding: 14px 16px;
    border-radius: var(--radius-card);
    background: var(--tip-bg);
    color: var(--tip-text);
    text-decoration: none;
  }

  .calendar p {
    color: inherit;
  }

  .calendar .when {
    font-weight: 600;
  }

  .guides a {
    display: flex;
    gap: 14px;
    align-items: center;
    padding: 10px;
    border: 1px solid var(--line);
    border-radius: var(--radius-card);
    background: var(--surface);
    box-shadow: var(--shadow);
    color: inherit;
    text-decoration: none;
  }

  .photo {
    flex: none;
    display: grid;
    place-items: center;
    overflow: hidden;
    width: 84px;
    height: 84px;
    border-radius: 12px;
    background: var(--line);
    color: var(--muted);
  }

  .text {
    min-width: 0;
  }

  h2 {
    font-size: 22px;
    font-weight: 500;
    line-height: 1.15;
  }

  p {
    margin: 4px 0 0;
    color: var(--muted);
    font-size: 14px;
  }

  .center {
    color: var(--muted);
    text-align: center;
  }
</style>

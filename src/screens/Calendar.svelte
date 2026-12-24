<script lang="ts">
  // The rose calendar (docs/specs/guides-and-calendar.md, "Calendar"): the calendar guide's introduction, folded
  // after its first lines, which place and shift it follows, and a month's tasks after that shift, opening on
  // this month in her place; "‹" and "›" or a sideways swipe move between months, around the year.
  import BackLink from '../components/BackLink.svelte';
  import GuideBody from '../components/GuideBody.svelte';
  import { t } from '../lib/i18n';
  import { hashForGuide, hashForTab, PLACE_HASH } from '../lib/tabs';
  import { loadCatalogue, type CatalogueIndex } from '../lib/catalogue/store';
  import { halfKey, monthName, placeDate, tasksForMonth } from '../lib/guides/calendar';
  import type { Guide, GuidesIndex } from '../lib/guides/store';
  import { calendarPlaceLine } from '../lib/user/settings';
  import { userLists } from '../lib/user/lists.svelte';

  let { index, guide }: { index: GuidesIndex; guide: Guide } = $props();

  let cat: CatalogueIndex | undefined = $state();
  loadCatalogue().then((c) => (cat = c), () => {});

  const settings = $derived(userLists.settings);
  // This month in her place, also when her settings arrive after the calendar opens; the buttons move it.
  let month = $derived(placeDate(new Date(), settings.place.timezone).month);
  const tasks = $derived(tasksForMonth(index.calendar, month, settings.calendarShift));
  let expanded = $state(false);

  const move = (by: number) => (month = ((month - 1 + by + 12) % 12) + 1);

  const classList = new Intl.ListFormat('bg-BG', { type: 'conjunction' });
  /** "Само за едроцветна катерлива и рамблер (катерлива с гъвкави стъбла)". */
  const onlyFor = (classIds: string[]) =>
    cat ? t('calendar.only', { classes: classList.format(classIds.map((id) => cat!.className(id).toLocaleLowerCase('bg-BG'))) }) : '';

  // A sideways swipe of at least 50 px, more sideways than up or down, moves to the next or previous month.
  let start: { x: number; y: number } | null = null;
  function onpointerdown(e: PointerEvent) {
    start = { x: e.clientX, y: e.clientY };
  }
  function onpointerup(e: PointerEvent) {
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    start = null;
    if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
  }
</script>

<BackLink href={hashForTab('guides')} label={t('guides.back')} />

<h1>{guide.title}</h1>
<p class="place"><a href={PLACE_HASH}>{calendarPlaceLine(settings)}</a></p>

<div class={["intro", { folded: !expanded }]}>
  <GuideBody {guide} />
</div>
{#if !expanded}
  <button type="button" class="more" onclick={() => (expanded = true)}>{t('calendar.more')}</button>
{/if}

<section class="month" aria-labelledby="calendar-month" {onpointerdown} {onpointerup} onpointercancel={() => (start = null)}>
  <div class="nav">
    <button type="button" aria-label={t('calendar.prev')} onclick={() => move(-1)}>‹</button>
    <h2 id="calendar-month" aria-live="polite">{monthName(month)}</h2>
    <button type="button" aria-label={t('calendar.next')} onclick={() => move(1)}>›</button>
  </div>
  <ul aria-labelledby="calendar-month">
    {#each tasks as { task, half }, i (i)}
      <li>
        <p class="task">{task.task}</p>
        <p class="meta">
          {#if half}<span class="half">{t(halfKey(half))}</span>{/if}
          {#if task.appliesToClasses.length && cat}<span class="chip">{onlyFor(task.appliesToClasses)}</span>{/if}
          <a href={hashForGuide(task.guideId)}>{index.guide(task.guideId)?.title}</a>
        </p>
      </li>
    {/each}
  </ul>
</section>

<style>
  h1 {
    margin: 8px 0 4px;
    line-height: 1.1;
  }

  .place {
    margin: 0 0 12px;
    font-size: 14px;
  }

  a {
    color: var(--primary);
  }

  .intro {
    max-width: 40rem;
    line-height: 1.6;
  }

  .intro.folded {
    overflow: hidden;
    max-height: 6.4em;
    mask-image: linear-gradient(to bottom, black 55%, transparent);
  }

  .more {
    min-width: var(--touch);
    min-height: var(--touch);
    text-align: left;
    padding: 0;
    border: 0;
    background: none;
    color: var(--primary);
    font-weight: 500;
    cursor: pointer;
  }

  .month {
    margin-top: 16px;
    padding-top: 8px;
    border-top: 1px solid var(--line);
    touch-action: pan-y;
  }

  .nav {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .nav button {
    width: var(--touch);
    height: var(--touch);
    border: 1px solid var(--line);
    border-radius: 50%;
    background: var(--surface);
    color: var(--text);
    font-size: 24px;
    line-height: 1;
    cursor: pointer;
  }

  h2 {
    font-size: 30px;
    font-weight: 500;
  }

  ul {
    display: grid;
    gap: 10px;
    margin: 12px 0 0;
    padding: 0;
    list-style: none;
  }

  li {
    padding: 12px 14px;
    border: 1px solid var(--line);
    border-radius: var(--radius-card);
    background: var(--surface);
  }

  .task {
    margin: 0;
  }

  .meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 12px;
    margin: 2px 0 0;
    font-size: 13px;
  }

  .meta a {
    display: inline-flex;
    align-items: center;
    min-height: var(--touch);
  }

  .half {
    color: var(--secondary);
    font-weight: 600;
  }

  .chip {
    padding: 2px 10px;
    border-radius: 12px;
    background: var(--line);
    color: var(--text);
  }
</style>

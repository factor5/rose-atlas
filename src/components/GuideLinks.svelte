<script lang="ts">
  // The guides for a rose's class, as links, then "Този месец": this month's calendar tasks that apply to its
  // class, after her place's shift (docs/specs/guides-and-calendar.md, "Rose page: Съвети"). On a catalogue rose's
  // page and on a rose she added by hand. `children` wraps it in the page's own section; nothing is shown while
  // the guides load, if they cannot load, or when the rose has no class.
  import type { Snippet } from 'svelte';
  import { t } from '../lib/i18n';
  import { hashForGuide } from '../lib/tabs';
  import type { CatalogueIndex } from '../lib/catalogue/store';
  import { halfKey, placeDate, tasksForClass, tasksForMonth } from '../lib/guides/calendar';
  import { loadGuides, type GuidesIndex } from '../lib/guides/store';
  import { userLists } from '../lib/user/lists.svelte';

  let { cat, classId, children }: { cat: CatalogueIndex; classId: string | undefined; children: Snippet<[Snippet]> } = $props();

  let index: GuidesIndex | undefined = $state();
  loadGuides().then((g) => (index = g), () => {});
  const guides = $derived(index?.forClass(cat, classId) ?? []);
  const settings = $derived(userLists.settings);
  const tasks = $derived.by(() => {
    if (!index || !classId) return [];
    const { month } = placeDate(new Date(), settings.place.timezone);
    return tasksForClass(tasksForMonth(index.calendar, month, settings.calendarShift), classId);
  });
  const headingId = $props.id();
</script>

{#snippet list()}
  <ul>
    {#each guides as guide (guide.slug)}
      <li><a href={hashForGuide(guide.slug)}>{guide.title}</a></li>
    {/each}
  </ul>
  {#if tasks.length}
    <h3 id={headingId}>{t('calendar.thisMonth')}</h3>
    <ul class="tasks" aria-labelledby={headingId}>
      {#each tasks as { task, half }, i (i)}
        <li>
          {task.task}
          {#if half}<span class="half">{t(halfKey(half))}</span>{/if}
          <a href={hashForGuide(task.guideId)}>{index?.guide(task.guideId)?.title}</a>
        </li>
      {/each}
    </ul>
  {/if}
{/snippet}

{#if guides.length || tasks.length}{@render children(list)}{/if}

<style>
  ul {
    display: grid;
    gap: 0;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: 14px;
  }

  h3 {
    margin: 16px 0 8px;
    font-family: var(--font-body);
    font-size: 15px;
    font-weight: 600;
  }

  .tasks li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 10px;
  }

  .half {
    color: var(--secondary);
    font-size: 13px;
    font-weight: 600;
  }

  a {
    display: inline-flex;
    align-items: center;
    min-height: var(--touch);
    color: var(--primary);
  }
</style>

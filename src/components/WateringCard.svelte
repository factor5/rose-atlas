<script lang="ts">
  // "Поливане днес" on Открий (docs/specs/guides-and-calendar.md, "Watering tip"): today's maximum and rain at her
  // place, and the advice from the fixed rule in lib/weather.ts. From April to October only; hidden when there is no
  // forecast younger than a day. Offline it shows the kept forecast with the time it was asked for.
  import { untrack } from 'svelte';
  import { t } from '../lib/i18n';
  import type { PlaceDate } from '../lib/guides/calendar';
  import type { Place } from '../lib/user/settings';
  import { ADVICE_TEXT, forecastFor, showsWatering, wateringTip, type Forecast } from '../lib/weather';

  let { place, today }: { place: Place; today: PlaceDate } = $props();

  let forecast: Forecast | undefined = $state();
  const shown = $derived(showsWatering(today.month));
  // Asked again only when the place itself changes, not each time her settings arrive from Firestore.
  const placeKey = $derived(`${place.latitude},${place.longitude},${place.timezone}`);

  $effect(() => {
    void placeKey;
    forecast = undefined;
    if (!shown) return;
    let current = true;
    untrack(() => forecastFor(place)).then((f) => {
      if (current) forecast = f;
    });
    return () => {
      current = false;
    };
  });

  const tip = $derived(forecast ? wateringTip(forecast.days, today) : undefined);
  // Tenths, as the rule reads them: 29,6 °C must not show as 30 °C beside "Не е нужно да поливаш днес."
  const tenths = new Intl.NumberFormat('bg-BG', { maximumFractionDigits: 1 });
  const time = $derived(new Intl.DateTimeFormat('bg-BG', { hour: '2-digit', minute: '2-digit', timeZone: place.timezone }));
</script>

{#if shown && forecast && tip}
  <section class="watering" aria-labelledby="discover-watering">
    <h2 id="discover-watering">{t('discover.watering')}</h2>
    <p class="place">{place.name}</p>
    <p class="advice">{t(ADVICE_TEXT[tip.advice])}</p>
    <p>{t('discover.watering.max', { t: tenths.format(tip.maxTemp) })}</p>
    <p>{t('discover.watering.rain', { past: tenths.format(tip.rainPast), next: tenths.format(tip.rainNext) })}</p>
    <p class="small">
      {#if forecast.kept}<span>{t('discover.watering.kept', { time: time.format(forecast.fetchedAt) })}</span>{/if}
      <a href="https://open-meteo.com/" target="_blank" rel="noopener">{t('discover.watering.credit')}</a>
    </p>
  </section>
{/if}

<style>
  .watering {
    margin-top: 24px;
    padding: 14px 16px;
    border: 1px solid var(--line);
    border-radius: var(--radius-card);
    background: var(--surface);
  }

  h2 {
    margin-bottom: 2px;
    font-size: 22px;
    font-weight: 500;
  }

  p {
    margin: 0;
  }

  .place,
  .small {
    color: var(--muted);
    font-size: 14px;
  }

  .advice {
    margin: 8px 0 4px;
    font-size: 18px;
    font-weight: 600;
  }

  .small {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 16px;
  }

  a {
    display: inline-flex;
    align-items: center;
    min-height: var(--touch);
    color: inherit;
    text-decoration: underline;
  }
</style>

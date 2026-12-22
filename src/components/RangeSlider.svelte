<script lang="ts">
  // Two handles on one track, for the height and year ranges of the filter sheet (docs/specs/catalogue-ui.md).
  // Each handle is a native range input, so it works with touch, keys and screen readers.
  import { t } from '../lib/i18n';
  import type { Range } from '../lib/catalogue/store';

  let { name, bounds, step, value, format, onchange }: {
    name: string;
    bounds: Range;
    step: number;
    value: Range;
    format: (range: Range) => string;
    onchange: (range: Range) => void;
  } = $props();

  const pct = (v: number) => ((v - bounds[0]) / (bounds[1] - bounds[0])) * 100;
  // When both handles meet at the top end, the low one must be on top, or neither could move.
  const lowOnTop = $derived(value[0] > bounds[0] + (bounds[1] - bounds[0]) / 2);

  // A handle stops at the other one; the native thumb is put back where the value stopped.
  function setLow(e: Event) {
    const input = e.target as HTMLInputElement;
    const low = Math.min(+input.value, value[1]);
    input.value = String(low);
    onchange([low, value[1]]);
  }

  function setHigh(e: Event) {
    const input = e.target as HTMLInputElement;
    const high = Math.max(+input.value, value[0]);
    input.value = String(high);
    onchange([value[0], high]);
  }
</script>

<div class="range">
  <output>{format(value)}</output>
  <div class="track" style:--lo="{pct(value[0])}%" style:--hi="{pct(value[1])}%">
    <input type="range" class={{ top: lowOnTop }} min={bounds[0]} max={bounds[1]} {step} value={value[0]} oninput={setLow}
      aria-label={t('filters.from', { name })} aria-valuetext={format([value[0], value[0]])} />
    <input type="range" min={bounds[0]} max={bounds[1]} {step} value={value[1]} oninput={setHigh}
      aria-label={t('filters.to', { name })} aria-valuetext={format([value[1], value[1]])} />
  </div>
</div>

<style>
  output {
    display: block;
    margin-bottom: 4px;
    font-weight: 500;
  }

  .track {
    position: relative;
    height: var(--touch);
  }

  .track::before,
  .track::after {
    content: '';
    position: absolute;
    top: 50%;
    height: 4px;
    margin-top: -2px;
    border-radius: 2px;
  }

  .track::before {
    left: 0;
    right: 0;
    background: var(--line);
  }

  .track::after {
    left: var(--lo);
    right: calc(100% - var(--hi));
    background: var(--primary);
  }

  input {
    position: absolute;
    inset: 0;
    z-index: 1;
    width: 100%;
    height: 100%;
    margin: 0;
    background: transparent;
    pointer-events: none;
    appearance: none;
  }

  input::-webkit-slider-runnable-track {
    background: transparent;
  }

  input::-moz-range-track {
    background: transparent;
  }

  input::-webkit-slider-thumb {
    width: var(--touch);
    height: var(--touch);
    border: 0;
    border-radius: 50%;
    background: radial-gradient(circle, var(--surface) 0 11px, var(--primary) 11px 14px, transparent 14.5px);
    pointer-events: auto;
    cursor: pointer;
    appearance: none;
  }

  input::-moz-range-thumb {
    width: var(--touch);
    height: var(--touch);
    border: 0;
    border-radius: 50%;
    background: radial-gradient(circle, var(--surface) 0 11px, var(--primary) 11px 14px, transparent 14.5px);
    pointer-events: auto;
    cursor: pointer;
  }

  input.top {
    z-index: 2;
  }

  input:focus-visible::-webkit-slider-thumb {
    outline: 2px solid var(--primary);
    outline-offset: -8px;
  }

  input:focus-visible::-moz-range-thumb {
    outline: 2px solid var(--primary);
    outline-offset: -8px;
  }
</style>

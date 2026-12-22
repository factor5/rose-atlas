<script lang="ts">
  import Credits from './Credits.svelte';
  import { t } from '../lib/i18n';
  import { CREDITS_HASH } from '../lib/tabs';
  import { THEME_CHOICES, loadThemeChoice, saveThemeChoice, type ThemeChoice } from '../lib/theme';

  let { path }: { path: string[] } = $props();

  let choice: ThemeChoice = $state(loadThemeChoice());

  function pick(next: ThemeChoice) {
    choice = next;
    saveThemeChoice(next);
  }
</script>

{#if path[0] === 'credits'}
<Credits />
{:else}
<h1>{t('profile.title')}</h1>

<section aria-labelledby="theme-heading">
  <h2 id="theme-heading">{t('profile.theme')}</h2>
  <div class="segmented" role="radiogroup" aria-labelledby="theme-heading">
    {#each THEME_CHOICES as option (option)}
      <button type="button" role="radio" aria-checked={choice === option} onclick={() => pick(option)}>
        {t(`profile.theme.${option}`)}
      </button>
    {/each}
  </div>
  <p class="hint">{t('profile.theme.hint')}</p>
</section>

<section aria-labelledby="about-heading">
  <h2 id="about-heading">{t('profile.about')}</h2>
  <a class="row" href={CREDITS_HASH}>{t('profile.credits')}<span aria-hidden="true">›</span></a>
  <p class="hint">{t('profile.version', { version: __APP_VERSION__ })}</p>
</section>
{/if}

<style>
  section {
    margin-top: 28px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  h2 {
    font-size: 24px;
    font-weight: 500;
  }

  .segmented {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    padding: 4px;
    gap: 4px;
    border-radius: 999px;
    background: var(--surface);
    border: 1px solid var(--line);
  }

  .segmented button {
    min-height: 40px;
    border: 0;
    border-radius: 999px;
    background: transparent;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
  }

  .segmented button[aria-checked='true'] {
    background: var(--primary);
    color: var(--on-primary);
  }

  .row {
    display: flex;
    align-items: center;
    min-height: var(--touch);
    padding: 0 16px;
    border-radius: var(--radius-card);
    background: var(--surface);
    border: 1px solid var(--line);
    color: var(--text);
    text-decoration: none;
    font-weight: 500;
  }

  .row span {
    margin-left: auto;
    color: var(--muted);
    font-size: 22px;
  }

  .hint {
    margin: 0;
    color: var(--muted);
    font-size: 14px;
  }
</style>

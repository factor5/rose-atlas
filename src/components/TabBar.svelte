<script lang="ts">
  import Icon from './Icon.svelte';
  import { t } from '../lib/i18n';
  import { TABS, hashForTab, tabLabel, type Tab } from '../lib/tabs';

  let { current }: { current: Tab } = $props();
</script>

<nav aria-label={t('nav.label')}>
  {#each TABS as tab (tab)}
    <a href={hashForTab(tab)} aria-current={tab === current ? 'page' : undefined}>
      <Icon name={tab} />
      <span>{t(tabLabel(tab))}</span>
    </a>
  {/each}
</nav>

<style>
  nav {
    position: fixed;
    inset: auto 0 0 0;
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    height: calc(var(--tabbar-height) + env(safe-area-inset-bottom));
    padding-bottom: env(safe-area-inset-bottom);
    background: var(--surface);
    border-top: 1px solid var(--line);
    z-index: 10;
  }

  a {
    min-height: var(--touch);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    color: var(--muted);
    text-decoration: none;
    font-size: 12px;
    font-weight: 500;
    transition: color 0.15s;
  }

  a[aria-current='page'] {
    color: var(--primary);
  }
</style>

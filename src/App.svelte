<script lang="ts">
  import TabBar from './components/TabBar.svelte';
  import Discover from './screens/Discover.svelte';
  import Catalogue from './screens/Catalogue.svelte';
  import Garden from './screens/Garden.svelte';
  import Guides from './screens/Guides.svelte';
  import Profile from './screens/Profile.svelte';
  import { t } from './lib/i18n';
  import { tabFromHash } from './lib/tabs';

  const screens = { discover: Discover, catalogue: Catalogue, garden: Garden, guides: Guides, profile: Profile };

  let tab = $state(tabFromHash(location.hash));
  const Screen = $derived(screens[tab]);

  $effect(() => {
    const onHashChange = () => {
      tab = tabFromHash(location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  });
</script>

<header>
  <span class="name">{t('app.name')}</span>
</header>

<main>
  <Screen />
</main>

<TabBar current={tab} />

<style>
  header {
    padding: calc(12px + env(safe-area-inset-top)) 20px 4px;
  }

  .name {
    font-family: var(--font-name);
    font-size: 34px;
    line-height: 1.2;
    color: var(--primary);
  }

  main {
    max-width: 960px;
    margin: 0 auto;
    padding: 8px 20px calc(var(--tabbar-height) + env(safe-area-inset-bottom) + 24px);
  }

  main :global(h1) {
    font-size: 40px;
    font-weight: 300;
  }
</style>

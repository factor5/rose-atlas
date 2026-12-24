<script lang="ts">
  import Prompts from './components/Prompts.svelte';
  import TabBar from './components/TabBar.svelte';
  import Discover from './screens/Discover.svelte';
  import Catalogue from './screens/Catalogue.svelte';
  import Garden from './screens/Garden.svelte';
  import Guides from './screens/Guides.svelte';
  import Profile from './screens/Profile.svelte';
  import Welcome from './screens/Welcome.svelte';
  import { t } from './lib/i18n';
  import { routeFromHash } from './lib/tabs';
  import { session } from './lib/user/session.svelte';
  import { changeScreen } from './lib/motion.svelte';

  // Screens without addresses below the tab; Каталог and Градина (rose pages), Съвети (guides) and Профил (credits)
  // get the rest of the route.
  const screens = { discover: Discover };

  let route = $state(routeFromHash(location.hash));
  const Screen = $derived(screens[route.tab as keyof typeof screens]);

  // Firebase (about 200 KB) loads in the first quiet moment after the page has loaded, not ahead of the first
  // screen (docs/specs/polish.md, "Lighthouse"). Signing in starts it at once if she is quicker.
  const startSession = () => {
    if ('requestIdleCallback' in window) requestIdleCallback(() => session.start(), { timeout: 1000 });
    else setTimeout(() => session.start(), 0);
  };
  if (document.readyState === 'complete') startSession();
  else window.addEventListener('load', startSession, { once: true });

  // The app places the scroll itself: the top of each new screen, or the remembered spot in the catalogue grid.
  history.scrollRestoration = 'manual';

  $effect(() => {
    // A new screen comes with a short cross-fade, or the photo's move from a rose's card (docs/specs/polish.md).
    const onHashChange = () => {
      const next = routeFromHash(location.hash);
      changeScreen(() => {
        route = next;
        window.scrollTo(0, 0);
      });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  });
</script>

{#if session.showWelcome}
<Welcome />
{:else}
<header>
  <span class="name">{t('app.name')}</span>
</header>

<main>
  {#if route.tab === 'catalogue'}
    <Catalogue path={route.path} />
  {:else if route.tab === 'garden'}
    <Garden path={route.path} />
  {:else if route.tab === 'guides'}
    <Guides path={route.path} />
  {:else if route.tab === 'profile'}
    <Profile path={route.path} />
  {:else}
    <Screen />
  {/if}
</main>

<TabBar current={route.tab} />
<Prompts />
{/if}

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

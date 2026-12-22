<script lang="ts">
  // The first start on a device (docs/specs/accounts-and-lists.md): sign in, or "По-късно" to browse.
  // Either way it opens Открий and is not shown again on this device.
  import RoseDrawing from '../components/RoseDrawing.svelte';
  import SignInButton from '../components/SignInButton.svelte';
  import { t } from '../lib/i18n';
  import { session } from '../lib/user/session.svelte';
  import { hashForTab } from '../lib/tabs';

  function openDiscover() {
    location.hash = hashForTab('discover');
  }

  function later() {
    session.skipWelcome();
    openDiscover();
  }
</script>

<main class="welcome">
  <h1>{t('app.name')}</h1>
  <RoseDrawing size={160} />
  <p>{t('welcome.text')}</p>
  <div class="actions">
    <SignInButton onSignedIn={openDiscover} />
    <button type="button" class="later" onclick={later}>{t('welcome.later')}</button>
  </div>
</main>

<style>
  .welcome {
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 24px;
    padding: calc(24px + env(safe-area-inset-top)) 24px calc(24px + env(safe-area-inset-bottom));
    text-align: center;
  }

  h1 {
    margin: 0;
    font-family: var(--font-name);
    font-size: 56px;
    font-weight: 400;
    color: var(--primary);
  }

  p {
    margin: 0;
    max-width: 28ch;
    font-size: 18px;
  }

  .actions {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }

  .later {
    min-height: var(--touch);
    padding: 0 16px;
    border: 0;
    background: transparent;
    color: var(--muted);
    font-size: 15px;
    text-decoration: underline;
    cursor: pointer;
  }
</style>

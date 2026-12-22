<script lang="ts">
  // The app-wide sheets: the sign-in sheet behind a list button while signed out (the tapped action is done
  // after sign-in), the confirmation before taking a rose out of Имам я, and the toast.
  import Sheet from './Sheet.svelte';
  import SignInButton from './SignInButton.svelte';
  import Toast from './Toast.svelte';
  import { t } from '../lib/i18n';
  import { prompts } from '../lib/prompts.svelte';
  import { session } from '../lib/user/session.svelte';

  const confirmation = $derived(prompts.confirmation);

  // Signed in from the sheet (or the stored sign-in came through meanwhile): do what she tapped.
  $effect(() => {
    if (prompts.afterSignIn && session.status === 'signed-in') {
      const action = prompts.afterSignIn;
      prompts.afterSignIn = null;
      action();
    }
  });
</script>

{#if prompts.afterSignIn}
  <Sheet title={t('lists.signIn')} onclose={() => (prompts.afterSignIn = null)}>
    <div class="sign-in"><SignInButton /></div>
  </Sheet>
{/if}

{#if confirmation}
  <Sheet title={confirmation.text} onclose={() => confirmation?.answer(false)}>
    {#snippet children(close)}
      <button type="button" class="sheet-action strong" onclick={() => confirmation?.answer(true)}>{confirmation?.confirm}</button>
      <button type="button" class="sheet-action cancel" onclick={close}>{t('lists.cancel')}</button>
    {/snippet}
  </Sheet>
{/if}

<Toast />

<style>
  .sign-in {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }

  .cancel {
    justify-content: center;
  }
</style>

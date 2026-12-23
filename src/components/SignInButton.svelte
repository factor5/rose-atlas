<script lang="ts">
  // "Влез с Google" and, under it, what went wrong with the last try (docs/specs/accounts-and-lists.md). A second
  // button on the same screen (as for „Място“ in Профил) names what it is for and leaves the problem to the first.
  import { t } from '../lib/i18n';
  import { session } from '../lib/user/session.svelte';

  let { onSignedIn, label, showProblem = true }: { onSignedIn?: () => void; label?: string; showProblem?: boolean } = $props();

  async function signIn() {
    if (await session.signIn()) onSignedIn?.();
  }
</script>

<button type="button" class="google" onclick={signIn} disabled={session.busy} aria-label={label}>
  {session.busy ? t('account.signingIn') : t('account.signIn')}
</button>
{#if session.problem && showProblem}
  <p class="problem" role="alert">{t(`account.${session.problem}`)}</p>
{/if}

<style>
  .google {
    min-height: var(--touch);
    padding: 0 24px;
    border: 0;
    border-radius: 999px;
    background: var(--primary);
    color: var(--on-primary);
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
  }

  .google:disabled {
    opacity: 0.7;
    cursor: default;
  }

  .problem {
    margin: 0;
    color: var(--primary);
    font-size: 14px;
  }
</style>

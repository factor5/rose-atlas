<script lang="ts">
  // The toast above the tab bar ("Добавена в Искам я · Отмени"); it goes after a few seconds.
  import { t } from '../lib/i18n';
  import { prompts } from '../lib/prompts.svelte';
  import { duration } from '../lib/motion.svelte';
  import { fade } from 'svelte/transition';
</script>

<div class="place" role="status">
  {#if prompts.toast}
    <!-- It slides up when it comes (CSS) and fades out when it goes. -->
    <div class="toast" out:fade={{ duration: duration('--motion-short') }}>
      <span>{prompts.toast.text}</span>
      {#if prompts.toast.undo}
        <button type="button" onclick={() => prompts.undoToast()}>{t('lists.undo')}</button>
      {/if}
    </div>
  {/if}
</div>

<style>
  .place {
    position: fixed;
    left: 16px;
    right: 16px;
    bottom: calc(var(--tabbar-height) + env(safe-area-inset-bottom) + 12px);
    display: flex;
    justify-content: center;
    pointer-events: none;
    z-index: 20;
  }

  .toast {
    display: flex;
    align-items: center;
    gap: 12px;
    max-width: 480px;
    min-height: var(--touch);
    padding: 4px 8px 4px 16px;
    border-radius: var(--radius-card);
    background: var(--toast-bg);
    color: var(--toast-text);
    box-shadow: var(--shadow);
    pointer-events: auto;
    animation: toast-up var(--motion-medium) ease-out;
  }

  @keyframes toast-up {
    from {
      opacity: 0;
      transform: translateY(16px);
    }
  }

  button {
    min-height: 40px;
    padding: 0 12px;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: var(--toast-action);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
</style>

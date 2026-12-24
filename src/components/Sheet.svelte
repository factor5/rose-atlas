<script lang="ts">
  // A small bottom sheet (the "+" menu, the sign-in sheet, a confirmation): opens as a modal dialog, and
  // Back on Android (Escape) or a tap on the dimmed page closes it, like the filter sheet.
  import { cancelSheet, closeSheet } from '../lib/motion.svelte';
  import { onMount, type Snippet } from 'svelte';

  let { title, onclose, children }: { title: string; onclose: () => void; children: Snippet<[close: () => void]> } = $props();

  const titleId = $props.id();
  let dialog: HTMLDialogElement | undefined = $state();

  onMount(() => dialog?.showModal());

  function close() {
    void closeSheet(dialog);
  }

  function onclick(e: MouseEvent) {
    if (e.target === dialog) close();
  }
</script>

<dialog bind:this={dialog} data-sheet aria-labelledby={titleId} {onclose} {onclick} oncancel={cancelSheet}>
  <div class="sheet">
    <span class="grip" aria-hidden="true"></span>
    <h2 id={titleId}>{title}</h2>
    {@render children(close)}
  </div>
</dialog>

<style>
  dialog {
    width: 100%;
    max-width: 480px;
    margin: auto auto 0;
    padding: 0;
    border: 0;
    border-radius: var(--radius-sheet) var(--radius-sheet) 0 0;
    background: var(--surface);
    color: var(--text);
  }

  dialog::backdrop {
    background: var(--backdrop);
  }

  .sheet {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 10px 20px calc(20px + env(safe-area-inset-bottom));
  }

  .grip {
    align-self: center;
    width: 40px;
    height: 4px;
    border-radius: 2px;
    background: var(--line);
  }

  h2 {
    font-size: 24px;
    font-weight: 500;
  }

  .sheet :global(.sheet-action) {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-height: var(--touch);
    padding: 0 16px;
    border: 1px solid var(--line);
    border-radius: var(--radius-card);
    background: var(--bg);
    color: var(--text);
    font: inherit;
    font-weight: 500;
    text-align: left;
    cursor: pointer;
  }

  .sheet :global(.sheet-action.strong) {
    border-color: var(--primary);
    background: var(--primary);
    color: var(--on-primary);
    justify-content: center;
  }
</style>

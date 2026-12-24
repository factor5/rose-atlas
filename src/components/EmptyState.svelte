<script lang="ts">
  import type { Snippet } from 'svelte';
  import RoseDrawing from './RoseDrawing.svelte';

  /** `children`: an optional button under the sentence, e.g. "Разгледай каталога"; give it the class `empty-action`. */
  let { text, children }: { text: string; children?: Snippet } = $props();
</script>

<div class="empty">
  <RoseDrawing />
  <p>{text}</p>
  {#if children}<div class="action">{@render children()}</div>{/if}
</div>

<style>
  .empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    padding: 48px 24px;
    text-align: center;
    color: var(--muted);
  }

  p {
    margin: 0;
    max-width: 30ch;
  }

  .action {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }

  .action :global(.empty-action) {
    display: inline-flex;
    align-items: center;
    min-height: var(--touch);
    padding: 0 20px;
    border: 1px solid var(--primary);
    border-radius: 999px;
    background: transparent;
    color: var(--primary);
    font: inherit;
    font-weight: 500;
    text-decoration: none;
    cursor: pointer;
  }
</style>

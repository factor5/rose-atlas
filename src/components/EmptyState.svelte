<script lang="ts">
  import type { Snippet } from 'svelte';
  import RoseDrawing from './RoseDrawing.svelte';

  /** `children`: an optional button under the sentence, e.g. "Разгледай каталога". */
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
</style>

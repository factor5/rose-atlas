<script lang="ts">
  import RoseDrawing from './RoseDrawing.svelte';

  let { text }: { text: string } = $props();
</script>

<div class="empty">
  <RoseDrawing />
  <p>{text}</p>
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
</style>

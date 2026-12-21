<script lang="ts">
  let { text }: { text: string } = $props();
</script>

<div class="empty">
  <svg viewBox="0 0 120 120" width="120" height="120" fill="none" stroke="currentColor" stroke-width="1.2"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M60 112V54" />
    <path d="M60 86c-12 0-20-8-21-18 11-1 20 6 21 18z" />
    <path d="M60 80c10 0 17-6 18-15-10-1-17 5-18 15z" />
    <path d="M60 30c8-9 22-7 22 5 0 11-10 19-22 19s-22-8-22-19c0-12 14-14 22-5z" />
    <path d="M60 30c-4 4-5 10-1 14 4 3 9 1 10-3" />
    <path d="M52 38c2 6 8 9 14 6" />
  </svg>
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

  svg {
    color: var(--primary);
    opacity: 0.7;
  }

  p {
    margin: 0;
    max-width: 30ch;
  }
</style>

<script lang="ts">
  // Line icons for the tab bar, drawn for this app (stroke only, 24 px grid).
  type Name = 'discover' | 'catalogue' | 'garden' | 'guides' | 'profile';
  let { name }: { name: Name } = $props();
</script>

<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  {#if name === 'discover'}
    <circle cx="12" cy="12" r="9" />
    <path d="M15.5 8.5l-2 5-5 2 2-5z" />
  {:else if name === 'catalogue'}
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
  {:else if name === 'garden'}
    <path d="M12 21v-8" />
    <path d="M12 16c-3 0-5-2-5-4.5C9.5 11.5 12 13 12 16z" />
    <path d="M12 7.5c1.6-1.8 4-1.5 4 .8 0 1.9-1.8 3.2-4 3.2s-4-1.3-4-3.2c0-2.3 2.4-2.6 4-.8z" />
    <path d="M12 7.5V4.5" />
  {:else if name === 'guides'}
    <path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5z" />
    <path d="M12 6v13.5" />
  {:else if name === 'profile'}
    <circle cx="12" cy="8.5" r="3.5" />
    <path d="M5 20c1-3.5 3.8-5.5 7-5.5s6 2 7 5.5" />
  {/if}
</svg>

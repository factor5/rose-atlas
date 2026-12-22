<script lang="ts">
  // Line icons drawn for this app (stroke only, 24 px grid).
  type Name =
    | 'discover' | 'catalogue' | 'garden' | 'guides' | 'profile'
    | 'heart' | 'plus' | 'back' | 'close' | 'scent' | 'up' | 'star' | 'check' | 'filter' | 'search';
  /** `filled`: the shape filled in, e.g. the heart of a rose in Любими. */
  let { name, size = 24, filled = false }: { name: Name; size?: number; filled?: boolean } = $props();
</script>

<svg viewBox="0 0 24 24" width={size} height={size} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="1.6"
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
  {:else if name === 'heart'}
    <path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z" />
  {:else if name === 'plus'}
    <path d="M12 5v14M5 12h14" />
  {:else if name === 'back'}
    <path d="M15 5l-7 7 7 7" />
  {:else if name === 'close'}
    <path d="M6 6l12 12M18 6L6 18" />
  {:else if name === 'scent'}
    <path d="M8 20c-2-3 2-5 0-8s2-5 0-8" />
    <path d="M13 20c-2-3 2-5 0-8s2-5 0-8" />
    <path d="M18 20c-2-3 2-5 0-8s2-5 0-8" />
  {:else if name === 'up'}
    <path d="M12 19V5M6 11l6-6 6 6" />
  {:else if name === 'star'}
    <path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z" />
  {:else if name === 'filter'}
    <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="10" cy="17" r="2" />
  {:else if name === 'search'}
    <circle cx="11" cy="11" r="6" />
    <path d="M15.5 15.5L20 20" />
  {:else if name === 'check'}
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  {/if}
</svg>

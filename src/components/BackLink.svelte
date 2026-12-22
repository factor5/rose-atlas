<script lang="ts">
  import Icon from './Icon.svelte';

  let { href, label, onclick }: { href: string; label: string; onclick?: (e: MouseEvent) => void } = $props();
</script>

<a {href} {onclick}><Icon name="back" size={20} />{label}</a>

<style>
  a {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: var(--touch);
    color: var(--primary);
    text-decoration: none;
    font-weight: 500;
  }
</style>

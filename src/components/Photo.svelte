<script lang="ts">
  // A photo: from Wikimedia Commons in the catalogue, or one of hers (from the device or Storage). Asked for with
  // CORS, so the service worker can keep it for offline use (vite.config.ts); a photo that cannot load, or has
  // nowhere to load from yet, shows a calm placeholder instead.
  import { t } from '../lib/i18n';

  let { src, alt, eager = false }: { src: string | null | undefined; alt: string; eager?: boolean } = $props();
  let failed = $state(false);
</script>

{#if failed || !src}
  <div class="placeholder" role="img" aria-label={alt} title={t('photo.unavailable')}>
    <svg viewBox="0 0 120 120" width="56" height="56" fill="none" stroke="currentColor" stroke-width="1.4"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M60 112V54" />
      <path d="M60 86c-12 0-20-8-21-18 11-1 20 6 21 18z" />
      <path d="M60 30c8-9 22-7 22 5 0 11-10 19-22 19s-22-8-22-19c0-12 14-14 22-5z" />
    </svg>
  </div>
{:else}
  <img {src} {alt} loading={eager ? 'eager' : 'lazy'} decoding="async" crossorigin="anonymous"
    onerror={() => (failed = true)} />
{/if}

<style>
  img,
  .placeholder {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .placeholder {
    display: grid;
    place-items: center;
    color: var(--muted);
    background: var(--line);
  }
</style>

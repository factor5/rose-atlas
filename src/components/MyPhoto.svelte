<script lang="ts">
  // One of her photos, by its Storage path (docs/specs/notes.md): from the device while it waits to be uploaded,
  // with a small "чака връзка" mark, else from Storage; the placeholder when neither has it.
  import Photo from './Photo.svelte';
  import { t } from '../lib/i18n';
  import { userPhotos } from '../lib/user/photos.svelte';

  let { path, alt, src }: {
    path: string;
    alt: string;
    /** Where to show it from instead, for a photo just added in the editor and not yet kept. */
    src?: string;
  } = $props();
</script>

<span class="my-photo">
  <Photo src={src ?? userPhotos.url(path)} {alt} />
  {#if !src && userPhotos.waiting(path)}<span class="waiting">{t('notes.waiting')}</span>{/if}
</span>

<style>
  .my-photo {
    position: relative;
    display: block;
    width: 100%;
    height: 100%;
  }

  .waiting {
    position: absolute;
    left: 4px;
    right: 4px;
    bottom: 4px;
    padding: 1px 4px;
    border-radius: 6px;
    background: var(--toast-bg);
    color: var(--toast-text);
    font-size: 11px;
    line-height: 1.4;
    text-align: center;
  }
</style>

<script lang="ts">
  // A photo's author, licence (linked when Commons gives the licence page) and source link.
  import { t } from '../lib/i18n';
  import type { Photo } from '../lib/catalogue/store';

  let { photo }: { photo: Pick<Photo, 'author' | 'license' | 'licenseUrl' | 'sourceUrl'> } = $props();
</script>

<span class="author">{photo.author}</span> ·
{#if photo.licenseUrl}<a href={photo.licenseUrl} target="_blank" rel="noopener">{photo.license}</a>{:else}{photo.license}{/if}
· <a href={photo.sourceUrl} target="_blank" rel="noopener">{t('credits.source')}</a>

<style>
  a {
    color: var(--primary);
  }
</style>

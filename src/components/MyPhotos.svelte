<script lang="ts">
  // "Мои снимки" (docs/specs/notes.md): her own photos of a rose, the last added first. While the rose is in
  // Имам я she adds them with "+ Снимка" (the phone's own picker, several at once; each made smaller here, at most
  // 1600 px, WebP, and kept on the device until it uploads) and deletes one from the full-screen view, with an
  // undo toast. Once the rose has left Имам я the photos stay and still show, but cannot be changed.
  // In "Моето растение" (`inCard`) it is a part of the card; elsewhere a section of its own, shown only when
  // there are photos.
  import Icon from './Icon.svelte';
  import MyPhoto from './MyPhoto.svelte';
  import PhotoViewer from './PhotoViewer.svelte';
  import { t } from '../lib/i18n';
  import { prompts } from '../lib/prompts.svelte';
  import type { RoseRef } from '../lib/user/list-actions';
  import { userLists } from '../lib/user/lists.svelte';
  import { resizePhoto } from '../lib/user/photo-resize';
  import { userPhotos } from '../lib/user/photos.svelte';

  let { rose, inCard = false }: { rose: RoseRef; inCard?: boolean } = $props();

  const id = $props.id();
  const photos = $derived(userLists.photosOf(rose.id));
  const editable = $derived(userLists.has('mine', rose.id));
  let fileInput: HTMLInputElement | undefined = $state();
  /** Photos being made smaller, shown as empty places until they are added. */
  let resizing = $state(0);
  let failed = $state(false);
  let viewing: number | undefined = $state();
  const alt = (n: number) => t('gallery.photo', { n, count: photos.length });

  /** Makes the picked photos smaller and adds them to the gallery. */
  async function picked() {
    const files = [...(fileInput?.files ?? [])];
    if (fileInput) fileInput.value = '';
    failed = false;
    resizing += files.length;
    await Promise.all(files.map(async (file) => {
      try {
        const path = userPhotos.newPath();
        if (!path) return;
        const { blob, width, height } = await resizePhoto(file);
        await userLists.addPhotos(rose.id, [{ path, blob, width, height }]);
      } catch (error) {
        console.error('Розов атлас: a photo could not be added', error);
        failed = true;
      } finally {
        resizing -= 1;
      }
    }));
  }

  async function remove(index: number) {
    const photo = photos[index];
    const deletion = photo ? await userLists.deletePhoto(photo.id) : null;
    if (deletion) prompts.showToast(t('gallery.deleted'), deletion.undo, deletion.settle);
  }
</script>

{#if inCard || photos.length}
  <section class={['gallery', { alone: !inCard }]} aria-labelledby="{id}-title">
    {#if inCard}<h3 id="{id}-title">{t('gallery.title')}</h3>{:else}<h2 id="{id}-title">{t('gallery.title')}</h2>{/if}
    <ul class="photos" aria-labelledby="{id}-title">
      {#each photos as photo, i (photo.id)}
        <li>
          <button type="button" class="thumb" aria-label={alt(i + 1)} onclick={() => (viewing = i)}>
            <MyPhoto path={photo.path} alt={alt(i + 1)} />
          </button>
        </li>
      {/each}
      {#each { length: resizing }, i (i)}<li class="busy" aria-busy="true"></li>{/each}
    </ul>
    {#if editable}
      <button type="button" class="add" onclick={() => fileInput?.click()}>
        <Icon name="plus" size={20} />{t('gallery.add')}
      </button>
      <input type="file" accept="image/*" multiple hidden bind:this={fileInput} onchange={picked} aria-label={t('gallery.add')} />
    {/if}
    {#if failed}<p class="error" role="alert">{t('notes.photoFailed')}</p>{/if}
  </section>
{/if}

{#if viewing !== undefined}
  <PhotoViewer name={rose.name} start={viewing} onclose={() => (viewing = undefined)}
    ondelete={editable ? (index) => void remove(index) : undefined}
    photos={photos.map((photo) => ({ id: photo.id, src: userPhotos.url(photo.path) }))} />
{/if}

<style>
  .gallery {
    display: grid;
    gap: 10px;
  }

  .alone {
    margin-top: 20px;
  }

  h2 {
    font-size: 24px;
    font-weight: 500;
  }

  h3 {
    color: var(--muted);
    font-family: inherit;
    font-size: 14px;
    font-weight: 400;
  }

  .photos {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .photos:empty {
    display: none;
  }

  .photos li {
    aspect-ratio: 1;
    border-radius: 10px;
    overflow: hidden;
    background: var(--line);
  }

  .thumb {
    display: block;
    width: 100%;
    height: 100%;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
  }

  .add {
    display: inline-flex;
    align-items: center;
    justify-self: start;
    gap: 6px;
    min-height: var(--touch);
    padding: 0 18px;
    border: 1px solid var(--primary);
    border-radius: 999px;
    background: transparent;
    color: var(--primary);
    font: inherit;
    font-weight: 500;
    cursor: pointer;
  }

  .error {
    margin: 0;
    color: var(--primary);
    font-size: 14px;
  }
</style>

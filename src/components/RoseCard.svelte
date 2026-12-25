<script lang="ts">
  // A rose in a grid: a catalogue rose, or one she added by hand (in Градина), which has no catalogue photo and
  // no fragrance. In Градина (`ownPhoto`) her main photo of the rose (the starred one, else the one she added last;
  // docs/specs/rose-page-and-own-photos.md) stands in for the catalogue picture or the drawing.
  import Icon from './Icon.svelte';
  import MyPhoto from './MyPhoto.svelte';
  import ListButtons from './ListButtons.svelte';
  import Photo from './Photo.svelte';
  import RoseDrawing from './RoseDrawing.svelte';
  import { t } from '../lib/i18n';
  import { hashForRose } from '../lib/tabs';
  import { fragranceName, type CatalogueIndex, type Rose } from '../lib/catalogue/store';
  import { customRoseIdOf, type CustomRose } from '../lib/user/lists';
  import { userLists } from '../lib/user/lists.svelte';
  import { morph } from '../lib/motion.svelte';
  import { cardPicture, movesPhoto } from '../lib/photo-move';

  let { rose, cat, href = hashForRose(rose.id), onopen, ownPhoto = false }: {
    rose: Rose | CustomRose;
    cat: CatalogueIndex;
    href?: string;
    onopen?: () => void;
    ownPhoto?: boolean;
  } = $props();

  const photo = $derived(cat.photos(rose.id)[0]);
  const mine = $derived(ownPhoto ? userLists.mainPhoto(rose.id) : undefined);
  /**
   * The picture that can move into the rose page: her own rose's main photo, which tops its page too; none for her
   * photo on a catalogue rose, whose page shows the catalogue's, so that fades.
   */
  const movable = $derived(cardPicture(mine && { id: mine.id, onPage: customRoseIdOf(rose.id) !== null }, photo?.id));
  const colors = $derived(rose.colors.flatMap((id) => cat.color(id) ?? []));
  const fragrance = $derived('fragrance' in rose ? rose.fragrance : 0);
  const scent = $derived(fragranceName(fragrance));
</script>

<li class="card">
  <!-- The picture moves into the rose page's when the page shows it too (docs/specs/polish.md, "Motion"). -->
  <a {href} onclick={() => { morph.photoId = movable; onopen?.(); }}>
    <div class={['photo', { morph: movesPhoto(movable, morph.photoId) }]}>
      {#if mine}<MyPhoto path={mine.path} alt={rose.name} />{:else if photo}<Photo src={photo.thumbUrl} alt={rose.name} />{:else if !('fragrance' in rose)}<div class="drawing"><RoseDrawing size={96} /></div>{/if}
    </div>
    <div class="text">
      <h2>{rose.name}</h2>
      {#if rose.classId}<p class="class">{cat.className(rose.classId)}</p>{/if}
      <div class="meta">
        <span class="dots" role="img" aria-label={t('rose.colors', { colors: colors.map((c) => c.name).join(', ') })}>
          {#each colors as color (color.id)}
            <span class="dot" style:--dot={color.hex}></span>
          {/each}
        </span>
        {#if fragrance >= 2}
          <span class="scent" role="img" aria-label={scent} title={scent}><Icon name="scent" size={18} /></span>
        {/if}
      </div>
    </div>
  </a>
  <div class="actions"><ListButtons rose={rose} compact /></div>
</li>

<style>
  .card {
    position: relative;
    display: flex;
    flex-direction: column;
    background: var(--surface);
    border-radius: var(--radius-card);
    box-shadow: var(--shadow);
    border: 1px solid var(--line);
    overflow: hidden;
  }

  a {
    color: inherit;
    text-decoration: none;
    flex: 1;
  }

  .photo {
    aspect-ratio: 4 / 5;
    background: var(--line);
  }

  .drawing {
    display: grid;
    place-items: center;
    height: 100%;
  }

  .text {
    padding: 10px 12px 0;
  }

  h2 {
    font-size: 20px;
    font-weight: 500;
  }

  .class {
    margin: 2px 0 0;
    font-size: 13px;
    color: var(--muted);
  }

  .meta {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 6px;
    min-height: 20px;
  }

  .dots {
    display: inline-flex;
    gap: 4px;
  }

  .dot {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--dot);
    box-shadow: inset 0 0 0 1px var(--line);
  }

  .scent {
    display: inline-flex;
    color: var(--secondary);
  }

  .actions {
    display: flex;
    justify-content: flex-end;
    padding: 0 2px;
  }
</style>

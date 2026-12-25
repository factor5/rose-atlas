// Motion (docs/specs/polish.md, "Motion"): the screen fades and the card-to-photo move between screens, built on
// the browser's View Transitions, and the sheets' slide down when they close. Every one is skipped when the phone
// asks to reduce motion; a browser without View Transitions changes screens at once.
import { tick } from 'svelte';

/** True when the phone's "reduce motion" setting is on. */
export function reducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** A duration token from `src/app.css` (`--motion-short`, `--motion-medium`), in milliseconds; 0 when motion is reduced. */
export function duration(token: '--motion-short' | '--motion-medium'): number {
  if (reducedMotion()) return 0;
  const value = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  const ms = parseFloat(value);
  return Number.isFinite(ms) ? (value.endsWith('ms') ? ms : ms * 1000) : 0;
}

/**
 * The picture that moves between a rose's card and its page: the picture the card showed when she opened the rose,
 * its catalogue photo or her own rose's main photo (none when a catalogue rose's card showed her own photo), kept while that rose's page is open (so going back moves it
 * back to the card), and forgotten after any other move. A card and a rose page's shown photo carry the `morph`
 * class (`view-transition-name: rose-photo`) only while they show this picture (`movesPhoto` in `photo-move.ts`).
 */
export const morph = $state({ photoId: undefined as string | undefined });

const MORPHING = '.morph';
const PAGE_MORPHING = '.morph[data-morph="page"]';

/** Changes the screen with `update`: a short cross-fade, or, from a rose's card to its page and back, the photo's move. */
export function changeScreen(update: () => void): void {
  if (typeof document.startViewTransition !== 'function' || reducedMotion()) {
    update();
    forgetMorph();
    return;
  }
  const root = document.documentElement;
  const fromMorph = document.querySelector(MORPHING) !== null;
  const transition = document.startViewTransition(async () => {
    update();
    await tick();
    // The photo moves only when both screens have it; the move then takes the place of the fade.
    if (fromMorph && document.querySelector(MORPHING)) root.dataset.motion = 'rose';
  });
  // A transition the browser skips (a second screen change before the first ends) rejects; the screen still changes.
  transition.ready.catch(() => {});
  transition.finished.catch(() => {}).finally(() => {
    delete root.dataset.motion;
    forgetMorph();
  });
}

function forgetMorph() {
  if (morph.photoId && !document.querySelector(PAGE_MORPHING)) morph.photoId = undefined;
}

const closing = new WeakSet<HTMLDialogElement>();

/** Closes a bottom sheet: it slides down over the fading backdrop, then the dialog closes (and fires `close`). */
export async function closeSheet(dialog: HTMLDialogElement | undefined): Promise<void> {
  if (!dialog?.open || closing.has(dialog)) return;
  const ms = duration('--motion-medium');
  if (ms > 0 && typeof dialog.animate === 'function') {
    closing.add(dialog);
    const options = { duration: ms, easing: 'ease-in', fill: 'forwards' } as const;
    try {
      await Promise.all([
        dialog.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(100%)' }], options).finished,
        dialog.animate([{ opacity: 1 }, { opacity: 0 }], { ...options, pseudoElement: '::backdrop' }).finished,
      ]);
    } catch {
      // An animation that was cancelled (the sheet left the page) closes it at once.
    } finally {
      closing.delete(dialog);
    }
  }
  dialog.close();
  for (const animation of dialog.getAnimations({ subtree: true })) animation.cancel();
}

/** For a sheet's `oncancel` (Escape, or Back on Android): close it with its slide instead of at once. */
export function cancelSheet(e: Event): void {
  e.preventDefault();
  void closeSheet(e.currentTarget as HTMLDialogElement);
}

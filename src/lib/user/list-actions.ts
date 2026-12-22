// What the list buttons do (docs/specs/accounts-and-lists.md): signed out, they ask her to sign in first and
// then do what she tapped; signed in, they add or remove, with a toast to undo. Taking a rose out of Имам я
// asks first, since its planting date, place and source go with it; its notes stay (docs/specs/notes.md). Her
// own rose leaving its last list is deleted with it, and with its notes and photos: if it has any, that asks
// first from any list. Deleting her own rose from its page asks first.
import { t, type TextKey } from '../i18n';
import { prompts } from '../prompts.svelte';
import { userLists } from './lists.svelte';
import { session } from './session.svelte';
import type { ListName } from './lists';

export interface RoseRef {
  id: string;
  name: string;
}

const listName = (list: ListName) => t(`lists.${list}`);

// One action at a time, each deciding on what the one before left: two quick taps on "Имам я" before the
// lists have loaded add the rose and then ask to take it out, rather than adding it twice.
let queue: Promise<void> = Promise.resolve();
function inTurn<A extends unknown[]>(action: (...args: A) => Promise<void>): (...args: A) => Promise<void> {
  return (...args) => (queue = queue.then(() => action(...args)).catch((error) => console.error('Розов атлас: a list action failed', error)));
}

/** Does `action` now when signed in, otherwise after she signs in from the sheet. */
export function whenSignedIn(action: () => void): void {
  if (session.status === 'signed-in') action();
  else prompts.askToSignIn(action);
}

async function add(list: ListName, rose: RoseRef): Promise<void> {
  const change = await userLists.add(list, rose.id);
  if (!change) return;
  const text = change.movedFrom
    ? t('lists.movedTo', { list: listName(list), from: listName(change.movedFrom) })
    : t('lists.addedTo', { list: listName(list) });
  prompts.showToast(text, change.undo);
}

async function remove(list: ListName, rose: RoseRef): Promise<void> {
  const question = removalQuestion(list, rose.id);
  if (question && !(await prompts.confirm(t(question.text, { name: rose.name }), t(question.answer)))) return;
  const change = await userLists.remove(list, rose.id);
  if (!change) return;
  // A confirmed removal has nothing to undo.
  prompts.showToast(t('lists.removed'), question ? undefined : change.undo);
}

/** What to ask before taking a rose out of a list, if anything: the question and the button that does it. */
function removalQuestion(list: ListName, roseId: string): { text: TextKey; answer: TextKey } | null {
  const last = userLists.isLastList(list, roseId);
  if (last && userLists.hasNotesOrPhotos(roseId)) return { text: 'custom.confirmDeleteNotes', answer: 'custom.delete' };
  if (list !== 'mine') return null;
  return { text: last ? 'lists.confirmRemoveMineLast' : 'lists.confirmRemoveMine', answer: 'lists.remove' };
}

export const addTo = inTurn(add);
export const removeFrom = inTurn(remove);

/** In the list: take it out; otherwise put it in. Decided once the lists are known, e.g. right after sign-in. */
export const toggle = inTurn(async (list: ListName, rose: RoseRef) => {
  if (!(await userLists.whenReady())) return;
  await (userLists.has(list, rose.id) ? remove(list, rose) : add(list, rose));
});

/** Deletes her own rose from every list, once she confirms; true when deleted. */
export const deleteCustomRose = async (rose: RoseRef): Promise<boolean> => {
  const question = userLists.hasNotesOrPhotos(rose.id) ? 'custom.confirmDeleteNotes' : 'custom.confirmDelete';
  return (await prompts.confirm(t(question, { name: rose.name }), t('custom.delete'))) && userLists.deleteCustom(rose.id);
};

// What the list buttons do (docs/specs/accounts-and-lists.md): signed out, they ask her to sign in first and
// then do what she tapped; signed in, they add or remove, with a toast to undo. Taking a rose out of Имам я
// asks first, since its planting date, place and notes go with it.
import { t } from '../i18n';
import { prompts } from '../prompts.svelte';
import { userLists } from './lists.svelte';
import { session } from './session.svelte';
import type { ListName } from './lists';

export interface RoseRef {
  id: string;
  name: string;
}

const listName = (list: ListName) => t(`lists.${list}`);

/** Does `action` now when signed in, otherwise after she signs in from the sheet. */
export function whenSignedIn(action: () => void): void {
  if (session.status === 'signed-in') action();
  else prompts.askToSignIn(action);
}

export async function addTo(list: ListName, rose: RoseRef): Promise<void> {
  const change = await userLists.add(list, rose.id);
  if (!change) return;
  const text = change.movedFrom
    ? t('lists.movedTo', { list: listName(list), from: listName(change.movedFrom) })
    : t('lists.addedTo', { list: listName(list) });
  prompts.showToast(text, change.undo);
}

export async function removeFrom(list: ListName, rose: RoseRef): Promise<void> {
  if (list === 'mine' && !(await prompts.confirm(t('lists.confirmRemoveMine', { name: rose.name }), t('lists.remove')))) return;
  const change = await userLists.remove(list, rose.id);
  if (!change) return;
  // Имам я was confirmed, so there is nothing to undo.
  prompts.showToast(t('lists.removed'), list === 'mine' ? undefined : change.undo);
}

/** In the list: take it out; otherwise put it in. Decided once the lists are known, e.g. right after sign-in. */
export async function toggle(list: ListName, rose: RoseRef): Promise<void> {
  if (!(await userLists.whenReady())) return;
  await (userLists.has(list, rose.id) ? removeFrom(list, rose) : addTo(list, rose));
}

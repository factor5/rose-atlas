import { doc, getDoc, type Firestore } from 'firebase/firestore';

/**
 * Whether an account may use the app: only those with a hand-made `allowed/{email}` document
 * (docs/specs/accounts-and-lists.md). "unknown" means the answer could not be had, e.g. offline with
 * nothing cached; the app then keeps a signed-in account rather than throwing her out.
 */
export type Access = 'allowed' | 'denied' | 'unknown';

export async function checkAccess(db: Firestore, email: string | null): Promise<Access> {
  if (!email) return 'denied';
  try {
    const allowed = await getDoc(doc(db, 'allowed', email));
    return allowed.exists() ? 'allowed' : 'denied';
  } catch (error) {
    return (error as { code?: string }).code === 'permission-denied' ? 'denied' : 'unknown';
  }
}

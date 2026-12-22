// The app-wide toast, confirmation and sign-in sheet (docs/specs/accounts-and-lists.md). Any screen asks
// for one here; App.svelte shows it, so it stays put when the screen under it changes.

/** How long a toast stays, so there is time to tap "Отмени". */
export const TOAST_MS = 6000;

export interface Toast {
  id: number;
  text: string;
  undo?: () => void;
}

export interface Confirmation {
  text: string;
  confirm: string;
  answer: (yes: boolean) => void;
}

class Prompts {
  toast: Toast | null = $state(null);
  confirmation: Confirmation | null = $state(null);
  /** What to do once she has signed in from the sheet; the sheet is open while this is set. */
  afterSignIn: (() => void) | null = $state(null);

  #toasts = 0;
  #timer: ReturnType<typeof setTimeout> | undefined;

  showToast(text: string, undo?: () => void): void {
    clearTimeout(this.#timer);
    const id = ++this.#toasts;
    this.toast = { id, text, undo };
    this.#timer = setTimeout(() => this.hideToast(id), TOAST_MS);
  }

  hideToast(id = this.toast?.id): void {
    if (this.toast?.id === id) this.toast = null;
  }

  /** Asks a yes-or-no question; true when she confirms. */
  confirm(text: string, confirm: string): Promise<boolean> {
    this.confirmation?.answer(false);
    return new Promise((resolve) => {
      this.confirmation = {
        text,
        confirm,
        answer: (yes) => {
          this.confirmation = null;
          resolve(yes);
        },
      };
    });
  }

  askToSignIn(then: () => void): void {
    this.afterSignIn = then;
  }
}

export const prompts = new Prompts();

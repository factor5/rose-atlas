/**
 * Opens a date field's picker on a tap anywhere on it; on a computer a click opens only the part it lands on.
 * Use as the field's `onclick`.
 */
export function openPicker(e: MouseEvent): void {
  try {
    (e.currentTarget as HTMLInputElement).showPicker();
  } catch {
    // Not offered by this browser: the field still takes typing.
  }
}

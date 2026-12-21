import bg from '../bg.json';

export type TextKey = keyof typeof bg;

/** The Bulgarian text for `key`, with `{name}` placeholders filled from `values`. */
export function t(key: TextKey, values: Record<string, string | number> = {}): string {
  return bg[key].replace(/\{(\w+)\}/g, (whole, name: string) => (name in values ? String(values[name]) : whole));
}

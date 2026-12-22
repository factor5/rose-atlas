import { describe, expect, it } from 'vitest';
import { firebaseTarget } from './config';

describe('Firebase target', () => {
  const options = { apiKey: 'key', projectId: 'rose-atlas' };

  it('uses the emulator in emulator builds, even with a real config', () => {
    expect(firebaseTarget(true, options)).toEqual({ kind: 'emulator' });
  });

  it('uses the real project once its config is filled in', () => {
    expect(firebaseTarget(false, options)).toEqual({ kind: 'project', options });
  });

  it('hides sign-in until then', () => {
    expect(firebaseTarget(false, null)).toEqual({ kind: 'none' });
  });
});

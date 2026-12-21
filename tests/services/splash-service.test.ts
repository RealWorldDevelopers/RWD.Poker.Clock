import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  SPLASH_SESSION_KEY,
  shouldShowSplash,
  markSplashSeen,
  prefersReducedMotion,
} from '../../src/services/splash-service';

function createMemoryStorage(initial: Record<string, string> = {}) {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };
}

describe('splash-service', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows splash on a fresh session and hides it after markSplashSeen', () => {
    const storage = createMemoryStorage();
    expect(shouldShowSplash(storage)).toBe(true);

    markSplashSeen(storage);
    expect(storage.getItem(SPLASH_SESSION_KEY)).toBe('true');
    expect(shouldShowSplash(storage)).toBe(false);
  });

  it('falls back safely when storage is unavailable or throws', () => {
    expect(shouldShowSplash(null)).toBe(true);
    expect(() => markSplashSeen(null)).not.toThrow();

    const throwingStorage = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    expect(shouldShowSplash(throwingStorage)).toBe(true);
    expect(() => markSplashSeen(throwingStorage)).not.toThrow();
  });

  it('detects prefers-reduced-motion when window.matchMedia is available', () => {
    expect(prefersReducedMotion()).toBe(false);

    vi.stubGlobal('window', {
      matchMedia: vi.fn(() => ({ matches: true })),
    });
    expect(prefersReducedMotion()).toBe(true);
  });
});

// This file manages session-level splash screen visibility and timing constants.

export const SPLASH_SESSION_KEY = 'poker_clock_splash_seen';
export const SPLASH_DISPLAY_MS = 1800;
export const SPLASH_FADE_MS = 350;

type StorageReader = Pick<Storage, 'getItem'>;
type StorageWriter = Pick<Storage, 'setItem'>;

function getDefaultSessionStorage(): Storage | null {
  try {
    return typeof sessionStorage !== 'undefined' ? sessionStorage : null;
  } catch {
    return null;
  }
}

// Return true on a fresh browser session so returning organizers are not blocked on reload.
export function shouldShowSplash(storage: StorageReader | null = getDefaultSessionStorage()): boolean {
  if (!storage) {
    return true;
  }
  try {
    return storage.getItem(SPLASH_SESSION_KEY) !== 'true';
  } catch {
    return true;
  }
}

// Record that the splash screen has been shown during the current browser session.
export function markSplashSeen(storage: StorageWriter | null = getDefaultSessionStorage()): void {
  if (!storage) {
    return;
  }
  try {
    storage.setItem(SPLASH_SESSION_KEY, 'true');
  } catch {
    // Ignore storage errors when sessionStorage is restricted.
  }
}

// Check whether the user requested reduced motion in OS or browser settings.
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

import { describe, it, expect, vi } from 'vitest';
import { PwaInstallStore, BeforeInstallPromptEvent } from '../../src/services/pwa-install-service';

function createMockPrompt(outcome: 'accepted' | 'dismissed' = 'accepted'): BeforeInstallPromptEvent {
  return {
    prompt: vi.fn(async () => {}),
    userChoice: Promise.resolve({ outcome }),
  } as unknown as BeforeInstallPromptEvent;
}

describe('PwaInstallStore', () => {
  it('tracks installability when deferred prompt is set and clears on accepted install', async () => {
    const store = new PwaInstallStore();
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    expect(store.getCanInstall()).toBe(false);
    expect(store.getIsStandalone()).toBe(false);

    const promptEvent = createMockPrompt('accepted');
    store.setDeferredPrompt(promptEvent);

    expect(store.getCanInstall()).toBe(true);
    expect(listener).toHaveBeenCalledTimes(1);

    const installed = await store.promptInstall();
    expect(installed).toBe(true);
    expect(store.getCanInstall()).toBe(false);
    expect(store.getIsStandalone()).toBe(true);
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
  });

  it('keeps prompt available when user dismisses install dialog', async () => {
    const store = new PwaInstallStore();
    const promptEvent = createMockPrompt('dismissed');
    store.setDeferredPrompt(promptEvent);

    const installed = await store.promptInstall();
    expect(installed).toBe(false);
    expect(store.getCanInstall()).toBe(true);
    expect(store.getIsStandalone()).toBe(false);
  });

  it('returns false when promptInstall is called without a deferred prompt', async () => {
    const store = new PwaInstallStore();
    expect(await store.promptInstall()).toBe(false);
  });
});

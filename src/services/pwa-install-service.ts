// This file captures browser PWA install events early so none are missed before React mounts.

export interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

type InstallListener = () => void;

export class PwaInstallStore {
  private deferredPrompt: BeforeInstallPromptEvent | null = null;
  private isStandaloneMode: boolean = false;
  private listeners = new Set<InstallListener>();
  private initialized: boolean = false;

  init(): void {
    if (this.initialized || typeof window === 'undefined') {
      return;
    }
    this.initialized = true;

    this.isStandaloneMode = PwaInstallStore.detectStandalone();

    window.addEventListener('beforeinstallprompt', (e: Event) => {
      e.preventDefault();
      this.setDeferredPrompt(e as BeforeInstallPromptEvent);
    });

    window.addEventListener('appinstalled', () => {
      this.markInstalled();
    });
  }

  static detectStandalone(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }
    const matchesDisplayMode =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(display-mode: standalone)').matches;
    const isIosStandalone =
      (window.navigator as unknown as { standalone?: boolean })?.standalone === true;
    return matchesDisplayMode || isIosStandalone;
  }

  setDeferredPrompt(promptEvent: BeforeInstallPromptEvent | null): void {
    this.deferredPrompt = promptEvent;
    this.notify();
  }

  markInstalled(): void {
    this.deferredPrompt = null;
    this.isStandaloneMode = true;
    this.notify();
  }

  getCanInstall(): boolean {
    return this.deferredPrompt !== null && !this.isStandaloneMode;
  }

  getIsStandalone(): boolean {
    return this.isStandaloneMode;
  }

  async promptInstall(): Promise<boolean> {
    if (!this.deferredPrompt) {
      return false;
    }
    await this.deferredPrompt.prompt();
    const choice = await this.deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      this.markInstalled();
      return true;
    }
    return false;
  }

  subscribe(listener: InstallListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }
}

export const pwaInstallStore = new PwaInstallStore();
pwaInstallStore.init();

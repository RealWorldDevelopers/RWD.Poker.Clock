// This file manages the browser PWA installation prompt.
// It allows users to install the clock as a standalone offline desktop or mobile app.

import { useState, useEffect, useCallback } from 'react';
import { pwaInstallStore } from '../services/pwa-install-service';

export function usePwaInstall() {
  const [canInstall, setCanInstall] = useState<boolean>(() => pwaInstallStore.getCanInstall());
  const [isStandalone, setIsStandalone] = useState<boolean>(() => pwaInstallStore.getIsStandalone());

  useEffect(() => {
    pwaInstallStore.init();
    setCanInstall(pwaInstallStore.getCanInstall());
    setIsStandalone(pwaInstallStore.getIsStandalone());

    return pwaInstallStore.subscribe(() => {
      setCanInstall(pwaInstallStore.getCanInstall());
      setIsStandalone(pwaInstallStore.getIsStandalone());
    });
  }, []);

  const triggerInstall = useCallback(async () => {
    return pwaInstallStore.promptInstall();
  }, []);

  return {
    canInstall,
    isStandalone,
    triggerInstall,
  };
}

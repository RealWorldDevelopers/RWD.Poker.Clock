// This file is the top-level application container for the poker tournament clock.

import React, { useState, useEffect, lazy, Suspense } from 'react';
import { useTournamentTimer } from './hooks/use-tournament-timer';
import { useFullscreen } from './hooks/use-fullscreen';
import { usePwaInstall } from './hooks/use-pwa-install';
import { audioService } from './services/audio-service';
import { getDefaultTournament, loadActiveTournament } from './storage/tournament-repository';
import { TournamentConfig, TournamentState } from './domain/models/tournament';
import { formatTotalElapsed } from './domain/models/timer';

// Child components
import { ClockDisplay } from './components/clock/ClockDisplay';
import { BlindsDisplay } from './components/clock/BlindsDisplay';
import { NextLevelPreview } from './components/clock/NextLevelPreview';
import { ChipLegend } from './components/clock/ChipLegend';
import { ClockControls } from './components/clock/ClockControls';
import { CopyrightNotice } from './components/common/CopyrightNotice';
import { SplashScreen } from './components/common/SplashScreen';
import { shouldShowSplash } from './services/splash-service';

// Lazy-load modal dialogs so initial clock load stays fast.
const StructureEditorModal = lazy(() =>
  import('./components/editor/StructureEditorModal').then((m) => ({ default: m.StructureEditorModal }))
);
const ChipConfigModal = lazy(() =>
  import('./components/chips/ChipConfigModal').then((m) => ({ default: m.ChipConfigModal }))
);
const SettingsModal = lazy(() =>
  import('./components/settings/SettingsModal').then((m) => ({ default: m.SettingsModal }))
);
const ImportExportModal = lazy(() =>
  import('./components/settings/ImportExportModal').then((m) => ({ default: m.ImportExportModal }))
);
const HelpModal = lazy(() =>
  import('./components/help/HelpModal').then((m) => ({ default: m.HelpModal }))
);
const InstallAppModal = lazy(() =>
  import('./components/common/InstallAppModal').then((m) => ({ default: m.InstallAppModal }))
);

// Icons
import {
  Sliders,
  Coins,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  HelpCircle,
  Settings,
  Clock,
  Download,
} from 'lucide-react';

export default function App(): React.JSX.Element {
  // Initial configuration and state loaded from local storage.
  const [initialConfig] = useState<TournamentConfig>(() => getDefaultTournament());
  const [initialLoadedState, setInitialLoadedState] = useState<TournamentState | undefined>(undefined);
  const [isStorageLoaded, setIsStorageLoaded] = useState<boolean>(false);
  const [showSplash, setShowSplash] = useState<boolean>(() => shouldShowSplash());

  // Modal display toggles.
  const [isStructureOpen, setIsStructureOpen] = useState<boolean>(false);
  const [isChipsOpen, setIsChipsOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isImportExportOpen, setIsImportExportOpen] = useState<boolean>(false);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState<boolean>(false);

  // Fullscreen and PWA install hooks.
  const { isFullscreen, toggleFullscreen } = useFullscreen();
  const { canInstall, isStandalone, triggerInstall } = usePwaInstall();

  // Local muted state for the header toggle icon.
  const [isMuted, setIsMuted] = useState<boolean>(() => audioService.getMuted());

  // Asynchronously load any previously saved active tournament on initial mount.
  useEffect(() => {
    async function restorePreviousSession() {
      const saved = await loadActiveTournament();
      if (saved) {
        setInitialLoadedState(saved.state);
      }
      setIsStorageLoaded(true);
    }
    restorePreviousSession();
  }, []);

  // Initialize the tournament clock hook once storage check completes.
  const {
    config,
    state,
    togglePlayPause,
    advance,
    rewind,
    adjustSeconds,
    reset,
    updateConfig,
  } = useTournamentTimer(initialConfig, initialLoadedState);

  // Toggle audio mute directly from the header icon.
  function handleToggleMute() {
    const next = !isMuted;
    audioService.setMuted(next);
    setIsMuted(next);
  }

  // Keyboard shortcut listener for convenient tournament director controls.
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Ignore key events when the user is typing inside an input field.
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        return;
      }

      // Do not trigger shortcuts while the splash screen or dialog modals are open.
      if (
        showSplash ||
        isStructureOpen ||
        isChipsOpen ||
        isSettingsOpen ||
        isImportExportOpen ||
        isHelpOpen ||
        isInstallModalOpen
      ) {
        return;
      }

      switch (e.key) {
        case ' ':
          e.preventDefault();
          togglePlayPause();
          break;
        case 'ArrowRight':
          e.preventDefault();
          advance();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          rewind();
          break;
        case 'ArrowUp':
          e.preventDefault();
          adjustSeconds(60);
          break;
        case 'ArrowDown':
          e.preventDefault();
          adjustSeconds(-60);
          break;
        case 'f':
        case 'F':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'm':
        case 'M':
          e.preventDefault();
          handleToggleMute();
          break;
        case '?':
        case 'h':
        case 'H':
          e.preventDefault();
          setIsHelpOpen(true);
          break;
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    togglePlayPause,
    advance,
    rewind,
    adjustSeconds,
    toggleFullscreen,
    isMuted,
    showSplash,
    isStructureOpen,
    isChipsOpen,
    isSettingsOpen,
    isImportExportOpen,
    isHelpOpen,
    isInstallModalOpen,
  ]);

  const currentLevel = config.levels[state.currentLevelIndex];
  const levelNumberText = currentLevel?.isBreak
    ? 'Break'
    : `Level ${state.currentLevelIndex + 1} of ${config.levels.length}`;

  const splashOverlay = showSplash ? (
    <SplashScreen onComplete={() => setShowSplash(false)} />
  ) : null;

  if (!isStorageLoaded) {
    return (
      <>
        {splashOverlay}
        <div className="flex h-screen w-screen items-center justify-center bg-slate-950 text-slate-400">
          Loading tournament...
        </div>
      </>
    );
  }

  return (
    <>
      {splashOverlay}
      <div className="flex flex-col h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden font-sans select-none">
      {/* Top Header Bar */}
      <header className="flex items-center justify-between px-4 sm:px-8 py-3 sm:py-4 bg-slate-900/90 border-b border-slate-800/90 z-20 shrink-0">
        <div className="flex items-center gap-3 sm:gap-4">
          <h1 className="font-black text-lg sm:text-xl md:text-2xl tracking-tight text-white flex items-center gap-2">
            <span className="text-emerald-400">♠</span>
            <span className="truncate max-w-[160px] sm:max-w-sm md:max-w-md">{config.name}</span>
          </h1>
          <span className="rounded-lg bg-slate-800 px-2.5 sm:px-3 py-1 text-xs sm:text-sm font-bold text-emerald-400 border border-slate-700/90">
            {levelNumberText}
          </span>
          <span className="hidden md:flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-400">
            <Clock className="h-4 w-4 text-slate-400" />
            <span>Total: {formatTotalElapsed(state.totalElapsedSeconds)}</span>
          </span>
        </div>

        {/* Header Navigation Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Install PWA button (native prompt when available, otherwise browser instructions) */}
          {!isStandalone && (
            <button
              onClick={() => {
                if (canInstall) {
                  void triggerInstall();
                } else {
                  setIsInstallModalOpen(true);
                }
              }}
              className="flex items-center gap-2 rounded-xl px-3 sm:px-4 py-2 text-xs sm:text-sm font-extrabold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-colors shadow-sm cursor-pointer"
              title="Install Poker Clock as offline desktop/mobile app"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Install</span>
            </button>
          )}

          <button
            onClick={() => setIsStructureOpen(true)}
            className="flex items-center gap-2 rounded-xl px-3 sm:px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
            title="Edit tournament structure and blinds"
          >
            <Sliders className="h-5 w-5 text-emerald-400" />
            <span className="hidden sm:inline">Structure</span>
          </button>

          <button
            onClick={() => setIsChipsOpen(true)}
            className="flex items-center gap-2 rounded-xl px-3 sm:px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
            title="Configure chip values and colors"
          >
            <Coins className="h-5 w-5 text-amber-400" />
            <span className="hidden sm:inline">Chips</span>
          </button>

          <button
            onClick={handleToggleMute}
            className="rounded-xl p-2.5 sm:p-3 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
            title={isMuted ? 'Unmute sounds' : 'Mute sounds'}
            aria-label="Toggle mute"
          >
            {isMuted ? (
              <VolumeX className="h-5 w-5 text-rose-400" />
            ) : (
              <Volume2 className="h-5 w-5 text-slate-300" />
            )}
          </button>

          <button
            onClick={toggleFullscreen}
            className="rounded-xl p-2.5 sm:p-3 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors hidden sm:block"
            title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen (F)'}
            aria-label="Toggle fullscreen"
          >
            {isFullscreen ? (
              <Minimize2 className="h-5 w-5 text-cyan-400" />
            ) : (
              <Maximize2 className="h-5 w-5 text-slate-300" />
            )}
          </button>

          <button
            onClick={() => setIsHelpOpen(true)}
            className="rounded-xl p-2.5 sm:p-3 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
            title="Open user guide and shortcuts (?)"
            aria-label="Help and shortcuts"
          >
            <HelpCircle className="h-5 w-5 text-cyan-400" />
          </button>

          <button
            onClick={() => setIsSettingsOpen(true)}
            className="rounded-xl p-2.5 sm:p-3 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
            title="Clock settings"
            aria-label="Settings"
          >
            <Settings className="h-5 w-5 text-slate-300" />
          </button>
        </div>
      </header>

      {/* Main Kiosk Center View */}
      <main className="flex-1 flex flex-col justify-between items-center px-4 py-2 sm:py-4 overflow-hidden relative">
        {/* Blinds and Ante section */}
        <div className="w-full max-w-4xl shrink-0">
          <BlindsDisplay config={config} state={state} />
        </div>

        {/* Hero Countdown Clock */}
        <div className="w-full flex-1 flex items-center justify-center">
          <ClockDisplay state={state} onTogglePlayPause={togglePlayPause} />
        </div>

        {/* Upcoming Round Preview */}
        <div className="w-full max-w-4xl shrink-0">
          <NextLevelPreview config={config} state={state} />
        </div>
      </main>

      {/* Footer Controls & Chip Legend */}
      <footer className="w-full px-4 py-2 bg-slate-900/90 border-t border-slate-800/80 flex flex-col items-center gap-2 shrink-0 z-20">
        {/* Render poker chip legend */}
        <ChipLegend chips={config.chips} onConfigureClick={() => setIsChipsOpen(true)} />

        {/* Clock operational controls */}
        <ClockControls
          state={state}
          onPlayPause={togglePlayPause}
          onAdvance={advance}
          onRewind={rewind}
          onAdjustSeconds={adjustSeconds}
          onReset={reset}
        />

        {/* Copyright Footer */}
        <CopyrightNotice className="font-mono tracking-wider" />
      </footer>

      {/* Modals and Dialog Overlays */}
      <Suspense fallback={null}>
        {isStructureOpen && (
          <StructureEditorModal
            isOpen={isStructureOpen}
            onClose={() => setIsStructureOpen(false)}
            config={config}
            onSaveConfig={updateConfig}
          />
        )}

        {isChipsOpen && (
          <ChipConfigModal
            isOpen={isChipsOpen}
            onClose={() => setIsChipsOpen(false)}
            chips={config.chips}
            onSaveChips={(newChips) => updateConfig({ ...config, chips: newChips })}
          />
        )}

        {isSettingsOpen && (
          <SettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            isFullscreen={isFullscreen}
            onToggleFullscreen={toggleFullscreen}
            onOpenImportExport={() => setIsImportExportOpen(true)}
            canInstall={canInstall}
            isStandalone={isStandalone}
            onInstall={triggerInstall}
          />
        )}

        {isImportExportOpen && (
          <ImportExportModal
            isOpen={isImportExportOpen}
            onClose={() => setIsImportExportOpen(false)}
            config={config}
            onImportSuccess={(imported) => {
              updateConfig(imported);
              reset();
            }}
          />
        )}

        {isHelpOpen && <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />}

        {isInstallModalOpen && (
          <InstallAppModal isOpen={isInstallModalOpen} onClose={() => setIsInstallModalOpen(false)} />
        )}
      </Suspense>
      </div>
    </>
  );
}

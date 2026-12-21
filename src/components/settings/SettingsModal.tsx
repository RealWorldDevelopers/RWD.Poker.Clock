// This file provides the general settings dialog for audio, screen, and backup options.

import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { CopyrightNotice } from '../common/CopyrightNotice';
import { audioService } from '../../services/audio-service';
import { wakeLockService } from '../../services/wake-lock-service';
import { Volume2, VolumeX, Sun, Maximize2, Minimize2, Play, Sliders, Download, CheckCircle } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenImportExport: () => void;
  canInstall?: boolean;
  isStandalone?: boolean;
  onInstall?: () => void;
}

export function SettingsModal({
  isOpen,
  onClose,
  isFullscreen,
  onToggleFullscreen,
  onOpenImportExport,
  canInstall = false,
  isStandalone = false,
  onInstall,
}: SettingsModalProps): React.JSX.Element {
  const [isMuted, setIsMuted] = useState<boolean>(() => audioService.getMuted());

  function handleToggleMute() {
    const nextMuted = !isMuted;
    audioService.setMuted(nextMuted);
    setIsMuted(nextMuted);
  }

  function handleTestSound() {
    audioService.playTestSound();
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Clock Settings" maxWidth="max-w-md">
      <div className="space-y-4">
        {/* Offline App Install Button (PWA) */}
        {canInstall && (
          <div className="flex items-center justify-between rounded-xl bg-emerald-950/40 p-3.5 border border-emerald-600/50">
            <div className="flex items-center gap-3">
              <Download className="h-5 w-5 text-emerald-400" />
              <div>
                <div className="font-semibold text-white text-sm">Install Offline App</div>
                <div className="text-xs text-emerald-300/80">Install as standalone app on this device</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onInstall}
              className="text-xs px-3 py-1.5 rounded-lg font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-colors shadow-sm"
            >
              Install
            </button>
          </div>
        )}

        {!canInstall && !isStandalone && (
          <div className="rounded-xl bg-slate-800/60 p-3.5 border border-slate-700/60 space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-white text-sm">
              <Download className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>Install Offline App</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Use your browser&apos;s address bar install icon or menu (Chrome/Edge: <em>Install RWD Poker Clock</em>; Safari: <em>Share → Add to Home Screen</em> or <em>File → Add to Dock</em>).
            </p>
          </div>
        )}

        {isStandalone && (
          <div className="flex items-center gap-2 rounded-xl bg-slate-800/40 px-3.5 py-2.5 border border-slate-700/60 text-xs text-slate-300">
            <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>Running as an installed standalone app with full offline capabilities.</span>
          </div>
        )}

        {/* Sound Settings */}
        <div className="flex items-center justify-between rounded-xl bg-slate-800/60 p-3.5 border border-slate-700/60">
          <div className="flex items-center gap-3">
            {isMuted ? (
              <VolumeX className="h-5 w-5 text-rose-400" />
            ) : (
              <Volume2 className="h-5 w-5 text-emerald-400" />
            )}
            <div>
              <div className="font-semibold text-white text-sm">Audio Alerts</div>
              <div className="text-xs text-slate-400">Chimes at 1 minute and level changes</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!isMuted && (
              <button
                type="button"
                onClick={handleTestSound}
                className="flex items-center gap-1 text-xs rounded-md bg-slate-700 hover:bg-slate-600 px-2 py-1 text-slate-200"
                title="Play test chime"
              >
                <Play className="h-3 w-3 fill-current" />
                <span>Test</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleMute}
              className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-colors ${
                isMuted
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              }`}
            >
              {isMuted ? 'Muted' : 'Sound On'}
            </button>
          </div>
        </div>

        {/* Fullscreen Mode */}
        <div className="flex items-center justify-between rounded-xl bg-slate-800/60 p-3.5 border border-slate-700/60">
          <div className="flex items-center gap-3">
            {isFullscreen ? (
              <Minimize2 className="h-5 w-5 text-cyan-400" />
            ) : (
              <Maximize2 className="h-5 w-5 text-slate-400" />
            )}
            <div>
              <div className="font-semibold text-white text-sm">Fullscreen Mode</div>
              <div className="text-xs text-slate-400">Maximize clock for table viewing</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleFullscreen}
            className="text-xs px-3 py-1.5 rounded-lg font-semibold bg-slate-700 hover:bg-slate-600 text-slate-200 transition-colors"
          >
            {isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          </button>
        </div>

        {/* Screen Wake Lock Info */}
        <div className="flex items-center justify-between rounded-xl bg-slate-800/60 p-3.5 border border-slate-700/60">
          <div className="flex items-center gap-3">
            <Sun className="h-5 w-5 text-amber-400" />
            <div>
              <div className="font-semibold text-white text-sm">Display Keep Awake</div>
              <div className="text-xs text-slate-400">
                {wakeLockService.isSupported()
                  ? 'Active automatically while clock is running'
                  : 'Screen wake lock not supported on this browser'}
              </div>
            </div>
          </div>
          <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-sm border border-emerald-500/30">
            {wakeLockService.isSupported() ? 'Enabled' : 'Unavailable'}
          </span>
        </div>

        {/* Backup and Share Shortcut */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenImportExport();
            }}
            className="flex items-center justify-center gap-2 w-full rounded-xl bg-slate-800 hover:bg-slate-700 p-3 text-sm font-semibold text-slate-200 border border-slate-700 transition-colors"
          >
            <Sliders className="h-4 w-4 text-emerald-400" />
            <span>Backup & Share Tournament Files</span>
          </button>
        </div>

        {/* Footer with Copyright and Close */}
        <div className="flex items-center justify-between border-t border-slate-800 pt-4">
          <CopyrightNotice />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-800 hover:bg-slate-700 px-5 py-2 text-sm font-semibold text-slate-300"
          >
            Done
          </button>
        </div>
      </div>
    </Modal>
  );
}

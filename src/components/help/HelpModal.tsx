// This file provides an in-app help guide for players and tournament directors.

import React from 'react';
import { Modal } from '../common/Modal';
import { CopyrightNotice } from '../common/CopyrightNotice';
import { Play, Shield, Sliders, Download } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HelpModal({ isOpen, onClose }: HelpModalProps): React.JSX.Element {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Poker Clock User Guide & Shortcuts" maxWidth="max-w-2xl">
      <div className="space-y-6 text-sm text-slate-300">
        {/* Quick Start Section */}
        <section className="space-y-2">
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <Play className="h-4 w-4 text-emerald-400" />
            <span>Clock Operations</span>
          </h3>
          <ul className="space-y-1.5 list-disc list-inside text-slate-300">
            <li>
              <strong>Play / Pause:</strong> Click anywhere on the giant clock numbers or press the center{' '}
              <span className="text-emerald-400 font-semibold">Play / Pause</span> button.
            </li>
            <li>
              <strong>Adjust Time:</strong> Click <span className="font-semibold text-white">+1m</span> or{' '}
              <span className="font-semibold text-white">-1m</span> to adjust the remaining time if a round was interrupted or delayed.
            </li>
            <li>
              <strong>Level Navigation:</strong> Click <span className="font-semibold text-white">Next Level</span> to advance early or{' '}
              <span className="font-semibold text-white">Previous Level</span> to return to the prior level.
            </li>
            <li>
              <strong>Breaks:</strong> Breaks countdown automatically with a distinct cyan display, showing the upcoming blinds for when players return.
            </li>
          </ul>
        </section>

        {/* Keyboard Shortcuts Section */}
        <section className="rounded-xl bg-slate-800/60 p-4 border border-slate-700/60 space-y-3">
          <h3 className="font-bold text-white text-base">Keyboard Shortcuts</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="flex items-center justify-between bg-slate-900/60 px-3 py-2 rounded-lg border border-slate-800">
              <span className="text-slate-400">Play / Pause</span>
              <kbd className="bg-slate-800 px-2 py-0.5 rounded font-mono font-bold text-white border border-slate-700">Space</kbd>
            </div>
            <div className="flex items-center justify-between bg-slate-900/60 px-3 py-2 rounded-lg border border-slate-800">
              <span className="text-slate-400">Next Level</span>
              <kbd className="bg-slate-800 px-2 py-0.5 rounded font-mono font-bold text-white border border-slate-700">→</kbd>
            </div>
            <div className="flex items-center justify-between bg-slate-900/60 px-3 py-2 rounded-lg border border-slate-800">
              <span className="text-slate-400">Previous Level</span>
              <kbd className="bg-slate-800 px-2 py-0.5 rounded font-mono font-bold text-white border border-slate-700">←</kbd>
            </div>
            <div className="flex items-center justify-between bg-slate-900/60 px-3 py-2 rounded-lg border border-slate-800">
              <span className="text-slate-400">Add 1 Minute</span>
              <kbd className="bg-slate-800 px-2 py-0.5 rounded font-mono font-bold text-white border border-slate-700">↑</kbd>
            </div>
            <div className="flex items-center justify-between bg-slate-900/60 px-3 py-2 rounded-lg border border-slate-800">
              <span className="text-slate-400">Subtract 1 Minute</span>
              <kbd className="bg-slate-800 px-2 py-0.5 rounded font-mono font-bold text-white border border-slate-700">↓</kbd>
            </div>
            <div className="flex items-center justify-between bg-slate-900/60 px-3 py-2 rounded-lg border border-slate-800">
              <span className="text-slate-400">Toggle Fullscreen</span>
              <kbd className="bg-slate-800 px-2 py-0.5 rounded font-mono font-bold text-white border border-slate-700">F</kbd>
            </div>
            <div className="flex items-center justify-between bg-slate-900/60 px-3 py-2 rounded-lg border border-slate-800">
              <span className="text-slate-400">Mute / Unmute Sound</span>
              <kbd className="bg-slate-800 px-2 py-0.5 rounded font-mono font-bold text-white border border-slate-700">M</kbd>
            </div>
            <div className="flex items-center justify-between bg-slate-900/60 px-3 py-2 rounded-lg border border-slate-800">
              <span className="text-slate-400">Open Help</span>
              <kbd className="bg-slate-800 px-2 py-0.5 rounded font-mono font-bold text-white border border-slate-700">?</kbd>
            </div>
          </div>
        </section>

        {/* Customization & Chips */}
        <section className="space-y-2">
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <Sliders className="h-4 w-4 text-cyan-400" />
            <span>Customizing Structure & Chips</span>
          </h3>
          <ul className="space-y-1.5 list-disc list-inside text-slate-300">
            <li>
              <strong>Structure Editor:</strong> Click <em>Structure</em> in the top navigation to add levels, change blinds, adjust durations, or insert breaks.
            </li>
            <li>
              <strong>Chip Legend:</strong> Click <em>Chips</em> or click directly on the chip bar at the bottom to configure chip values and colors.
            </li>
            <li>
              <strong>Zero Hardcoded Limits:</strong> You can add any blind values, level durations, and any number of chip colors.
            </li>
          </ul>
        </section>

        {/* Offline & Backups */}
        <section className="space-y-2">
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <Shield className="h-4 w-4 text-amber-400" />
            <span>Offline & State Preservation</span>
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            The clock automatically saves your game state into your browser. If you close your browser tab or your device goes to sleep, your tournament will resume right where you left off.
            You can export your configuration to a JSON file to share with others or keep as an offline backup.
          </p>
        </section>

        {/* PWA Installation Instructions */}
        <section className="rounded-xl bg-slate-800/60 p-4 border border-slate-700/60 space-y-3">
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <Download className="h-4 w-4 text-emerald-400" />
            <span>Installing as an Offline App (PWA)</span>
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            You can install this clock onto your laptop, tablet, or phone to run full tournaments without an active internet connection:
          </p>
          <ul className="space-y-1.5 list-disc list-inside text-xs text-slate-300">
            <li>
              <strong>Desktop (Chrome, Edge, Brave):</strong> Click the <em>Install</em> button in the top navigation bar or the install monitor icon in your browser address bar. It runs in its own window without browser tabs.
            </li>
            <li>
              <strong>Android:</strong> Tap the <em>Install</em> button or select <em>Add to Home Screen</em> from the Chrome menu to install it like a native store app.
            </li>
            <li>
              <strong>Mac (Safari):</strong> Click <em>File → Add to Dock…</em> in the Safari menu bar (or click the <em>Share</em> icon → <em>Add to Dock</em>).
            </li>
            <li>
              <strong>iPhone &amp; iPad (Safari):</strong> Tap the Safari <em>Share</em> button and tap <em>Add to Home Screen</em> to launch the clock full-screen in kiosk mode.
            </li>
          </ul>
        </section>

        {/* Footer with Copyright and Close */}
        <div className="flex items-center justify-between border-t border-slate-800 pt-4">
          <CopyrightNotice />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-2 text-sm shadow-md"
          >
            Got It
          </button>
        </div>
      </div>
    </Modal>
  );
}

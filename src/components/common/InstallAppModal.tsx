// This file renders step-by-step PWA installation instructions for browsers without beforeinstallprompt.

import React from 'react';
import { Modal } from './Modal';
import { CopyrightNotice } from './CopyrightNotice';
import { Download } from 'lucide-react';

interface InstallAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function InstallAppModal({ isOpen, onClose }: InstallAppModalProps): React.JSX.Element {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Install Offline App" maxWidth="max-w-lg">
      <div className="space-y-4 text-sm text-slate-300">
        <div className="flex items-start gap-3 rounded-xl bg-emerald-950/30 p-3.5 border border-emerald-600/40">
          <Download className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
          <p className="text-xs text-slate-200 leading-relaxed">
            Install <strong>RWD Poker Clock</strong> to run tournaments offline in its own standalone window. Your browser uses its built-in menu to install web apps:
          </p>
        </div>

        <ul className="space-y-2.5 text-xs text-slate-300">
          <li className="rounded-lg bg-slate-800/60 p-3 border border-slate-700/60">
            <strong className="text-white block mb-1">Mac (Safari):</strong>
            Open the Safari menu bar and click <em>File → Add to Dock…</em>, or click the <em>Share</em> icon in the toolbar and choose <em>Add to Dock</em>.
          </li>
          <li className="rounded-lg bg-slate-800/60 p-3 border border-slate-700/60">
            <strong className="text-white block mb-1">iPhone &amp; iPad (Safari):</strong>
            Tap the Safari <em>Share</em> button and select <em>Add to Home Screen</em>.
          </li>
          <li className="rounded-lg bg-slate-800/60 p-3 border border-slate-700/60">
            <strong className="text-white block mb-1">Desktop (Chrome, Edge, Brave) &amp; Android:</strong>
            Click the install icon in the address bar, or open the browser menu and select <em>Install RWD Poker Clock</em> / <em>Add to Home Screen</em>.
          </li>
        </ul>

        <div className="flex items-center justify-between border-t border-slate-800 pt-4">
          <CopyrightNotice />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-5 py-2 text-sm shadow-md cursor-pointer"
          >
            Got It
          </button>
        </div>
      </div>
    </Modal>
  );
}

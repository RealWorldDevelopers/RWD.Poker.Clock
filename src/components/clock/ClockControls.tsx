// This file renders the primary control buttons for running the clock.

import React from 'react';
import { Play, Pause, SkipBack, SkipForward, Plus, Minus, RotateCcw } from 'lucide-react';
import { TournamentState } from '../../domain/models/tournament';

interface ClockControlsProps {
  state: TournamentState;
  onPlayPause: () => void;
  onAdvance: () => void;
  onRewind: () => void;
  onAdjustSeconds: (delta: number) => void;
  onReset: () => void;
}

export function ClockControls({
  state,
  onPlayPause,
  onAdvance,
  onRewind,
  onAdjustSeconds,
  onReset,
}: ClockControlsProps): React.JSX.Element {
  const isRunning = state.status === 'running';

  function handleResetWithConfirm() {
    if (window.confirm('Are you sure you want to reset the tournament to Level 1?')) {
      onReset();
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 py-2">
      {/* Rewind to previous level */}
      <button
        onClick={onRewind}
        className="flex items-center justify-center rounded-xl bg-slate-800/90 p-3 sm:px-4 sm:py-3 text-slate-200 hover:bg-slate-700 hover:text-white transition-all active:scale-95 shadow-md border border-slate-700"
        title="Previous level (Left Arrow)"
        aria-label="Previous level"
      >
        <SkipBack className="h-5 w-5" />
      </button>

      {/* Subtract 1 minute */}
      <button
        onClick={() => onAdjustSeconds(-60)}
        className="flex items-center gap-1 rounded-xl bg-slate-800/80 px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm font-semibold text-slate-300 hover:bg-slate-700 hover:text-white transition-all active:scale-95 shadow-md border border-slate-700"
        title="Subtract 1 minute"
        aria-label="Subtract 1m"
      >
        <Minus className="h-4 w-4" />
        <span>1m</span>
      </button>

      {/* Central Play/Pause Button */}
      <button
        onClick={onPlayPause}
        className={`flex items-center justify-center gap-2 rounded-2xl px-6 py-3 sm:px-8 sm:py-4 font-black uppercase tracking-wider text-base sm:text-lg transition-all active:scale-95 shadow-xl ${
          isRunning
            ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
            : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
        }`}
        title="Play / Pause (Spacebar)"
        aria-label={isRunning ? 'Pause clock' : 'Play — Start clock'}
      >
        {isRunning ? (
          <>
            <Pause className="h-6 w-6 fill-current" />
            <span>Pause</span>
          </>
        ) : (
          <>
            <Play className="h-6 w-6 fill-current" />
            <span>Play</span>
          </>
        )}
      </button>

      {/* Add 1 minute */}
      <button
        onClick={() => onAdjustSeconds(60)}
        className="flex items-center gap-1 rounded-xl bg-slate-800/80 px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm font-semibold text-slate-300 hover:bg-slate-700 hover:text-white transition-all active:scale-95 shadow-md border border-slate-700"
        title="Add 1 minute"
        aria-label="Add 1m"
      >
        <Plus className="h-4 w-4" />
        <span>1m</span>
      </button>

      {/* Advance to next level */}
      <button
        onClick={onAdvance}
        className="flex items-center justify-center rounded-xl bg-slate-800/90 p-3 sm:px-4 sm:py-3 text-slate-200 hover:bg-slate-700 hover:text-white transition-all active:scale-95 shadow-md border border-slate-700"
        title="Next level (Right Arrow)"
        aria-label="Next level"
      >
        <SkipForward className="h-5 w-5" />
      </button>

      {/* Reset button */}
      <button
        onClick={handleResetWithConfirm}
        className="flex items-center justify-center rounded-xl bg-slate-900/60 p-3 text-slate-500 hover:bg-slate-800 hover:text-rose-400 transition-all active:scale-95 ml-2 border border-slate-800"
        title="Reset tournament"
        aria-label="Reset tournament"
      >
        <RotateCcw className="h-4 w-4" />
      </button>
    </div>
  );
}

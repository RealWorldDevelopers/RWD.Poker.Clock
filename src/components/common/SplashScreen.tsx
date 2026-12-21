// This file renders the branded launch splash screen before transitioning to the clock.

import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  SPLASH_DISPLAY_MS,
  SPLASH_FADE_MS,
  markSplashSeen,
  prefersReducedMotion,
} from '../../services/splash-service';
import { CopyrightNotice } from './CopyrightNotice';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps): React.JSX.Element {
  const [isFadingOut, setIsFadingOut] = useState<boolean>(false);
  const dismissedRef = useRef<boolean>(false);
  const fadeTimerRef = useRef<number | null>(null);
  const reducedMotion = prefersReducedMotion();
  const fadeDurationMs = reducedMotion ? 0 : SPLASH_FADE_MS;

  const startDismiss = useCallback(() => {
    if (dismissedRef.current) {
      return;
    }
    dismissedRef.current = true;
    markSplashSeen();

    if (fadeDurationMs === 0) {
      onComplete();
      return;
    }

    setIsFadingOut(true);
    fadeTimerRef.current = window.setTimeout(() => {
      onComplete();
    }, fadeDurationMs);
  }, [fadeDurationMs, onComplete]);

  // Mark session as seen on mount and schedule automatic transition to the clock.
  useEffect(() => {
    markSplashSeen();
    const displayTimer = window.setTimeout(() => {
      startDismiss();
    }, SPLASH_DISPLAY_MS);

    return () => {
      window.clearTimeout(displayTimer);
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
      }
    };
  }, [startDismiss]);

  // Allow instant dismissal via Enter, Space, or Escape keys.
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        startDismiss();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [startDismiss]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to RWD Poker Clock"
      onClick={startDismiss}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between bg-slate-950 px-6 py-8 text-slate-100 select-none cursor-pointer transition-opacity ${
        reducedMotion ? 'duration-0' : 'duration-350'
      } ${isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 42%, rgba(16, 185, 129, 0.12), rgba(15, 23, 42, 0.96) 60%)',
      }}
    >
      <div aria-hidden="true" className="h-6" />

      <div className="flex flex-col items-center text-center max-w-md gap-6">
        <div className="relative flex items-center justify-center rounded-3xl bg-slate-900/80 p-5 border border-slate-800/90 shadow-2xl">
          <img
            src="/rwd-globe.svg"
            alt="Real World Developers"
            width={112}
            height={112}
            className="h-24 w-24 sm:h-28 sm:w-28 object-contain"
          />
        </div>

        <div className="space-y-2">
          <h1 className="font-black text-3xl sm:text-4xl md:text-5xl tracking-tight text-white flex items-center justify-center gap-3">
            <span className="text-emerald-400" aria-hidden="true">♠</span>
            <span>RWD Poker Clock</span>
          </h1>
          <p className="text-sm sm:text-base font-medium text-slate-300 tracking-wide">
            Texas Hold&apos;em Tournament Clock
          </p>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            startDismiss();
          }}
          className="mt-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 px-6 py-3 text-sm sm:text-base font-extrabold text-slate-950 shadow-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 cursor-pointer"
        >
          Enter Clock
        </button>

        <p className="text-xs text-slate-400">
          Tap anywhere or press any key to continue
        </p>
      </div>

      <CopyrightNotice className="font-mono tracking-wider" />
    </div>
  );
}

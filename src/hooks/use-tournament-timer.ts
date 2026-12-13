// This file connects the pure timer engine to the React lifecycle.

import { useState, useEffect, useCallback, useRef } from 'react';
import { TournamentConfig, TournamentState } from '../domain/models/tournament';
import {
  createInitialTournamentState,
  startTimer,
  pauseTimer,
  resumeTimer,
  tickTimer,
  adjustRemainingSeconds,
  advanceToNextLevel,
  rewindToPreviousLevel,
} from '../domain/engine/timer-engine';
import { audioService } from '../services/audio-service';
import { wakeLockService } from '../services/wake-lock-service';
import { saveActiveTournament } from '../storage/tournament-repository';

export function useTournamentTimer(initialConfig: TournamentConfig, initialState?: TournamentState) {
  const [config, setConfig] = useState<TournamentConfig>(initialConfig);
  const [state, setState] = useState<TournamentState>(() => {
    return initialState ?? createInitialTournamentState(initialConfig);
  });

  const stateRef = useRef(state);
  stateRef.current = state;
  const configRef = useRef(config);
  configRef.current = config;

  // Auto-save state when changes occur.
  useEffect(() => {
    saveActiveTournament(config, state);
  }, [config, state]);

  // Manage Screen Wake Lock based on running status.
  useEffect(() => {
    if (state.status === 'running') {
      wakeLockService.requestLock();
    } else {
      wakeLockService.releaseLock();
    }
  }, [state.status]);

  // Main ticking effect running when clock is active.
  useEffect(() => {
    if (state.status !== 'running') {
      return;
    }

    // High frequency interval (every 250ms) ensures smooth UI without timer drift.
    const intervalId = window.setInterval(() => {
      const now = Date.now();
      const tickResult = tickTimer(stateRef.current, configRef.current, now);

      // Update the ref right away so a slow render cannot replay the same transition.
      stateRef.current = tickResult.state;

      if (tickResult.warningTriggered) {
        audioService.playWarningAlert();
      }

      if (tickResult.levelChanged || tickResult.tournamentCompleted) {
        audioService.playLevelAdvanceAlert();
      }

      setState(tickResult.state);
    }, 250);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [state.status]);

  // Controls for the clock.
  const play = useCallback(() => {
    // Unlock audio during this user click or key press so later blind chimes work.
    audioService.unlock();
    const now = Date.now();
    setState((prev) => {
      if (prev.status === 'idle') {
        return startTimer(prev, now);
      }
      if (prev.status === 'paused') {
        return resumeTimer(prev, now);
      }
      return prev;
    });
  }, []);

  const pause = useCallback(() => {
    const now = Date.now();
    setState((prev) => pauseTimer(prev, now));
  }, []);

  const togglePlayPause = useCallback(() => {
    if (stateRef.current.status === 'running') {
      pause();
    } else {
      play();
    }
  }, [pause, play]);

  const advance = useCallback(() => {
    audioService.unlock();
    const now = Date.now();
    setState((prev) => advanceToNextLevel(prev, configRef.current, now));
    audioService.playLevelAdvanceAlert();
  }, []);

  const rewind = useCallback(() => {
    const now = Date.now();
    setState((prev) => rewindToPreviousLevel(prev, configRef.current, now));
  }, []);

  const adjustSeconds = useCallback((deltaSeconds: number) => {
    const now = Date.now();
    setState((prev) => adjustRemainingSeconds(prev, deltaSeconds, now));
  }, []);

  const reset = useCallback(() => {
    wakeLockService.releaseLock();
    setState(createInitialTournamentState(configRef.current));
  }, []);

  const updateConfig = useCallback((newConfig: TournamentConfig) => {
    setConfig(newConfig);
    setState((prev) => {
      // If idle, reinitialize with new first level duration.
      if (prev.status === 'idle') {
        return createInitialTournamentState(newConfig);
      }
      return prev;
    });
  }, []);

  return {
    config,
    state,
    play,
    pause,
    togglePlayPause,
    advance,
    rewind,
    adjustSeconds,
    reset,
    updateConfig,
  };
}

// This file handles reading and writing tournament data to browser storage.

import { db, SavedPresetRecord } from './db';
import { TournamentConfig, TournamentState } from '../domain/models/tournament';
import { ALL_DEFAULT_PRESETS, HOME_GAME_PRESET } from '../domain/presets/default-presets';
import { parseAndValidateTournamentJson } from '../domain/validation/import';

const VALID_STATUSES = new Set(['idle', 'running', 'paused', 'completed']);

// Validate restored session data from IndexedDB or localStorage before using it.
function validateStoredSession(
  raw: unknown
): { config: TournamentConfig; state: TournamentState } | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }

  const candidate = raw as { config?: unknown; state?: unknown };
  if (!candidate.config || !candidate.state || typeof candidate.state !== 'object') {
    return null;
  }

  const configResult = parseAndValidateTournamentJson(JSON.stringify(candidate.config));
  if (!configResult.success) {
    return null;
  }

  const st = candidate.state as Partial<TournamentState>;
  if (
    typeof st.status !== 'string' ||
    !VALID_STATUSES.has(st.status) ||
    typeof st.currentLevelIndex !== 'number' ||
    !Number.isInteger(st.currentLevelIndex) ||
    st.currentLevelIndex < 0 ||
    st.currentLevelIndex >= configResult.config.levels.length ||
    typeof st.remainingSeconds !== 'number' ||
    !Number.isFinite(st.remainingSeconds) ||
    st.remainingSeconds < 0 ||
    typeof st.totalElapsedSeconds !== 'number' ||
    !Number.isFinite(st.totalElapsedSeconds) ||
    st.totalElapsedSeconds < 0
  ) {
    return null;
  }

  const targetEndTimeMs =
    typeof st.targetEndTimeMs === 'number' && Number.isFinite(st.targetEndTimeMs)
      ? st.targetEndTimeMs
      : null;
  const lastTickMs =
    typeof st.lastTickMs === 'number' && Number.isFinite(st.lastTickMs) ? st.lastTickMs : null;

  return {
    config: configResult.config,
    state: {
      status: st.status as TournamentState['status'],
      currentLevelIndex: st.currentLevelIndex,
      remainingSeconds: st.remainingSeconds,
      totalElapsedSeconds: st.totalElapsedSeconds,
      targetEndTimeMs,
      lastTickMs,
    },
  };
}

// Save the active tournament configuration and runtime state.
export async function saveActiveTournament(
  config: TournamentConfig,
  state: TournamentState
): Promise<void> {
  try {
    await db.activeSession.put({
      id: 'active-session',
      config,
      state,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    // If IndexedDB fails, fall back to localStorage.
    try {
      localStorage.setItem('poker_active_session', JSON.stringify({ config, state }));
    } catch {
      console.warn('Could not save active tournament state', error);
    }
  }
}

// Load the previously active tournament session, or return null if none exists.
export async function loadActiveTournament(): Promise<{
  config: TournamentConfig;
  state: TournamentState;
} | null> {
  try {
    const record = await db.activeSession.get('active-session');
    if (record) {
      return validateStoredSession({ config: record.config, state: record.state });
    }
  } catch {
    // Fall back to localStorage.
    try {
      const fallback = localStorage.getItem('poker_active_session');
      if (fallback) {
        return validateStoredSession(JSON.parse(fallback));
      }
    } catch {
      // Ignore fallback read failure.
    }
  }
  return null;
}

// Clear the saved active tournament session.
export async function clearActiveTournament(): Promise<void> {
  try {
    await db.activeSession.delete('active-session');
  } catch {
    // Ignore error.
  }
  try {
    localStorage.removeItem('poker_active_session');
  } catch {
    // Ignore error.
  }
}

// Get all saved tournament presets, merging built-in templates with user-saved presets.
export async function getAllPresets(): Promise<TournamentConfig[]> {
  try {
    const saved = await db.presets.toArray();
    const savedConfigs = saved.map((r: SavedPresetRecord) => r.config);

    // Filter out built-ins that may have been overridden by ID.
    const builtInFiltered = ALL_DEFAULT_PRESETS.filter(
      (builtin) => !savedConfigs.some((s) => s.id === builtin.id)
    );

    return [...builtInFiltered, ...savedConfigs];
  } catch {
    return ALL_DEFAULT_PRESETS;
  }
}

// Save or update a tournament configuration as a preset.
export async function savePreset(config: TournamentConfig): Promise<void> {
  await db.presets.put({
    id: config.id,
    name: config.name,
    updatedAt: new Date().toISOString(),
    config,
  });
}

// Delete a user-saved tournament preset.
export async function deletePreset(presetId: string): Promise<void> {
  await db.presets.delete(presetId);
}

// Get default initial tournament if no session is active.
export function getDefaultTournament(): TournamentConfig {
  return HOME_GAME_PRESET;
}

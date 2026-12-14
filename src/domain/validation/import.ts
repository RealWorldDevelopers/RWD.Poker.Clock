// This file validates and imports tournament configuration files.

import { ChipDenomination } from '../models/chip';
import { TournamentLevel } from '../models/level';
import { TournamentConfig } from '../models/tournament';

export const MAX_IMPORT_BYTES = 1024 * 1024;
export const MAX_CHIPS = 50;
export const MAX_LEVELS = 200;
export const MAX_NAME_LENGTH = 80;
export const MAX_ID_LENGTH = 64;
export const MAX_DURATION_MINUTES = 1440;
export const MAX_NUMERIC_VALUE = 1_000_000_000;

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

// The result of an import attempt.
export type ImportResult =
  | { success: true; config: TournamentConfig }
  | { success: false; error: string };

// Strip control characters, trim whitespace, and cap string length.
export function sanitizeText(value: unknown, maxLength = MAX_NAME_LENGTH): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }
  const cleaned = value.replace(/[\x00-\x1F\x7F]/g, '').trim().slice(0, maxLength);
  return cleaned.length > 0 ? cleaned : undefined;
}

// Detect prototype-pollution keys anywhere in a parsed JSON value.
function hasUnsafeKeys(value: unknown, depth = 0): boolean {
  if (!value || typeof value !== 'object' || depth > 10) {
    return false;
  }
  if (Array.isArray(value)) {
    return value.some((item) => hasUnsafeKeys(item, depth + 1));
  }
  for (const key of Object.getOwnPropertyNames(value)) {
    if (UNSAFE_KEYS.has(key)) {
      return true;
    }
    const child = (value as Record<string, unknown>)[key];
    if (hasUnsafeKeys(child, depth + 1)) {
      return true;
    }
  }
  return false;
}

// Check if a string is a valid CSS hex color code like "#FFFFFF" or "#F00".
function isValidHexColor(color: unknown): color is string {
  if (typeof color !== 'string') {
    return false;
  }
  return /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(color.trim());
}

// Validate individual tournament chip items.
function validateChips(chips: unknown): { valid: boolean; error?: string; cleanChips?: ChipDenomination[] } {
  if (!Array.isArray(chips)) {
    return { valid: false, error: 'Tournament chips must be a list.' };
  }
  if (chips.length > MAX_CHIPS) {
    return { valid: false, error: `Tournament cannot exceed ${MAX_CHIPS} chips.` };
  }

  const cleanChips: ChipDenomination[] = [];
  for (let i = 0; i < chips.length; i++) {
    const chip = chips[i] as Partial<ChipDenomination>;
    if (!chip || typeof chip !== 'object' || Array.isArray(chip)) {
      return { valid: false, error: `Chip #${i + 1} is not a valid object.` };
    }

    if (typeof chip.value !== 'number' || !Number.isFinite(chip.value) || chip.value <= 0 || chip.value > MAX_NUMERIC_VALUE) {
      return { valid: false, error: `Chip #${i + 1} must have a positive number value.` };
    }

    if (!isValidHexColor(chip.colorHex)) {
      return { valid: false, error: `Chip #${i + 1} has an invalid hex color code.` };
    }

    cleanChips.push({
      id: sanitizeText(chip.id, MAX_ID_LENGTH) ?? `chip-${Date.now()}-${i}`,
      label: sanitizeText(chip.label, MAX_NAME_LENGTH),
      value: chip.value,
      colorHex: chip.colorHex.trim(),
      accentColorHex: isValidHexColor(chip.accentColorHex) ? chip.accentColorHex.trim() : undefined,
      isActive: Boolean(chip.isActive !== false),
    });
  }

  return { valid: true, cleanChips };
}

// Validate individual tournament level entries.
function validateLevels(levels: unknown): { valid: boolean; error?: string; cleanLevels?: TournamentLevel[] } {
  if (!Array.isArray(levels) || levels.length === 0) {
    return { valid: false, error: 'Tournament must contain at least one level or round.' };
  }
  if (levels.length > MAX_LEVELS) {
    return { valid: false, error: `Tournament cannot exceed ${MAX_LEVELS} levels.` };
  }

  const cleanLevels: TournamentLevel[] = [];
  let roundCounter = 1;

  for (let i = 0; i < levels.length; i++) {
    const lvl = levels[i] as Partial<TournamentLevel>;
    if (!lvl || typeof lvl !== 'object' || Array.isArray(lvl)) {
      return { valid: false, error: `Level #${i + 1} is not a valid object.` };
    }

    if (
      typeof lvl.durationMinutes !== 'number' ||
      !Number.isFinite(lvl.durationMinutes) ||
      lvl.durationMinutes <= 0 ||
      lvl.durationMinutes > MAX_DURATION_MINUTES
    ) {
      return { valid: false, error: `Level #${i + 1} duration must be greater than zero.` };
    }

    const isBreak = Boolean(lvl.isBreak);
    const smallBlind =
      typeof lvl.smallBlind === 'number' && Number.isFinite(lvl.smallBlind)
        ? Math.min(MAX_NUMERIC_VALUE, Math.max(0, lvl.smallBlind))
        : 0;
    const bigBlind =
      typeof lvl.bigBlind === 'number' && Number.isFinite(lvl.bigBlind)
        ? Math.min(MAX_NUMERIC_VALUE, Math.max(0, lvl.bigBlind))
        : 0;
    const ante =
      typeof lvl.ante === 'number' && Number.isFinite(lvl.ante)
        ? Math.min(MAX_NUMERIC_VALUE, Math.max(0, lvl.ante))
        : 0;

    cleanLevels.push({
      id: sanitizeText(lvl.id, MAX_ID_LENGTH) ?? `lvl-${Date.now()}-${i}`,
      roundNumber: isBreak ? undefined : roundCounter++,
      isBreak,
      durationMinutes: lvl.durationMinutes,
      smallBlind,
      bigBlind,
      ante,
      title: sanitizeText(lvl.title, MAX_NAME_LENGTH),
    });
  }

  return { valid: true, cleanLevels };
}

// Parse and validate tournament configuration JSON text.
export function parseAndValidateTournamentJson(rawJson: string): ImportResult {
  if (typeof rawJson !== 'string' || rawJson.length > MAX_IMPORT_BYTES) {
    return { success: false, error: 'File exceeds the maximum allowed size of 1 MB.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { success: false, error: 'Invalid file format: Not valid JSON.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { success: false, error: 'Invalid configuration: File is empty or not an object.' };
  }

  if (hasUnsafeKeys(parsed)) {
    return { success: false, error: 'Invalid configuration: Unsafe property keys detected.' };
  }

  // Handle both { tournament: { ... } } wrapped export files and raw TournamentConfig files.
  const rawObj = (parsed as { tournament?: unknown }).tournament ?? parsed;
  if (!rawObj || typeof rawObj !== 'object' || Array.isArray(rawObj)) {
    return { success: false, error: 'Could not find tournament configuration in file.' };
  }

  const tourneyObj = rawObj as Partial<TournamentConfig>;

  // Validate tournament name.
  const name = sanitizeText(tourneyObj.name, MAX_NAME_LENGTH) ?? 'Imported Tournament';

  // Validate chips.
  const chipResult = validateChips(tourneyObj.chips ?? []);
  if (!chipResult.valid || !chipResult.cleanChips) {
    return { success: false, error: chipResult.error ?? 'Invalid chip configuration.' };
  }

  // Validate levels.
  const levelResult = validateLevels(tourneyObj.levels ?? []);
  if (!levelResult.valid || !levelResult.cleanLevels) {
    return { success: false, error: levelResult.error ?? 'Invalid level schedule.' };
  }

  const defaultDuration =
    typeof tourneyObj.defaultDurationMinutes === 'number' &&
    Number.isFinite(tourneyObj.defaultDurationMinutes) &&
    tourneyObj.defaultDurationMinutes > 0 &&
    tourneyObj.defaultDurationMinutes <= MAX_DURATION_MINUTES
      ? tourneyObj.defaultDurationMinutes
      : levelResult.cleanLevels[0].durationMinutes;

  const anteType =
    tourneyObj.anteType === 'standardAnte' || tourneyObj.anteType === 'none' ? tourneyObj.anteType : 'bigBlindAnte';

  const validConfig: TournamentConfig = {
    id: sanitizeText(tourneyObj.id, MAX_ID_LENGTH) ?? `imported-${Date.now()}`,
    name,
    defaultDurationMinutes: defaultDuration,
    anteType,
    chips: chipResult.cleanChips,
    levels: levelResult.cleanLevels,
  };

  return { success: true, config: validConfig };
}

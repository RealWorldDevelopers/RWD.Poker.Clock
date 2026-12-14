import { describe, it, expect } from 'vitest';
import { serializeTournamentConfig } from '../../src/domain/validation/export';
import {
  parseAndValidateTournamentJson,
  MAX_IMPORT_BYTES,
  MAX_CHIPS,
  MAX_LEVELS,
  MAX_NAME_LENGTH,
} from '../../src/domain/validation/import';
import { HOME_GAME_PRESET } from '../../src/domain/presets/default-presets';

describe('Tournament Import & Export', () => {
  it('serializes a tournament config into a valid JSON string with version metadata', () => {
    const jsonString = serializeTournamentConfig(HOME_GAME_PRESET);
    expect(jsonString).toBeTypeOf('string');

    const parsed = JSON.parse(jsonString);
    expect(parsed.schemaVersion).toBe(1);
    expect(parsed.exportedAt).toBeDefined();
    expect(parsed.tournament.name).toBe(HOME_GAME_PRESET.name);
    expect(parsed.tournament.chips).toHaveLength(6);
  });

  it('successfully imports and validates a properly formatted exported JSON file', () => {
    const jsonString = serializeTournamentConfig(HOME_GAME_PRESET);
    const result = parseAndValidateTournamentJson(jsonString);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.config.name).toBe('Home Game Standard');
      expect(result.config.chips).toHaveLength(6);
      expect(result.config.levels.length).toBeGreaterThan(0);
      expect(result.config.chips[0].value).toBe(1);
    }
  });

  it('rejects malformed non-JSON text gracefully', () => {
    const result = parseAndValidateTournamentJson('THIS IS NOT JSON');
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toContain('Not valid JSON');
    }
  });

  it('rejects tournament with empty levels list', () => {
    const emptyConfig = {
      ...HOME_GAME_PRESET,
      levels: [],
    };
    const jsonString = JSON.stringify({ tournament: emptyConfig });
    const result = parseAndValidateTournamentJson(jsonString);

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toContain('must contain at least one level');
    }
  });

  it('rejects invalid chip colors', () => {
    const badChipConfig = {
      ...HOME_GAME_PRESET,
      chips: [{ id: 'bad-1', value: 5, colorHex: 'not-a-color', isActive: true }],
    };
    const jsonString = JSON.stringify({ tournament: badChipConfig });
    const result = parseAndValidateTournamentJson(jsonString);

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toContain('invalid hex color');
    }
  });

  it('rejects invalid chip value (zero or negative)', () => {
    const badChipConfig = {
      ...HOME_GAME_PRESET,
      chips: [{ id: 'bad-1', value: -10, colorHex: '#FFFFFF', isActive: true }],
    };
    const jsonString = JSON.stringify({ tournament: badChipConfig });
    const result = parseAndValidateTournamentJson(jsonString);

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toContain('positive number value');
    }
  });

  it('rejects payloads exceeding the maximum import size', () => {
    const oversized = ' '.repeat(MAX_IMPORT_BYTES + 1);
    const result = parseAndValidateTournamentJson(oversized);

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toContain('maximum allowed size');
    }
  });

  it('rejects payloads containing prototype-pollution keys', () => {
    const payload = `{"tournament":{"name":"Test","chips":[],"levels":[{"durationMinutes":10}],"__proto__":{"polluted":true}}}`;
    const result = parseAndValidateTournamentJson(payload);

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toContain('Unsafe property keys');
    }
  });

  it('rejects tournaments exceeding chip or level count limits', () => {
    const manyChips = Array.from({ length: MAX_CHIPS + 1 }, (_, i) => ({
      id: `c-${i}`,
      value: i + 1,
      colorHex: '#FFFFFF',
      isActive: true,
    }));
    const chipResult = parseAndValidateTournamentJson(
      JSON.stringify({ tournament: { ...HOME_GAME_PRESET, chips: manyChips } })
    );
    expect(chipResult.success).toBe(false);

    const manyLevels = Array.from({ length: MAX_LEVELS + 1 }, (_, i) => ({
      id: `l-${i}`,
      durationMinutes: 10,
      smallBlind: 10,
      bigBlind: 20,
      ante: 0,
    }));
    const levelResult = parseAndValidateTournamentJson(
      JSON.stringify({ tournament: { ...HOME_GAME_PRESET, levels: manyLevels } })
    );
    expect(levelResult.success).toBe(false);
  });

  it('strips control characters and caps string lengths on imported names', () => {
    const dirtyName = `  \x00\x07${'A'.repeat(MAX_NAME_LENGTH + 20)}  `;
    const result = parseAndValidateTournamentJson(
      JSON.stringify({ tournament: { ...HOME_GAME_PRESET, name: dirtyName } })
    );

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.config.name).toBe('A'.repeat(MAX_NAME_LENGTH));
      expect(result.config.name).not.toMatch(/[\x00-\x1F\x7F]/);
    }
  });
});

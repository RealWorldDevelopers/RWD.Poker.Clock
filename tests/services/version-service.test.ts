import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { getAppVersion, formatAppVersion } from '../../src/services/version-service';

describe('version-service', () => {
  it('matches the version declared in package.json', () => {
    const pkg = JSON.parse(
      readFileSync(resolve(process.cwd(), 'package.json'), 'utf8')
    ) as { version: string };

    expect(getAppVersion()).toBe(pkg.version);
    expect(formatAppVersion()).toBe(`v${pkg.version}`);
  });

  it('does not duplicate a leading v prefix', () => {
    expect(formatAppVersion('1.2.3')).toBe('v1.2.3');
    expect(formatAppVersion('v1.2.3')).toBe('v1.2.3');
  });
});

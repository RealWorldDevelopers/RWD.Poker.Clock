// This file provides the application version injected dynamically from package.json.

export function getAppVersion(): string {
  return typeof __APP_VERSION__ === 'string' && __APP_VERSION__.trim().length > 0
    ? __APP_VERSION__.trim()
    : '0.0.0';
}

export function formatAppVersion(version: string = getAppVersion()): string {
  return version.startsWith('v') ? version : `v${version}`;
}

/**
 * Disclaimer acceptance, stored in localStorage with the version of the text that was accepted.
 * Bump DISCLAIMER_VERSION whenever the disclaimer text changes so everyone is asked again.
 */
export const DISCLAIMER_VERSION = '2026-12-16';
export const DISCLAIMER_STORAGE_KEY = 'sapporo-gomi-map:disclaimer-accepted';

export function needsDisclaimer(storedVersion: string | null): boolean {
	return storedVersion !== DISCLAIMER_VERSION;
}

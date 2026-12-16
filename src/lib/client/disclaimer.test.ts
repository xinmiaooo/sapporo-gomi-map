import { describe, expect, it } from 'vitest';
import { DISCLAIMER_VERSION, needsDisclaimer } from './disclaimer';

describe('needsDisclaimer', () => {
	it('asks first-time visitors', () => {
		expect(needsDisclaimer(null)).toBe(true);
	});

	it('does not ask again after the current version was accepted', () => {
		expect(needsDisclaimer(DISCLAIMER_VERSION)).toBe(false);
	});

	it('asks again when the disclaimer text has been revised', () => {
		expect(needsDisclaimer('2000-01-01')).toBe(true);
	});
});

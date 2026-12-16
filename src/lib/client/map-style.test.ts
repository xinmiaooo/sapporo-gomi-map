import { describe, expect, it } from 'vitest';
import { JA_NAME_FIELD, isNameLabel } from './map-style';

describe('isNameLabel', () => {
	it('detects text fields built from place names', () => {
		expect(
			isNameLabel([
				'case',
				['has', 'name:nonlatin'],
				['concat', ['get', 'name:latin'], '\n', ['get', 'name:nonlatin']],
				['coalesce', ['get', 'name_en'], ['get', 'name']]
			])
		).toBe(true);
		expect(isNameLabel('{name}')).toBe(true);
	});

	it('leaves road reference numbers and missing fields alone', () => {
		expect(isNameLabel(['to-string', ['get', 'ref']])).toBe(false);
		expect(isNameLabel(undefined)).toBe(false);
	});
});

describe('JA_NAME_FIELD', () => {
	it('prefers the Japanese name and falls back to the local name', () => {
		expect(JA_NAME_FIELD).toEqual(['coalesce', ['get', 'name:ja'], ['get', 'name']]);
	});
});

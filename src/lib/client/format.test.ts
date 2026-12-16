import { describe, expect, it } from 'vitest';
import { shortDate } from './format';

describe('shortDate', () => {
	it('formats M/D(曜)', () => {
		expect(shortDate('2027-01-04')).toBe('1/4(月)');
	});
});

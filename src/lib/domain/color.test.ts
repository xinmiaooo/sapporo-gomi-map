import { describe, expect, it } from 'vitest';
import { contrastRatio } from './color';
import { CATEGORY_STYLES } from './categories';

describe('contrastRatio', () => {
	it('matches WCAG reference values', () => {
		expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 1);
		expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
		expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2);
	});

	it('rejects malformed colours', () => {
		expect(() => contrastRatio('red', '#ffffff')).toThrow(/hex/);
	});
});

describe('category chip colours', () => {
	it.each(Object.entries(CATEGORY_STYLES))(
		'code %s meets WCAG AA (4.5:1) with white text',
		(_code, style) => {
			expect(contrastRatio('#ffffff', style.color)).toBeGreaterThanOrEqual(4.5);
		}
	);
});

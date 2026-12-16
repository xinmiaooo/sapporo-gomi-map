import { describe, expect, it } from 'vitest';
import { pickSapporoHit, type GsiHit } from './geocode';

const hit = (title: string, lng = 141.35, lat = 43.06): GsiHit => ({
	geometry: { coordinates: [lng, lat] },
	properties: { title }
});

describe('pickSapporoHit', () => {
	it('returns the first hit below ward level inside Sapporo', () => {
		expect(
			pickSapporoHit([
				hit('北海道江別市大麻'),
				hit('北海道札幌市中央区北一条西二丁目', 141.35, 43.06)
			])
		).toEqual({ lng: 141.35, lat: 43.06, title: '北海道札幌市中央区北一条西二丁目' });
	});

	it('ignores city-only and ward-only matches (the API falls back to them for unknown addresses)', () => {
		expect(pickSapporoHit([hit('北海道札幌市')])).toBeNull();
		expect(pickSapporoHit([hit('北海道札幌市中央区')])).toBeNull();
	});

	it('returns null when nothing matches', () => {
		expect(pickSapporoHit([])).toBeNull();
	});
});

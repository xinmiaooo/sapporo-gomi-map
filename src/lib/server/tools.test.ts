import { describe, expect, it } from 'vitest';
import { findArea, getCollections, listAreas, listCategories } from './tools';

describe('listAreas / listCategories', () => {
	it('lists all 46 areas with ward names', () => {
		const areas = listAreas();
		expect(areas).toHaveLength(46);
		expect(areas[0]).toEqual({ area_id: 'chuo-1', label: '中央区1', ward: '中央区' });
	});

	it('lists the six collected categories', () => {
		expect(listCategories().map((c) => c.code)).toEqual(['1', '2', '8', '9', '10', '11']);
	});
});

describe('getCollections', () => {
	it('returns collections with weekday and category names in the range', () => {
		const result = getCollections({ area_id: 'chuo-1', from: '2026-10-01', to: '2026-10-04' });
		expect(result.area).toEqual({ area_id: 'chuo-1', label: '中央区1', ward: '中央区' });
		expect(result.collections).toEqual([
			{
				date: '2026-10-01',
				weekday: '木',
				category: '燃やせるごみ',
				category_detail: '燃やせるごみ（有料）/スプレー缶類（別袋無料）'
			},
			{
				date: '2026-10-02',
				weekday: '金',
				category: '容器プラ',
				category_detail: '容器プラ（無料）'
			}
		]);
		expect(result.note).toMatch(/8時30分/);
	});

	it('defaults to the next 14 days from today (Asia/Tokyo)', () => {
		const result = getCollections({ area_id: 'chuo-1' }, new Date('2026-10-01T00:00:00+09:00'));
		expect(result.from).toBe('2026-10-01');
		expect(result.to).toBe('2026-10-14');
	});

	it('rejects unknown areas, inverted and overlong ranges', () => {
		expect(() => getCollections({ area_id: 'nope' })).toThrow(/unknown area/);
		expect(() =>
			getCollections({ area_id: 'chuo-1', from: '2026-10-05', to: '2026-10-01' })
		).toThrow(/range/);
		expect(() =>
			getCollections({ area_id: 'chuo-1', from: '2026-10-01', to: '2027-12-31' })
		).toThrow(/at most 366 days/);
	});

	it('flags requests outside the published period', () => {
		const result = getCollections({ area_id: 'chuo-1', from: '2027-10-01', to: '2027-10-07' });
		expect(result.collections).toEqual([]);
		expect(result.warning).toMatch(/2026-10-01.*2027-09-30/);
	});
});

describe('findArea', () => {
	it('finds the area for a point in central Sapporo (Odori Park west 5)', () => {
		// 大通西5丁目付近
		const result = findArea({ lat: 43.0597, lng: 141.3499 });
		expect(result.kind).toBe('area');
		if (result.kind === 'area') {
			expect(result.areas.map((a) => a.area_id)).toEqual(['chuo-6']);
		}
	});

	it('returns outside for a point far from Sapporo', () => {
		expect(findArea({ lat: 35.68, lng: 139.76 })).toEqual({ kind: 'outside' });
	});
});

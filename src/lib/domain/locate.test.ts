import { describe, expect, it } from 'vitest';
import { locate, type LocateLayers } from './locate';

/** Axis-aligned square polygon [x0,y0]-[x1,y1]. */
const square = (x0: number, y0: number, x1: number, y1: number) => ({
	type: 'Polygon' as const,
	coordinates: [
		[
			[x0, y0],
			[x1, y0],
			[x1, y1],
			[x0, y1],
			[x0, y0]
		]
	]
});

const layers: LocateLayers = {
	areas: {
		type: 'FeatureCollection',
		features: [
			{ type: 'Feature', properties: { areaId: 'a-1' }, geometry: square(0, 0, 10, 10) },
			{ type: 'Feature', properties: { areaId: 'a-2' }, geometry: square(10, 0, 20, 10) }
		]
	},
	splitBlocks: {
		type: 'FeatureCollection',
		features: [
			{
				type: 'Feature',
				properties: {
					name: '割れ丁目',
					conditions: [
						{ areaId: 'a-1', text: '北側以外' },
						{ areaId: 'a-2', text: '北側のみ' }
					]
				},
				geometry: square(8, 0, 10, 2)
			}
		]
	},
	unresolved: {
		type: 'FeatureCollection',
		features: [
			{
				type: 'Feature',
				properties: { name: '公園', ward: 'X区', reason: '記載なし' },
				geometry: square(30, 0, 40, 10)
			}
		]
	}
};

describe('locate', () => {
	it('returns the single area containing the point', () => {
		expect(locate(layers, 5, 5)).toEqual({ kind: 'area', areaIds: ['a-1'], block: null });
		expect(locate(layers, 15, 5)).toEqual({ kind: 'area', areaIds: ['a-2'], block: null });
	});

	it('returns every candidate area inside a split block', () => {
		expect(locate(layers, 9, 1)).toEqual({
			kind: 'area',
			areaIds: ['a-1', 'a-2'],
			block: {
				name: '割れ丁目',
				conditions: [
					{ areaId: 'a-1', text: '北側以外' },
					{ areaId: 'a-2', text: '北側のみ' }
				]
			}
		});
	});

	it('reports unresolved places with the reason', () => {
		expect(locate(layers, 35, 5)).toEqual({
			kind: 'unresolved',
			name: '公園',
			reason: '記載なし'
		});
	});

	it('reports points outside every polygon', () => {
		expect(locate(layers, 25, 5)).toEqual({ kind: 'outside' });
	});

	it('rejects non-finite coordinates', () => {
		expect(() => locate(layers, Number.NaN, 5)).toThrow(/coordinate/);
	});
});

import { describe, expect, it } from 'vitest';
import { parseSelection, selectionToSearch } from './url-state';

const known = new Set(['chuo-6', 'kita-1']);

describe('parseSelection', () => {
	it('returns none when no selection params are present', () => {
		expect(parseSelection(new URLSearchParams(''), known)).toEqual({ kind: 'none' });
	});

	it('reads an area id', () => {
		expect(parseSelection(new URLSearchParams('area=chuo-6'), known)).toEqual({
			kind: 'area',
			areaId: 'chuo-6'
		});
	});

	it('reads a point as lat,lng', () => {
		expect(parseSelection(new URLSearchParams('at=43.0597,141.3499'), known)).toEqual({
			kind: 'point',
			lat: 43.0597,
			lng: 141.3499
		});
	});

	it('reports unknown areas and malformed points instead of guessing', () => {
		expect(parseSelection(new URLSearchParams('area=nope'), known)).toEqual({
			kind: 'invalid',
			reason: '地区ID「nope」は存在しません'
		});
		expect(parseSelection(new URLSearchParams('at=abc'), known)).toEqual({
			kind: 'invalid',
			reason: '地点「abc」の形式が正しくありません（例: at=43.06,141.35）'
		});
		expect(parseSelection(new URLSearchParams('at=95,141'), known).kind).toBe('invalid');
	});

	it('rejects both params at once', () => {
		expect(parseSelection(new URLSearchParams('area=chuo-6&at=43,141'), known).kind).toBe(
			'invalid'
		);
	});
});

describe('selectionToSearch', () => {
	it('serialises areas and points (5 decimal places for points)', () => {
		expect(selectionToSearch({ kind: 'area', areaId: 'kita-1' })).toBe('?area=kita-1');
		expect(selectionToSearch({ kind: 'point', lat: 43.059712345, lng: 141.34991 })).toBe(
			'?at=43.05971%2C141.34991'
		);
		expect(selectionToSearch({ kind: 'none' })).toBe('');
	});

	it('round-trips', () => {
		const search = selectionToSearch({ kind: 'point', lat: 43.06, lng: 141.35 });
		expect(parseSelection(new URLSearchParams(search), known)).toEqual({
			kind: 'point',
			lat: 43.06,
			lng: 141.35
		});
	});
});

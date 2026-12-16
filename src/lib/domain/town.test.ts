import { describe, expect, it } from 'vitest';
import { assignAreas, kanjiToNumber, matchesRule, parseTownName } from './town';
import type { AreaRuleSet } from './town';

describe('kanjiToNumber', () => {
	it.each([
		['一', 1],
		['九', 9],
		['十', 10],
		['十一', 11],
		['二十', 20],
		['二十四', 24],
		['三十', 30]
	])('%s -> %d', (k, n) => {
		expect(kanjiToNumber(k)).toBe(n);
	});

	it('rejects non-numerals', () => {
		expect(() => kanjiToNumber('東')).toThrow(/numeral/);
	});
});

describe('parseTownName', () => {
	it('parses the central grid: 南四条西七丁目', () => {
		expect(parseTownName('南四条西七丁目')).toEqual({
			base: '南',
			jo: 4,
			side: '西',
			chome: 7,
			suffix: null
		});
	});

	it('parses 大通西七丁目 (no jo)', () => {
		expect(parseTownName('大通西七丁目')).toEqual({
			base: '大通',
			jo: null,
			side: '西',
			chome: 7,
			suffix: null
		});
	});

	it('parses town + jo + chome: 新川一条一丁目', () => {
		expect(parseTownName('新川一条一丁目')).toEqual({
			base: '新川',
			jo: 1,
			side: null,
			chome: 1,
			suffix: null
		});
	});

	it('parses jo with a side: 北十条東二丁目, 南郷通十一丁目南', () => {
		expect(parseTownName('北十条東二丁目')).toMatchObject({
			base: '北',
			jo: 10,
			side: '東',
			chome: 2
		});
		expect(parseTownName('南郷通十一丁目南')).toMatchObject({
			base: '南郷通',
			jo: null,
			chome: 11,
			suffix: '南'
		});
	});

	it('parses town + chome and bare towns, keeping parenthesised suffixes', () => {
		expect(parseTownName('苗穂町一丁目')).toMatchObject({ base: '苗穂町', jo: null, chome: 1 });
		expect(parseTownName('宮の森')).toEqual({
			base: '宮の森',
			jo: null,
			side: null,
			chome: null,
			suffix: null
		});
		expect(parseTownName('円山西町（番地）')).toEqual({
			base: '円山西町',
			jo: null,
			side: null,
			chome: null,
			suffix: '（番地）'
		});
	});

	it('parses jo + side without chome: 北十八条西', () => {
		expect(parseTownName('北十八条西')).toEqual({
			base: '北',
			jo: 18,
			side: '西',
			chome: null,
			suffix: null
		});
	});

	it('does not mistake a town name containing 西 for a side', () => {
		expect(parseTownName('西野一条一丁目')).toMatchObject({
			base: '西野',
			jo: 1,
			side: null,
			chome: 1
		});
		expect(parseTownName('円山西町五丁目')).toMatchObject({
			base: '円山西町',
			chome: 5,
			side: null
		});
	});
});

describe('matchesRule', () => {
	const town = parseTownName('南五条西八丁目');

	it('matches on every specified field; unspecified fields are wildcards', () => {
		expect(matchesRule(town, { base: '南', jo: [5, 8], side: '西', chome: [7, 8] })).toBe(true);
		expect(matchesRule(town, { base: '南' })).toBe(true);
	});

	it('fails when any specified field does not match', () => {
		expect(matchesRule(town, { base: '北', jo: [5, 8] })).toBe(false);
		expect(matchesRule(town, { base: '南', jo: [9, 12] })).toBe(false);
		expect(matchesRule(town, { base: '南', side: '東' })).toBe(false);
		expect(matchesRule(town, { base: '南', chome: [9, 27] })).toBe(false);
	});

	it('treats null jo/chome as "must be absent"', () => {
		expect(matchesRule(parseTownName('澄川'), { base: '澄川', jo: null, chome: null })).toBe(true);
		expect(matchesRule(parseTownName('澄川一条一丁目'), { base: '澄川', jo: null })).toBe(false);
	});

	it('requires jo/chome to exist when a range is given', () => {
		expect(matchesRule(parseTownName('宮の森'), { base: '宮の森', chome: [1, 4] })).toBe(false);
	});

	it('matches an exact suffix when given', () => {
		const t = parseTownName('円山西町（番地）');
		expect(matchesRule(t, { base: '円山西町', suffix: '（番地）' })).toBe(true);
		expect(matchesRule(t, { base: '円山西町', suffix: null })).toBe(false);
	});
});

describe('assignAreas', () => {
	const rules: AreaRuleSet = {
		ward: '中央区',
		areas: {
			'chuo-1': [
				{ base: '南', jo: [5, 8], side: '西', chome: [7, 8] },
				{ base: '南', jo: 4, side: '西', chome: [7, 8], partial: '南4条通の南側のみ' }
			],
			'chuo-6': [{ base: '南', jo: [1, 4], side: '西', chome: [1, 8] }]
		},
		overrides: {},
		excluded: {}
	};

	it('assigns each name to exactly one area', () => {
		const result = assignAreas(['南五条西八丁目', '南一条西一丁目'], rules);
		expect(result.errors).toEqual([]);
		expect(result.assignments.get('南五条西八丁目')).toEqual({
			areaId: 'chuo-1',
			conditions: []
		});
		expect(result.assignments.get('南一条西一丁目')).toEqual({
			areaId: 'chuo-6',
			conditions: []
		});
	});

	it('prefers the single non-partial match and records the split as a note', () => {
		const result = assignAreas(['南四条西七丁目'], rules);
		expect(result.errors).toEqual([]);
		expect(result.assignments.get('南四条西七丁目')).toEqual({
			areaId: 'chuo-6',
			conditions: [
				{ areaId: 'chuo-6', text: '南4条通の南側以外' },
				{ areaId: 'chuo-1', text: '南4条通の南側のみ' }
			]
		});
	});

	it('skips explicitly excluded names', () => {
		const result = assignAreas(['藻岩山'], {
			...rules,
			excluded: { 藻岩山: '山林（居住地なし）' }
		});
		expect(result.errors).toEqual([]);
		expect(result.assignments.has('藻岩山')).toBe(false);
	});

	it('reports names that match no rule', () => {
		expect(assignAreas(['北一条西一丁目'], rules).errors).toEqual([
			'北一条西一丁目: no area rule matches'
		]);
	});

	it('reports ambiguous full matches', () => {
		const ambiguous: AreaRuleSet = {
			...rules,
			areas: { a: [{ base: '南' }], b: [{ base: '南', jo: 1 }] }
		};
		expect(assignAreas(['南一条西一丁目'], ambiguous).errors).toEqual([
			'南一条西一丁目: matches multiple areas (a, b)'
		]);
	});

	it('reports partial-only matches unless an override decides', () => {
		const partialOnly: AreaRuleSet = {
			...rules,
			areas: {
				a: [{ base: '南', jo: 1, partial: '北側' }],
				b: [{ base: '南', jo: 1, partial: '南側' }]
			}
		};
		expect(assignAreas(['南一条西一丁目'], partialOnly).errors).toEqual([
			'南一条西一丁目: only partial matches (a, b); add an override'
		]);
		const withOverride = assignAreas(['南一条西一丁目'], {
			...partialOnly,
			overrides: { 南一条西一丁目: 'b' }
		});
		expect(withOverride.errors).toEqual([]);
		expect(withOverride.assignments.get('南一条西一丁目')).toEqual({
			areaId: 'b',
			conditions: [
				{ areaId: 'b', text: '南側' },
				{ areaId: 'a', text: '北側' }
			]
		});
	});

	it('reports overrides and exclusions that point at unknown names or areas', () => {
		const stale = assignAreas([], {
			...rules,
			overrides: { 存在しない町: 'chuo-1' },
			excluded: { 存在しない山: 'x' }
		});
		expect(stale.errors).toEqual([
			'override 存在しない町: name not present in boundary data',
			'excluded 存在しない山: name not present in boundary data'
		]);
		expect(
			assignAreas(['南一条西一丁目'], { ...rules, overrides: { 南一条西一丁目: 'nope' } }).errors
		).toEqual(['override 南一条西一丁目: unknown area nope']);
	});
});

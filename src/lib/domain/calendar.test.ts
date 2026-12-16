import { describe, expect, it } from 'vitest';
import { parseCsv } from './csv';
import { parseCalendarCsv } from './calendar';
import { parseAreaLabel } from './areas';
import { parseCategoryTable, resolveCode } from './categories';
import { buildSchedule, collectionOn, collectionsBetween, upcomingCollections } from './schedule';
import { isoDateInTokyo } from './date';

const BOM = '﻿';

const CATEGORY_CSV = `${BOM}記号,ごみ種
1,燃やせるごみ（有料）/スプレー缶類（別袋無料）
2,燃やせないごみ（有料）/加熱式たばこ・ライター（別袋無料）
8,びん・缶・ペット（無料）/乾電池（別袋無料）
9,容器プラ（無料）
10,雑がみ（無料）
11,枝・葉・草（無料）
空欄,収集なし
`;

const CALENDAR_CSV = `${BOM}日付,曜,中央区1,北区2
2026-10-01,木,1,8
2026-10-02,金,,9
2026-10-03,土,,
2026-12-28,月,0,11
`;

describe('parseCsv', () => {
	it('splits rows and fields, strips BOM and trailing newline', () => {
		expect(parseCsv(`${BOM}a,b\n1,\n`)).toEqual([
			['a', 'b'],
			['1', '']
		]);
	});

	it('handles quoted fields with commas, quotes and CRLF', () => {
		expect(parseCsv('"x,y","he said ""hi"""\r\n2,3\r\n')).toEqual([
			['x,y', 'he said "hi"'],
			['2', '3']
		]);
	});

	it('rejects an unterminated quote', () => {
		expect(() => parseCsv('"abc\n')).toThrow(/unterminated/i);
	});
});

describe('parseAreaLabel', () => {
	it('maps a CSV column label to an ASCII area id', () => {
		expect(parseAreaLabel('中央区1')).toEqual({
			id: 'chuo-1',
			label: '中央区1',
			ward: { name: '中央区', slug: 'chuo' },
			number: 1
		});
		expect(parseAreaLabel('手稲区3').id).toBe('teine-3');
	});

	it('rejects unknown wards and malformed labels', () => {
		expect(() => parseAreaLabel('江別市1')).toThrow(/unknown ward/i);
		expect(() => parseAreaLabel('中央区')).toThrow(/malformed/i);
	});
});

describe('parseCalendarCsv', () => {
	it('reads area columns and rows; blank cells become null', () => {
		const parsed = parseCalendarCsv(CALENDAR_CSV);
		expect(parsed.areaLabels).toEqual(['中央区1', '北区2']);
		expect(parsed.rows).toHaveLength(4);
		expect(parsed.rows[0]).toEqual({
			date: '2026-10-01',
			cells: new Map([
				['中央区1', '1'],
				['北区2', '8']
			])
		});
		expect(parsed.rows[1].cells.get('中央区1')).toBeNull();
	});

	it('rejects an unexpected header', () => {
		expect(() => parseCalendarCsv('date,day,中央区1\n')).toThrow(/header/i);
	});

	it('rejects invalid dates', () => {
		expect(() => parseCalendarCsv('日付,曜,中央区1\n2026-02-30,月,1\n')).toThrow(/invalid date/i);
	});

	it('rejects a weekday that does not match the date', () => {
		expect(() => parseCalendarCsv('日付,曜,中央区1\n2026-10-01,金,1\n')).toThrow(/weekday/i);
	});

	it('rejects rows with the wrong number of columns', () => {
		expect(() => parseCalendarCsv('日付,曜,中央区1\n2026-10-01,木\n')).toThrow(/columns/i);
	});

	it('rejects duplicate dates', () => {
		expect(() => parseCalendarCsv('日付,曜,中央区1\n2026-10-01,木,1\n2026-10-01,木,1\n')).toThrow(
			/duplicate/i
		);
	});
});

describe('categories', () => {
	const categories = parseCategoryTable(CATEGORY_CSV);

	it('parses every numbered category and skips the blank-cell row', () => {
		expect(categories.map((c) => c.code)).toEqual(['1', '2', '8', '9', '10', '11']);
		expect(categories[0]).toMatchObject({
			code: '1',
			name: '燃やせるごみ（有料）/スプレー缶類（別袋無料）',
			shortName: '燃やせるごみ'
		});
		expect(categories[0].color).toMatch(/^#[0-9a-f]{6}$/i);
	});

	it('rejects a code that has no display style configured', () => {
		expect(() => parseCategoryTable('記号,ごみ種\n99,謎のごみ\n')).toThrow(/no style/i);
	});

	it('resolves known codes, blank cells and configured no-collection codes', () => {
		expect(resolveCode('8', categories)).toEqual({ kind: 'collect', category: categories[2] });
		expect(resolveCode(null, categories)).toEqual({ kind: 'none' });
		expect(resolveCode('0', categories)).toEqual({ kind: 'none' });
	});

	it('fails on codes that are neither in the table nor configured', () => {
		expect(() => resolveCode('7', categories)).toThrow(/unknown category code "7"/);
	});
});

describe('buildSchedule', () => {
	const categories = parseCategoryTable(CATEGORY_CSV);
	const schedule = buildSchedule(parseCalendarCsv(CALENDAR_CSV), categories);

	it('produces collections per area id, skipping no-collection days', () => {
		expect([...schedule.keys()]).toEqual(['chuo-1', 'kita-2']);
		expect(schedule.get('chuo-1')).toEqual([{ date: '2026-10-01', categoryCode: '1' }]);
		expect(schedule.get('kita-2')).toEqual([
			{ date: '2026-10-01', categoryCode: '8' },
			{ date: '2026-10-02', categoryCode: '9' },
			{ date: '2026-12-28', categoryCode: '11' }
		]);
	});

	it('surfaces unknown codes with their location', () => {
		const bad = parseCalendarCsv('日付,曜,中央区1\n2026-10-01,木,7\n');
		expect(() => buildSchedule(bad, categories)).toThrow(/2026-10-01.*中央区1/);
	});
});

describe('schedule queries', () => {
	const entries = [
		{ date: '2026-10-01', categoryCode: '1' },
		{ date: '2026-10-05', categoryCode: '8' },
		{ date: '2026-10-08', categoryCode: '9' }
	];

	it('returns the next n collections from today inclusive', () => {
		expect(upcomingCollections(entries, '2026-10-05', 2)).toEqual(entries.slice(1, 3));
		expect(upcomingCollections(entries, '2026-10-09', 3)).toEqual([]);
	});

	it('returns collections within an inclusive date range', () => {
		expect(collectionsBetween(entries, '2026-10-01', '2026-10-05')).toEqual(entries.slice(0, 2));
	});

	it('returns the collection on a given date, or null', () => {
		expect(collectionOn(entries, '2026-10-05')).toEqual(entries[1]);
		expect(collectionOn(entries, '2026-10-06')).toBeNull();
	});

	it('rejects an inverted range', () => {
		expect(() => collectionsBetween(entries, '2026-10-05', '2026-10-01')).toThrow(/range/i);
	});
});

describe('isoDateInTokyo', () => {
	it('uses the Asia/Tokyo calendar day', () => {
		// 2026-10-01T16:00Z is 2026-10-02 01:00 in Tokyo.
		expect(isoDateInTokyo(new Date('2026-10-01T16:00:00Z'))).toBe('2026-10-02');
		expect(isoDateInTokyo(new Date('2026-10-01T14:59:00Z'))).toBe('2026-10-01');
	});
});

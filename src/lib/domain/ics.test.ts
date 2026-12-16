import { describe, expect, it } from 'vitest';
import { buildIcs } from './ics';
import type { Area, Category } from './types';

const area: Area = {
	id: 'chuo-1',
	label: '中央区1',
	ward: { name: '中央区', slug: 'chuo' },
	number: 1
};

const categories: Category[] = [
	{
		code: '1',
		name: '燃やせるごみ（有料）/スプレー缶類（別袋無料）',
		shortName: '燃やせるごみ',
		color: '#e4572e'
	}
];

const base = {
	area,
	categories,
	dtstamp: '2026-12-16T00:00:00Z',
	attribution: '札幌市家庭ごみ収集日カレンダー（札幌市）CC BY 4.0',
	putOutNote: '収集日の朝8時30分までに出してください'
};

describe('buildIcs', () => {
	const ics = buildIcs({
		...base,
		collections: [{ date: '2027-01-04', categoryCode: '1' }]
	});

	it('wraps events in a VCALENDAR with a named calendar and CRLF line endings', () => {
		expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
		expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
		expect(ics).toContain('VERSION:2.0\r\n');
		expect(ics).toContain('X-WR-CALNAME:ゴミ収集（中央区1）\r\n');
		expect(ics).toContain('X-WR-TIMEZONE:Asia/Tokyo\r\n');
		expect(ics.replace(/\r\n/g, '')).not.toContain('\n');
	});

	it('emits an all-day event with a stable UID and next-day DTEND', () => {
		expect(ics).toContain('UID:2027-01-04_1_chuo-1@sapporo-gomi-map\r\n');
		expect(ics).toContain('DTSTART;VALUE=DATE:20270104\r\n');
		expect(ics).toContain('DTEND;VALUE=DATE:20270105\r\n');
		expect(ics).toContain('DTSTAMP:20261216T000000Z\r\n');
		expect(ics).toContain('SUMMARY:燃やせるごみ\r\n');
		expect(ics).toContain('TRANSP:TRANSPARENT\r\n');
		expect(ics).not.toContain('VALARM');
	});

	it('puts the full category name and guidance in an escaped DESCRIPTION', () => {
		const unfolded = ics.replace(/\r\n /g, '');
		expect(unfolded).toContain(
			'DESCRIPTION:燃やせるごみ（有料）/スプレー缶類（別袋無料）\\n収集日の朝8時30分までに出してください\\n出典: 札幌市家庭ごみ収集日カレンダー（札幌市）CC BY 4.0'
		);
	});

	it('escapes commas and semicolons in text values', () => {
		const out = buildIcs({
			...base,
			putOutNote: 'a,b;c',
			collections: [{ date: '2027-01-04', categoryCode: '1' }]
		});
		expect(out.replace(/\r\n /g, '')).toContain('a\\,b\\;c');
	});

	it('folds lines longer than 75 octets without splitting UTF-8 characters', () => {
		for (const line of ics.split('\r\n')) {
			expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
		}
	});

	it('handles month and year rollover for DTEND', () => {
		const out = buildIcs({ ...base, collections: [{ date: '2026-12-31', categoryCode: '1' }] });
		expect(out).toContain('DTEND;VALUE=DATE:20270101\r\n');
	});

	it('fails on a collection whose category is unknown', () => {
		expect(() =>
			buildIcs({ ...base, collections: [{ date: '2027-01-04', categoryCode: '9' }] })
		).toThrow(/unknown category code "9"/);
	});
});

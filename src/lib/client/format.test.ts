import { describe, expect, it } from 'vitest';
import { dayLabel, googleCalendarSubscribeUrl, musePrompt, shortDate } from './format';

describe('shortDate', () => {
	it('formats M/D(曜)', () => {
		expect(shortDate('2027-01-04')).toBe('1/4(月)');
	});
});

describe('dayLabel', () => {
	it('labels today and tomorrow, otherwise M/D(曜)', () => {
		expect(dayLabel('2026-10-01', '2026-10-01')).toBe('今日 10/1(木)');
		expect(dayLabel('2026-10-02', '2026-10-01')).toBe('明日 10/2(金)');
		expect(dayLabel('2026-10-05', '2026-10-01')).toBe('10/5(月)');
	});
});

describe('googleCalendarSubscribeUrl', () => {
	it('builds a subscribe link with a webcal URL', () => {
		expect(googleCalendarSubscribeUrl('https://example.com/calendar/chuo-1.ics')).toBe(
			'https://calendar.google.com/calendar/render?cid=webcal%3A%2F%2Fexample.com%2Fcalendar%2Fchuo-1.ics'
		);
	});

	it('rejects non-https URLs', () => {
		expect(() => googleCalendarSubscribeUrl('http://localhost:5173/calendar/chuo-1.ics')).toThrow(
			/https/
		);
	});
});

describe('musePrompt', () => {
	it('tells the assistant which calendar to watch and when to notify', () => {
		const text = musePrompt('中央区1');
		expect(text).toContain('ゴミ収集（中央区1）');
		expect(text).toContain('毎晩21時');
	});
});

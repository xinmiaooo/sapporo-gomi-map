import type { IsoDate } from './types';

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const WEEKDAYS_JA = ['日', '月', '火', '水', '木', '金', '土'] as const;

/** Parses `YYYY-MM-DD` into a UTC-midnight Date, or throws if it is not a real calendar date. */
export function parseIsoDate(value: string): Date {
	const m = ISO_DATE.exec(value);
	if (!m) throw new Error(`invalid date "${value}"`);
	const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
	const date = new Date(Date.UTC(y, mo - 1, d));
	if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) {
		throw new Error(`invalid date "${value}"`);
	}
	return date;
}

export function formatIsoDate(date: Date): IsoDate {
	return date.toISOString().slice(0, 10);
}

export function addDays(value: IsoDate, days: number): IsoDate {
	const d = parseIsoDate(value);
	d.setUTCDate(d.getUTCDate() + days);
	return formatIsoDate(d);
}

export function weekdayJa(value: IsoDate): string {
	return WEEKDAYS_JA[parseIsoDate(value).getUTCDay()];
}

/** The calendar day in Asia/Tokyo for the given instant. */
export function isoDateInTokyo(now: Date): IsoDate {
	// Japan has no DST, so a fixed +9h offset is exact.
	return formatIsoDate(new Date(now.getTime() + 9 * 60 * 60 * 1000));
}

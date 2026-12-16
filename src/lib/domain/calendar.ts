import { parseCsv } from './csv';
import { parseIsoDate, weekdayJa } from './date';
import type { CalendarRow, ParsedCalendar } from './types';

/**
 * Parses the city's wide-format calendar CSV (`日付,曜,<area>...`).
 * Validates the header, dates, weekday column, column counts and date uniqueness.
 */
export function parseCalendarCsv(text: string): ParsedCalendar {
	const [header, ...body] = parseCsv(text);
	if (!header || header[0] !== '日付' || header[1] !== '曜' || header.length < 3) {
		throw new Error(`calendar CSV: unexpected header "${header?.join(',') ?? ''}"`);
	}
	const areaLabels = header.slice(2);
	const seen = new Set<string>();

	const rows: CalendarRow[] = body.map((fields, index) => {
		const line = index + 2;
		if (fields.length !== header.length) {
			throw new Error(
				`calendar CSV line ${line}: expected ${header.length} columns, got ${fields.length}`
			);
		}
		const [date, weekday, ...values] = fields;
		parseIsoDate(date);
		if (weekdayJa(date) !== weekday) {
			throw new Error(
				`calendar CSV line ${line}: weekday "${weekday}" does not match ${date} (${weekdayJa(date)})`
			);
		}
		if (seen.has(date)) throw new Error(`calendar CSV line ${line}: duplicate date ${date}`);
		seen.add(date);

		const cells = new Map<string, string | null>();
		areaLabels.forEach((label, i) => {
			const v = values[i].trim();
			cells.set(label, v === '' ? null : v);
		});
		return { date, cells };
	});

	return { areaLabels, rows };
}

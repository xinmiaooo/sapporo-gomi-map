import { categoryByCode } from './categories';
import { addDays } from './date';
import type { Area, Category, Collection } from './types';

export type BuildIcsInput = {
	area: Area;
	collections: readonly Collection[];
	categories: readonly Category[];
	/** ISO instant used for DTSTAMP, e.g. the dataset fetch time. */
	dtstamp: string;
	attribution: string;
	putOutNote: string;
};

const UID_DOMAIN = 'sapporo-gomi-map';

/** Builds an RFC 5545 calendar with one all-day event per collection. No VALARM by design. */
export function buildIcs(input: BuildIcsInput): string {
	const { area, collections, categories, dtstamp, attribution, putOutNote } = input;
	const stamp = toUtcStamp(dtstamp);
	const lines: string[] = [
		'BEGIN:VCALENDAR',
		'VERSION:2.0',
		`PRODID:-//${UID_DOMAIN}//JA`,
		'CALSCALE:GREGORIAN',
		'METHOD:PUBLISH',
		`X-WR-CALNAME:${escapeText(`ゴミ収集（${area.label}）`)}`,
		'X-WR-TIMEZONE:Asia/Tokyo'
	];

	for (const c of collections) {
		const category = categoryByCode(c.categoryCode, categories);
		lines.push(
			'BEGIN:VEVENT',
			`UID:${c.date}_${c.categoryCode}_${area.id}@${UID_DOMAIN}`,
			`DTSTAMP:${stamp}`,
			`DTSTART;VALUE=DATE:${compactDate(c.date)}`,
			`DTEND;VALUE=DATE:${compactDate(addDays(c.date, 1))}`,
			`SUMMARY:${escapeText(category.shortName)}`,
			`DESCRIPTION:${escapeText([category.name, putOutNote, `出典: ${attribution}`].join('\n'))}`,
			`CATEGORIES:${escapeText(category.shortName)}`,
			'TRANSP:TRANSPARENT',
			'END:VEVENT'
		);
	}

	lines.push('END:VCALENDAR');
	return lines.map(foldLine).join('\r\n') + '\r\n';
}

function compactDate(isoDate: string): string {
	return isoDate.replaceAll('-', '');
}

function toUtcStamp(iso: string): string {
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) throw new Error(`invalid dtstamp "${iso}"`);
	return d
		.toISOString()
		.replace(/[-:]/g, '')
		.replace(/\.\d{3}/, '');
}

function escapeText(value: string): string {
	return value
		.replace(/\\/g, '\\\\')
		.replace(/;/g, '\\;')
		.replace(/,/g, '\\,')
		.replace(/\r?\n/g, '\\n');
}

/** Folds a content line to at most 75 octets per physical line (RFC 5545 §3.1). */
function foldLine(line: string): string {
	const encoder = new TextEncoder();
	if (encoder.encode(line).length <= 75) return line;
	const parts: string[] = [];
	let current = '';
	let currentBytes = 0;
	// Continuation lines start with a space, which counts toward the 75-octet limit.
	let limit = 75;
	for (const ch of line) {
		const bytes = encoder.encode(ch).length;
		if (currentBytes + bytes > limit) {
			parts.push(current);
			current = '';
			currentBytes = 0;
			limit = 74;
		}
		current += ch;
		currentBytes += bytes;
	}
	parts.push(current);
	return parts.join('\r\n ');
}

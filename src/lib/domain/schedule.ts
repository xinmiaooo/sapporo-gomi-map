import { parseAreaLabel } from './areas';
import { resolveCode } from './categories';
import type { AreaId, Category, Collection, IsoDate, ParsedCalendar } from './types';

/** Converts the wide calendar into per-area collection lists (no-collection days removed). */
export function buildSchedule(
	calendar: ParsedCalendar,
	categories: readonly Category[]
): Map<AreaId, Collection[]> {
	const schedule = new Map<AreaId, Collection[]>();
	for (const label of calendar.areaLabels) {
		const area = parseAreaLabel(label);
		const entries: Collection[] = [];
		for (const row of calendar.rows) {
			let resolution;
			try {
				resolution = resolveCode(row.cells.get(label) ?? null, categories);
			} catch (e) {
				throw new Error(`${row.date} ${label}: ${(e as Error).message}`, { cause: e });
			}
			if (resolution.kind === 'collect') {
				entries.push({ date: row.date, categoryCode: resolution.category.code });
			}
		}
		schedule.set(area.id, entries);
	}
	return schedule;
}

/** The next `n` collections on or after `today`. Entries must be sorted by date. */
export function upcomingCollections(
	entries: readonly Collection[],
	today: IsoDate,
	n: number
): Collection[] {
	return entries.filter((e) => e.date >= today).slice(0, n);
}

/** Collections with `from <= date <= to`. */
export function collectionsBetween(
	entries: readonly Collection[],
	from: IsoDate,
	to: IsoDate
): Collection[] {
	if (from > to) throw new Error(`invalid range: ${from} is after ${to}`);
	return entries.filter((e) => e.date >= from && e.date <= to);
}

/** The collection on `date`, or null when nothing is collected that day. */
export function collectionOn(entries: readonly Collection[], date: IsoDate): Collection | null {
	return entries.find((e) => e.date === date) ?? null;
}

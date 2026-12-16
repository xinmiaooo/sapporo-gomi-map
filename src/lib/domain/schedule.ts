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

/** The collection on `date`, or null when nothing is collected that day. */
export function collectionOn(entries: readonly Collection[], date: IsoDate): Collection | null {
	return entries.find((e) => e.date === date) ?? null;
}

import { parseIsoDate, weekdayJa } from '#lib/domain/date.js';
import type { IsoDate } from '#lib/domain/types.js';

/** `M/D(曜)`, e.g. `10/1(木)`. */
export function shortDate(date: IsoDate): string {
	const d = parseIsoDate(date);
	return `${d.getUTCMonth() + 1}/${d.getUTCDate()}(${weekdayJa(date)})`;
}

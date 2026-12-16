import scheduleJson from '#lib/generated/schedule.json';
import type { AreaId, Collection } from '#lib/domain/types.js';
import { getArea } from '#lib/dataset.js';

const schedule = new Map(Object.entries(scheduleJson as Record<AreaId, Collection[]>));

/** All collections for an area, sorted by date. Throws on unknown area ids. */
export function getSchedule(areaId: AreaId): Collection[] {
	getArea(areaId);
	const entries = schedule.get(areaId);
	if (!entries) throw new Error(`no schedule for area "${areaId}"`);
	return entries;
}

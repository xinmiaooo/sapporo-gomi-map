import { resolve } from '$app/paths';
import type { AreaId, Collection } from '#lib/domain/types.js';

const cache = new Map<AreaId, Promise<Collection[]>>();

/** Fetches an area's prerendered schedule once per page load. Failed loads are not cached. */
export function loadSchedule(areaId: AreaId): Promise<Collection[]> {
	const cached = cache.get(areaId);
	if (cached) return cached;
	const promise = fetch(resolve('/data/schedule/[areaId].json', { areaId })).then(async (res) => {
		if (!res.ok) throw new Error(`収集日データを読み込めませんでした（HTTP ${res.status}）`);
		return (await res.json()) as Collection[];
	});
	cache.set(areaId, promise);
	promise.catch(() => cache.delete(areaId));
	return promise;
}

/**
 * Generated dataset (see scripts/build-data.ts and scripts/build-areas.ts).
 * Safe for the browser: excludes the full schedule, which lives in #lib/server/dataset.
 */
import areasJson from '#lib/generated/areas.json';
import categoriesJson from '#lib/generated/categories.json';
import metaJson from '#lib/generated/meta.json';
// Vite only parses `.json` imports, so the `.geojson` files are imported as text and parsed here.
import areasGeoText from '#lib/generated/areas.geojson?raw';
import splitGeoText from '#lib/generated/split-blocks.geojson?raw';
import unresolvedGeoText from '#lib/generated/unresolved.geojson?raw';
import type { LocateLayers } from '#lib/domain/locate.js';
import type { Area, AreaId, Category, DatasetMeta } from '#lib/domain/types.js';

export const areas = areasJson as Area[];
export const categories = categoriesJson as Category[];
export const meta = metaJson as DatasetMeta;
export const layers: LocateLayers = {
	areas: JSON.parse(areasGeoText) as LocateLayers['areas'],
	splitBlocks: JSON.parse(splitGeoText) as LocateLayers['splitBlocks'],
	unresolved: JSON.parse(unresolvedGeoText) as LocateLayers['unresolved']
};

export const ATTRIBUTION = `${meta.attribution} ${meta.license}`;
export const PUT_OUT_NOTE = '収集日の朝8時30分までに出してください（札幌市のルール）';

export function getArea(id: AreaId): Area {
	const area = areas.find((a) => a.id === id);
	if (!area) throw new Error(`unknown area id "${id}"`);
	return area;
}

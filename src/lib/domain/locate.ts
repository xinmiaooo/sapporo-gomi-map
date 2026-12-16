import booleanPointInPolygon from '@turf/boolean-point-in-polygon';
import type { FeatureCollection, MultiPolygon, Polygon } from 'geojson';
import type { AreaCondition } from './town';
import type { AreaId } from './types';

type Geom = Polygon | MultiPolygon;

export type LocateLayers = {
	areas: FeatureCollection<Geom, { areaId: AreaId }>;
	/** Town blocks the city splits between areas (by street or 番地). */
	splitBlocks: FeatureCollection<Geom, { name: string; conditions: AreaCondition[] }>;
	/** Places the city's definitions do not cover. */
	unresolved: FeatureCollection<Geom, { name: string; ward: string; reason: string }>;
};

export type LocateResult =
	| {
			kind: 'area';
			areaIds: AreaId[];
			block: { name: string; conditions: AreaCondition[] } | null;
	  }
	| { kind: 'unresolved'; name: string; reason: string }
	| { kind: 'outside' };

/** Finds the collection area(s) for a WGS84 point. Split blocks return every candidate area. */
export function locate(layers: LocateLayers, lng: number, lat: number): LocateResult {
	if (!Number.isFinite(lng) || !Number.isFinite(lat)) {
		throw new Error(`invalid coordinate (${lng}, ${lat})`);
	}
	const point: [number, number] = [lng, lat];

	const unresolved = layers.unresolved.features.find((f) => booleanPointInPolygon(point, f));
	if (unresolved) {
		return {
			kind: 'unresolved',
			name: unresolved.properties.name,
			reason: unresolved.properties.reason
		};
	}

	const split = layers.splitBlocks.features.find((f) => booleanPointInPolygon(point, f));
	if (split) {
		return {
			kind: 'area',
			areaIds: split.properties.conditions.map((c) => c.areaId),
			block: { name: split.properties.name, conditions: split.properties.conditions }
		};
	}

	const areas = layers.areas.features.filter((f) => booleanPointInPolygon(point, f));
	if (areas.length === 0) return { kind: 'outside' };
	return { kind: 'area', areaIds: areas.map((f) => f.properties.areaId), block: null };
}

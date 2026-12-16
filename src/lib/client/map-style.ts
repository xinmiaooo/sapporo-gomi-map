import { WARDS } from '#lib/domain/areas.js';
import type { ExpressionSpecification } from 'maplibre-gl';
import type { Ward } from '#lib/domain/types.js';

/** One colour per ward, in WARDS order. Shared by the map layers and the legend. */
const WARD_COLORS = [
	'#e4572e',
	'#1f7ae0',
	'#2e9e5b',
	'#f2a900',
	'#8e44ad',
	'#00a3a3',
	'#d35400',
	'#c2185b',
	'#6d4c41',
	'#7cb342'
] as const;

export const WARD_SWATCHES: readonly { ward: Ward; color: string }[] = WARDS.map((ward, i) => ({
	ward,
	color: WARD_COLORS[i]
}));

export const UNRESOLVED_COLOR = '#9e9e9e';

/** Japanese labels for MapLibre's built-in controls. */
export const MAP_LOCALE: Record<string, string> = {
	'NavigationControl.ZoomIn': '拡大',
	'NavigationControl.ZoomOut': '縮小',
	'NavigationControl.ResetBearing': '北を上にする',
	'GeolocateControl.FindMyLocation': '現在地を表示',
	'GeolocateControl.LocationNotAvailable': '現在地を取得できません',
	'AttributionControl.ToggleAttribution': '出典を表示'
};

/**
 * OpenFreeMap's Liberty style (OSM Liberty based): free, no API key.
 * Attribution (OpenFreeMap, OpenMapTiles, OpenStreetMap) comes from the tile source's TileJSON.
 */
export const BASEMAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';

/** Label expression showing the Japanese name, falling back to the local name. */
export const JA_NAME_FIELD: ExpressionSpecification = [
	'coalesce',
	['get', 'name:ja'],
	['get', 'name']
];

/** True for label text fields built from place names (not road reference numbers). */
export function isNameLabel(textField: unknown): boolean {
	if (textField === undefined || textField === null) return false;
	return /"(name|name:[a-z]+|name_[a-z]+)"|\{name/.test(JSON.stringify(textField));
}

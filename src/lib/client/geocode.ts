/** One result from 国土地理院 AddressSearch. */
export type GsiHit = {
	geometry: { coordinates: [number, number] };
	properties: { title: string };
};

const SAPPORO = '北海道札幌市';
/** City or ward only: the API returns these for addresses it cannot resolve further. */
const TOO_COARSE = /^北海道札幌市([^区]+区)?$/;

/** The first hit inside Sapporo that is more specific than a ward, or null. */
export function pickSapporoHit(
	hits: readonly GsiHit[]
): { lng: number; lat: number; title: string } | null {
	const hit = hits.find(
		(h) => h.properties.title.startsWith(SAPPORO) && !TOO_COARSE.test(h.properties.title)
	);
	if (!hit) return null;
	const [lng, lat] = hit.geometry.coordinates;
	return { lng, lat, title: hit.properties.title };
}

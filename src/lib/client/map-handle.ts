/** Imperative map controls that GomiMap hands to its parent once the map has loaded. */
export type MapHandle = {
	flyTo: (lng: number, lat: number, zoom?: number) => void;
	fitArea: (areaId: string) => void;
};

<script lang="ts">
	import * as maplibregl from 'maplibre-gl';
	import 'maplibre-gl/dist/maplibre-gl.css';
	// MapLibre v6 with a bundler needs the worker URL set explicitly.
	import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
	import { onMount } from 'svelte';
	import {
		BASEMAP_STYLE_URL,
		JA_NAME_FIELD,
		MAP_LOCALE,
		UNRESOLVED_COLOR,
		WARD_SWATCHES,
		isNameLabel
	} from '#lib/client/map-style.js';
	import { layers, meta } from '#lib/dataset.js';
	import type { MapHandle } from '#lib/client/map-handle.js';

	type Props = {
		selectedAreaIds: string[];
		marker: { lng: number; lat: number } | null;
		onPick: (lng: number, lat: number) => void;
		onReady: (handle: MapHandle) => void;
	};

	let { selectedAreaIds, marker, onPick, onReady }: Props = $props();

	let container: HTMLDivElement;
	let map: maplibregl.Map | undefined = $state();
	let pin: maplibregl.Marker | undefined;

	// Built dynamically from WARDS, so the tuple type cannot be inferred.
	const wardColor = [
		'match',
		['get', 'ward'],
		...WARD_SWATCHES.flatMap((s) => [s.ward.name, s.color]),
		'#999999'
	] as unknown as maplibregl.ExpressionSpecification;

	onMount(() => {
		maplibregl.setWorkerUrl(workerUrl);
		const m = new maplibregl.Map({
			container,
			style: BASEMAP_STYLE_URL,
			// Data sources for the collection areas (the basemap adds its own attribution).
			attributionControl: {
				compact: true,
				customAttribution: `<a href="${meta.source}" target="_blank" rel="noopener">${meta.attribution}</a> ${meta.license}、e-Stat 小地域境界（加工）`
			},
			locale: MAP_LOCALE,
			center: [141.354, 43.062],
			zoom: 10.5,
			maxBounds: [
				[140.9, 42.7],
				[141.8, 43.3]
			]
		});
		m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
		const geolocate = new maplibregl.GeolocateControl({
			positionOptions: { enableHighAccuracy: true },
			trackUserLocation: false
		});
		m.addControl(geolocate, 'top-right');
		geolocate.on('geolocate', (e) => {
			onPick(e.coords.longitude, e.coords.latitude);
		});

		m.on('load', () => {
			// Japanese place names only (the style shows "Sapporo 札幌" style bilingual labels).
			const styleLayers = m.getStyle().layers;
			for (const layer of styleLayers) {
				if (layer.type === 'symbol' && isNameLabel(layer.layout?.['text-field'])) {
					m.setLayoutProperty(layer.id, 'text-field', JA_NAME_FIELD);
				}
			}
			// Insert our layers below the basemap labels so place names stay readable.
			const beforeId = styleLayers.find((l) => l.type === 'symbol')?.id;

			m.addSource('areas', { type: 'geojson', data: layers.areas });
			m.addSource('split', { type: 'geojson', data: layers.splitBlocks });
			m.addSource('unresolved', { type: 'geojson', data: layers.unresolved });
			m.addLayer(
				{
					id: 'areas-fill',
					type: 'fill',
					source: 'areas',
					paint: { 'fill-color': wardColor, 'fill-opacity': 0.12 }
				},
				beforeId
			);
			m.addLayer(
				{
					id: 'areas-line',
					type: 'line',
					source: 'areas',
					paint: { 'line-color': wardColor, 'line-width': 1, 'line-opacity': 0.7 }
				},
				beforeId
			);
			m.addLayer(
				{
					id: 'split-line',
					type: 'line',
					source: 'split',
					paint: { 'line-color': '#333333', 'line-width': 1, 'line-dasharray': [2, 2] }
				},
				beforeId
			);
			m.addLayer(
				{
					id: 'unresolved-fill',
					type: 'fill',
					source: 'unresolved',
					paint: { 'fill-color': UNRESOLVED_COLOR, 'fill-opacity': 0.35 }
				},
				beforeId
			);
			m.addLayer(
				{
					id: 'selected-fill',
					type: 'fill',
					source: 'areas',
					filter: ['in', ['get', 'areaId'], ['literal', []]],
					paint: { 'fill-color': wardColor, 'fill-opacity': 0.28 }
				},
				beforeId
			);
			m.addLayer(
				{
					id: 'selected-line',
					type: 'line',
					source: 'areas',
					filter: ['in', ['get', 'areaId'], ['literal', []]],
					paint: { 'line-color': '#111111', 'line-width': 2.5 }
				},
				beforeId
			);
			map = m;
			onReady({ flyTo, fitArea });
		});

		m.on('click', (e) => onPick(e.lngLat.lng, e.lngLat.lat));

		return () => m.remove();
	});

	$effect(() => {
		if (!map) return;
		const filter: maplibregl.FilterSpecification = [
			'in',
			['get', 'areaId'],
			['literal', selectedAreaIds]
		];
		map.setFilter('selected-fill', filter);
		map.setFilter('selected-line', filter);
	});

	$effect(() => {
		if (!map) return;
		pin?.remove();
		pin = undefined;
		if (marker) {
			pin = new maplibregl.Marker({ color: '#111111' })
				.setLngLat([marker.lng, marker.lat])
				.addTo(map);
		}
	});

	/**
	 * Moves the point into view above the result card, which covers the lower part of the map
	 * on phones. Keeps the current zoom unless one is given.
	 */
	function flyTo(lng: number, lat: number, zoom?: number) {
		if (!map) return;
		const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		map.easeTo({
			center: [lng, lat],
			zoom: zoom ?? map.getZoom(),
			offset: [0, -map.getContainer().clientHeight * 0.25],
			duration: reduceMotion ? 0 : 500
		});
	}

	function fitArea(areaId: string) {
		const feature = layers.areas.features.find((f) => f.properties.areaId === areaId);
		if (!map || !feature) return;
		const bounds = new maplibregl.LngLatBounds();
		const rings =
			feature.geometry.type === 'Polygon'
				? feature.geometry.coordinates
				: feature.geometry.coordinates.flat();
		for (const ring of rings) for (const [x, y] of ring) bounds.extend([x, y]);
		map.fitBounds(bounds, { padding: 40, maxZoom: 15 });
	}
</script>

<div bind:this={container} class="h-full w-full" data-testid="map"></div>

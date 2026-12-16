/**
 * Builds collection-area polygons from e-Stat small areas and the rule sets in data/area-rules/.
 *
 * Usage:
 *   bun scripts/build-areas.ts            # validate and write src/lib/generated/*.geojson
 *   bun scripts/build-areas.ts --check    # validate only; print errors per ward
 *   bun scripts/build-areas.ts --check --ward 中央区
 *
 * Exits non-zero if any name is unassigned/ambiguous, or any area ends up without polygons.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import * as shapefile from 'shapefile';
import union from '@turf/union';
import simplify from '@turf/simplify';
import truncate from '@turf/truncate';
import cleanCoords from '@turf/clean-coords';
import { featureCollection } from '@turf/helpers';
import type { Feature, FeatureCollection, MultiPolygon, Polygon } from 'geojson';
import { assignAreas, type AreaCondition } from '../src/lib/domain/town';
import type { Area } from '../src/lib/domain/types';
import { CACHE_DIR, WARD_CODES } from './fetch-boundaries';
import { RULE_SETS } from '../data/area-rules';

const GENERATED = join(import.meta.dirname, '..', 'src', 'lib', 'generated');

type SmallArea = { name: string; geometry: Polygon | MultiPolygon };

let droppedRings = 0;

/**
 * Removes zero-area rings: those that have fewer than 4 points once duplicate and collinear
 * vertices are removed (turf's simplify rejects them). Counts them so the build log shows it.
 */
function dropDegenerateRings<G extends Polygon | MultiPolygon>(geometry: G): G {
	const ok = (ring: number[][]) => {
		try {
			cleanCoords({ type: 'Polygon', coordinates: [ring] });
			return true;
		} catch {
			droppedRings += 1;
			return false;
		}
	};
	if (geometry.type === 'Polygon') {
		return { ...geometry, coordinates: geometry.coordinates.filter(ok) };
	}
	return {
		...geometry,
		coordinates: geometry.coordinates
			.map((poly) => poly.filter(ok))
			.filter((poly) => poly.length > 0)
	};
}

async function readWard(code: string): Promise<{ ward: string; areas: SmallArea[] }> {
	const base = join(CACHE_DIR, `r2ka${code}`);
	const src = await shapefile.open(`${base}.shp`, `${base}.dbf`, { encoding: 'shift_jis' });
	const areas: SmallArea[] = [];
	let ward = '';
	for (;;) {
		const r = await src.read();
		if (r.done) break;
		const props = r.value.properties as {
			CITY_NAME: string;
			S_NAME: string | null;
			KEY_CODE: string;
		};
		ward = props.CITY_NAME.replace(/^札幌市/, '');
		if (!props.S_NAME) throw new Error(`${code}: feature ${props.KEY_CODE} has no S_NAME`);
		const g = r.value.geometry;
		if (g.type !== 'Polygon' && g.type !== 'MultiPolygon') {
			throw new Error(`${code}: ${props.S_NAME} has geometry ${g.type}`);
		}
		// Snap to ~1 cm before union: polyclip fails on near-coincident vertices at full precision.
		const snapped = truncate(g, { precision: 7 });
		areas.push({ name: props.S_NAME, geometry: dropDegenerateRings(snapped) });
	}
	return { ward, areas };
}

async function main(): Promise<void> {
	const args = process.argv.slice(2);
	const check = args.includes('--check');
	const wardFilter = args.includes('--ward') ? args[args.indexOf('--ward') + 1] : null;

	const knownAreas = JSON.parse(await readFile(join(GENERATED, 'areas.json'), 'utf8')) as Area[];
	const knownIds = new Set(knownAreas.map((a) => a.id));

	const byArea = new Map<string, Feature<Polygon | MultiPolygon>[]>();
	const splitBlocks: Feature<
		Polygon | MultiPolygon,
		{ name: string; conditions: AreaCondition[] }
	>[] = [];
	const unresolved: Feature<
		Polygon | MultiPolygon,
		{ name: string; ward: string; reason: string }
	>[] = [];
	let errorCount = 0;

	for (const code of WARD_CODES) {
		const { ward, areas } = await readWard(code);
		if (wardFilter && ward !== wardFilter) continue;
		const rules = RULE_SETS.find((r) => r.ward === ward);
		if (!rules) {
			console.error(`[${ward}] no rule set`);
			errorCount += 1;
			continue;
		}
		const errors: string[] = [];
		for (const id of Object.keys(rules.areas)) {
			if (!knownIds.has(id)) errors.push(`rule area ${id} is not in the calendar CSV`);
		}
		const result = assignAreas(
			areas.map((a) => a.name),
			rules
		);
		errors.push(...result.errors);
		if (errors.length > 0) {
			errorCount += errors.length;
			console.error(`[${ward}] ${errors.length} error(s)`);
			for (const e of errors) console.error(`  ${e}`);
		} else {
			const counts = new Map<string, number>();
			for (const a of result.assignments.values())
				counts.set(a.areaId, (counts.get(a.areaId) ?? 0) + 1);
			console.log(`[${ward}] ok: ${[...counts].map(([k, v]) => `${k}=${v}`).join(' ')}`);
		}
		for (const a of areas) {
			const assignment = result.assignments.get(a.name);
			if (!assignment) {
				const reason = rules.excluded[a.name];
				if (reason !== undefined) {
					unresolved.push({
						type: 'Feature',
						properties: { name: a.name, ward, reason },
						geometry: a.geometry
					});
				}
				continue;
			}
			const feature: Feature<Polygon | MultiPolygon> = {
				type: 'Feature',
				properties: {},
				geometry: a.geometry
			};
			byArea.set(assignment.areaId, [...(byArea.get(assignment.areaId) ?? []), feature]);
			if (assignment.conditions.length > 0) {
				splitBlocks.push({
					type: 'Feature',
					properties: { name: a.name, conditions: assignment.conditions },
					geometry: a.geometry
				});
			}
		}
	}

	if (!wardFilter) {
		for (const id of knownIds) {
			if (!byArea.has(id)) {
				console.error(`area ${id} has no polygons`);
				errorCount += 1;
			}
		}
	}
	if (errorCount > 0) {
		console.error(`FAILED: ${errorCount} error(s)`);
		process.exit(1);
	}
	if (check) return;

	const areaFeatures = knownAreas.map((area) => {
		const parts = byArea.get(area.id) ?? [];
		const merged = parts.length === 1 ? parts[0] : union(featureCollection(parts));
		if (!merged) throw new Error(`union failed for ${area.id}`);
		merged.geometry = dropDegenerateRings(merged.geometry);
		const simplified = truncate(simplify(merged, { tolerance: 0.00003, highQuality: true }), {
			precision: 6
		});
		return {
			type: 'Feature' as const,
			id: knownAreas.indexOf(area),
			properties: { areaId: area.id, label: area.label, ward: area.ward.name },
			geometry: simplified.geometry
		};
	});

	const write = (name: string, fc: FeatureCollection) =>
		writeFile(join(GENERATED, name), JSON.stringify(fc) + '\n');
	await write('areas.geojson', { type: 'FeatureCollection', features: areaFeatures });
	const slim = <T extends FeatureCollection<Polygon | MultiPolygon>>(fc: T): T => {
		for (const f of fc.features) f.geometry = dropDegenerateRings(f.geometry);
		return truncate(simplify(fc, { tolerance: 0.00003, highQuality: true }), { precision: 6 });
	};
	await write('split-blocks.geojson', slim(featureCollection(splitBlocks)));
	await write('unresolved.geojson', slim(featureCollection(unresolved)));
	console.log(`dropped ${droppedRings} zero-area ring(s) from the source data`);
	console.log(
		`wrote ${areaFeatures.length} areas, ${splitBlocks.length} split blocks, ${unresolved.length} unresolved`
	);
}

main().catch((e: unknown) => {
	console.error(e);
	process.exit(1);
});

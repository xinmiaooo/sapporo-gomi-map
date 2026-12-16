/**
 * Downloads e-Stat 2020 census small-area boundaries (町丁・字等, JGD2000 lat/lng, Shapefile)
 * for Sapporo's ten wards into .cache/estat/.
 *
 * Usage: bun scripts/fetch-boundaries.ts
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

export const WARD_CODES = [
	'01101',
	'01102',
	'01103',
	'01104',
	'01105',
	'01106',
	'01107',
	'01108',
	'01109',
	'01110'
];
export const CACHE_DIR = join(import.meta.dirname, '..', '.cache', 'estat');

const url = (code: string) =>
	`https://www.e-stat.go.jp/gis/statmap-search/data?dlserveyId=A002005212020&code=${code}&coordSys=1&format=shape&downloadType=5&datum=2000`;

async function main(): Promise<void> {
	await mkdir(CACHE_DIR, { recursive: true });
	for (const code of WARD_CODES) {
		const res = await fetch(url(code));
		if (!res.ok) throw new Error(`e-Stat ${code}: HTTP ${res.status}`);
		const zipPath = join(CACHE_DIR, `${code}.zip`);
		await writeFile(zipPath, new Uint8Array(await res.arrayBuffer()));
		const unzip = spawnSync('unzip', ['-oq', zipPath, '-d', CACHE_DIR]);
		if (unzip.status !== 0) throw new Error(`unzip ${code}: ${unzip.stderr.toString()}`);
		console.log(`ok: ${code}`);
	}
}

if (import.meta.main) {
	main().catch((e: unknown) => {
		console.error(e);
		process.exit(1);
	});
}

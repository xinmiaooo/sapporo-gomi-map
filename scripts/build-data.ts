/**
 * Downloads Sapporo's garbage calendar from DATA-SMART CITY SAPPORO (CKAN),
 * validates it and writes normalised JSON to src/lib/generated/.
 *
 * Usage: bun scripts/build-data.ts
 * Fails (non-zero exit) on any unexpected structure or unknown code.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseAreaLabel } from '../src/lib/domain/areas';
import { parseCalendarCsv } from '../src/lib/domain/calendar';
import { NO_COLLECTION_CODES, parseCategoryTable } from '../src/lib/domain/categories';
import { buildSchedule } from '../src/lib/domain/schedule';
import type { DatasetMeta } from '../src/lib/domain/types';

const CKAN = 'https://ckan.pf-sapporo.jp';
const DATASET_ID = 'garbage_collection_calendar';
const CATEGORY_RESOURCE_NAME = 'ごみ種別・番号対応表';
const CALENDAR_RESOURCE_PREFIX = '札幌市家庭ごみ収集日カレンダー';
const OUT_DIR = join(import.meta.dirname, '..', 'src', 'lib', 'generated');

type CkanResource = { name: string; url: string; format: string };

async function fetchText(url: string): Promise<string> {
	const res = await fetch(url);
	if (!res.ok) throw new Error(`GET ${url} -> ${res.status}`);
	return new TextDecoder('utf-8', { fatal: true }).decode(await res.arrayBuffer());
}

async function main(): Promise<void> {
	const pkg = JSON.parse(await fetchText(`${CKAN}/api/3/action/package_show?id=${DATASET_ID}`)) as {
		success: boolean;
		result: { license_title: string; resources: CkanResource[] };
	};
	if (!pkg.success) throw new Error('CKAN package_show failed');

	const resources = pkg.result.resources;
	const categoryRes = resources.filter((r) => r.name === CATEGORY_RESOURCE_NAME);
	const calendarRes = resources.filter((r) => r.name.startsWith(CALENDAR_RESOURCE_PREFIX));
	if (categoryRes.length !== 1 || calendarRes.length !== 1) {
		throw new Error(
			`expected exactly one category and one calendar resource, got ${categoryRes.length} and ${calendarRes.length}: ` +
				resources.map((r) => r.name).join(' | ')
		);
	}

	const categories = parseCategoryTable(await fetchText(categoryRes[0].url));
	const calendar = parseCalendarCsv(await fetchText(calendarRes[0].url));
	const schedule = buildSchedule(calendar, categories);
	const areas = calendar.areaLabels.map(parseAreaLabel);

	const meta: DatasetMeta = {
		source: `${CKAN}/dataset/${DATASET_ID}`,
		license: pkg.result.license_title,
		attribution: '札幌市家庭ごみ収集日カレンダー（札幌市）',
		periodStart: calendar.rows[0].date,
		periodEnd: calendar.rows[calendar.rows.length - 1].date,
		fetchedAt: new Date().toISOString(),
		notes: Object.entries(NO_COLLECTION_CODES).map(([code, note]) => `コード${code}: ${note}`)
	};

	await mkdir(OUT_DIR, { recursive: true });
	const write = (name: string, data: unknown, pretty = true) =>
		writeFile(join(OUT_DIR, name), JSON.stringify(data, null, pretty ? '\t' : undefined) + '\n');
	await write('meta.json', meta);
	await write('categories.json', categories);
	await write('areas.json', areas);
	await write('schedule.json', Object.fromEntries(schedule), false);

	const total = [...schedule.values()].reduce((n, e) => n + e.length, 0);
	console.log(
		`ok: ${areas.length} areas, ${categories.length} categories, ${total} collections, ${meta.periodStart}..${meta.periodEnd}`
	);
}

main().catch((e: unknown) => {
	console.error(e);
	process.exit(1);
});

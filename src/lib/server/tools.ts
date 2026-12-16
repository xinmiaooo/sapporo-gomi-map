/** Tool logic shared by the MCP endpoint. Pure apart from reading the bundled dataset. */
import { categoryByCode } from '#lib/domain/categories.js';
import { addDays, isoDateInTokyo, parseIsoDate, weekdayJa } from '#lib/domain/date.js';
import { locate } from '#lib/domain/locate.js';
import { collectionsBetween } from '#lib/domain/schedule.js';
import type { Area } from '#lib/domain/types.js';
import {
	categories,
	getArea,
	layers,
	meta,
	PUT_OUT_NOTE,
	areas as allAreas
} from '#lib/dataset.js';
import { getSchedule } from './dataset';

const MAX_RANGE_DAYS = 366;
const DEFAULT_RANGE_DAYS = 14;

type AreaSummary = { area_id: string; label: string; ward: string };

const summarize = (area: Area): AreaSummary => ({
	area_id: area.id,
	label: area.label,
	ward: area.ward.name
});

export function listAreas(): AreaSummary[] {
	return allAreas.map(summarize);
}

export function listCategories() {
	return categories.map((c) => ({ code: c.code, name: c.shortName, detail: c.name }));
}

export function getCollections(
	input: { area_id: string; from?: string; to?: string },
	now: Date = new Date()
) {
	const area = getArea(input.area_id);
	const from = input.from ?? isoDateInTokyo(now);
	const to = input.to ?? addDays(from, DEFAULT_RANGE_DAYS - 1);
	const span = (parseIsoDate(to).getTime() - parseIsoDate(from).getTime()) / 86_400_000;
	if (span > MAX_RANGE_DAYS) {
		throw new Error(`range must be at most ${MAX_RANGE_DAYS} days (got ${span + 1})`);
	}
	const collections = collectionsBetween(getSchedule(area.id), from, to).map((c) => {
		const category = categoryByCode(c.categoryCode, categories);
		return {
			date: c.date,
			weekday: weekdayJa(c.date),
			category: category.shortName,
			category_detail: category.name
		};
	});
	const outside = from < meta.periodStart || to > meta.periodEnd;
	return {
		area: summarize(area),
		from,
		to,
		collections,
		note: PUT_OUT_NOTE,
		...(outside
			? {
					warning: `公開データの期間（${meta.periodStart}〜${meta.periodEnd}）外を含むため、その日の収集は不明です`
				}
			: {}),
		source: `${meta.attribution} ${meta.license} ${meta.source}`
	};
}

export function findArea(input: { lat: number; lng: number }) {
	const result = locate(layers, input.lng, input.lat);
	if (result.kind !== 'area') return result;
	return {
		kind: 'area' as const,
		areas: result.areaIds.map((id) => summarize(getArea(id))),
		...(result.block
			? {
					split_block: {
						name: result.block.name,
						conditions: result.block.conditions.map((c) => ({
							area_id: c.areaId,
							label: getArea(c.areaId).label,
							condition: c.text
						})),
						note: 'この丁目は通りや番地で複数の地区に分かれています。どの地区かは札幌市の公式ページで確認してください'
					}
				}
			: {})
	};
}

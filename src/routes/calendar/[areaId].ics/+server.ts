import { error } from '@sveltejs/kit';
import type { EntryGenerator, RequestHandler } from './$types';
import { buildIcs } from '#lib/domain/ics.js';
import { areas, ATTRIBUTION, categories, meta, PUT_OUT_NOTE } from '#lib/dataset.js';
import { getSchedule } from '#lib/server/dataset.js';

export const prerender = true;

export const entries: EntryGenerator = () => areas.map((a) => ({ areaId: a.id }));

export const GET: RequestHandler = ({ params }) => {
	const area = areas.find((a) => a.id === params.areaId);
	if (!area) error(404, `unknown area ${params.areaId}`);
	const ics = buildIcs({
		area,
		collections: getSchedule(area.id),
		categories,
		dtstamp: meta.fetchedAt,
		attribution: ATTRIBUTION,
		putOutNote: PUT_OUT_NOTE
	});
	return new Response(ics, {
		headers: {
			'content-type': 'text/calendar; charset=utf-8',
			'content-disposition': `inline; filename="sapporo-gomi-${area.id}.ics"`
		}
	});
};

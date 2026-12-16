import { error, json } from '@sveltejs/kit';
import type { EntryGenerator, RequestHandler } from './$types';
import { areas } from '#lib/dataset.js';
import { getSchedule } from '#lib/server/dataset.js';

export const prerender = true;

export const entries: EntryGenerator = () => areas.map((a) => ({ areaId: a.id }));

export const GET: RequestHandler = ({ params }) => {
	if (!areas.some((a) => a.id === params.areaId)) error(404, `unknown area ${params.areaId}`);
	return json(getSchedule(params.areaId));
};

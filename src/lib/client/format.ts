import { addDays, parseIsoDate, weekdayJa } from '#lib/domain/date.js';
import type { IsoDate } from '#lib/domain/types.js';

/** `M/D(曜)`, e.g. `10/1(木)`. */
export function shortDate(date: IsoDate): string {
	const d = parseIsoDate(date);
	return `${d.getUTCMonth() + 1}/${d.getUTCDate()}(${weekdayJa(date)})`;
}

export function dayLabel(date: IsoDate, today: IsoDate): string {
	const md = shortDate(date);
	if (date === today) return `今日 ${md}`;
	if (date === addDays(today, 1)) return `明日 ${md}`;
	return md;
}

/** Google Calendar "add by URL" link. Google can only fetch public https feeds. */
export function googleCalendarSubscribeUrl(icsUrl: string): string {
	const url = new URL(icsUrl);
	if (url.protocol !== 'https:') {
		throw new Error(`Google Calendar needs a public https URL, got ${icsUrl}`);
	}
	const webcal = `webcal://${url.host}${url.pathname}`;
	return `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(webcal)}`;
}

/** Instruction text for an assistant with calendar access and scheduled tasks (e.g. Meta Muse). */
export function musePrompt(areaLabel: string): string {
	return [
		`Googleカレンダーの「ゴミ収集（${areaLabel}）」にごみ収集日が入っています。`,
		'毎晩21時に、このカレンダーで翌日の収集があるか確認し、あれば種別と「朝8時30分までに出す」ことを通知してください。',
		'収集がない日は通知しないでください。',
		'各予定の説明欄に、ごみ種別の正式名と出典があります。'
	].join('\n');
}

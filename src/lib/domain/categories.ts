import { parseCsv } from './csv';
import type { Category, CodeResolution } from './types';

/**
 * Display style per category code. A code in the city's table without a style here is an error.
 * Colours carry white text and must keep WCAG AA contrast (checked in color.test.ts).
 */
export const CATEGORY_STYLES: Readonly<Record<string, { shortName: string; color: string }>> = {
	'1': { shortName: '燃やせるごみ', color: '#c2410c' },
	'2': { shortName: '燃やせないごみ', color: '#4b5563' },
	'8': { shortName: 'びん・缶・ペット', color: '#1d4ed8' },
	'9': { shortName: '容器プラ', color: '#a16207' },
	'10': { shortName: '雑がみ', color: '#15803d' },
	'11': { shortName: '枝・葉・草', color: '#6b4f35' }
};

/**
 * Codes that appear in the calendar CSV but are not in the city's code table,
 * explicitly interpreted as "no collection" (decision 2026-12-16).
 */
export const NO_COLLECTION_CODES: Readonly<Record<string, string>> = {
	'0': '市の対応表に記載のないコード。冬期（12〜4月）の枝・葉・草の収集休止と推定し、収集なしとして扱う'
};

/** The table row the city uses to document blank cells; it is not a category. */
const BLANK_ROW_CODE = '空欄';

/** Parses the city's `記号,ごみ種` table. */
export function parseCategoryTable(text: string): Category[] {
	const [header, ...body] = parseCsv(text);
	if (!header || header[0] !== '記号' || header[1] !== 'ごみ種') {
		throw new Error(`category CSV: unexpected header "${header?.join(',') ?? ''}"`);
	}
	return body
		.filter(([code]) => code !== BLANK_ROW_CODE)
		.map(([code, name]) => {
			const style = CATEGORY_STYLES[code];
			if (!style) throw new Error(`category CSV: no style configured for code "${code}"`);
			return { code, name, ...style };
		});
}

/** Interprets a raw calendar cell. Throws on codes that are neither categories nor configured. */
export function resolveCode(raw: string | null, categories: readonly Category[]): CodeResolution {
	if (raw === null || raw in NO_COLLECTION_CODES) return { kind: 'none' };
	const category = categories.find((c) => c.code === raw);
	if (!category) throw new Error(`unknown category code "${raw}"`);
	return { kind: 'collect', category };
}

export function categoryByCode(code: string, categories: readonly Category[]): Category {
	const category = categories.find((c) => c.code === code);
	if (!category) throw new Error(`unknown category code "${code}"`);
	return category;
}

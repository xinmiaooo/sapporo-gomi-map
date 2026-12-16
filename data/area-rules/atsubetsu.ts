import type { AreaRuleSet } from '../../src/lib/domain/town';

// Source: https://www.city.sapporo.jp/s068/18483.html
// e-Stat spells 大谷地西/東 and もみじ台西 as base + side (大谷地 + 西), so they match by base.
export const atsubetsu: AreaRuleSet = {
	ward: '厚別区',
	areas: {
		'atsubetsu-1': [
			{ base: '厚別西' },
			{ base: '厚別北' },
			{ base: '厚別町山本' },
			{ base: '厚別町小野幌', partial: 'JR函館本線の北側のみ' }
		],
		'atsubetsu-2': [
			{ base: '厚別中央', jo: 1, chome: [1, 4] },
			{ base: '厚別中央', jo: 1, chome: 7 },
			{ base: '厚別中央', jo: [2, 5] },
			{ base: '青葉町', chome: [11, 12] },
			{ base: '青葉町', chome: [14, 16] }
		],
		'atsubetsu-3': [
			{ base: '厚別南' },
			{ base: '上野幌' },
			{ base: '厚別町上野幌' },
			{ base: '大谷地' },
			{ base: '青葉町', chome: [1, 10] },
			{ base: '青葉町', chome: 13 },
			{ base: '厚別中央', jo: 1, chome: [5, 6] }
		],
		'atsubetsu-4': [
			{ base: '厚別東' },
			{ base: '厚別町下野幌' },
			{ base: 'もみじ台' },
			{ base: 'もみじ台東' },
			{ base: 'もみじ台南' },
			{ base: 'もみじ台北' },
			{ base: '厚別町小野幌', partial: 'JR函館本線の南側のみ' },
			{ base: '下野幌テクノパーク' }
		]
	},
	// Blocks split between areas: polygon goes to the lower-numbered area; the UI shows every candidate.
	overrides: {
		厚別町小野幌: 'atsubetsu-1'
	},
	excluded: {}
};
